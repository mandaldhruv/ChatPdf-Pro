import {downloadFile, formatDate, normalizeSettings} from './common.js';
import {makeMarkdown} from './markdown.js';
import {encode, readExport} from './store.js';

const status = document.getElementById('status');
const main = document.getElementById('document');
const print = document.getElementById('print');
const fixLinks = document.getElementById('fix-links');
const savedPdf = document.getElementById('saved-pdf');
const safe = globalThis.chatPdfSafe;
const pause = () => new Promise(resolve => setTimeout(resolve, 0));

function element(tag, text = '', classes = '') {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (classes) node.className = classes;
  return node;
}

function anchor(text, url) {
  const link = element('a', text);
  link.href = url;
  return link;
}

function addSources(sources, fragment, meta) {
  for (const node of fragment.querySelectorAll('a[href]')) {
    if (node.namespaceURI !== 'http://www.w3.org/1999/xhtml' || node.getAttribute('href').startsWith('#')) continue;
    const url = safe.linkUrl(node.getAttribute('href'), meta.url);
    if (!url || sources.has(url)) continue;
    sources.set(url, node.textContent.trim().slice(0, 150) || url);
  }
}

function cssString(value) {
  return '"' + value.replace(/[\u0000-\u001f\u007f"\\<>]/g, character => '\\' + character.charCodeAt(0).toString(16) + ' ') + '"';
}

function pageStyle(meta, settings) {
  const footer = formatDate(meta.date) + '  |  ' + meta.url;
  const style = element('style');
  style.textContent = '@page { size: ' + settings.paper + '; @top-left { content: ' + cssString(meta.title.slice(0, 120))
    + '; } @bottom-left { content: ' + cssString(footer) + '; } }\n'
    + '.export-document { --size: ' + settings.fontSize + 'pt; }';
  document.head.append(style);
  return style.textContent;
}

function cover(meta, count) {
  const section = element('section', '', 'cover');
  section.append(element('h1', meta.title));
  const list = element('dl');
  const details = [
    [meta.dateKind, formatDate(meta.date)],
    ['Model', meta.model || 'Unavailable'],
    ['Source', anchor(meta.url, meta.url)],
    ['Messages', String(count)]
  ];
  for (const [label, value] of details) {
    const row = element('div');
    const description = element('dd');
    description.append(value);
    row.append(element('dt', label), description);
    list.append(row);
  }
  section.append(list);
  return section;
}

function renderContent(fragment, theme) {
  for (const node of fragment.querySelectorAll('[data-cpdf-tex]')) {
    const tex = node.dataset.cpdfTex;
    try {
      katex.render(tex, node, {
        displayMode: node.dataset.cpdfDisplay === 'true', throwOnError: true,
        trust: false, maxExpand: 500, maxSize: 50, strict: 'ignore'
      });
    } catch {
      node.textContent = tex;
    }
    delete node.dataset.cpdfTex;
    delete node.dataset.cpdfDisplay;
  }
  const aliases = {'c++': 'cpp', 'c#': 'csharp', 'f#': 'fsharp', 'objective-c': 'objectivec'};
  for (const code of fragment.querySelectorAll('pre > code')) {
    const label = code.dataset.cpdfLanguage;
    delete code.dataset.cpdfLanguage;
    if (!label) continue;
    const lower = label.toLowerCase();
    const language = Object.hasOwn(aliases, lower) ? aliases[lower] : lower;
    if (code.textContent.length < 60_000 && hljs.getLanguage(language)) {
      try {
        // Highlight.js generates this markup from plain text using bundled grammars.
        code.innerHTML = hljs.highlight(code.textContent, {language, ignoreIllegals: true}).value;
      } catch {
        // Keep the original plain text if a grammar cannot parse it.
      }
    }
    code.closest('pre').before(element('div', label, 'code-language'));
  }
  for (const node of fragment.querySelectorAll('details')) node.open = true;
  for (const node of fragment.querySelectorAll('img')) {
    if (!node.hasAttribute('src')) node.replaceWith(element('span', '[Image unavailable: ' + (node.alt || 'Image') + ']'));
  }
  if (theme === 'saver') {
    const luminance = 'calc(r * .2126 + g * .7152 + b * .0722)';
    const channels = [luminance, luminance, luminance].join(' ');
    for (const node of fragment.querySelectorAll('svg, svg [fill], svg [stroke], svg [stop-color]')) {
      for (const attribute of ['fill', 'stroke', 'stop-color']) {
        const paint = node.getAttribute(attribute);
        if (!paint) continue;
        const gray = 'rgb(from ' + paint + ' ' + channels + ' / alpha)';
        if (CSS.supports('color', gray)) node.setAttribute(attribute, gray);
      }
    }
  }
  for (const node of fragment.querySelectorAll('h1, h2, h3')) {
    const heading = element('h' + (Number(node.localName[1]) + 3));
    heading.append(...node.childNodes);
    node.replaceWith(heading);
  }
}

function notesFor(message, meta) {
  const notes = element('ul', '', 'message-notes');
  for (const attachment of message.attachments) {
    const li = element('li', 'Attachment: ');
    const url = safe.linkUrl(attachment.url, meta.url);
    li.append(url ? anchor(attachment.name, url) : attachment.name);
    notes.append(li);
  }
  for (const citation of message.citations) {
    const li = element('li');
    const url = safe.linkUrl(citation.url, meta.url);
    li.append(url ? anchor(citation.name, url) : citation.name);
    if (citation.note) li.append(' — ' + citation.note);
    notes.append(li);
  }
  return notes;
}

function questionLabel(fragment) {
  const copy = fragment.cloneNode(true);
  for (const node of copy.querySelectorAll('pre, svg, table')) node.remove();
  const text = copy.textContent.replace(/\s+/g, ' ').trim() || 'Image or attachment';
  return text.length > 90 ? text.slice(0, 89) + '…' : text;
}

function turn(message, index, settings, meta, question, afterQuestion) {
  const role = message.role === 'user' ? 'user' : 'assistant';
  const section = element('section', '', 'message ' + role);
  section.dataset.role = role;
  section.id = 'message-' + (index + 1);
  const heading = element(afterQuestion && role !== 'user' ? 'h3' : 'h2', '', 'turn-title');
  heading.append(element('span', role === 'user' ? 'You' : 'ChatGPT', 'speaker'));
  if (question) heading.setAttribute('aria-label', 'You: ' + question);
  if (settings.timestamps && message.timestamp) {
    const time = element('time', formatDate(message.timestamp, true));
    time.dateTime = message.timestamp;
    heading.append(time);
  }
  const body = element('div', '', 'message-body');
  renderContent(message.fragment, settings.theme);
  body.append(message.fragment);
  section.append(heading, body);
  const notes = notesFor(message, meta);
  if (notes.childElementCount) section.append(notes);
  return section;
}

async function prepare(conversation) {
  const {meta, messages, documents} = conversation;
  const sources = new Map();
  const turns = [];
  const canvases = [];
  for (const message of messages) {
    const fragment = safe.sanitize(message.html, meta.url);
    addSources(sources, fragment, meta);
    for (const row of [...message.attachments, ...message.citations]) {
      const url = safe.linkUrl(row.url, meta.url);
      if (url && !sources.has(url)) sources.set(url, row.name || url);
    }
    turns.push({...message, fragment});
    if (turns.length % 20 === 0) await pause();
  }
  for (const document of documents) {
    const fragment = safe.sanitize(document.html, meta.url);
    addSources(sources, fragment, meta);
    canvases.push({...document, fragment});
  }
  return {turns, canvases, sources};
}

async function render(meta, settings, turns, canvases, sources) {
  main.classList.toggle('question-pages', settings.newPagePerQuestion);
  if (settings.cover) main.append(cover(meta, turns.length));
  else main.append(element('h1', meta.title));
  const toc = element('nav', '', 'toc');
  toc.setAttribute('aria-label', 'Table of contents');
  const list = element('ol');
  toc.append(element('h2', 'Table of contents'), list);
  if (settings.toc) main.append(toc);
  let afterQuestion = false;
  for (const [index, message] of turns.entries()) {
    const question = message.role === 'user' ? questionLabel(message.fragment) : '';
    const section = turn(message, index, settings, meta, question, afterQuestion);
    if (question && settings.toc) {
      afterQuestion = true;
      const item = element('li');
      item.append(anchor(question, '#' + section.id));
      list.append(item);
    } else if (question) {
      afterQuestion = true;
    }
    main.append(section);
    if ((index + 1) % 16 === 0) {
      status.textContent = 'Rendered ' + (index + 1) + ' of ' + turns.length + ' messages…';
      await pause();
    }
  }
  if (!list.childElementCount) toc.remove();
  for (const canvas of canvases) {
    const section = element('section', '', 'canvas-document');
    renderContent(canvas.fragment, settings.theme);
    section.append(element('h2', canvas.title), canvas.fragment);
    main.append(section);
  }
  if (settings.sources && sources.size) {
    const appendix = element('section', '', 'sources');
    const links = element('ol');
    for (const [url, label] of sources) {
      const li = element('li');
      li.append(anchor(label === url ? url : label + ' — ' + url, url));
      links.append(li);
    }
    appendix.append(element('h2', 'Sources & Links'), links);
    main.append(appendix);
  }
}

async function waitForAssets() {
  let failures = 0;
  let timer;
  const timeout = new Promise(resolve => { timer = setTimeout(resolve, 15_000); });
  try {
    const images = [...main.querySelectorAll('img')];
    await Promise.race([Promise.all([
      document.fonts.ready, ...images.map(image => image.decode().catch(() => {}))
    ]), timeout]);
    for (const image of images) {
      if (image.complete && image.naturalWidth) continue;
      image.replaceWith(element('span', '[Image unavailable: ' + (image.alt || 'Image') + ']'));
      failures++;
    }
    return failures;
  } finally {
    clearTimeout(timer);
  }
}

async function localText(path) {
  const response = await fetch(chrome.runtime.getURL(path));
  if (!response.ok) throw new Error('A bundled export style could not be loaded.');
  return response.text();
}

async function downloadHtml(title, pageCss) {
  const [printCss, messageCss, katexCss, fontCss] = await Promise.all([
    localText('src/print.css'), localText('src/message.css'), localText('vendor/katex.min.css'), localText('vendor/fonts.css')
  ]);
  const bundledCss = katexCss + '\n' + fontCss;
  const fonts = new Map();
  for (const match of bundledCss.matchAll(/url\((fonts\/[^)]+)\)/g)) fonts.set(match[1], null);
  await Promise.all([...fonts.keys()].map(async path => {
    const response = await fetch(chrome.runtime.getURL('vendor/' + path));
    if (!response.ok) throw new Error('A bundled math font could not be loaded.');
    fonts.set(path, 'data:font/woff2;base64,' + encode(new Uint8Array(await response.arrayBuffer())));
  }));
  const doc = document.implementation.createHTMLDocument(title);
  doc.documentElement.lang = 'en';
  const charset = doc.createElement('meta');
  charset.setAttribute('charset', 'utf-8');
  const viewport = doc.createElement('meta');
  viewport.name = 'viewport';
  viewport.content = 'width=device-width, initial-scale=1';
  const policy = doc.createElement('meta');
  policy.httpEquiv = 'Content-Security-Policy';
  policy.content = "default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'";
  const style = doc.createElement('style');
  style.textContent = printCss + '\n' + messageCss + '\n'
    + bundledCss.replace(/url\((fonts\/[^)]+)\)/g, (_, path) => 'url(' + fonts.get(path) + ')')
    + '\n' + pageCss;
  doc.head.prepend(charset, viewport, policy, style);
  doc.body.append(doc.importNode(main, true));
  downloadFile('<!doctype html>\n' + doc.documentElement.outerHTML, 'text/html;charset=utf-8', title, 'html');
}

