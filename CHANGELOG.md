# Changelog

## 1.0.10 · 2026-12-11

- Open a larger message list beside the export settings. Scroll messages independently, see how many are selected, and close the panel without losing your choices. Narrow windows use a stacked layout.
- Rename the settings button to **Options & Preview PDF**.

## 1.0.9 · 2026-12-11

- Reuse the current selection for up to two minutes to avoid scrolling twice. Refresh the capture when messages change or media needs another pass.
- Find the sample document through **Options & preview**. Its settings and preview now update when the popup changes while the tab is open.

## 1.0.8 · 2026-12-11

- Install directly from either GitHub’s main branch ZIP or the release ZIP. Both include the manifest, icons, fonts and libraries.
- Add an optional page break before each question in printed PDFs. Continuous layout remains the default.
- Use blue You and green ChatGPT header strips above unboxed text, reduce print margins and extend dark backgrounds to the page edges.

## 1.0.7 · 2026-12-07

- Show blue **You** and green **ChatGPT** labels above plain, unboxed conversation text in Light and Dark exports and the Options preview.

## 1.0.6 · 2026-12-07

- Add **Fix PDF links for Drive** to the PDF preview. It downloads a separate copy with direct page destinations for the table of contents.
- Check that the compatibility copy keeps the original PDF's pages, metadata, and other links.

## 1.0.5 · 2026-12-07

- Add full-width blue **You** and green **ChatGPT** headers in Light and Dark exports so turns are easier to spot while scrolling.
- Match the Options preview to the export layout. Print-saver uses outlined cards with unfilled headers.

## 1.0.4 · 2026-12-06

- Clarify the separate Cover page and Table of contents settings in the popup and Options. Keep clickable question links when you turn off the cover page.
- Verify all four combinations through the popup export flow.

## 1.0.3 · 2026-12-01

- Fix exports from conversations created without a page reload by routing export messages using the originating Chrome document.
- Preserve image-only replies and show the image description in message selection.
- Test PDF export of a generated image large enough to span multiple transfer chunks.

## 1.0.2 · 2026-11-30

- Wait for ChatGPT replies that load as they come into view and retry incomplete replies before export.
- Show an explicit error when replies are still missing, so an export never silently contains blank replies.
- Finish scanning when the conversation content has settled even if minor layout shifts continue.

## 1.0.1 · 2026-11-29

- Fix message detection on newer ChatGPT layouts, including shared transcripts and keyed conversation turns.
- Make the popup wider, with readable settings and larger controls even when Chrome opens it in a narrow space.
- Preserve prompt text in expandable message bubbles and add export tests for both transcript layouts.

## 1.0.0 · 2026-11-29

- Export open and shared ChatGPT conversations to PDF, Markdown, and offline HTML.
- Select individual turns, hide user messages, and optionally include a cover, clickable contents, timestamps, and a sources appendix.
- Re-render supported equations and code with local KaTeX and Highlight.js. Preserve supported inline diagrams, charts, images, attachment names, footnotes, and open Canvas content.
- Choose A4 or Letter paper, one of three document themes, and bundled sans-serif or serif typography. Preview settings live in Options.
- Start exports from the toolbar, context menu, shortcut, or optional floating button.
- Process and stage exports locally. Request permission before fetching external HTTPS images.
- Add browser tests for shared and selected chats, a 520-message virtualized conversation, and large local exports.
