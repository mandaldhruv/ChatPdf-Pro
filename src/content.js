(() => {
  if (globalThis.chatPdfCaptureInstalled) return;
  globalThis.chatPdfCaptureInstalled = true;

  const s = globalThis.chatPdfSelectors;
  const safe = globalThis.chatPdfSafe;
  const all = (root, list) => [...root.querySelectorAll(list.join(','))];
  const first = (root, list) => list.map(selector => root.querySelector(selector)).find(Boolean);
  const matches = (node, list) => node.matches(list.join(','));
  const clean = value => (value || '').replace(/\s+/g, ' ').trim();
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const snapshotDocument = document.implementation.createHTMLDocument();
  const anonymousReplies = new WeakMap();
  let capturing = false;
  let activeToken = '';

  function roleOf(turn) {
    if (matches(turn, s.user) || first(turn, s.user)) return 'user';
    if (matches(turn, s.assistant) || first(turn, s.assistant)) return 'assistant';
    const author = first(turn, s.author);
    const label = clean(author?.getAttribute('data-author-name') || author?.textContent);
    if (/^(?:you|user)(?: said)?\s*:?$/i.test(label)) return 'user';
    if (/^(?:chatgpt|assistant)(?: said)?\s*:?$/i.test(label)) return 'assistant';
    return '';
  }

  function entries() {
    const hidden = s.hiddenTurn.join(',');
    const modern = s.modern.join(',');
    const discovered = [];
    for (const node of all(document, s.modern)) {
      if (node.closest(hidden) || node.parentElement?.closest(modern)) continue;
      const key = node.getAttribute('data-chatgpt-search-unit-key');
      const role = key?.split(':').at(-1) || node.getAttribute('data-message-role');
      discovered.push({node, role, turn: node, id: key || node.id});
    }
    for (const node of all(document, s.primary)) {
      if (node.closest(hidden) || node.closest(modern)) continue;
      const role = node.getAttribute('data-message-author-role');
      discovered.push({node, role, turn: node.closest(s.turn.join(',')) || node});
    }
    const represented = new Set(discovered.map(entry => entry.turn));
    for (const turn of all(document, s.turn)) {
      if (represented.has(turn) || first(turn, [...s.primary, ...s.modern]) ||
          turn.closest(modern) || turn.closest(hidden)) continue;
      const role = roleOf(turn);
      if (role) {
        const node = first(turn, s[role]) || first(turn, s.body) || turn;
        discovered.push({node, role, turn});
      }
    }
    const owned = [...s.primary, ...s.modern].join(',');
    const covered = new Set(discovered.flatMap(({node, turn}) => [node, turn]));
    const alreadyCaptured = node => {
      for (let parent = node; parent; parent = parent.parentElement) {
        if (covered.has(parent)) return true;
      }
      return false;
    };
    for (const scope of all(document, s.modernScope)) {
      const fallback = Object.entries(s.modernBody).flatMap(([role, selectors]) =>
        all(scope, selectors).filter(node => !node.closest(owned) && !node.closest(hidden)
          && !alreadyCaptured(node) && !node.parentElement?.closest(selectors.join(',')))
          .map(node => ({node, role, turn: node, id: scope.getAttribute('data-turn-key')}))
      );
      for (const entry of fallback) {
        discovered.push(entry);
        covered.add(entry.node);
      }
      for (const node of all(scope, s.unkeyedGallery)) {
        if (node.closest(hidden) || node.closest(owned) || alreadyCaptured(node) || !first(node, s.gallery)) continue;
        discovered.push({node, role: 'assistant', turn: node, id: node.getAttribute('data-chatgpt-search-message-ids')});
        covered.add(node);
      }
    }
    const byNode = new Map(discovered.map(entry => [entry.node, entry]));
    const wrappers = new Set();
    for (const entry of discovered) {
      for (let parent = entry.node.parentElement; parent; parent = parent.parentElement) {
        if (byNode.get(parent)?.role === entry.role) wrappers.add(parent);
      }
    }
    return discovered.filter(entry => !wrappers.has(entry.node)).sort((a, b) =>
      a.node.compareDocumentPosition(b.node) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  }

  function timestamp(root) {
    const node = matches(root, s.time) ? root : first(root, s.time);
    const value = node?.getAttribute('datetime') || node?.getAttribute('data-timestamp')
      || node?.getAttribute('data-created-at');
    if (!value) return '';
    const number = Number(value);
    const date = new Date(Number.isFinite(number) ? number * (number < 1e12 ? 1000 : 1) : value);
    return Number.isNaN(date.valueOf()) ? '' : date.toISOString();
  }

  function stableHash(string) {
    let hash = 2166136261;
    for (let i = 0; i < string.length; i++) hash = Math.imul(hash ^ string.charCodeAt(i), 16777619);
    return (hash >>> 0).toString(36);
  }

  function attachmentList(root) {
    const found = new Map();
    for (const node of all(root, s.attachment)) {
      if (node.querySelector(s.attachment.join(',')) && !node.hasAttribute('data-file-name')) continue;
      const link = node.localName === 'a' ? node : first(node, s.documentLink);
      const name = clean(node.getAttribute('data-file-name') || link?.getAttribute('download')
        || node.getAttribute('title') || node.getAttribute('aria-label') || node.textContent
        || first(node, s.imageAlt)?.alt).slice(0, 250);
      if (name) found.set(name, {name, url: safe.linkUrl(link?.getAttribute('href'), location.href)});
    }
    return [...found.values()];
  }

  function citations(root) {
    const found = new Map();
    for (const node of all(root, s.citations)) {
      const link = matches(node, s.citationLink) ? node : first(node, s.citationLink);
      const href = link?.getAttribute('href') || link?.getAttribute('data-href') || link?.getAttribute('data-url');
      const name = clean(node.getAttribute('title') || node.getAttribute('aria-label') || node.textContent);
      const resolved = safe.linkUrl(href, location.href);
      const target = href?.startsWith('#') ? document.getElementById(href.slice(1)) : null;
      const url = target ? '' : resolved;
      const note = clean(target?.textContent);
      if (name || url || note) found.set(url || note || name, {name: name || url || 'Footnote', url, note});
    }
    return [...found.values()];
  }

  function mathSources(clone) {
    for (const node of all(clone, s.math)) {
      if (!clone.contains(node)) continue;
      const annotation = matches(node, s.tex) ? node : first(node, s.tex);
      const tex = annotation?.textContent.trim();
      if (!tex) continue;
      const display = Boolean(node.closest(s.displayMath.join(',')));
      const replacement = document.createElement(display ? 'div' : 'span');
      replacement.dataset.cpdfTex = tex;
      if (display) replacement.dataset.cpdfDisplay = 'true';
      replacement.textContent = tex;
      node.replaceWith(replacement);
    }
  }

  function cleanCode(clone) {
    for (const pre of clone.querySelectorAll('pre')) {
      const code = pre.querySelector('code');
      const label = first(pre, s.codeLabel);
      const language = code?.getAttribute('data-language') || pre.getAttribute('data-language')
        || code?.className.match(/(?:^|\s)(?:language|lang)-([\w#+.-]+)/i)?.[1]
        || label?.getAttribute('data-language') || clean(label?.textContent);
      const text = code?.textContent ?? pre.textContent;
      const replacement = document.createElement('code');
      replacement.textContent = text;
      if (language && /^[\w#+./ -]{1,30}$/.test(language)) replacement.dataset.cpdfLanguage = language;
      pre.replaceChildren(replacement);
    }
  }

  function captureBody(node, key, readBlobs = true) {
    // Copy into an inactive document so duplicating an image does not load its URL.
    const clone = snapshotDocument.importNode(node, true);
    const media = globalThis.chatPdfMedia.captureAssets(node, clone, stableHash(key), readBlobs);
    mathSources(clone);
    cleanCode(clone);
    for (const button of all(clone, s.promptButton)) button.replaceWith(...button.childNodes);
    for (const unwanted of all(clone, s.omit)) unwanted.remove();
    const localIds = new Map(all(clone, s.id).map(target => [target.id, target]));
    let noteIndex = 0;
    for (const link of all(clone, s.fragmentLink)) {
      const id = link.getAttribute('href').slice(1);
      const target = localIds.get(id);
      if (!target) continue;
      if (target.id === id) target.id = 'cpdf-note-' + stableHash(key) + '-' + noteIndex++;
      link.setAttribute('href', '#' + target.id);
    }
    const sanitized = safe.sanitize(clone.innerHTML, location.href);
    return {fragment: sanitized, media};
  }

  function observeChange(root, timeout) {
    return new Promise(resolve => {
      const observer = new MutationObserver(records => {
        if (records.some(record => record.type === 'childList' || record.type === 'characterData'
            || ['src', 'data-src', 'aria-busy'].includes(record.attributeName))) finish(true);
      });
      const timer = setTimeout(() => finish(false), timeout);
      function finish(changed) {
        observer.disconnect();
        clearTimeout(timer);
        resolve(changed);
      }
      observer.observe(root, {subtree: true, childList: true, characterData: true, attributes: true});
    });
  }

  function scroller(node) {
    for (let parent = node?.parentElement; parent; parent = parent.parentElement) {
      if (/(auto|scroll)/.test(getComputedStyle(parent).overflowY) &&
          parent.scrollHeight > parent.clientHeight + 4) return parent;
    }
    return s.scroll.flatMap(selector => [...document.querySelectorAll(selector)])
      .find(element => element.scrollHeight > element.clientHeight + 4 &&
        /(auto|scroll)/.test(getComputedStyle(element).overflowY)) || document.scrollingElement;
  }

  function metadata(url) {
    const titles = s.title.map(selector => {
      const node = document.querySelector(selector);
      return node?.getAttribute('content') || node?.textContent;
    });
    const title = [...titles, document.title].map(value =>
      clean(value).replace(/^ChatGPT\s+[-–—|]\s+|\s+[-–—|]\s+ChatGPT$/i, '')
    ).find(value => value && !/^(?:ChatGPT(?:: .*)?|Check out this chat)$/i.test(value));
    return {url, title: title?.slice(0, 250) || 'ChatGPT conversation'};
  }

  function progress(text) {
    chrome.runtime.sendMessage({kind: 'capture-progress', token: activeToken, text}).catch(() => {});
  }

  function requireCurrentChat(url) {
    if (location.origin + location.pathname.replace(/\/$/, '') !== url) {
      throw new Error('The conversation changed during export. Open the intended chat and try again.');
    }
  }

  function* keyedRows(rows) {
    const repetitions = new Map();
    for (const {node, role, turn, id} of rows) {
      const turnKey = turn.getAttribute('data-turn-id') || turn.getAttribute('data-testid');
      const messageId = id || node.getAttribute('data-message-id') || turn.getAttribute('data-message-id') || turn.id;
      const anonymous = role === 'assistant' && !messageId && !turnKey;
      const signature = role + ':' + (messageId || turnKey ||
        (anonymous && anonymousReplies.get(node)) || stableHash(clean(node.textContent)));
      const seen = repetitions.get(signature) || 0;
      repetitions.set(signature, seen + 1);
      const key = signature + (seen ? ':' + seen : '');
      yield {node, role, turn, key, turnKey, anonymous, signature};
    }
  }

  async function scan(url, listOnly, selected) {
    requireCurrentChat(url);
    const loadDeadline = performance.now() + 6500;
    let initial = entries();
    while (!initial.length && performance.now() < loadDeadline) {
      await observeChange(document.body, Math.min(650, loadDeadline - performance.now()));
      await delay(40);
      initial = entries();
    }
    if (!initial.length) throw new Error('No conversation messages were detected. Refresh the chat and try again.');
    const records = new Map();
    const ordered = [];
    const pending = new Set();
    const retryPositions = new Map();
    const root = scroller(initial[0].turn);
    const originalTop = root.scrollTop;
    const originalHeight = root.scrollHeight;
    const startedAtBottom = originalHeight - root.clientHeight - originalTop < 24;
    const scroll = top => root.scrollTo({top, behavior: 'instant'});
    const viewport = () => root === document.scrollingElement
      ? {top: 0, bottom: window.innerHeight} : root.getBoundingClientRect();
    const stillHere = () => requireCurrentChat(url);
    let model = '';
    let revision = 0;

    async function collect(rows, direction = 1) {
      const keys = [];
      const visiblePending = [];
      const bounds = viewport();
      let snapshots = 0;
      for (const {node, role, turn, key, turnKey, anonymous, signature} of keyedRows(rows)) {
        const snippet = clean(node.textContent).slice(0, 110);
        keys.push(key);
        model = node.getAttribute('data-message-model-slug') || turn.getAttribute('data-model-slug') || model;
        const previous = records.get(key);
        const wasPending = pending.has(key);
        const rank = Number(turn.getAttribute('data-message-index') ?? turnKey?.match(/conversation-turn-(\d+)$/)?.[1] ?? NaN);
        const message = {key, role, snippet, timestamp: timestamp(node) || timestamp(turn), rank};
        const checkReply = role === 'assistant' && (!selected || selected.has(key));
        if (!selected || selected.has(key)) {
          const loading = checkReply && (matches(turn, s.pendingReply) || matches(node, s.pendingReply)
            || first(node, s.pendingReply));
          // Keep the last usable snapshot if a virtualized reply becomes a shell again.
          if (previous?.capture && previous.text === node.textContent &&
              !previous.needsMedia && !pending.has(key) && !loading) continue;
          const captured = captureBody(node, key, !listOnly);
          message.capture = captured;
          message.attachments = attachmentList(turn);
          message.citations = citations(turn);
          message.snippet = (clean(captured.fragment.textContent) ||
            captured.media[0]?.alt || message.attachments[0]?.name || '').slice(0, 110);
          message.text = node.textContent;
          message.needsMedia = captured.media.some(image => image.needsRefresh);
          const hasReply = clean(captured.fragment.textContent) ||
            captured.fragment.querySelector('svg, [data-cpdf-image]') || message.attachments.length;
          if (checkReply && (hasReply ? loading : !previous?.capture)) {
            if (anonymous) anonymousReplies.set(node, signature.slice('assistant:'.length));
            pending.add(key);
            const rect = turn.getBoundingClientRect();
            if (rect.bottom >= bounds.top && rect.top <= bounds.bottom) {
              retryPositions.set(key, Math.max(0, root.scrollTop + rect.top - bounds.top - 32));
              visiblePending.push(key);
            }
          } else {
            pending.delete(key);
          }
          if (checkReply && (!hasReply || loading)) message.capture = previous?.capture;
          if (++snapshots % 28 === 0) await delay(0);
        }
        if (!previous || wasPending !== pending.has(key)) {
          revision++;
        }
        records.set(key, message);
      }
      let cursor = direction < 0 ? 0 : ordered.length;
      let missing = [];
      for (const key of keys) {
        const index = ordered.indexOf(key);
        if (index < 0) {
          missing.push(key);
          continue;
        }
        if (missing.length) ordered.splice(index, 0, ...missing);
        cursor = index + missing.length + 1;
        missing = [];
      }
      if (missing.length) ordered.splice(cursor, 0, ...missing);
      return visiblePending;
    }

    const deadline = performance.now() + 95_000;
    let lastProgress = 0;
    const loadAttempts = new WeakMap();
    const waited = new Set();
    const reportScan = (waiting = false) => {
      if (performance.now() - lastProgress < 800) return;
      progress(waiting ? 'Waiting for ChatGPT replies to load…' : 'Read ' + (records.size - pending.size) + ' messages…');
      lastProgress = performance.now();
    };
    async function settleReplies(keys, direction) {
      const until = Math.min(deadline, performance.now() + 4500);
      while (keys.some(key => pending.has(key)) && performance.now() < until) {
        reportScan(true);
        await delay(250);
        stillHere();
        await collect(entries(), direction);
      }
    }
    function unfinished() {
      if (pending.size) {
        const replies = pending.size === 1 ? '1 ChatGPT reply' : pending.size + ' ChatGPT replies';
        return new Error(replies + ' did not finish loading. Wait for the replies to appear in the chat, then try exporting again.');
      }
      return new Error('ChatPDF Pro could not finish scrolling through this chat. Reopen the conversation and try again.');
    }

    try {
      await collect(initial);
      for (const direction of [-1, 1]) {
        let settled = 0;
        let stalled = 0;
        while (settled < 3 && performance.now() < deadline) {
          stillHere();
          const before = root.scrollTop;
          const beforeRevision = revision;
          const step = Math.max(240, root.clientHeight * .8);
          scroll(before + direction * step);
          await delay(24);
          const atEdge = () => direction < 0 ? root.scrollTop <= 8
            : root.scrollTop + root.clientHeight >= root.scrollHeight - 8;
          let requestedMore = false;
          if (atEdge()) {
            const more = first(document, s.more);
            if (more && !more.disabled && more.getClientRects().length && loadAttempts.get(more) !== records.size) {
              loadAttempts.set(more, records.size);
              more.click();
              requestedMore = true;
            }
            await delay(320);
          }
          const visible = await collect(entries(), direction);
          if (direction > 0) {
            const keys = visible.filter(key => !waited.has(key));
            for (const key of keys) waited.add(key);
            if (keys.length) await settleReplies(keys, direction);
          }
          const unchanged = revision === beforeRevision && !requestedMore;
          settled = atEdge() && unchanged ? settled + 1 : 0;
          stalled = !atEdge() && unchanged && Math.abs(root.scrollTop - before) < 2 ? stalled + 1 : 0;
          if (stalled >= 8) throw unfinished();
          reportScan();
        }
        if (settled < 3) throw unfinished();
      }
      for (const key of [...pending]) {
        const position = retryPositions.get(key);
        if (!pending.has(key) || position === undefined || performance.now() >= deadline) continue;
        scroll(position);
        await delay(100);
        stillHere();
        const keys = await collect(entries());
        await settleReplies(keys, 1);
      }
      const generationDeadline = Math.min(deadline, performance.now() + 6500);
      while (first(document, s.busy) && performance.now() < generationDeadline) {
        reportScan(true);
        await delay(250);
        stillHere();
        await collect(entries());
      }
      stillHere();
      if (pending.size) throw unfinished();
      if (first(document, s.busy)) throw new Error('ChatGPT is still writing a reply. Wait for it to finish, then try exporting again.');
    } finally {
      if (location.origin + location.pathname.replace(/\/$/, '') === url && root.isConnected) {
        scroll(startedAtBottom ? root.scrollHeight : originalTop);
      }
    }
    const items = ordered.map(key => records.get(key));
    if (items.every(item => Number.isFinite(item.rank)) &&
        new Set(items.map(item => item.rank)).size === items.length) items.sort((a, b) => a.rank - b.rank);
    const modelNode = first(document, s.model);
    model ||= modelNode?.getAttribute('data-message-model-slug') || modelNode?.getAttribute('data-model-slug')
      || clean(modelNode?.textContent).slice(0, 100);
    const now = new Date().toISOString();
    const times = items.map(item => item.timestamp).filter(Boolean).sort();
    return {meta: {...metadata(url), model, date: times[0] || now, dateKind: times.length ? 'Conversation date' : 'Exported', exportedAt: now}, items};
  }

  // Keep one selection in this isolated document only. Never send full turns to the popup.
  let selection;
  function clearSelection() {
    clearTimeout(selection?.timer);
    selection = undefined;
  }
  window.addEventListener('pagehide', clearSelection);

  function rememberSelection(token, meta, items) {
    const lifetime = 120_000;
    const mounted = [...keyedRows(entries())].map(row => row.key);
    selection = {token, meta, items, mounted, expires: performance.now() + lifetime,
      timer: setTimeout(clearSelection, lifetime)};
  }

  function reuseSelection(request, selected) {
    const saved = selection;
    if (!saved || !selected || request.selectionToken !== saved.token || request.url !== saved.meta.url ||
        performance.now() >= saved.expires || first(document, s.busy)) return;
    const rows = [...keyedRows(entries())];
    if (!rows.length || rows.length !== saved.mounted.length) return;
    const records = new Map(saved.items.map(item => [item.key, item]));
    const mounted = new Map();
    for (const [i, row] of rows.entries()) {
      const {key, node, turn} = row;
      if (key !== saved.mounted[i] || records.get(key)?.text !== node.textContent ||
          matches(turn, s.pendingReply) || matches(node, s.pendingReply) || first(node, s.pendingReply)) return;
      mounted.set(key, row);
    }
    for (const key of selected) {
      const item = records.get(key);
      if (!item?.capture || item.needsMedia ||
          (!mounted.has(key) && item.capture.media.some(image => image.source.startsWith('blob:')))) return;
    }
    // Materialization consumes fragments. Keep the original intact for another format.
    const items = saved.items.filter(item => selected.has(item.key)).map(item => {
      const row = mounted.get(item.key);
      if (row && (item.capture.media.length || first(row.node, s.media) || row.node.querySelector('a'))) {
        return {...item, capture: captureBody(row.node, item.key),
          attachments: attachmentList(row.turn), citations: citations(row.turn)};
      }
      return {...item, capture: {...item.capture, fragment: item.capture.fragment.cloneNode(true)}};
    });
    const now = new Date().toISOString();
    const meta = {...saved.meta, ...metadata(request.url), exportedAt: now};
    if (meta.dateKind === 'Exported') meta.date = now;
    return {meta, items};
  }

  async function capture(request) {
    requireCurrentChat(request.url);
    const selected = Array.isArray(request.selected) ? new Set(request.selected) : null;
    if (request.listOnly) {
      clearSelection();
      const {meta, items} = await scan(request.url, true, null);
      // Give virtualized lists time to restore the original viewport after scrolling.
      await delay(80);
      requireCurrentChat(request.url);
      rememberSelection(request.token, meta, items);
      return {meta, selectionToken: request.token, items: items.map(({key, role, snippet}) => ({key, role, snippet}))};
    }
    const cached = reuseSelection(request, selected);
    if (selected && !cached) {
      clearSelection();
      progress('Refreshing selected messages…');
    }
    const {meta, items} = cached || await scan(request.url, false, selected);
    const chosen = items.filter(item => item.capture && (!selected || selected.has(item.key))
      && (!request.hideUser || item.role !== 'user'));
    if (!chosen.length) throw new Error('No messages match your selection. Choose at least one message to export.');
    if (selected && [...selected].some(key => !items.some(item => item.key === key))) {
      throw new Error('Some selected messages changed. Reopen message selection and try again.');
    }
    const editor = first(document, s.canvasDocument);
    const canvas = editor ? [{
      title: clean(first(document, s.canvasTitle)?.textContent) || 'Open canvas',
      capture: captureBody(editor, 'canvas')
    }] : [];
    const {messages, unavailable} = await globalThis.chatPdfMedia.materialize(
      [...chosen, ...canvas], request.external, request.token, progress
    );
    return {meta, messages: messages.slice(0, chosen.length), unavailable,
      documents: canvas.map(({title}, i) => ({title, html: messages[chosen.length + i].html}))};
  }

  async function transfer(request) {
    const result = await capture(request);
    requireCurrentChat(request.url);
    if (request.listOnly) return result;
    const json = JSON.stringify(result);
    const step = 256 * 1024;
    for (let start = 0; start < json.length; start += step) {
      const reply = await chrome.runtime.sendMessage({
        kind: 'capture-chunk', token: request.token, chunk: json.slice(start, start + step)
      });
      if (!reply?.ok) throw new Error('Chrome interrupted the export connection. Refresh this chat and try exporting again.');
    }
    return {complete: true};
  }

  chrome.runtime.onMessage.addListener((request, sender, respond) => {
    if (request?.kind !== 'capture-chat' || sender.id !== chrome.runtime.id) return;
    if (capturing) {
      respond({error: 'An export is already running for this chat.'});
      return;
    }
    capturing = true;
    activeToken = request.token;
    transfer(request).then(result => respond({result}), error => respond({error: error.message}))
      .finally(() => { capturing = false; activeToken = ''; });
    return true;
  });
})();
