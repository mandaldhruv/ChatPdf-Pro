import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync} from 'node:fs';
import {mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {resolve, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {Resvg} from '@resvg/resvg-js';
import {PDFArray, PDFDict, PDFDocument, PDFName} from 'pdf-lib';
import {sharedChat, virtualChat, modernSharedChat, modernKeyedChat, delayedRepliesChat, missingReplyChat, generatedImageChat, fence} from './fixtures.mjs';
import {chatUrl, normalizeSettings} from '../src/common.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(root, process.env.CHATPDF_TEST_EXTENSION || 'dist');
const results = resolve(root, 'test-results', process.env.CHATPDF_TEST_OUTPUT || '.');
const workspaceBrowser = resolve(root, '.browser-cache');
if (!process.env.PLAYWRIGHT_BROWSERS_PATH && existsSync(workspaceBrowser)) {
  process.env.PLAYWRIGHT_BROWSERS_PATH = workspaceBrowser;
}
const {chromium} = await import('playwright');

test('supported routes and setting validation', () => {
  assert.equal(chatUrl('https://chatgpt.com/share/example/?utm_source=test#x'), 'https://chatgpt.com/share/example');
  assert.equal(chatUrl('https://chat.openai.com/c/example'), 'https://chat.openai.com/c/example');
  assert.equal(chatUrl('https://not-chatgpt.com/c/example'), '');
  assert.equal(chatUrl('https://chatgpt.com/'), '');
  assert.equal(chatUrl('https://chatgpt.com/c/example/edit'), '');
  assert.equal(normalizeSettings({fontSize: 40, paper: 'USA', theme: 'saver'}).fontSize, 11);
  assert.equal(normalizeSettings({theme: 'saver'}).theme, 'saver');
});

test('unpacked Chrome extension exports shared, selected, and virtualized chats', {timeout: 180_000}, async () => {
  await mkdir(results, {recursive: true});
  const profile = await mkdtemp(resolve(results, 'profile-'));
  let context;
  try {
    context = await chromium.launchPersistentContext(profile, {
      channel: 'chromium', headless: true, viewport: {width: 1280, height: 800},
      acceptDownloads: true,
      args: ['--disable-extensions-except=' + dist, '--load-extension=' + dist]
    });
    await context.addInitScript(() => {
      if (location.protocol === 'chrome-extension:' && location.pathname === '/src/print.html') {
        window.print = () => { window.printInvoked = true; };
      }
    });
    const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
    const origin = new URL(worker.url()).origin === 'null'
      ? worker.url().split('/').slice(0, 3).join('/') : new URL(worker.url()).origin;
    const png = new Resvg('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="120" viewBox="0 0 320 120">'
      + '<rect width="320" height="120" rx="12" fill="#edf3ff"/>'
      + '<rect x="21" y="20" width="82" height="59" rx="5" fill="#9aaccb"/>'
      + '<path d="M105 50h78q19 0 19 19v9" stroke="#2749bd" stroke-width="4" stroke-dasharray="7 5" fill="none"/>'
      + '<ellipse cx="238" cy="79" rx="56" ry="19" fill="#588464"/>'
      + '<text x="24" y="105" fill="#172540" font-family="Segoe UI, sans-serif" font-size="14">Roof and runoff route</text></svg>')
      .render().asPng();
    let imageRequests = 0;
    await context.route('https://chatgpt.com/**', route => {
      const url = route.request().url();
      if (url.endsWith('.png')) {
        imageRequests++;
        return route.fulfill({contentType: 'image/png', body: png});
      }
      if (url.endsWith('.svg')) {
        return route.fulfill({contentType: 'image/svg+xml', body:
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 20" width="80" height="20"><path fill="#2749bd" d="M0 0h30v20H0z"/></svg>'});
      }
      const kind = new URL(url).pathname.split('/').at(-1);
      const fixture = {
        '': generatedImageChat,
        long: virtualChat,
        'modern-transcript': modernSharedChat,
        'modern-keyed': modernKeyedChat,
        'delayed-replies': delayedRepliesChat,
        'missing-reply': missingReplyChat,
        'store-fixture': sharedChat.replace(/<img src="https:\/\/images\.example\.test[^>]+>/, '')
      };
      const body = fixture[kind] || sharedChat;
      return route.fulfill({contentType: 'text/html;charset=utf-8', body});
    });
    const externalRequests = [];
    await context.route('https://images.example.test/**', route => {
      externalRequests.push(route.request().headers());
      return route.fulfill({contentType: 'image/png', body: png, headers: {'access-control-allow-origin': '*'}});
    });
    await worker.evaluate(() => chrome.storage.sync.set({floating: true, timestamps: true}));
    const chat = context.pages()[0];
    await chat.goto('https://chatgpt.com/share/garden-fixture');
    await chat.locator('#chatpdf-export-button').waitFor();
    const pageImageRequests = externalRequests.length;
    assert.equal(await worker.evaluate(async () => (await chrome.commands.getAll()).some(command =>
      command.name === 'export-pdf')), true);
    const openPreview = async action => {
      const pending = context.waitForEvent('page', {timeout: 100_000});
      await action();
      const preview = await pending;
      await preview.waitForURL('**/print.html#*');
      await preview.locator('#print:enabled').waitFor({timeout: 35_000});
      return preview;
    };
    const preview = await openPreview(() => chat.locator('#chatpdf-export-button').click());
    assert.equal(await preview.title(), 'Making a neighborhood rain garden');
    assert.equal(await preview.locator('.message').count(), 4);
    assert.deepEqual(await preview.locator('.speaker').allTextContents(), ['You', 'ChatGPT', 'You', 'ChatGPT']);
    assert.deepEqual(await preview.locator('.turn-title').evaluateAll(labels =>
      labels.slice(0, 2).map(label => getComputedStyle(label).backgroundColor)),
    ['rgb(48, 79, 165)', 'rgb(23, 97, 79)']);
    assert.deepEqual(await preview.locator('.message-body').evaluateAll(parts =>
      parts.slice(0, 2).map(part => getComputedStyle(part).fontWeight)), ['650', '400']);
    assert.deepEqual(await preview.locator('.message, .message-body').evaluateAll(parts =>
      [...new Set(parts.map(part => {
        const {backgroundColor, borderTopWidth} = getComputedStyle(part);
        return `${backgroundColor} / ${borderTopWidth}`;
      }))]), ['rgba(0, 0, 0, 0) / 0px']);
    assert.equal(await preview.locator('.toc a').count(), 2);
    assert.equal(await preview.locator('a[href="#message-1"]').count(), 1);
    assert.equal(await preview.locator('.message time').count(), 1);
    assert.equal(await preview.locator('.katex').count(), 1);
    assert.equal(await preview.locator('.hljs-built_in').first().textContent(), 'print');
    assert.equal(await preview.locator('.message table thead').count(), 1);
    assert.equal(await preview.locator('a[href^="#cpdf-note-"]').count(), 1);
    assert.match(await preview.locator('.message-notes').first().textContent(), /site-notes\.pdf/);
    assert.match(await preview.locator('.message-notes').nth(1).textContent(), /Footnote on/);
    assert.match(await preview.locator('.canvas-document').textContent(), /Confirm the overflow route/);
    assert.equal(await preview.locator('svg[aria-label="Linked SVG chart"] path[fill="#2749bd"]').count(), 1);
    assert.equal(await preview.locator('svg[aria-label="Garden cross section"] g[clip-path^="url(#cpdf-svg-"]').count(), 1);
    assert.equal(await preview.locator('img[src^="data:image/png;base64,"]').count(), 3);
    assert.equal(imageRequests >= 4, true);
    assert.equal(externalRequests.length, pageImageRequests, 'export does not fetch external images without permission');
    assert.match(await preview.locator('#status').textContent(), /1 image was unavailable/);
    await preview.waitForFunction(() => window.printInvoked === true);
    const pdf = await preview.pdf({path: resolve(results, 'garden-a4.pdf'), preferCSSPageSize: true,
      printBackground: true, tagged: true, outline: true});
    const a4 = pdf.toString('latin1').match(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/);
    assert.ok(a4 && Math.abs(Number(a4[1]) - 595.28) < 1 && Math.abs(Number(a4[2]) - 841.89) < 1);
    assert.match(pdf.toString('latin1'), /\/Outlines/);
    assert.match(pdf.toString('latin1'), /\/StructTreeRoot/);
    assert.match(pdf.toString('latin1'), /\/Subtype \/Link/);
    const original = await PDFDocument.load(pdf, {updateMetadata: false});
    const saveCopy = preview.waitForEvent('download');
    const chooseSavedPdf = preview.waitForEvent('filechooser');
    await preview.getByRole('button', {name: 'Fix PDF links for Drive'}).click();
    await (await chooseSavedPdf).setFiles(resolve(results, 'garden-a4.pdf'));
    const copy = await saveCopy;
    assert.equal(copy.suggestedFilename(), 'garden-a4 - Drive.pdf');
    const drivePath = resolve(results, 'garden-a4-drive.pdf');
    await copy.saveAs(drivePath);
    const direct = await PDFDocument.load(await readFile(drivePath), {updateMetadata: false});
    assert.equal(direct.getPageCount(), original.getPageCount());
    assert.equal(direct.getTitle(), original.getTitle());
    const key = name => PDFName.of(name);
    const links = document => document.getPages().flatMap(page => {
      const annotations = page.node.Annots();
      return (annotations?.asArray() || []).map(ref => document.context.lookup(ref));
    }).filter(item => item instanceof PDFDict && item.get(key('Subtype')) === key('Link'));
    const originalLinks = links(original);
    const convertedLinks = links(direct);
    assert.equal(convertedLinks.length, originalLinks.length);
    let convertedCount = 0;
    for (const [index, annotation] of originalLinks.entries()) {
      const before = annotation.get(key('Dest'));
      const after = convertedLinks[index].get(key('Dest'));
      if (before instanceof PDFName && /^message-\d+$/.test(before.decodeText())) {
        assert.ok(after instanceof PDFArray);
        assert.equal(after.toString(), original.catalog.lookup(key('Dests'), PDFDict).lookup(before).toString());
        convertedCount++;
      } else {
        assert.equal(after?.toString(), before?.toString());
        assert.equal(convertedLinks[index].get(key('A'))?.toString(), annotation.get(key('A'))?.toString());
      }
    }
    assert.equal(convertedCount, 2);
    await preview.close();

    // ChatGPT creates the conversation URL without replacing the original homepage document.
    await chat.goto('https://chatgpt.com/');
    // The fixture assigns the blob URL asynchronously after canvas.toBlob().
    await chat.locator('img[src^="blob:"]').evaluate(image => image.decode());
    await chat.evaluate(() => history.pushState({}, '', '/c/generated-image'));
    const imagePopup = await context.newPage();
    await imagePopup.addInitScript(() => {
      const query = chrome.tabs?.query;
      if (query) chrome.tabs.query = () => query.call(chrome.tabs, {url: 'https://chatgpt.com/c/generated-image'});
    });
    await imagePopup.goto(origin + '/src/popup.html');
    await imagePopup.locator('#pdf:enabled').waitFor();
    await imagePopup.locator('#selection summary').click();
    await imagePopup.locator('#messages input').nth(1).waitFor();
    const generated = await Promise.race([
      openPreview(() => imagePopup.locator('#pdf').click()),
      imagePopup.locator('#status[data-state="error"]').waitFor().then(async () => {
        throw new Error(await imagePopup.locator('#status').textContent());
      })
    ]);
    const generatedImage = generated.locator('.message.assistant img[alt="Generated image 1"]');
    assert.equal(await generatedImage.evaluate(image => image.naturalWidth), 640);
    assert.ok((await generatedImage.getAttribute('src')).length > 256 * 1024);
    assert.match(await imagePopup.locator('#messages label').last().textContent(), /Generated image 1/);
    assert.doesNotMatch(await generated.locator('.message.assistant').innerText(), /Edit|unavailable/i);
    const generatedPdf = await generated.pdf({preferCSSPageSize: true, printBackground: true});
    assert.match(generatedPdf.toString('latin1'), /\/Subtype \/Image/);
    await generated.close();
    await imagePopup.close();

    await chat.goto('https://chatgpt.com/share/store-fixture');
    const storePreview = await openPreview(() => chat.locator('#chatpdf-export-button').click());
    await storePreview.locator('.message.user').first().evaluate(node => window.scrollTo(0, node.offsetTop - 74));
    await storePreview.screenshot({path: resolve(results, 'preview-light-1280x800.png')});
    await storePreview.close();
    await chat.goto('https://chatgpt.com/share/garden-fixture');

    // Open the action page as a normal extension tab. Its controls still use the real extension APIs.
    await chat.bringToFront();
    const popup = await context.newPage();
    await popup.addInitScript(() => {
      const query = chrome.tabs?.query;
      if (query) chrome.tabs.query = () => query.call(chrome.tabs, {url: 'https://chatgpt.com/share/*'});
    });
    await popup.goto(origin + '/src/popup.html');
    await popup.locator('#pdf:enabled').waitFor();
    await popup.setViewportSize({width: 456, height: 520});
    await popup.screenshot({path: resolve(results, 'popup-light.png')});
    await popup.emulateMedia({colorScheme: 'dark', reducedMotion: 'reduce'});
    await popup.screenshot({path: resolve(results, 'popup-dark.png')});
    assert.equal(await popup.locator('body').evaluate(node => getComputedStyle(node).colorScheme), 'dark');
    await popup.setViewportSize({width: 260, height: 680});
    assert.equal(await popup.evaluate(() => document.documentElement.scrollWidth), 260);
    const narrowSelects = await popup.locator('.settings-grid select').evaluateAll(elements =>
      elements.map(node => ({width: node.offsetWidth, height: node.offsetHeight, top: node.offsetTop})));
    assert.equal(new Set(narrowSelects.map(select => select.top)).size, 3);
    assert.ok(narrowSelects.every(select => select.width >= 119 && select.height >= 42));
    const coverToggle = popup.getByRole('checkbox', {name: 'Cover page', exact: true});
    const tocToggle = popup.getByRole('checkbox', {name: 'Table of contents', exact: true});
    const pageToggle = popup.getByRole('checkbox', {name: 'Start each question on a new page'});
    assert.equal(await pageToggle.isChecked(), false);
    for (const [cover, toc] of [[false, true], [false, false], [true, false], [true, true]]) {
      await pageToggle.setChecked(!cover);
      await coverToggle.setChecked(cover);
      await tocToggle.setChecked(toc);
      const sections = await openPreview(() => popup.locator('#pdf').click());
      assert.equal(await sections.locator('.cover').count(), Number(cover));
      assert.equal(await sections.locator('.toc').count(), Number(toc));
      assert.equal(await sections.locator('.message').count(), 4);
      await sections.emulateMedia({media: 'print'});
      const breaks = await sections.locator('.message').evaluateAll(nodes =>
        nodes.map(node => getComputedStyle(node).breakBefore));
      assert.deepEqual(breaks, [!cover && toc ? 'page' : 'auto', 'auto', !cover ? 'page' : 'auto', 'auto']);
      if (!cover && toc) {
        const link = sections.locator('.toc a').first();
        assert.equal(await link.getAttribute('href'), '#message-1');
        await link.click();
        await sections.waitForFunction(() => location.hash === '#message-1');
        assert.match(await sections.locator('#message-1').innerText(), /How large should a rain garden be/);
        await sections.pdf({path: resolve(results, 'contents-without-cover.pdf'), preferCSSPageSize: true, printBackground: true});
      }
      await sections.close();
    }
    await popup.setViewportSize({width: 796, height: 510});
    await popup.locator('#selection summary').click();
    await popup.locator('#messages input').first().waitFor();
    assert.equal(await popup.locator('#messages input').count(), 4);
    const panel = await popup.locator('#picker').boundingBox();
    const settings = await popup.locator('#settings').boundingBox();
    assert.ok(panel.x >= settings.x + settings.width && panel.width > 400 && panel.height >= 490);
    assert.equal(await popup.locator('#selection-count').innerText(), '4 of 4 selected');
    await popup.locator('#close-picker').click();
    assert.equal(await popup.locator('#picker').isVisible(), false);
    await popup.locator('#selection summary').click();
    await popup.locator('#select-none').click();
    assert.equal(await popup.locator('#pdf').isDisabled(), true);
    await popup.locator('#messages input').nth(1).check();
    assert.equal(await popup.locator('#count').textContent(), '1 of 4');
    await popup.keyboard.press('Escape');
    assert.equal(await popup.locator('#selection summary').evaluate(node => node === document.activeElement), true);
    await popup.locator('#selection summary').click();
    assert.equal(await popup.locator('#messages input:checked').count(), 1);
    await chat.evaluate(() => {
      window.exportScrolls = 0;
      document.addEventListener('scroll', () => window.exportScrolls++, true);
    });

    const downloadFor = async (format, syntax) => {
      const pending = new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Download timed out.')), 35_000);
        context.once('page', page => page.once('download', download => {
          clearTimeout(timer);
          resolve(download);
        }));
      });
      const tab = await openPreview(() => popup.locator('[data-format="' + format + '"]').click());
      const download = await pending;
      assert.equal(download.suggestedFilename().endsWith('.' + format), true);
      assert.equal(await tab.locator('.message').count(), 1);
      const path = resolve(results, 'garden-selected.' + format);
      await download.saveAs(path);
      const contents = await readFile(path, 'utf8');
      await syntax(contents, path);
      await tab.close();
    };

    await downloadFor('md', contents => {
      assert.match(contents, new RegExp(fence + 'python'));
      assert.match(contents, /V = A \\times d/);
      assert.match(contents, /<table>/);
      assert.match(contents, /## Sources & Links/);
      assert.doesNotMatch(contents, /What should I check/);
    });
    await popup.locator('select[name="theme"]').selectOption('dark');
    await popup.locator('select[name="paper"]').selectOption('Letter');
    await downloadFor('html', async (contents, path) => {
      assert.match(contents, /data:font\/woff2;base64,/);
      assert.match(contents, /data-theme="dark"/);
      assert.doesNotMatch(contents, /<script|chrome-extension:\/\//);
      const offline = await context.newPage();
      await offline.goto(pathToFileURL(path).href);
      await offline.evaluate(() => document.fonts.ready);
      assert.equal(await offline.locator('.katex').count(), 1);
      assert.equal(await offline.locator('.turn-title').evaluate(label => getComputedStyle(label).backgroundColor),
        'rgb(137, 220, 194)');
      await offline.emulateMedia({media: 'print'});
      assert.equal(await offline.locator('html').evaluate(root => getComputedStyle(root).page), 'dark-export');
      const letter = await offline.pdf({path: resolve(results, 'garden-letter-dark.pdf'), preferCSSPageSize: true});
      assert.match(letter.toString('latin1'), /\/MediaBox \[0 0 612 792\]/);
      await offline.close();
    });
    assert.equal(await chat.evaluate(() => window.exportScrolls), 0);
    await chat.locator('[data-message-id="second"] h2').evaluate(node => { node.textContent = 'Updated answer'; });
    const updated = await openPreview(() => popup.locator('#pdf').click());
    assert.equal(await updated.locator('.message').count(), 1);
    assert.match(await updated.locator('.message-body').innerText(), /Updated answer/);
    await updated.close();
    const opening = context.waitForEvent('page');
    await popup.getByRole('button', {name: 'Options & Preview PDF'}).click();
    const options = await opening;
    await options.locator('#theme-preview[data-theme="dark"]').waitFor();
    await popup.locator('select[name="theme"]').selectOption('light');
    await options.locator('#theme-preview[data-theme="light"]').waitFor();
    assert.equal(await options.locator('select[name="theme"]').inputValue(), 'light');
    await popup.locator('select[name="theme"]').selectOption('dark');
    await options.locator('#theme-preview[data-theme="dark"]').waitFor();
    await popup.close();
    assert.equal(await options.locator('select[name="paper"]').inputValue(), 'Letter');
    assert.equal(await options.locator('#theme-preview').getAttribute('data-theme'), 'dark');
    await options.locator('select[name="fontFamily"]').selectOption('serif');
    await options.waitForFunction(() => document.getElementById('status').textContent === 'Settings saved.');
    assert.equal(await options.locator('#theme-preview').getAttribute('data-font'), 'serif');
    const optionsCover = options.getByRole('checkbox', {name: 'Cover page', exact: true});
    await optionsCover.uncheck();
    await options.locator('#preview-cover').waitFor({state: 'hidden'});
    assert.equal(await options.locator('#preview-toc').isVisible(), true);
    await optionsCover.check();
    await options.locator('#preview-cover').waitFor();
    await options.locator('[name="hideUser"]').check();
    await options.locator('#preview-user').waitFor({state: 'hidden'});
    assert.equal(await options.locator('[name="newPagePerQuestion"]').isDisabled(), true);
    await options.locator('[name="hideUser"]').uncheck();
    await options.locator('#preview-user').waitFor();
    await options.screenshot({path: resolve(results, 'options-1280x800.png')});
    await options.close();

    for (const [path, count] of [['share/modern-transcript', 2], ['share/modern-keyed', 4]]) {
      await chat.goto('https://chatgpt.com/' + path);
      const modern = await openPreview(() => chat.locator('#chatpdf-export-button').click());
      assert.equal(await modern.locator('.message').count(), count);
      const bodies = await modern.locator('.message-body').allTextContents();
      if (count === 2) {
        assert.equal(await modern.title(), 'Modern shared chat');
        assert.deepEqual(bodies, ['Explain this chart.', 'The chart shows two branches.']);
      } else {
        assert.deepEqual(bodies, ['Draw a tree.', 'Here is a tree.', 'Label the branches.', 'Left and right.']);
        assert.equal(await modern.locator('svg[aria-label="Tree diagram"] path').count(), 1);
      }
      await modern.close();
    }
    await chat.goto('https://chatgpt.com/share/delayed-replies');
    const delayed = await openPreview(() => chat.locator('#chatpdf-export-button').click());
    assert.deepEqual(await delayed.locator('.message-body').allTextContents(),
      [1, 2, 3, 4, 5].flatMap(index => ['Question ' + index, 'Complete answer ' + index]));
    assert.equal(await chat.locator('main').evaluate(node => node.scrollTop), 630);
    await delayed.close();

    await chat.goto('https://chatgpt.com/share/missing-reply');
    await chat.locator('#chatpdf-export-button').click();
    await chat.locator('#chatpdf-notice').filter({hasText: '1 ChatGPT reply did not finish loading'}).waitFor();
    assert.equal(context.pages().some(page => page.url().includes('/src/print.html#')), false);

    await chat.goto('https://chatgpt.com/share/garden-fixture');
    await worker.evaluate(() => chrome.storage.sync.set({theme: 'saver', hideUser: true, cover: false, toc: false}));
    const paperSaver = await openPreview(() => chat.locator('#chatpdf-export-button').click());
    assert.equal(await paperSaver.locator('img').first().evaluate(node => getComputedStyle(node).filter), 'grayscale(1)');
    assert.equal(await paperSaver.locator('.speaker').first().evaluate(label => getComputedStyle(label).color),
      'rgb(0, 0, 0)');
    const fill = await paperSaver.locator('svg[aria-label="Garden cross section"] path[fill]').first()
      .evaluate(node => getComputedStyle(node).fill);
    assert.match(fill, /color\(srgb ([\d.]+) \1 \1\)/);
    await paperSaver.close();
    await chat.goto('https://chatgpt.com/c/long');
    const long = await openPreview(() => chat.locator('#chatpdf-export-button').click());
    assert.equal(await long.locator('.message').count(), 260);
    assert.match(await long.locator('.message').first().textContent(), /Fixture message 2$/);
    assert.match(await long.locator('.message').last().textContent(), /Fixture message 520$/);
    assert.equal(await long.locator('.export-document').getAttribute('data-theme'), 'saver');
    assert.equal(await long.locator('.export-document').getAttribute('data-font'), 'serif');
    assert.equal(await long.locator('.cover, .toc').count(), 0);
    assert.equal(await chat.locator('main').evaluate(node => node.scrollTop), 19550);

    const roundTrip = await long.evaluate(async () => {
      const {readExport, saveExport, deleteExport} = await import(chrome.runtime.getURL('src/store.js'));
      const id = 'spill-check';
      const sample = new Uint8Array(8 * 1024 * 1024);
      for (let offset = 0; offset < sample.length; offset += 65536) {
        crypto.getRandomValues(sample.subarray(offset, offset + 65536));
      }
      const payload = sample.toBase64();
      await saveExport(id, JSON.stringify({payload}), {}, 'pdf');
      const key = 'export:' + id;
      const record = (await chrome.storage.session.get(key))[key];
      const {conversation} = await readExport(id);
      await deleteExport(id);
      return {encrypted: Boolean(record.secret && !record.data), equal: conversation.payload === payload};
    });
    assert.deepEqual(roundTrip, {encrypted: true, equal: true});
    await long.close();
    // Only twelve turns are mounted at once. Export both ends without scrolling again.
    await worker.evaluate(() => chrome.storage.sync.set({hideUser: false}));
    const picker = await context.newPage();
    await picker.addInitScript(() => {
      const query = chrome.tabs?.query;
      if (query) chrome.tabs.query = () => query.call(chrome.tabs, {url: 'https://chatgpt.com/c/long'});
    });
    await picker.goto(origin + '/src/popup.html');
    await picker.locator('#selection summary').click();
    // A real action popup leaves the chat in front. Background tabs throttle virtual rendering.
    await chat.bringToFront();
    const choices = picker.locator('#messages input');
    await choices.nth(519).waitFor({state: 'attached', timeout: 100_000});
    await picker.locator('#select-none').click();
    await choices.first().check();
    const exportTop = (await picker.locator('#pdf').boundingBox()).y;
    await choices.last().check();
    assert.ok(await picker.locator('#messages').evaluate(list => list.scrollTop > 0));
    assert.equal((await picker.locator('#pdf').boundingBox()).y, exportTop);
    await chat.evaluate(() => {
      window.exportScrolls = 0;
      document.addEventListener('scroll', () => window.exportScrolls++, true);
    });
    const picked = await openPreview(() => picker.locator('#pdf').click());
    assert.deepEqual(await picked.locator('.message-body').allTextContents(), ['Fixture message 1', 'Fixture message 520']);
    assert.equal(await chat.evaluate(() => window.exportScrolls), 0);
    await picked.close();
    await picker.close();
    await writeFile(resolve(results, 'browser-verified.txt'), 'Chrome integration checks passed.\n');
  } finally {
    await context?.close();
    if (profile.startsWith(results + sep)) await rm(profile, {force: true, recursive: true, maxRetries: 4});
  }
});
