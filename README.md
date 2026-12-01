<p align="center">
  <img src="assets/store/icon-128x128.png" width="76" height="76" alt="">
</p>
<h1 align="center">ChatPDF Pro</h1>
<p align="center">Export ChatGPT conversations to PDF, Markdown, and offline HTML.</p>
<p align="center">
  <a href="https://github.com/mandaldhruv/ChatPdf-Pro/releases/tag/v1.0.3"><img src="assets/readme/badge-release.png" width="116" height="26" alt="Release v1.0.3"></a>
  <a href="#quick-start"><img src="assets/readme/badge-chrome.png" width="104" height="26" alt="Chrome 131 or newer"></a>
  <a href="LICENSE"><img src="assets/readme/badge-license.png" width="99" height="26" alt="MIT license"></a>
</p>
<h3 align="center">
  <a href="https://github.com/mandaldhruv/ChatPdf-Pro/releases/download/v1.0.3/chatpdf-pro-1.0.3.zip">⬇ Download ChatPDF Pro for Chrome</a>
</h3>
<p align="center"><code>chatpdf-pro-1.0.3.zip</code> · Desktop Chrome 131+</p>
<p align="center"><a href="#quick-start">Install with screenshots</a> · <a href="#screenshots">See the extension in action</a></p>

## Quick start

**Download → Extract → Load unpacked**

### 1. Download the release ZIP

