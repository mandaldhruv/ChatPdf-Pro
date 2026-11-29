# ChatPDF Pro

[![Release](https://img.shields.io/github/v/release/mandaldhruv/ChatPdf-Pro)](https://github.com/mandaldhruv/ChatPdf-Pro/releases/latest)
[![Chrome](https://img.shields.io/badge/Chrome-131%2B-2749bd)](https://developer.chrome.com/blog/print-margins)
[![License](https://img.shields.io/badge/license-MIT-2749bd)](LICENSE)

Save open and shared ChatGPT conversations as readable PDFs, Markdown, or self-contained HTML. PDF exports use Chrome’s print engine for selectable text, clickable links, and vector SVG diagrams.

## Features

- Export an entire chat, choose individual messages, or hide user messages.
- Preserve supported code with syntax highlighting, equations, tables, images, charts, attachment names, footnotes, and open Canvas content.
- Customize A4 or Letter output with Light, Dark, or Print-saver themes, bundled typography, and optional cover, contents, timestamps, and sources.
- Export through the toolbar popup, right-click menu, keyboard shortcut, or optional floating button.
- Process conversation content locally. External image access is opt-in. [Privacy policy](PRIVACY.md)

## Screenshots

![ChatPDF Pro preview showing a formatted conversation, equation, and table](assets/store/preview-light-1280x800.png)

[Options and live document preview](assets/store/options-1280x800.png)

<!-- Screenshot slot: toolbar popup with message selection expanded. -->
<!-- Screenshot slot: multi-page PDF showing the Sources & Links appendix. -->

## Install from source

Use Chrome 131 or newer and Node.js 22 or newer.

~~~shell
git clone https://github.com/mandaldhruv/ChatPdf-Pro.git
cd ChatPdf-Pro
npm ci
npm run build
~~~

1. Open **chrome://extensions** in Chrome and enable **Developer mode**.
2. Choose **Load unpacked** and select the generated **dist** folder. You can also extract the ZIP from [GitHub Releases](https://github.com/mandaldhruv/ChatPdf-Pro/releases/latest) and choose the folder containing manifest.json.
3. After updating the source, rebuild, select **Reload** on the extension card, and refresh open ChatGPT tabs.

## Usage

1. Open an accessible ChatGPT chat under **/c/** or a shared conversation under **/share/**.
2. Open ChatPDF Pro from the toolbar. Adjust formatting and expand **Select messages** if you want a subset.
3. Choose **Export this chat to PDF**, then choose **Save as PDF** in Chrome. Use **Default** margins for the stylesheet’s page layout. For other formats, choose **Download Markdown** or **Download HTML**.
4. Use **Options** to change defaults, preview the document theme, show the floating button, or enable external HTTPS images. The default shortcut is **Ctrl+Shift+P** on Windows and Linux or **Command+Shift+P** on macOS.

## FAQ and troubleshooting

**How does the extension handle private chats?** It reads the conversation in your tab when you start message selection or export. It keeps temporary export data on the device and only stores preferences in Chrome settings sync. [Privacy policy](PRIVACY.md)

**Why is an image missing?** Reload the chat to refresh expired image URLs. Enable external HTTPS images in Options for images hosted elsewhere. A server may restrict access, and tainted charts or very large images can fall back to an alt-text label.

**Why doesn’t the shortcut fire?** Open **chrome://extensions/shortcuts** and assign a free shortcut. Chrome or the operating system can reserve certain combinations.

**Where are PDF bookmarks?** The export has semantic headings and clickable contents entries. Chrome’s regular print dialog offers no separate bookmark control, so the document-outline panel depends on the PDF generation path and viewer.

**What if a model, timestamp, or citation is missing?** The exporter uses what ChatGPT exposes on the page. Open a canvas before export. For additional cases and local verification steps, see the [test checklist and troubleshooting guide](docs/LOCAL_TESTING.md).

## Project structure

| Directory | Contents |
| --- | --- |
| src | MV3 manifest, service worker, extraction, export, and extension pages |
| assets | SVG icon source and Chrome Web Store listing images |
| docs | Local test checklist and Chrome Web Store publishing guide |
| scripts | Build, ZIP packaging, and store asset generation |
| tests | Unpacked-browser integration tests and synthetic conversations |

## Roadmap

- Add more extraction fixtures for ChatGPT layout and Canvas variations.
- Improve source chip and attachment coverage as ChatGPT exposes more metadata.
- Localize extension controls and generated document labels.

## Contributing

Open an issue with your Chrome version, the chat layout involved, and steps to reproduce using a synthetic or public conversation. Keep ChatGPT DOM selectors in **src/selectors.js**. Before opening a pull request, run **npm run build**, install Chromium with **npx playwright install chromium**, and run **npm test**. Use Conventional Commit messages.

See the [changelog](CHANGELOG.md), [Chrome Web Store publishing guide](docs/PUBLISHING.md), and [MIT license](LICENSE).

ChatPDF Pro is an independent extension and is not affiliated with OpenAI.
