import {externalImages} from './common.js';
import {bindSettings} from './controls.js';

const status = document.getElementById('status');
const external = document.getElementById('external');
const permission = {origins: [externalImages]};
const showError = error => {
  status.textContent = error.message || 'Could not save that setting.';
  status.dataset.state = 'error';
};
function saved(text) {
  status.textContent = text;
  status.dataset.state = 'idle';
}
async function refreshPermission() {
  external.checked = await chrome.permissions.contains(permission);
}
function renderPreview(settings) {
  const preview = document.getElementById('theme-preview');
  preview.dataset.theme = settings.theme;
  preview.dataset.font = settings.fontFamily;
  preview.style.setProperty('--sample-size', settings.fontSize + 'pt');
  document.getElementById('preview-paper').textContent = settings.paper;
  document.getElementById('preview-cover').hidden = !settings.cover;
  document.getElementById('preview-toc').hidden = !settings.toc || settings.hideUser;
  document.getElementById('preview-user').hidden = settings.hideUser;
  document.getElementById('preview-source').hidden = !settings.sources;
  for (const time of preview.querySelectorAll('.preview-time')) time.hidden = !settings.timestamps;
}
external.addEventListener('change', async () => {
  const wanted = external.checked;
  external.disabled = true;
  try {
    if (wanted) await chrome.permissions.request(permission);
    else await chrome.permissions.remove(permission);
    await refreshPermission();
    saved(external.checked ? 'External images enabled.' : 'External images disabled.');
  } catch (error) {
    showError(error);
    await refreshPermission().catch(() => { external.checked = !wanted; });
  } finally {
    external.disabled = false;
  }
});
chrome.permissions.onAdded.addListener(() => refreshPermission().catch(showError));
chrome.permissions.onRemoved.addListener(() => refreshPermission().catch(showError));
bindSettings(document.getElementById('settings'), settings => {
  renderPreview(settings);
  saved('Settings saved.');
}, showError).then(({settings, refresh}) => {
  renderPreview(settings);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync' || !Object.keys(changes).some(key =>
      Object.hasOwn(settings, key) && settings[key] !== changes[key].newValue)) return;
    refresh().then(() => renderPreview(settings), showError);
  });
}, showError);
refreshPermission().then(() => { external.disabled = false; }, showError);
