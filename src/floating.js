(() => {
  let enabled = false;
  let button;
  let toast;
  let timer;
  function render() {
    const show = enabled && /^\/(?:c|share)\/[^/]+\/?$/.test(location.pathname);
    if (show && !button?.isConnected) {
      button = document.createElement('button');
      button.type = 'button';
      button.id = 'chatpdf-export-button';
      button.textContent = 'Export PDF';
      button.addEventListener('click', async event => {
        if (!event.isTrusted) return;
        button.disabled = true;
        button.textContent = 'Exporting…';
        try {
          const response = await chrome.runtime.sendMessage({kind: 'floating-export'});
          if (!response?.opened) notify(response?.error || 'The export session ended. Try again.');
        } catch {
          notify('Reload this chat to reconnect ChatPDF Pro.');
        } finally {
          button.disabled = false;
          button.textContent = 'Export PDF';
        }
      });
      document.body.append(button);
    } else if (!show) {
      button?.remove();
    }
  }

  function notify(text) {
    toast?.remove();
    clearTimeout(timer);
    toast = document.createElement('div');
    toast.id = 'chatpdf-notice';
    toast.setAttribute('role', 'alert');
    toast.textContent = text;
    document.body.append(toast);
    timer = setTimeout(() => toast?.remove(), 8500);
  }

  chrome.storage.sync.get('floating').then(values => {
    enabled = values.floating === true;
    render();
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes.floating) {
      enabled = changes.floating.newValue === true;
      render();
    }
  });
  navigation.addEventListener('currententrychange', render);
  chrome.runtime.onMessage.addListener((message, sender) => {
    if (sender.id === chrome.runtime.id && message?.kind === 'show-export-error') notify(message.text);
  });
})();