async function initialize() {
  const id = location.hash.slice(1);
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error('Open a ChatGPT conversation and start an export first.');
  const {conversation, settings: saved, format} = await readExport(id);
  const settings = normalizeSettings(saved);
  const {meta, unavailable} = conversation;
  document.title = meta.title;
  Object.assign(main.dataset, {theme: settings.theme, paper: settings.paper, font: settings.fontFamily});
  const pageCss = pageStyle(meta, settings);
  const {turns, canvases, sources} = await prepare(conversation);
  if (format === 'md') {
    downloadFile(makeMarkdown(meta, turns, canvases, sources, settings, formatDate),
      'text/markdown;charset=utf-8', meta.title, 'md');
  }
  await render(meta, settings, turns, canvases, sources);
  const failures = unavailable + await waitForAssets();
  main.removeAttribute('aria-busy');
  print.disabled = false;
  const warning = failures ? ' ' + failures + (failures === 1 ? ' image was' : ' images were') + ' unavailable.' : '';
  if (format === 'html') {
    await downloadHtml(meta.title, pageCss);
    status.textContent = 'HTML download started.' + warning;
  } else if (format === 'md') {
    status.textContent = 'Markdown download started.' + warning;
  } else {
    fixLinks.hidden = !main.querySelector('.toc a');
    status.textContent = 'Choose Save as PDF in the print dialog.' + warning;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    window.print();
  }
}

