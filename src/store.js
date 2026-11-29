const prefix = 'export:';
const expiry = 30 * 60 * 1000;
const sessionTarget = 7 * 1024 * 1024;

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('chatpdf-temporary-exports', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('exports');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

async function disk(mode, action) {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction('exports', mode);
      const request = action(transaction.objectStore('exports'));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

export function encode(bytes) {
  const text = [];
  for (let start = 0; start < bytes.length; start += 24_576) {
    text.push(btoa(String.fromCharCode(...bytes.subarray(start, start + 24_576))));
  }
  return text.join('');
}

function decode(text) {
  return Uint8Array.from(atob(text), char => char.charCodeAt(0));
}

export async function saveExport(id, data, settings, format) {
  const stream = new Blob([data]).stream().pipeThrough(new CompressionStream('gzip'));
  const packed = await new Response(stream).arrayBuffer();
  const header = {settings, format, expires: Date.now() + expiry};
  const key = prefix + id;
  if (packed.byteLength * 1.34 + await chrome.storage.session.getBytesInUse() < sessionTarget) {
    try {
      await chrome.storage.session.set({[key]: {...header, data: encode(new Uint8Array(packed))}});
      return;
    } catch {
      // Overlapping exports can fill the session quota between the check and the write.
    }
  }
  // Large exports spill to encrypted local storage. The key disappears with the browser session.
  const secret = await crypto.subtle.generateKey({name: 'AES-GCM', length: 256}, true, ['encrypt', 'decrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt({name: 'AES-GCM', iv}, secret, packed);
  await disk('readwrite', store => store.put({iv, ciphertext}, id));
  try {
    const raw = new Uint8Array(await crypto.subtle.exportKey('raw', secret));
    await chrome.storage.session.set({[key]: {...header, secret: encode(raw)}});
  } catch (error) {
    await disk('readwrite', store => store.delete(id));
    throw error;
  }
}

export async function readExport(id) {
  const key = prefix + id;
  const entry = (await chrome.storage.session.get(key))[key];
  if (!entry || entry.expires <= Date.now()) throw new Error('This export expired. Open the chat and export it again.');
  let buffer;
  if (entry.data) {
    buffer = decode(entry.data);
  } else {
    const item = await disk('readonly', store => store.get(id));
    if (!item) throw new Error('This export is unavailable. Open the chat and export it again.');
    const secret = await crypto.subtle.importKey('raw', decode(entry.secret), 'AES-GCM', false, ['decrypt']);
    buffer = await crypto.subtle.decrypt({name: 'AES-GCM', iv: item.iv}, secret, item.ciphertext);
  }
  const stream = new Blob([buffer]).stream().pipeThrough(new DecompressionStream('gzip'));
  return {conversation: await new Response(stream).json(), settings: entry.settings, format: entry.format};
}

export async function deleteExport(id) {
  const key = prefix + id;
  const entry = (await chrome.storage.session.get(key))[key];
  await chrome.storage.session.remove(key);
  if (entry?.secret) await disk('readwrite', store => store.delete(id));
}

export async function pruneExports() {
  const keys = await chrome.storage.session.getKeys();
  for (const key of keys.filter(key => key.startsWith(prefix))) {
    const entry = (await chrome.storage.session.get(key))[key];
    if (entry?.expires <= Date.now()) await deleteExport(key.slice(prefix.length));
  }
}

export async function startSession() {
  if (!(await chrome.storage.session.get('sessionReady')).sessionReady) {
    await disk('readwrite', store => store.clear());
    await chrome.storage.session.set({sessionReady: true});
  }
}
