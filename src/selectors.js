// ChatGPT DOM contracts live here. Prefer semantic attributes over CSS classes.
globalThis.chatPdfSelectors = Object.freeze({
  primary: ['[data-message-author-role="user"]', '[data-message-author-role="assistant"]'],
  modern: [
    '[data-conversation-transcript] [data-message-role="user"]',
    '[data-conversation-transcript] [data-message-role="assistant"]',
    '[data-chatgpt-search-unit-key$=":user"]',
    '[data-chatgpt-search-unit-key$=":assistant"]'
  ],
  modernBody: {
    user: ['[data-user-message-bubble]'],
    assistant: ['[data-assistant-markdown]', '[data-markdown-text-style]']
  },
  modernScope: ['[data-turn-key]', '[data-conversation-transcript]'],
  unkeyedGallery: ['[data-chatgpt-search-message-ids]:not([data-chatgpt-search-unit-key])'],
  gallery: ['[data-testid="generated-image-gallery"]'],
  hiddenTurn: ['[hidden]', '[inert]'],
  turn: ['[data-testid^="conversation-turn-"]', 'main [data-turn-id]', 'main [data-turn]', 'main article'],
  user: ['[data-turn="user"]', '[data-author="user"]', '[data-role="user"]', '[data-testid="user-message"]', '.user-message'],
  assistant: ['[data-turn="assistant"]', '[data-author="assistant"]', '[data-role="assistant"]', '[data-testid="assistant-message"]', '.assistant-message'],
  body: ['[data-message-content]', '[data-testid="message-content"]', '.markdown', '.whitespace-pre-wrap'],
  author: ['[data-author-name]', 'h5', 'h6', '[role="heading"]'],
  title: ['meta[property="og:title"]', 'main h1[data-testid]', 'main > header h1', '[data-testid="conversation-title"]'],
  model: ['[data-message-model-slug]', '[data-model-slug]', 'button[data-testid="model-switcher-dropdown-button"]'],
  time: ['time[datetime]', '[data-timestamp]', '[data-created-at]'],
  scroll: ['[data-testid="conversation-scroll-container"]', '[data-swipable-detail-body]', 'main [data-scroll-root]', 'main [role="log"]', 'main'],
  busy: ['[data-testid="stop-button"]', 'button[aria-label="Stop generating"]', '[data-is-streaming="true"]'],
  pendingReply: ['[aria-busy="true"]', '[data-message-complete="false"]', '[data-is-streaming="true"]'],
  more: ['[data-testid="load-older-messages"]', '[data-testid="load-more-messages"]'],
  omit: [
    '[data-testid="copy-turn-action-button"]', '[data-testid="regenerate-turn-action-button"]',
    '[data-testid="edit-message-button"]', '[data-testid="message-actions"]', '[role="toolbar"]',
    '[data-message-actions]', '[data-message-attribution]', '[data-message-content-controls]',
    '[data-conversation-role]', '[popover]', '[role="progressbar"]', '[data-testid="message-skeleton"]',
    'h5.sr-only', 'h6.sr-only',
    'script', 'style', 'iframe', 'input', 'textarea', 'select', 'video', 'audio', 'noscript',
    'button', 'summary .sr-only', '[hidden]', '[inert]', '[aria-hidden="true"]:not(svg):not(svg *)'
  ],
  codeLabel: ['[data-language]', '[data-testid="code-block-language"]', 'pre > div:first-child'],
  math: ['.katex-display', '.katex', 'math', 'annotation[encoding="application/x-tex"]'],
  tex: ['annotation[encoding="application/x-tex"]'],
  displayMath: ['.katex-display', 'math[display="block"]'],
  media: ['img', 'svg', 'canvas'],
  mediaButton: 'button',
  promptButton: ['button[data-user-message-bubble]'],
  imageAlt: ['img[alt]'],
  attachment: [
    '[data-testid*="attachment"]', '[data-testid*="file-pill"]', '[data-file-name]',
    '[data-testid*="canvas-card"]', '[data-testid*="canvas-preview"]', 'a[download]'
  ],
  documentLink: ['a[href]'],
  fragmentLink: ['a[href^="#"]'],
  id: ['[id]'],
  canvasDocument: [
    '[data-testid="canvas-editor"] [contenteditable="true"]',
    '[data-testid="canvas-document"]', '[data-testid="textdoc-editor"]',
    '[data-testid="canvas-editor"] .ProseMirror', '[data-testid="canvas-editor"] .cm-content'
  ],
  canvasTitle: ['[data-testid="canvas-title"]', '[data-testid="textdoc-title"]'],
  citations: ['[data-testid*="citation"]', '[data-testid*="footnote"]', 'sup a[href]'],
  citationLink: ['a[href]', '[data-href]', '[data-url]']
});