fixLinks.addEventListener('click', () => savedPdf.click());
savedPdf.addEventListener('change', async () => {
  const [file] = savedPdf.files;
  savedPdf.value = '';
  if (!file || fixLinks.disabled) return;
  fixLinks.disabled = true;
  status.textContent = 'Updating the contents links…';
  try {
    const {makeDirectContentsLinks} = await import('./pdf-links.js');
    const result = await makeDirectContentsLinks(await file.arrayBuffer());
    if (!result) {
      status.textContent = 'No contents links to update. Select a copy saved from ChatPDF Pro with Table of contents on.';
      return;
    }
    const name = file.name.replace(/\.pdf$/i, '').slice(0, 92) + ' - Drive';
    downloadFile(result.pdf, 'application/pdf', name, 'pdf');
    status.textContent = `Updated ${result.count} contents ${result.count === 1 ? 'link' : 'links'}. Open the new “- Drive” PDF in Google Drive.`;
  } catch {
    status.textContent = 'Could not update this file. Choose an unlocked PDF saved from ChatPDF Pro.';
  } finally {
    fixLinks.disabled = false;
  }
});
print.addEventListener('click', () => window.print());
initialize().catch(error => {
  console.error(error);
  main.removeAttribute('aria-busy');
  status.textContent = error.message || 'The export could not be rendered. Try exporting the chat again.';
});
