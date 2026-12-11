<p align="center">
  <img src="assets/store/icon-128x128.png" width="76" height="76" alt="">
</p>
<h1 align="center">ChatPDF Pro</h1>
<p align="center">Export ChatGPT conversations to PDF, Markdown, and offline HTML.</p>
<p align="center">
  <a href="https://github.com/mandaldhruv/ChatPdf-Pro/releases/tag/v1.0.10"><img src="assets/readme/badge-release.png" width="116" height="26" alt="Release v1.0.10"></a>
  <a href="#quick-start"><img src="assets/readme/badge-chrome.png" width="104" height="26" alt="Chrome 131 or newer"></a>
  <a href="LICENSE"><img src="assets/readme/badge-license.png" width="99" height="26" alt="MIT license"></a>
</p>
<h3 align="center">
  <a href="https://github.com/mandaldhruv/ChatPdf-Pro/releases/download/v1.0.10/chatpdf-pro-1.0.10.zip">⬇ Download ChatPDF Pro for Chrome</a>
</h3>
<p align="center"><code>chatpdf-pro-1.0.10.zip</code> · Desktop Chrome 131+</p>
<p align="center"><a href="#quick-start">Install with screenshots</a> · <a href="#screenshots">See the extension in action</a></p>

## Quick start

**Download → Extract → Load unpacked**

### 1. Download either ZIP

