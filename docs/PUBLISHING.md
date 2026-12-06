# Publish ChatPDF Pro in the Chrome Web Store

## 1. Register a developer account

1. Turn on 2-Step Verification for the Google account you will use to publish.
2. Open the Chrome Web Store Developer Dashboard, sign in, accept the developer agreement and policies, and pay the one-time developer registration fee. Google originally announced **US$5**. Use the amount, currency, and taxes shown during registration.
3. Complete the account and publisher details, verify contact information, and complete any identity or trader-status steps the dashboard requests.

[Developer Dashboard](https://chrome.google.com/webstore/devconsole) · [Developer registration](https://developer.chrome.com/docs/webstore/register) · [Registration fee announcement](https://blog.chromium.org/2010/08/security-improvements-and-registration.html) · [Developer policies](https://developer.chrome.com/docs/webstore/program-policies/policies)

## 2. Test and package the extension

1. Follow the **Load unpacked** steps in the [README](../README.md) and run the [test checklist](LOCAL_TESTING.md). Use a shared test conversation reviewers can open without signing in.
2. Run:

   ~~~shell
   npm ci
   npm run package
   ~~~

3. Upload the versioned `chatpdf-pro-*.zip` produced in `release/` through **New item**. Open the ZIP before uploading and check that **manifest.json** is at its root with the JavaScript, HTML, icons, vendor scripts, and fonts alongside it. The ZIP should contain the built extension files and their bundled licenses.

[Chrome publish guide](https://developer.chrome.com/docs/webstore/publish)

## 3. Complete the listing

- **Name** — ChatPDF Pro
- **Category** — Workflow & Planning under Productivity.
- **Language** — English.
- **Extension icon** — [128 × 128 PNG](../assets/store/icon-128x128.png).
- **Screenshots** — Upload one to five 1280 × 800 screenshots. The [PDF preview](../assets/store/preview-light-1280x800.png) and [options screen](../assets/store/options-1280x800.png) show the actual extension with sample data.
- **Small promotional tile** — [440 × 280 PNG](../assets/store/promo-440x280.png).
- **Support** — Add a support link that you monitor. Fill in any publisher or website fields relevant to your account.

[Listing requirements](https://developer.chrome.com/docs/webstore/cws-dashboard-listing) · [Image specifications](https://developer.chrome.com/docs/webstore/images) · [Listing categories](https://developer.chrome.com/docs/webstore/best-practices)

To regenerate the provided assets, run the automated Chrome test from the README and then run **npm run store-assets**.

### Description to paste

> Save a ChatGPT conversation as a readable PDF with selectable text, clickable links, and a table of contents. ChatPDF Pro works with open conversations and shared ChatGPT links.
>
> Choose the messages you want to keep, optionally hide user messages, and customize your export with A4 or Letter paper, Light, Dark, or Print-saver styling, a cover, and a Sources & Links appendix. The exporter preserves supported code blocks, tables, equations, images, and charts. You can also download Markdown or self-contained HTML.
>
> Open a ChatGPT conversation, select **Export this chat to PDF**, then choose **Save as PDF** in Chrome. Chat content is processed on your device. The extension has no analytics or export server. If you choose to include external images, Chrome requests optional access so the extension can retrieve images already referenced by the conversation.
>
> ChatPDF Pro is an independent extension and is not affiliated with OpenAI.

## 4. Host the policy and complete Privacy practices

1. For GitHub Pages, use this repository or a separate public repository. Add a file named **privacy.md** to the branch or folder you publish. Copy [PRIVACY.md](../PRIVACY.md) into it with a YAML front matter block containing a title and **permalink: /privacy/**. Add a monitored support contact when your listing is ready.

   ~~~yaml
   ---
   title: ChatPDF Pro privacy policy
   permalink: /privacy/
   ---
   ~~~

2. Open the repository’s **Settings → Pages**. Choose **Deploy from a branch**, then select **main** and **/(root)**. After deployment, use the Pages site URL with **/privacy/** appended. Verify that it opens in a signed-out window, then paste that HTTPS URL into the dashboard’s privacy policy field.
3. Paste the single purpose and permissions justifications below into their corresponding fields. If the dashboard groups host permissions in one field, combine the three host entries.
4. Answer the dashboard’s data-handling questions for the build you submit. The extension reads website content locally, uses browser-local temporary storage, and does not send that content to a developer or analytics service. If asked which user data it accesses or handles, disclose the conversation content and its potentially sensitive contents. For a question explicitly about collecting or transmitting reader data off-device, distinguish local processing from requests for existing image URLs and Chrome’s built-in settings sync. Confirm the required Limited Use certifications only after checking that the release matches these disclosures.
5. For remote code, declare **No**. All executable code and math fonts ship inside the ZIP. Images retrieved during an export are treated as data.

[GitHub Pages publishing](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Chrome privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy) · [User data FAQ](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq)

### Single purpose to paste

> Export a ChatGPT conversation that the user can open into a printable PDF, Markdown, or self-contained HTML, with controls for the messages and formatting included in the export.

### Permission justifications to paste

| Permission | Text |
| --- | --- |
| activeTab | Used when the user invokes the extension through the toolbar, context menu, or keyboard to identify the active tab for the requested export. |
| scripting | Runs the bundled conversation extractor in the selected ChatGPT tab only when the user starts message selection or export. |
| storage | Saves formatting and interface preferences through Chrome sync and holds in-progress exports locally using Chrome session storage. |
| contextMenus | Adds the user-invoked “Export this chat to PDF” context menu on supported ChatGPT sites. |
| chatgpt.com and chat.openai.com | Allows extraction from open ChatGPT conversations or shared links and supports an optional floating export button on these sites. The content script does not read the conversation until the user starts export or message selection. |
| *.oaiusercontent.com | Allows embedding ChatGPT-hosted images already referenced by the requested conversation, including supported uploads and generated images. |
| Optional HTTPS sites | Requested only if the user enables external images. Used to retrieve image URLs already present in the requested conversation, without cookies or a conversation referrer. This access can be revoked in Options. |

## 5. Submit for review

1. Add clear test instructions and a clean, public ChatGPT share link. Tell reviewers to open the link, click the extension’s toolbar button, choose **Export this chat to PDF**, and save using Chrome’s PDF destination. Include any extra steps for reviewing Markdown, HTML, and external images.
2. Confirm that the ZIP contains all dependencies, the permission justifications match the manifest, your policy is publicly reachable, and your listing accurately shows the features. Missing files, broken review flows, remote executable scripts or CDN imports, broad permissions without a user-facing rationale, and inaccurate or unavailable privacy disclosures can delay review or lead to rejection.
3. Select **Submit for review**. Choose automatic publication or defer publication if you want to choose when the approved listing goes live. Google says reviews typically take a few days and can take a few weeks. Contact developer support if review remains pending for more than three weeks.

[Review process and timing](https://developer.chrome.com/docs/webstore/review-process) · [MV3 remote code guidance](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code) · [Chrome program policies](https://developer.chrome.com/docs/webstore/program-policies/policies)

## 6. Make the listing public and update it later

In **Distribution**, select **Public**, choose the countries or regions where you want to offer it, and leave the build free. The extension has no payment flow or paid features. If you deferred publication, publish the approved version from the dashboard.

For an update, increment the version in **manifest.json** and keep the package metadata in sync. Build a fresh ZIP with every runtime file, upload it to the existing listing, update any affected privacy or listing information, and submit it for review again.

[Distribution settings](https://developer.chrome.com/docs/webstore/cws-dashboard-distribution) · [Updating a published item](https://developer.chrome.com/docs/webstore/update)
