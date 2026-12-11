import {chatUrl, openChatError} from './common.js';
import {bindSettings} from './controls.js';

const $ = id => document.getElementById(id);
const status = $('status');
const buttons = [...document.querySelectorAll('[data-format]')];
const selection = $('selection');
const list = $('messages');
let tab;
let controls;
let busy = false;
let selected = null;
let selectionToken;
let items = [];

function say(text, state = 'idle') {
  status.textContent = text;
  status.dataset.state = state;
}

function selectedKeys() {
  if (!selected) return null;
  return items.filter(item => selected.has(item.key) && (!controls.settings.hideUser || item.role !== 'user'))
    .map(item => item.key);
}

function refresh() {
  $('progress').hidden = !busy;
  const keys = selectedKeys();
  for (const button of buttons) button.disabled = busy || !chatUrl(tab?.url) || keys?.length === 0;
  $('select-all').disabled = $('select-none').disabled = busy || !items.length;
  const total = controls.settings.hideUser ? items.filter(item => item.role !== 'user').length : items.length;
  const count = keys ? keys.length + ' of ' + total : '';
  $('count').textContent = count;
  $('selection-count').textContent = count ? count + ' selected' : '';
  for (const input of list.querySelectorAll('input')) {
    input.checked = selected.has(input.value);
    input.disabled = busy || (controls.settings.hideUser && input.dataset.role === 'user');
  }
}

async function request(format) {
  const response = await chrome.runtime.sendMessage({
    kind: 'start-export', tabId: tab.id, format, selectionToken, selectionUrl: chatUrl(tab.url),
    selected: format === 'list' ? null : selectedKeys()
  });
  if (!response?.result) throw new Error(response?.error || 'The export session ended. Try again.');
  return response.result;
}

async function loadMessages() {
  if (!selection.open || items.length || busy || !chatUrl(tab?.url)) return;
  busy = true;
  refresh();
  $('selection-status').textContent = 'Reading the conversation…';
  say('Finding messages…', 'busy');
  try {
    const result = await request('list');
    selectionToken = result.selectionToken;
    items = result.items;
    selected = new Set(items.map(item => item.key));
    const fragment = document.createDocumentFragment();
    for (const item of items) {
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.value = item.key;
      checkbox.dataset.role = item.role;
      const text = document.createElement('span');
      const speaker = document.createElement('strong');
      speaker.textContent = item.role === 'user' ? 'You' : 'ChatGPT';
      const snippet = item.snippet || 'Image or attachment';
      const excerpt = snippet.length >= 110 ? snippet.replace(/\s+\S*$/, '') + '…' : snippet;
      text.append(speaker, ' ' + excerpt);
      label.append(checkbox, text);
      fragment.append(label);
    }
    list.replaceChildren(fragment);
    $('selection-status').textContent = '';
    say('Choose a format to export.');
  } catch (error) {
    $('selection-status').textContent = error.message;
    say(error.message, 'error');
  } finally {
    busy = false;
    refresh();
  }
}

async function exportChat(format) {
  if (busy) return;
  busy = true;
  refresh();
  say(selected ? 'Preparing selected messages…' : 'Reading the conversation…', 'busy');
  try {
    await controls.waitForSave();
    await request(format);
    say('Opened your export.', 'success');
  } catch (error) {
    say(error.message, 'error');
  } finally {
    busy = false;
    refresh();
  }
}

function closePicker() {
  selection.open = false;
  selection.querySelector('summary').focus();
}
$('close-picker').addEventListener('click', closePicker);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && selection.open) {
    event.preventDefault();
    closePicker();
  }
});
selection.addEventListener('toggle', () => {
  if (!selection.open) return;
  $('close-picker').focus({preventScroll: true});
  loadMessages();
});
list.addEventListener('change', ({target}) => {
  if (target.checked) selected.add(target.value);
  else selected.delete(target.value);
  refresh();
});
$('select-all').addEventListener('click', () => { selected = new Set(items.map(item => item.key)); refresh(); });
$('select-none').addEventListener('click', () => { selected.clear(); refresh(); });
$('options').addEventListener('click', () => chrome.runtime.openOptionsPage());
for (const button of buttons) button.addEventListener('click', () => exportChat(button.dataset.format));
chrome.runtime.onMessage.addListener((event, sender) => {
  if (sender.id === chrome.runtime.id && event.kind === 'job-status'
      && event.tabId === tab?.id && busy && event.text !== 'ChatPDF Pro') {
    say(event.text, event.failed ? 'error' : 'busy');
  }
});

async function initialize() {
  controls = await bindSettings($('settings'), refresh, error => say(error.message, 'error'));
  [tab] = await chrome.tabs.query({active: true, currentWindow: true});
  const supported = Boolean(chatUrl(tab?.url));
  selection.hidden = !supported;
  say(supported ? 'Choose a format to export.' : openChatError, supported ? 'idle' : 'error');
  refresh();
}

initialize().catch(error => say(error.message, 'error'));