- **Stable release** · [Download chatpdf-pro-1.0.10.zip](https://github.com/mandaldhruv/ChatPdf-Pro/releases/download/v1.0.10/chatpdf-pro-1.0.10.zip) for the extension alone.
- **Latest code** · On the repository’s **main** branch, click **Code → Download ZIP**. This includes the extension and project files.

Both work directly in Chrome after extraction. No build or terminal needed.

[![GitHub release Assets panel highlighting the installable ZIP](assets/readme/install/01-download-release-zip.png)](assets/readme/install/01-download-release-zip.png)

### 2. Extract it and find the extension folder

On Windows, right-click the ZIP and choose **Extract All**. On macOS, double-click the ZIP.

| Download | Folder to select in Chrome |
| --- | --- |
| Release ZIP | The extracted `chatpdf-pro-1.0.10` folder |
| Code → Download ZIP | The `ChatPdf-Pro-main` folder containing `manifest.json` and `src` side by side |

If you see two folders with the same name, open the outer one and select the **inner folder**. Keep it somewhere permanent. Chrome reads the extension from that folder.

[![Contents of the extracted ChatPDF Pro folder with manifest.json highlighted](assets/readme/install/02-find-manifest.png)](assets/readme/install/02-find-manifest.png)

### 3. Load the folder in Chrome

Type `chrome://extensions` in Chrome’s address bar. Turn on **Developer mode**, then click **Load unpacked**. In the folder picker, select the **whole extracted folder containing manifest.json** and confirm with **Select Folder** or **Open**.

[![Chrome Extensions toolbar highlighting Developer mode and Load unpacked](assets/readme/install/03-load-unpacked.png)](assets/readme/install/03-load-unpacked.png)

### Export your first chat

Check that Chrome shows **ChatPDF Pro 1.0.10** with its switch turned on. Open or refresh a ChatGPT conversation or share link. Click the **Extensions** puzzle icon in the toolbar, then choose **ChatPDF Pro → Export this chat to PDF**. In the print dialog, choose **Save as PDF** and keep **Margins** on **Default**.

[![Installed ChatPDF Pro card showing the version and the enabled toggle](assets/readme/install/04-confirm-installation.png)](assets/readme/install/04-confirm-installation.png)

<details>
<summary>Updating an older unpacked copy?</summary>

If you extracted the new ZIP to a **new folder**, turn off the older ChatPDF Pro entry in `chrome://extensions` and use **Load unpacked** on the new folder. If you replaced the files **inside the already loaded folder**, use the **Reload** icon on its extension card. Check the version and refresh your ChatGPT tab.

</details>

### PDF links in Google Drive on mobile

Leave **Table of contents** checked and save the PDF from Chrome. In the ChatPDF Pro preview, click **Fix PDF links for Drive** and select the PDF you just saved. Upload the new **- Drive.pdf** copy to Google Drive. This copy uses direct page links and is created locally in Chrome.

### Keyboard shortcut

Use <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> on Windows and Linux or <kbd>⌘</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> on macOS to export with the default keyboard shortcut. To assign another shortcut, open `chrome://extensions/shortcuts`.

## Features

- **Choose what to keep.** Export the whole conversation, select individual messages, or hide your prompts. Works with open chats and ChatGPT share links.
- **Keep the details.** Preserve supported equations, syntax-highlighted code, tables, links, images, vector charts, and open Canvas content.
- **Give each question its own page.** Enable **Start each question on a new page** in the popup or **Options & Preview PDF**. Each question starts on a fresh PDF page and its answer follows below, continuing as needed. Leave it off for a continuous layout. This setting is unavailable when you hide your messages.
- **Lay out the document.** Choose A4 or Letter, Light, Dark, or Print-saver. Use **Cover page** for a separate title sheet and **Table of contents** for clickable links to your questions. You can keep either one, both, or neither.
- **Export from the chat.** Use the toolbar popup, right-click menu, keyboard shortcut, or optional floating button.

| Format | What you get |
| --- | --- |
| **PDF** | Selectable text, clickable links, and vector SVG diagrams. Save using Chrome’s print dialog. |
| **Markdown** | An editable transcript with fenced code, LaTeX source, and links. |
| **HTML** | A self-contained document with embedded fonts and supported images. Open it offline in a browser. |

## Screenshots

### Choose which messages to export

1. Open **Select messages**. The popup expands to show a scrollable list beside your export settings. On narrow screens, the list appears below them.
2. Use **Clear** to start with nothing selected, then check the messages you want. In this example, **2 of 4** means the first question and its answer will be exported.
3. Choose **Export this chat to PDF**, **Markdown**, or **HTML**. You can also close the list with **×** and keep your picks while the popup stays open.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/message-selection-dark.png">
    <img src="assets/readme/message-selection-light.png" width="796" alt="ChatPDF Pro with PDF settings on the left and the first question and answer checked in the message panel on the right">
  </picture>
</p>

The extension can reuse your selection for up to two minutes in the same tab. It may scan again if the chat changes, an image needs reloading, or the selection expires.

### PDF output

This university exam-prep example follows six graph algorithm questions and their answers. Blue **You** and green **ChatGPT** header strips mark each turn above plain conversation text. The cover shows the conversation details, the linked contents jump to each question, and the worked Dijkstra example keeps its equation and weighted graph in the PDF. Click a PDF page to view it full size.

<p align="center">
  <a href="assets/readme/pdf-cover.png"><img src="assets/readme/pdf-cover.png" width="224" alt="Graph Algorithms Exam Prep cover with the conversation details and 12 messages"></a>
  <a href="assets/readme/pdf-conversation.png"><img src="assets/readme/pdf-conversation.png" width="224" alt="Light PDF page with a linked table of contents and a comparison of BFS, DFS, Dijkstra, and Bellman–Ford"></a>
  <a href="assets/readme/pdf-dark.png"><img src="assets/readme/pdf-dark.png" width="224" alt="Dark PDF page with a worked Dijkstra equation and a weighted graph highlighting the shortest route"></a>
</p>

### Preview your settings

Click **Options & Preview PDF** at the top right of the extension popup. In the new tab, look for **Document preview** on the right, or scroll below the settings on narrow screens. Change the theme, font, or cover page to see the sample update.

The preview uses a sample conversation. To see your own chat with page breaks, choose **Export this chat to PDF** and review Chrome’s print preview before saving.

[![Options page with formatting controls on the left and a live dark document preview on the right](assets/store/options-1280x800.png)](assets/store/options-1280x800.png)

## Privacy

Conversation content is processed on your device. Chrome sync stores formatting and interface preferences. External HTTPS image access is optional and is used during export to retrieve images referenced by the chat. [Read the privacy policy](PRIVACY.md)

## Build from source (developers only)

Use Node.js **22 or newer**.

```bash
git clone https://github.com/mandaldhruv/ChatPdf-Pro.git
cd ChatPdf-Pro
npm ci
npm run build
```

Load `dist/` through **Load unpacked** for a release-style build, or load the repository root to develop directly. After making changes, rebuild if using `dist/`, reload the extension, and refresh the ChatGPT tab.

The root [manifest.json](manifest.json) points to the same `src/` files in both downloads. After changing bundled dependencies, fonts, the icon source, or asset generation, run `npm run sync-assets` and commit the updated `vendor/` and `icons/` files. Never edit generated files directly.

```bash
npx playwright install chromium
npm test
npm run package
```

The Chromium tests use sample conversations, including a virtualized chat with 520 messages. The package command builds the release ZIP with `manifest.json` at its root. [Local test checklist](docs/LOCAL_TESTING.md) · [Chrome Web Store publishing guide](docs/PUBLISHING.md)

| Directory | Contents |
| --- | --- |
| [src](src) | Manifest V3 extension, ChatGPT selectors, and export renderer |
| [assets](assets) | Icon source, README screenshots, and Chrome Web Store artwork |
| [scripts](scripts) | Build, packaging, and store artwork scripts |
| [tests](tests) | Chromium integration checks and sample conversations |
| [docs](docs) | Local testing and publishing guides |

## FAQ

<details>
<summary>Why is an image or attachment missing?</summary>

Refresh the chat to renew expired image URLs. If a picture is hosted elsewhere, open **Options & Preview PDF** and enable external HTTPS images. Images Chrome cannot retrieve appear with alt text and a link when available. Attachments include the names and links ChatGPT exposes on the page.

</details>

<details>
<summary>Why are some dates, citations, or Canvas details missing?</summary>

ChatPDF Pro uses the details ChatGPT exposes on the page. Open a Canvas before exporting its content. When the conversation date is unavailable, the cover labels the date as the export date.

</details>

<details>
<summary>Does the PDF have sidebar bookmarks?</summary>

The export includes semantic headings and clickable contents entries. The sidebar outline depends on Chrome’s PDF output path and your PDF viewer.

</details>

<details>
<summary>Why does the keyboard shortcut do nothing?</summary>

Chrome or the operating system can reserve key combinations. Assign a free combination at `chrome://extensions/shortcuts`.

</details>

## Roadmap

We plan to expand support for ChatGPT and Canvas layouts, improve attachment and citation handling, and add more languages.

## Contributing

Keep ChatGPT DOM selectors in [src/selectors.js](src/selectors.js) and use Conventional Commit messages.

[Changelog](CHANGELOG.md) · [MIT license](LICENSE)

## Support and credits

Need help installing ChatPDF Pro or exporting a chat? [Open a GitHub issue](https://github.com/mandaldhruv/ChatPdf-Pro/issues/new) or comment on an [existing issue](https://github.com/mandaldhruv/ChatPdf-Pro/issues). If you're reporting a bug, include your Chrome version and the steps to reproduce it with a sample chat.

Made by [Dhruv Mandal (@mandaldhruv)](https://github.com/mandaldhruv).

**If ChatPDF Pro was helpful, give it a ⭐ on GitHub.** [Star the repository](https://github.com/mandaldhruv/ChatPdf-Pro)
