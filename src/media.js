(() => {
  const s = globalThis.chatPdfSelectors;
  const safe = globalThis.chatPdfSafe;
  const all = (root, list) => [...root.querySelectorAll(list.join(','))];
  const maxImage = 16 * 1024 * 1024;
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const omittedMedia = s.omit.filter(selector => selector !== s.mediaButton).join(',');

  function preserveVector(original, copy, prefix) {
    const ids = new Map();
    const copies = [copy, ...copy.querySelectorAll('*')];
    const originals = [original, ...original.querySelectorAll('*')];
    for (let i = 0; i < copies.length; i++) {
      const node = copies[i];
      const inline = originals[i].style;
      if (node.id) {
        const id = prefix + '-' + ids.size;
        ids.set(node.id, id);
        node.id = id;
      }
      for (const name of [...safe.urlAttributes, 'stroke-width', 'opacity', 'font-size', 'text-anchor']) {
        const value = inline?.getPropertyValue(name);
        if (value && !node.hasAttribute(name)) node.setAttribute(name, value.trim());
      }
    }
    for (const node of copies) {
      for (const name of ['href', 'xlink:href', ...safe.urlAttributes]) {
        const value = node.getAttribute(name);
        const id = value?.match(/^(?:#([^\s]+)|url\(\s*['"]?#([^\s'")]+)['"]?\s*\))$/);
        const mapped = id && ids.get(id[1] || id[2]);
        if (mapped) node.setAttribute(name, id[1] ? '#' + mapped : 'url(#' + mapped + ')');
        else if (id && (id[2] || name.endsWith('href'))) node.removeAttribute(name);
      }
    }
  }

  function captureAssets(node, clone, key, readBlobs) {
    const media = [];
    const originalMedia = all(node, s.media);
    const clonedMedia = all(clone, s.media);
    for (let i = 0; i < originalMedia.length; i++) {
      const original = originalMedia[i];
      const copy = clonedMedia[i];
      if (original.closest(omittedMedia)) {
        copy.remove();
        continue;
      }
      const button = copy.closest(s.mediaButton);
      const opener = button === clone ? null : button;
      if (original.localName === 'svg') {
        const rect = original.getBoundingClientRect();
        const accessible = original.getAttribute('aria-label') || original.querySelector('title')?.textContent;
        if (rect.width <= 28 && rect.height <= 28 && !accessible) copy.remove();
        else {
          preserveVector(original, copy, 'cpdf-svg-' + key + '-' + i);
          if (opener) opener.before(copy);
        }
        continue;
      }
      const alt = original.getAttribute('alt') || original.getAttribute('aria-label')
        || (original.localName === 'canvas' ? 'Chart' : 'Image');
      let source = '';
      if (original.localName === 'canvas') {
        try {
          if (original.width * original.height <= 25_000_000) source = original.toDataURL('image/png');
        } catch {}
      } else {
        const src = original.getAttribute('src');
        const actual = src && !src.startsWith('data:') ? src : '';
        const lazy = original.getAttribute('data-src') || original.getAttribute('data-original');
        const candidate = lazy && (!original.currentSrc || original.currentSrc.startsWith('data:'))
          ? lazy : original.currentSrc || actual || src || lazy;
        if (candidate) {
          try { source = new URL(candidate, location.href).href; } catch {}
        }
      }
      const pending = readBlobs && source.startsWith('blob:') ? readImage(source, false).catch(() => '') : null;
      const fallback = original.closest(s.documentLink.join(','))?.getAttribute('href');
      const needsRefresh = original.localName === 'img' && (!source ||
        (original.loading === 'lazy' && !original.complete) ||
        (Boolean(original.getAttribute('data-src')) && !original.currentSrc));
      media.push({source, alt, fallback: safe.linkUrl(fallback, location.href), pending, needsRefresh});
      const marker = document.createElement('span');
      marker.dataset.cpdfImage = String(media.length - 1);
      if (opener) {
        opener.before(marker);
        copy.remove();
      } else {
        copy.replaceWith(marker);
      }
    }
    return media;
  }

  async function readImage(url, useCredentials) {
    const response = await fetch(url, {
      credentials: useCredentials ? 'include' : 'omit',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(10_000)
    });
    if (!response.ok) throw new Error('Image request failed.');
    const type = response.headers.get('Content-Type')?.split(';')[0].toLowerCase();
    if (!type || !(safe.rasterMime.test(type) || type === 'image/svg+xml')) throw new Error('Unsupported image format.');
    const reader = response.body?.getReader();
    if (!reader) throw new Error('Image data was empty.');
    const parts = [];
    let size = 0;
    try {
      for (;;) {
        const {done, value} = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxImage) throw new Error('Image exceeds the size limit.');
        parts.push(value);
      }
    } finally {
      await reader.cancel().catch(() => {});
    }
    return new Promise((resolve, reject) => {
      const file = new FileReader();
      file.onload = () => resolve(file.result);
      file.onerror = reject;
      file.readAsDataURL(new Blob(parts, {type}));
    });
  }

  async function imageData(image, external, token) {
    const {source, pending} = image;
    if (!source) return '';
    if (source.startsWith('data:')) {
      const vector = /^data:image\/svg\+xml(?:;charset=utf-8)?(?:;base64)?,/i.test(source);
      return source.length <= maxImage * 1.34 && (vector || safe.rasterData.test(source)) ? source : '';
    }
    if (pending) return pending;
    if (source.startsWith('blob:')) return readImage(source, false);
    const url = new URL(source);
    if (url.protocol !== 'https:' || url.username || url.password) return '';
    const provider = ['chatgpt.com', 'chat.openai.com', 'oaiusercontent.com'].includes(url.hostname)
      || url.hostname.endsWith('.oaiusercontent.com');
    if (!provider && !external) return '';
    try {
      return await readImage(url.href, provider);
    } catch {
      const result = await chrome.runtime.sendMessage({kind: 'fetch-image', token, url: url.href}).catch(() => null);
      return result?.data || '';
    }
  }

  function inlineVector(data, prefix, alt) {
    const [header, ...parts] = data.split(',');
    if (!/^data:image\/svg\+xml(?:;charset=utf-8)?(?:;base64)?$/i.test(header)) return null;
    try {
      const value = parts.join(',');
      const markup = header.endsWith(';base64') ? new TextDecoder().decode(Uint8Array.from(atob(value),
        char => char.charCodeAt(0))) : decodeURIComponent(value);
      const node = new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement;
      if (node.localName !== 'svg' || node.namespaceURI !== 'http://www.w3.org/2000/svg') return null;
      preserveVector(node, node, prefix);
      node.setAttribute('aria-label', alt);
      node.setAttribute('role', 'img');
      return safe.sanitize(node.outerHTML, location.href).querySelector('svg');
    } catch {
      return null;
    }
  }

  async function materialize(items, external, token, progress) {
    const cache = new Map();
    const jobs = [];
    let unavailable = 0;
    for (const item of items) {
      const {fragment, media} = item.capture;
      for (const marker of fragment.querySelectorAll('[data-cpdf-image]')) {
        const image = media[Number(marker.dataset.cpdfImage)];
        jobs.push({marker, image});
      }
    }
    let next = 0;
    let done = 0;
    const deadline = performance.now() + 75_000;
    async function worker() {
      while (next < jobs.length) {
        const index = next++;
        const {marker, image} = jobs[index];
        const source = image.source;
        if (source && !cache.has(source) && performance.now() < deadline) {
          cache.set(source, imageData(image, external, token).catch(() => ''));
        }
        const data = source ? await cache.get(source) : '';
        const vector = data?.startsWith('data:image/svg+xml') && inlineVector(data, 'cpdf-image-svg-' + index, image.alt);
        if (vector) {
          marker.replaceWith(vector);
        } else if (data && safe.rasterData.test(data)) {
          const img = document.createElement('img');
          img.src = data;
          img.alt = image.alt;
          marker.replaceWith(img);
        } else {
          unavailable++;
          const href = image.fallback || safe.linkUrl(source, location.href);
          const replacement = document.createElement(href && !marker.closest('a') ? 'a' : 'span');
          if (replacement.localName === 'a') replacement.href = href;
          replacement.textContent = '[Image unavailable: ' + image.alt + ']';
          marker.replaceWith(replacement);
        }
        done++;
        if (done % 8 === 0 || done === jobs.length) progress('Prepared ' + done + ' of ' + jobs.length + ' images…');
        if (done % 12 === 0) await delay(0);
      }
    }
    if (jobs.length) progress('Preparing ' + jobs.length + ' images…');
    await Promise.all(Array.from({length: Math.min(5, jobs.length)}, worker));
    const messages = [];
    for (const {key, role, timestamp, attachments, citations, capture} of items) {
      const holder = document.createElement('div');
      holder.append(capture.fragment);
      messages.push({key, role, timestamp, html: holder.innerHTML, attachments, citations});
      if (messages.length % 24 === 0) await delay(0);
    }
    return {messages, unavailable};
  }

  globalThis.chatPdfMedia = Object.freeze({captureAssets, materialize});
})();
