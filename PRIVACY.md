# ChatPDF Pro privacy policy

ChatPDF Pro processes the ChatGPT conversation you choose to export in your browser. It reads the conversation text, displayed metadata, attachments and images referenced in the page, and any supported canvas content already open in the conversation. It uses this information to produce the PDF, Markdown, or HTML you request. The developer receives no conversation data. The extension has no analytics, advertising, tracking, account system, or developer-operated export service.

## Image requests

The extension may request an image from its existing URL to embed it in your export. ChatGPT and OpenAI image hosts may receive credentials already managed by your browser so it can retrieve images you can access. If you grant optional external image access, the extension can also request images referenced by the selected conversation from other HTTPS hosts. Those requests omit browser credentials and the conversation’s referrer. Requests disclose the requested image URL and ordinary connection information to the image host. The extension does not upload the conversation or generated files to those hosts.

## Storage and your controls

Opening **Select messages** keeps a temporary copy of the scanned messages in that tab’s memory for up to two minutes so you can export your selection without scrolling through the chat again. A new selection scan replaces the copy. Leaving the page clears it. This selection copy is never written to disk or synced.

**Fix PDF links for Drive** reads only the PDF you select. Chrome updates the contents links locally and downloads a separate copy. The extension does not upload the file to Drive or any other service.

Export content is held temporarily in Chrome’s extension session storage. When a conversation exceeds its practical size limit, encrypted export data may be staged in browser-local IndexedDB. The decryption key stays in session storage. Closing the preview normally removes the temporary copy. Active previews expire for reload after 30 minutes, expired records are cleaned up on later export activity, and unreadable encrypted remnants are cleared on a fresh browser extension session. Restarting Chrome clears extension session data. Previously saved PDF, Markdown, and HTML files stay wherever you saved them.

Chrome’s built-in storage sync stores formatting and interface preferences. If Chrome sync is enabled, Chrome can sync those preferences across your devices. Conversation content is excluded from that sync. You can revoke optional external image access in ChatPDF Pro options or Chrome extension settings. Removing the extension clears its extension data.

## Limited Use and contact

ChatPDF Pro’s use of information received from Google APIs adheres to the Chrome Web Store User Data Policy, including its Limited Use requirements. The extension does not sell or share user data with advertisers or data brokers. You can reach the publisher through the support or contact channel on the Chrome Web Store listing.
