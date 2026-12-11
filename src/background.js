import {chatUrl, externalImages, getSettings, isProviderHost, openChatError} from './common.js';
import {deleteExport, encode, pruneExports, saveExport, startSession} from './store.js';

const menu = 'chatpdf-export';
const assets = ['vendor/purify.min.js', 'src/selectors.js', 'src/sanitize.js', 'src/media.js', 'src/content.js'];
const sites = ['https://chatgpt.com/*', 'https://chat.openai.com/*'];
const chatOrigins = new Set(sites.map(site => new URL(site).origin));
const jobs = new Map();
let initialization;

function ready() {
  initialization ??= startSession().catch(error => {
    initialization = undefined;
    throw error;
  });
  return initialization;
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: menu, title: 'Export this chat to PDF', contexts: ['page', 'selection', 'link', 'image'],
      documentUrlPatterns: sites
    }, () => void chrome.runtime.lastError);
  });
  ready().catch(console.error);
});
chrome.runtime.onStartup.addListener(() => ready().catch(console.error));

function report(tabId, text, badge = '') {
  if (!Number.isInteger(tabId)) return;
  chrome.action.setBadgeText({tabId, text: badge}).catch(() => {});
  chrome.action.setTitle({tabId, title: text}).catch(() => {});
  if (badge) chrome.action.setBadgeBackgroundColor({tabId, color: badge === '!' ? '#a5243d' : '#3057d5'}).catch(() => {});
  chrome.runtime.sendMessage({kind: 'job-status', tabId, text, failed: badge === '!'}).catch(() => {});
}

function requireChat(tab) {
  const url = chatUrl(tab?.url);
  if (!url || !Number.isInteger(tab.id)) throw new Error(openChatError);
  return url;
}

async function run(tab, format, selected, selectionToken) {
  const url = requireChat(tab);
  if (jobs.has(tab.id)) throw new Error('An export is already running for this chat.');
  const listOnly = format === 'list';
  const job = {token: crypto.randomUUID(), chunks: [], external: false, format};
  jobs.set(tab.id, job);
  report(tab.id, listOnly ? 'Finding messages…' : selected ? 'Preparing selected messages…' : 'Reading the conversation…', '…');
  try {
    await ready();
    await pruneExports();
    const settings = await getSettings();
    job.external = await chrome.permissions.contains({origins: [externalImages]});
    const [{documentId}] = await chrome.scripting.executeScript({
      target: {tabId: tab.id}, files: assets
    });
    job.documentId = documentId;
    const reply = await chrome.tabs.sendMessage(tab.id, {
      kind: 'capture-chat', token: job.token, url, listOnly, selected, selectionToken,
      hideUser: settings.hideUser, external: job.external
    }, {documentId});
    if (!reply || reply.error) throw new Error(reply?.error || 'The chat closed during export.');
    if (listOnly) {
      report(tab.id, 'ChatPDF Pro');
      return reply.result;
    }
    if (!reply.result?.complete || !job.chunks.length) throw new Error('The conversation could not be saved for export.');
    report(tab.id, 'Preparing the export…', '…');
    await saveExport(job.token, job.chunks.join(''), settings, format);
    try {
      const opened = await chrome.tabs.create({
        windowId: tab.windowId, openerTabId: tab.id, url: chrome.runtime.getURL('src/print.html#' + job.token)
      });
      if (opened.id != null) await chrome.storage.session.set({['preview:' + opened.id]: job.token});
    } catch (error) {
      await deleteExport(job.token);
      throw error;
    }
    report(tab.id, 'ChatPDF Pro');
    return {opened: true};
  } catch (error) {
    const text = /(?:message port closed|receiving end does not exist|cannot access contents|no tab with id)/i.test(error.message)
      ? 'The conversation was closed or reloaded. Reopen it and try again.' : error.message;
    report(tab.id, text, '!');
    throw new Error(text);
  } finally {
    jobs.delete(tab.id);
  }
}

function direct(tab) {
  run(tab, 'pdf').catch(error => {
    report(tab?.id, error.message, '!');
    if (Number.isInteger(tab?.id)) {
      chrome.tabs.sendMessage(tab.id, {kind: 'show-export-error', text: error.message}).catch(() => {});
    }
  });
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === menu) direct(tab);
});
chrome.commands.onCommand.addListener((command, tab) => {
  if (command !== 'export-pdf') return;
  if (tab?.id != null) direct(tab);
  else chrome.tabs.query({active: true, currentWindow: true}).then(([active]) => direct(active));
});

chrome.tabs.onRemoved.addListener(async tabId => {
  const key = 'preview:' + tabId;
  const id = (await chrome.storage.session.get(key))[key];
  if (id) {
    await chrome.storage.session.remove(key);
    await deleteExport(id);
  }
});

async function fetchImage(raw, job) {
  const url = new URL(raw);
  const provider = isProviderHost(url.hostname);
  if (url.protocol !== 'https:' || url.username || url.password || (!provider && !job.external)) return {};
  const response = await fetch(url.href, {
    credentials: provider ? 'include' : 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(10_000)
  });
  const type = response.headers.get('Content-Type')?.split(';')[0].toLowerCase();
  if (!response.ok || !/^image\/(?:png|jpeg|gif|webp|avif|bmp|x-icon|vnd\.microsoft\.icon|svg\+xml)$/i.test(type || '')) return {};
  const reader = response.body?.getReader();
  if (!reader) return {};
  const capacity = 16 * 1024 * 1024;
  const pieces = [];
  let size = 0;
  try {
    while (true) {
      const {value, done} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > capacity) return {};
      pieces.push(value);
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const part of pieces) {
    bytes.set(part, offset);
    offset += part.byteLength;
  }
  return {data: 'data:' + type + ';base64,' + encode(bytes)};
}

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== chrome.runtime.id || !message) return;
  const tabId = sender.tab?.id;
  const fromChat = sender.frameId === 0 && chatOrigins.has(sender.origin);
  const job = jobs.get(tabId);
  // Chrome can still report the homepage URL for scripts after ChatGPT routes to a new chat.
  if (fromChat && job?.documentId && sender.documentId === job.documentId && message.token === job.token) {
    if (message.kind === 'capture-progress') report(tabId, message.text, '…');
    if (message.kind === 'capture-chunk' && typeof message.chunk === 'string'
        && message.chunk.length <= 256 * 1024 && job.format !== 'list') {
      job.chunks.push(message.chunk);
      respond({ok: true});
      return;
    }
    if (message.kind === 'fetch-image') {
      fetchImage(message.url, job).then(respond, () => respond({}));
      return true;
    }
  }
  if (message.kind === 'floating-export' && fromChat) {
    chrome.tabs.get(tabId).then(tab => run(tab, 'pdf')).then(respond, error => respond({error: error.message}));
    return true;
  }
  if (sender.url !== chrome.runtime.getURL('src/popup.html') || message.kind !== 'start-export') return;
  if (!['pdf', 'md', 'html', 'list'].includes(message.format)) return;
  chrome.tabs.get(message.tabId).then(tab => {
    if (message.selected && message.selectionUrl !== requireChat(tab)) {
      throw new Error('The conversation changed. Reopen message selection in the intended chat.');
    }
    return run(tab, message.format, message.selected, message.selectionToken);
  })
    .then(result => respond({result}), error => respond({error: error.message}));
  return true;
});