Click **Download ChatPDF Pro for Chrome** above. If you open the release page, choose **chatpdf-pro-1.0.3.zip** under **Assets**. [Open v1.0.3 release](https://github.com/mandaldhruv/ChatPdf-Pro/releases/tag/v1.0.3)

> [!IMPORTANT]
> GitHub’s **Code → Download ZIP** gives you `ChatPdf-Pro-main.zip`, the developer source archive. If you downloaded that file or selected **Source code (zip)** under Assets, use the [installable ChatPDF Pro ZIP](https://github.com/mandaldhruv/ChatPdf-Pro/releases/download/v1.0.3/chatpdf-pro-1.0.3.zip). It has `manifest.json` at the top level.

[![GitHub release Assets panel highlighting chatpdf-pro-1.0.3.zip](assets/readme/install/01-download-release-zip.png)](assets/readme/install/01-download-release-zip.png)

### 2. Extract it and find the extension folder

On Windows, right-click the ZIP and choose **Extract All**. On macOS, double-click the ZIP. Open the extracted folder and look for **manifest.json** alongside **background.js**. If you see another folder inside, open it to find those files.

[![Contents of the extracted ChatPDF Pro folder with manifest.json highlighted](assets/readme/install/02-find-manifest.png)](assets/readme/install/02-find-manifest.png)

### 3. Load the folder in Chrome

Type `chrome://extensions` in Chrome’s address bar. Turn on **Developer mode**, then click **Load unpacked**. In the folder picker, select the **whole extracted folder containing manifest.json** and confirm with **Select Folder** or **Open**.

[![Chrome Extensions toolbar highlighting Developer mode and Load unpacked](assets/readme/install/03-load-unpacked.png)](assets/readme/install/03-load-unpacked.png)

### 4. Confirm the version and export a chat

Check that Chrome shows **ChatPDF Pro 1.0.3** with its switch turned on. Open or refresh a ChatGPT conversation or share link. Click the **Extensions** puzzle icon in the toolbar, then choose **ChatPDF Pro → Export this chat to PDF**. In the print dialog, choose **Save as PDF** and keep **Margins** on **Default**.

[![Installed ChatPDF Pro card showing version 1.0.3 and the enabled toggle](assets/readme/install/04-confirm-installation.png)](assets/readme/install/04-confirm-installation.png)

<details>
<summary>Updating an older unpacked copy?</summary>

If you extracted the new ZIP to a **new folder**, turn off the older ChatPDF Pro entry in `chrome://extensions` and use **Load unpacked** on the new folder. If you replaced the files **inside the already loaded folder**, use the **Reload** icon on its extension card. Check the version and refresh your ChatGPT tab.

</details>

Use <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> on Windows and Linux or <kbd>⌘</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> on macOS to export with the default keyboard shortcut. To assign another shortcut, open `chrome://extensions/shortcuts`.

## Features

- **Choose what to keep.** Export the whole conversation, select individual messages, or hide your prompts. Works with open chats and ChatGPT share links.
- **Keep the details.** Preserve supported equations, syntax-highlighted code, tables, links, images, vector charts, and open Canvas content.
- **Lay out the document.** Choose A4 or Letter, Light, Dark, or Print-saver, and add a cover page, linked contents, timestamps, or a sources appendix.
- **Export from the chat.** Use the toolbar popup, right-click menu, keyboard shortcut, or optional floating button.

| Format | What you get |
| --- | --- |
| **PDF** | Selectable text, clickable links, and vector SVG diagrams. Save using Chrome’s print dialog. |
| **Markdown** | An editable transcript with fenced code, LaTeX source, and links. |
| **HTML** | A self-contained document with embedded fonts and supported images. Open it offline in a browser. |

## Screenshots

![ChatPDF Pro’s message selection popup alongside two pages of a finished conversation PDF](assets/readme/chatpdf-pro-hero.png)

### Message selection

Pick the turns to include and use the same selection for PDF, Markdown, or HTML. The popup follows Chrome’s light or dark appearance.

<p align="center">
  <a href="assets/readme/message-selection-light.png"><img src="assets/readme/message-selection-light.png" width="310" alt="Light popup with three of four conversation turns selected and PDF, Markdown, and HTML export buttons"></a>
  <a href="assets/readme/message-selection-dark.png"><img src="assets/readme/message-selection-dark.png" width="310" alt="Dark popup showing the same turn selection and export controls"></a>
</p>

### PDF output

The cover records the conversation title, date, source, and message count. Inside, speaker labels distinguish the turns and the contents links jump to the questions.

<p align="center">
  <a href="assets/readme/pdf-cover.png"><img src="assets/readme/pdf-cover.png" width="208" alt="A4 cover page with the title Making a neighborhood rain garden and the conversation details"></a>
  <a href="assets/readme/pdf-conversation.png"><img src="assets/readme/pdf-conversation.png" width="208" alt="Light A4 PDF page with a clickable table of contents, an equation, and a runoff table"></a>
  <a href="assets/readme/pdf-dark.png"><img src="assets/readme/pdf-dark.png" width="214" alt="Dark Letter PDF page with a cross-section diagram, highlighted Python code, and page numbering"></a>
</p>

[Open the full-size print preview](assets/store/preview-light-1280x800.png)

### Live Options preview

See how the theme, font, and document sections will look while you adjust your defaults.

[![Options page with formatting controls on the left and a live dark document preview on the right](assets/store/options-1280x800.png)](assets/store/options-1280x800.png)

## Privacy

Conversation content is processed on your device. Chrome sync stores formatting and interface preferences. External HTTPS image access is optional and is used during export to retrieve images referenced by the chat. [Read the privacy policy](PRIVACY.md)

## Build from source

Use Node.js **22 or newer**.

```bash
git clone https://github.com/mandaldhruv/ChatPdf-Pro.git
cd ChatPdf-Pro
npm ci
npm run build
```

Load `dist/` through **Load unpacked**. After making changes, rebuild, reload the extension, and refresh the ChatGPT tab.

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
<summary>Chrome says “Manifest file is missing or unreadable.”</summary>

Check the downloaded filename first. [Download and extract chatpdf-pro-1.0.3.zip](https://github.com/mandaldhruv/ChatPdf-Pro/releases/download/v1.0.3/chatpdf-pro-1.0.3.zip), then use **Load unpacked** on the folder that directly contains `manifest.json`. If the manifest you found is under `src/`, you have the GitHub source archive. Developers can follow [Build from source](#build-from-source) to generate the loadable `dist/` folder.

</details>

<details>
<summary>Why is an image or attachment missing?</summary>

Refresh the chat to renew expired image URLs. If a picture is hosted elsewhere, enable external HTTPS images in Options. Images Chrome cannot retrieve appear with alt text and a link when available. Attachments include the names and links ChatGPT exposes on the page.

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

## Contributing

[Open an issue](https://github.com/mandaldhruv/ChatPdf-Pro/issues) with your Chrome version, the conversation layout, and steps to reproduce using a sample or public chat. Keep DOM selectors in [src/selectors.js](src/selectors.js) and use Conventional Commit messages.

The roadmap includes more ChatGPT and Canvas layout fixtures, broader citation and attachment coverage, and localization.

[Changelog](CHANGELOG.md) · [MIT license](LICENSE)

ChatPDF Pro is an independent extension and is not affiliated with OpenAI.
