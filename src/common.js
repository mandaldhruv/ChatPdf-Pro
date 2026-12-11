export const defaults = Object.freeze({
  theme: 'light',
  paper: 'A4',
  fontSize: 11,
  fontFamily: 'sans',
  timestamps: false,
  sources: true,
  toc: true,
  cover: true,
  hideUser: false,
  newPagePerQuestion: false,
  floating: false
});

export const externalImages = 'https://*/*';

export function normalizeSettings(values = {}) {
  const settings = {...defaults};
  for (const key of Object.keys(settings)) {
    if (typeof settings[key] === 'boolean' && typeof values[key] === 'boolean') {
      settings[key] = values[key];
    }
  }
  if (['light', 'dark', 'saver'].includes(values.theme)) settings.theme = values.theme;
  if (['A4', 'Letter'].includes(values.paper)) settings.paper = values.paper;
  if (['sans', 'serif', 'mono'].includes(values.fontFamily)) settings.fontFamily = values.fontFamily;
  if (Number.isInteger(values.fontSize) && values.fontSize >= 9 && values.fontSize <= 16) {
    settings.fontSize = values.fontSize;
  }
  return settings;
}

export async function getSettings() {
  return normalizeSettings(await chrome.storage.sync.get(Object.keys(defaults)));
}

export function chatUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && ['chatgpt.com', 'chat.openai.com'].includes(url.hostname)
        && /^\/(?:c|share)\/[^/]+\/?$/.test(url.pathname)) {
      return url.origin + url.pathname.replace(/\/$/, '');
    }
  } catch {}
  return '';
}

export const openChatError = 'Open a ChatGPT conversation first, then try again.';

export function isProviderHost(hostname) {
  return hostname === 'chatgpt.com' || hostname === 'chat.openai.com'
    || hostname === 'oaiusercontent.com' || hostname.endsWith('.oaiusercontent.com');
}

export function formatDate(value, includeTime = false) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return '';
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium', ...(includeTime ? {timeStyle: 'short'} : {})
  }).format(date);
}

export function downloadFile(contents, type, title, extension) {
  const reserved = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i;
  let name = title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').trim().slice(0, 100)
    .replace(/[. ]+$/, '') || 'ChatGPT conversation';
  if (reserved.test(name)) name = '_' + name;
  const url = URL.createObjectURL(new Blob([contents], {type}));
  const link = document.createElement('a');
  link.href = url;
  link.download = name + '.' + extension;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
