const tick = String.fromCharCode(96);
const children = node => [...node.childNodes].map(markdown).join('');
const escape = text => text.replace(/[\\*_[\]<>]/g, '\\$&').replaceAll(tick, '\\' + tick);
const link = (label, href) => '[' + label + '](<' + href.replace(/[\s<>]/g, encodeURIComponent) + '>)';
const fence = text => tick.repeat(Math.max(3, ...[...text.matchAll(/[\x60]+/g)].map(match => match[0].length + 1)));

function markdown(node) {
  const markup = renderNode(node);
  return /^cpdf-note-[\w-]+$/.test(node.id || '') ? '<a id="' + node.id + '"></a>' + markup : markup;
}

function renderNode(node) {
  if (node.nodeType === Node.TEXT_NODE) return escape(node.nodeValue);
  if (node.nodeType !== Node.ELEMENT_NODE) return children(node);
  const tag = node.localName;
  if (node.hasAttribute('data-cpdf-tex')) {
    const tex = node.dataset.cpdfTex;
    return node.dataset.cpdfDisplay ? '\n\n$$\n' + tex + '\n$$\n\n' : '$' + tex + '$';
  }
  if (tag === 'pre') {
    const code = node.querySelector('code');
    const text = (code || node).textContent;
    const delimiter = fence(text);
    return '\n\n' + delimiter + (code?.dataset.cpdfLanguage || '').replace(/[^\w#+.-]/g, '-')
      + '\n' + text.replace(/\n$/, '') + '\n' + delimiter + '\n\n';
  }
  if (tag === 'code') {
    const text = node.textContent.replace(/\r?\n/g, ' ');
    const run = Math.max(0, ...[...text.matchAll(/[\x60]+/g)].map(match => match[0].length));
    const delimiter = tick.repeat(run + 1);
    const padding = /^[\x60 ]|[\x60 ]$/.test(text) ? ' ' : '';
    return delimiter + padding + text + padding + delimiter;
  }
  if (['table', 'svg', 'details'].includes(tag)) return '\n\n' + node.outerHTML + '\n\n';
  if (tag === 'img') return node.getAttribute('src') ? '!' + link(escape(node.alt), node.getAttribute('src')) : '';
  if (tag === 'br') return '  \n';
  if (tag === 'hr') return '\n\n---\n\n';
  if (tag === 'ul' || tag === 'ol') {
    const rows = [...node.children].filter(child => child.localName === 'li');
    const start = Number(node.getAttribute('start') ?? (node.hasAttribute('reversed') ? rows.length : 1));
    const items = rows.map((row, i) => {
      const number = row.getAttribute('value') ?? (start + i * (node.hasAttribute('reversed') ? -1 : 1));
      const marker = tag === 'ul' ? '- ' : number + '. ';
      return marker + children(row).trim().replace(/\n/g, '\n' + ' '.repeat(marker.length));
    });
    return '\n\n' + items.join('\n') + '\n\n';
  }
  const text = children(node);
  if (/^h[1-6]$/.test(tag)) return '\n\n' + '#'.repeat(Math.min(Number(tag[1]) + 2, 6)) + ' ' + text.trim() + '\n\n';
  if (tag === 'a' && node.hasAttribute('href')) return link(text || escape(node.getAttribute('href')), node.getAttribute('href'));
  if (['strong', 'b'].includes(tag)) return '**' + text + '**';
  if (['em', 'i'].includes(tag)) return '*' + text + '*';
  if (['s', 'del'].includes(tag)) return '~~' + text + '~~';
  if (tag === 'blockquote') return '\n\n' + text.trim().split('\n').map(line => '> ' + line).join('\n') + '\n\n';
  if (['p', 'div', 'figure', 'figcaption', 'dl'].includes(tag)) return '\n\n' + text.trim() + '\n\n';
  return text;
}

export function makeMarkdown(meta, turns, documents, sources, settings, dateString) {
  const sections = ['# ' + escape(meta.title)];
  if (settings.cover) {
    sections.push([
      meta.dateKind + ': ' + dateString(meta.date),
      'Model: ' + escape(meta.model || 'Unavailable'),
      'Source: ' + link('Open conversation', meta.url),
      'Messages: ' + turns.length
    ].join('  \n'));
  }
  const questions = turns.flatMap((turn, i) => {
    if (turn.role !== 'user') return [];
    const text = turn.fragment.textContent.trim().replace(/\s+/g, ' ').slice(0, 90)
      || 'Image or attachment';
    return [link(escape(text), '#message-' + (i + 1))];
  });
  if (settings.toc && questions.length) {
    sections.push('## Table of contents', questions.map((question, i) => (i + 1) + '. ' + question).join('\n'));
  }
  for (const [index, turn] of turns.entries()) {
    const speaker = (turn.role === 'user' ? 'You' : 'ChatGPT') + (settings.timestamps && turn.timestamp
      ? ' (' + dateString(turn.timestamp, true) + ')' : '');
    const notes = [
      ...turn.attachments.map(a => '- Attachment: ' + (a.url ? link(escape(a.name), a.url) : escape(a.name))),
      ...turn.citations.map(c => '- ' + (c.url ? link(escape(c.name), c.url) : escape(c.name))
        + (c.note ? ' — ' + escape(c.note) : ''))
    ];
    if (settings.toc && turn.role === 'user') sections.push('<a id="message-' + (index + 1) + '"></a>');
    sections.push('## ' + speaker, markdown(turn.fragment).trim());
    if (notes.length) sections.push(notes.join('\n'));
  }
  for (const doc of documents) sections.push('## ' + escape(doc.title), markdown(doc.fragment).trim());
  if (settings.sources && sources.size) {
    sections.push('## Sources & Links', [...sources].map(([url, label]) => '- ' + link(escape(label), url)).join('\n'));
  }
  return sections.filter(Boolean).join('\n\n') + '\n';
}
