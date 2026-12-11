import {getSettings} from './common.js';

export async function bindSettings(form, onChange, onError) {
  const settings = await getSettings();
  for (const control of form.elements) {
    if (!Object.hasOwn(settings, control.name)) continue;
    if (control.type === 'checkbox') control.checked = settings[control.name];
    else control.value = settings[control.name];
  }
  const pageBreaks = form.elements.namedItem('newPagePerQuestion');
  if (pageBreaks) pageBreaks.disabled = settings.hideUser;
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
  return {settings, waitForSave: () => saving};
}
