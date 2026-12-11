# ChatPDF Pro

ChatPDF Pro is a Manifest V3 Chrome extension for exporting conversations you can open in ChatGPT. It supports regular chats under /c/ and shared conversations under /share/. The PDF path uses Chrome’s print engine for selectable text, live links, and vector SVG diagrams. Markdown and self-contained HTML exports use the same message selection.

## Install and test locally

1. Use desktop Chrome 131 or newer. To rebuild from source, install Node.js 22 or newer and run the following commands from this directory.

   ~~~shell
   npm ci
   npm run build
   ~~~

2. Open **chrome://extensions**, turn on **Developer mode**, select **Load unpacked**, and choose **dist**. Also check the extracted release and GitHub source ZIPs in separate profiles. For each, select the folder containing **manifest.json**. In the source ZIP this is the project root alongside **src**.
3. Open a conversation on ChatGPT and open the ChatPDF Pro toolbar popup. Choose **Export this chat to PDF**. In Chrome’s print dialog, set **Destination** to **Save as PDF**, keep **Margins** on **Default** to preserve the document’s margins, and save the file.
4. Open **Select messages** before export if you want a subset. **Hide user messages** also applies to the shortcut, context menu, and floating button. The table of contents lists user questions included in the export.
5. Use the right-click **Export this chat to PDF** item or press **Ctrl+Shift+P** on Windows/Linux or **Command+Shift+P** on macOS. If another shortcut takes priority or Chrome leaves the command unassigned, set another key at **chrome://extensions/shortcuts**.
6. Use **Options** for the font family, floating button, and optional external image access. If you already had a ChatGPT tab open when you loaded the extension, refresh it once to enable the floating button.

You can reload the unpacked extension from its card after rebuilding. Reload any open ChatGPT tabs as well.

## Local test checklist

| Case | Verify |
| --- | --- |
| Short conversation | Speaker labels, title and available metadata. Save the PDF, select text in a viewer, and follow both the contents and a website link. |
| Code-heavy conversation | Language labels and syntax colors. Long lines wrap and an oversized block can continue onto another page. |
| Math | Inline and display equations render with bundled KaTeX fonts. Try an HTML export and reopen it offline. |
| Tables | A long table can span pages, repeat its header, and avoid splitting rows that fit on one page. |
| Images and attachments | Test a ChatGPT upload, a generated image, an external HTTPS image both with and without permission, an SVG chart, a canvas chart, and an attachment name. An unavailable image should show its alt text and a link when the source has a usable URL. |
| Long conversation | Load a conversation with at least 500 messages. Compare the first and last messages, verify order, and check that the original scroll position is restored. |
| Shared conversation | Open a share link in a browser profile where it is accessible. Export through the popup and try the context menu. |
| Themes and paper | Print in Light, Dark, and Print-saver. Verify margins, page sizes, page numbers, and running text on both A4 and Letter. |
| Selection and notes | Select a subset, hide user messages, and check that omitted messages and their sources stay out. Open a ChatGPT Canvas before export to include its rendered content. |
| Other formats | Download Markdown and HTML. Check the Markdown code fences and math source, then open the HTML with the network offline. |

The automated browser test uses synthetic ChatGPT pages so it can verify exports without an account. Run it after installing Playwright’s Chromium build.

~~~shell
npm run build
npx playwright install chromium
npm test
~~~

## Troubleshooting

- **Open a ChatGPT conversation first.** Open a supported conversation URL. If the extension was just installed or updated, reload ChatGPT and try again.
- **Messages look incomplete.** Wait for ChatGPT to finish loading or generating. Export the active branch as displayed. ChatPDF Pro can capture turns the page makes available during scrolling. It has no access to undisplayed branches or messages removed by ChatGPT.
- **An image is unavailable.** Enable external image access if the image belongs to another website. For an expired attachment, reopen or refresh the chat before exporting. Chrome or the image host may block a request. Some protected, tainted, or exceptionally large images may still be unavailable.
- **A model or timestamp is missing.** The extension uses the details exposed by the page. If no conversation timestamp is available, the cover labels the date as the export date.
- **Canvas or citations are incomplete.** Open the canvas in ChatGPT before exporting it. Sources, attachment names, footnotes, and canvas content must be present in the page. Hover-only citation details with no exposed link and content hidden by an editor’s virtualization can be unavailable.
- **The PDF has no bookmark sidebar.** The document has semantic headings and the contents links are clickable. A PDF’s bookmark panel depends on the browser’s PDF output path and the viewer. Chrome’s ordinary Save as PDF dialog has no bookmark setting.
- **Dark PDFs show white edges.** Choose **Save as PDF** and keep **Margins** on **Default** so Chrome uses the document's page styling. If a physical printer leaves white edges, check whether it supports borderless printing.

See [Privacy policy](../PRIVACY.md) and [Chrome Web Store release guide](PUBLISHING.md).
