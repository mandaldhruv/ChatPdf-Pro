import {getSettings} from './common.js';

export async function bindSettings(form, onChange, onError) {
  const settings = await getSettings();
  const pageBreaks = form.elements.namedItem('newPagePerQuestion');
  function populate() {
    for (const control of form.elements) {
      if (!Object.hasOwn(settings, control.name)) continue;
      if (control.type === 'checkbox') control.checked = settings[control.name];
      else control.value = settings[control.name];
    }
    if (pageBreaks) pageBreaks.disabled = settings.hideUser;
  }
  populate();
  let saving = Promise.resolve();
  form.addEventListener('change', ({target}) => {
    if (!Object.hasOwn(settings, target.name)) return;
    const value = target.type === 'checkbox' ? target.checked
      : target.name === 'fontSize' ? Number(target.value) : target.value;
    settings[target.name] = value;
    if (target.name === 'hideUser' && pageBreaks) pageBreaks.disabled = value;
    saving = saving.catch(() => {}).then(() => chrome.storage.sync.set({[target.name]: value}));
    saving.then(() => onChange?.(settings), onError);
  });
  async function refresh() {
    const pending = saving;
    await pending;
    const latest = await getSettings();
    if (pending !== saving) return;
    Object.assign(settings, latest);
    populate();
  }
  return {settings, waitForSave: () => saving, refresh};
}
