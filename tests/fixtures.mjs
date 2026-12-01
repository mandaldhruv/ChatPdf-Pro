const fence = String.fromCharCode(96).repeat(3);

export const sharedChat = String.raw`<!doctype html>
<html><head><title>Making a neighborhood rain garden | ChatGPT</title>
<meta property="og:title" content="Making a neighborhood rain garden">
<style>body {font: 16px system-ui} svg {vertical-align: middle}</style>
</head><body><main>
<article data-testid="conversation-turn-1"><div data-message-author-role="user" data-message-id="first">
<time datetime="2026-01-14T11:54:00Z" hidden></time>
<p>How large should a rain garden be for a 60 m² roof?</p>
<button data-testid="file-pill" data-file-name="site-notes.pdf">site-notes.pdf</button>
</div></article>
<article data-testid="conversation-turn-2"><div data-message-author-role="assistant" data-message-id="second" data-message-model-slug="gpt-demo">
<div class="markdown">
<h2>Start with the roof and a design storm</h2>
<p>For a roof this size, a garden of about <strong>9–10 m²</strong> is a reasonable starting point. Measure the roof area draining to the garden and confirm how quickly the soil absorbs water.</p>
<p>The volume estimate uses rainfall depth and roof area. For a 25 mm design storm:</p>
<div class="katex-display"><span class="katex"><math><semantics><mrow><mi>V</mi></mrow><annotation encoding="application/x-tex">V = A \times d = 60 \times 0.025 = 1.5\,\mathrm{m}^3</annotation></semantics></math></span></div>
<table><thead><tr><th>Input</th><th>Example</th></tr></thead><tbody>
<tr><td>Roof area</td><td>60 m²</td></tr>
<tr><td>Design storm</td><td>25 mm</td></tr>
<tr><td>Estimated runoff</td><td>1.5 m³</td></tr>
</tbody></table>
<blockquote>Check local guidance and keep overflow directed away from buildings.</blockquote>
<p>See <a href="https://www.epa.gov/soakuptherain/soak-rain-rain-gardens">EPA Rain Gardens</a> for guidance.
<sup><a href="#note-1">1</a></sup></p>
<figure><svg xmlns="http://www.w3.org/2000/svg" width="340" height="86" viewBox="0 0 340 86" role="img" aria-label="Garden cross section">
<defs><clipPath id="garden-boundary"><rect width="340" height="86" rx="10"/></clipPath></defs>
<g clip-path="url(#garden-boundary)"><rect width="340" height="86" fill="#eff3ff"/>
<path fill="#568864" d="M0 20h88l50 34h64l50-34h88v66H0z"/>
<path stroke="#3057d5" stroke-width="4" fill="none" d="M129 48h82"/>
<text x="17" y="71" fill="#fff" font-size="14">Soil and planted basin</text>
</g></svg><figcaption>Rain garden cross section</figcaption></figure>
<pre><div data-testid="code-block-language">python</div><code class="language-python">roof_area = 60
rainfall_m = 0.025
runoff = roof_area * rainfall_m
print(f"Estimated runoff: {runoff:.1f} m³")</code></pre>
<img src="/fixture/image.png" alt="Uploaded sketch">
<button type="button" aria-label="Open image"><img src="/fixture/generated.png" alt="Generated garden plan" loading="lazy"></button>
<img src="/fixture/chart.svg" alt="Linked SVG chart">
<img src="https://images.example.test/blocked.png" alt="External reference">
<canvas id="chart" width="180" height="70" aria-label="Canvas chart"></canvas>
<p id="note-1">Footnote on local soil infiltration.</p>
</div></div></article>
<article data-testid="conversation-turn-3" data-turn="user"><div class="user-message">What should I check before digging?</div></article>
<article data-testid="conversation-turn-4" data-turn="assistant"><div class="markdown"><ol><li>Locate utilities.</li><li>Check the site slope.</li><li>Run an infiltration test.</li></ol></div></article>
<aside><h2 data-testid="canvas-title">Field notes</h2><div data-testid="canvas-editor"><div contenteditable="true"><p>Confirm the overflow route after a storm.</p></div></div></aside>
</main>
<script>
const pen = document.getElementById('chart').getContext('2d');
pen.fillStyle = '#2749bd';
pen.fillRect(12, 35, 24, 35);
pen.fillRect(53, 18, 24, 52);
</script>
</body></html>`;

export const virtualChat = String.raw`<!doctype html><html><head><title>Long conversation</title>
<style>body { margin: 0; } main { height: 550px; overflow: auto; } article { position: absolute; height: 68px; }</style>
</head><body><main data-testid="conversation-scroll-container">
<div id="turns" style="height:35360px; position:relative"></div>
</main><script>
const root = document.querySelector('main');
const turns = document.getElementById('turns');
function visible() {
  const start = Math.max(0, Math.floor(root.scrollTop / 68) - 1);
  const end = Math.min(520, start + 12);
  const fragment = document.createDocumentFragment();
  for (let i = start; i < end; i++) {
    const article = document.createElement('article');
    article.dataset.testid = 'conversation-turn-' + i;
    article.style.top = (i * 68) + 'px';
    const message = document.createElement('div');
    message.dataset.messageAuthorRole = i % 2 ? 'assistant' : 'user';
    message.dataset.messageId = 'turn-' + i;
    message.textContent = 'Fixture message ' + (i + 1);
    article.append(message);
    fragment.append(article);
  }
  turns.replaceChildren(fragment);
}
root.scrollTop = 19550;
visible();
root.addEventListener('scroll', visible);
</script></body></html>`;

export const modernSharedChat = '<!doctype html><title>Modern shared chat</title>'
  + '<meta property="og:title" content="Check out this chat">'
  + '<main><ol data-conversation-transcript aria-label="Conversation">'
  + '<li id="prompt-list" data-message-role="user"><h4 data-message-attribution>You said:</h4>'
  + '<button data-user-message-bubble><p data-user-message-copy>Explain this chart.</p></button>'
  + '<div data-message-actions>Prompt UI</div></li>'
  + '<li id="answer-list" data-message-role="assistant"><h4 data-message-attribution>ChatGPT said:</h4>'
  + '<div data-assistant-markdown><p>The chart shows two branches.</p></div>'
  + '<div data-message-content-controls>Response UI</div></li></ol></main>';

export const modernKeyedChat = '<!doctype html><title>Modern keyed chat</title><main>'
  + '<div data-turn-key="pair-1"><div data-chatgpt-search-unit-key="part-1:user">'
  + '<div data-user-message-bubble><p>Draw a tree.</p></div></div>'
  + '<div data-chatgpt-search-unit-key="part-1:assistant"><h4 data-conversation-role="assistant">ChatGPT said:</h4>'
  + '<div data-chatgpt-search-message-ids="answer-1"><div data-markdown-text-style><p>Here is a tree.</p>'
  + '<svg viewBox="0 0 90 60" width="90" height="60" aria-label="Tree diagram"><path d="M45 10 L10 45 M45 10 L80 45" stroke="#263b90"/></svg>'
  + '</div></div></div></div>'
  + '<div data-turn-key="pair-2"><div data-user-message-bubble><p>Label the branches.</p></div>'
  + '<div data-markdown-text-style><div data-assistant-markdown><p>Left and right.</p></div></div></div>'
  + '</main>';

function loadRepliesOnSight() {
  const root = document.querySelector('main');
  const timers = new Map();
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      const body = target.querySelector('[data-assistant-markdown]');
      clearTimeout(timers.get(target));
      if (!isIntersecting) {
        target.setAttribute('aria-busy', 'true');
        body.textContent = '';
        continue;
      }
      const index = target.dataset.fixtureReply;
      body.textContent = 'Starting answer ' + index;
      timers.set(target, setTimeout(() => {
        body.textContent = 'Complete answer ' + index;
        target.removeAttribute('aria-busy');
      }, 500));
    }
  }, {root});
  root.scrollTop = 630;
  for (const reply of root.querySelectorAll('[data-fixture-reply]')) observer.observe(reply);
  // Simulate a persistent layout shift from a footer that changes height.
  const footer = root.querySelector('footer');
  setInterval(() => { footer.style.height = footer.style.height === '4px' ? '0px' : '4px'; }, 95);
}

export const delayedRepliesChat = '<!doctype html><title>Delayed replies</title>'
  + '<style>main{height:400px;overflow:auto} li{min-height:170px;overflow-anchor:none}</style>'
  + '<main><ol data-conversation-transcript>'
  + [1, 2, 3, 4, 5].map(index => '<li data-message-role="user" id="question-' + index + '">Question ' + index + '</li>'
    + '<li data-message-role="assistant" aria-busy="true"' + (index === 3 ? '' : ' id="reply-' + index + '"')
    + ' data-fixture-reply="' + index
    + '"><h4 data-message-attribution>ChatGPT said:</h4><div data-assistant-markdown></div></li>').join('')
  + '</ol><footer></footer></main><script>(' + loadRepliesOnSight.toString() + ')();</script>';

export const missingReplyChat = '<!doctype html><title>Unavailable reply</title>'
  + '<main><ol data-conversation-transcript>'
  + '<li id="question" data-message-role="user">Explain the result.</li>'
  + '<li id="reply" data-message-role="assistant"><h4 data-message-attribution>ChatGPT said:</h4>'
  + '<div data-assistant-markdown></div></li></ol></main>';

function loadGeneratedImage() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 480;
  const context = canvas.getContext('2d');
  const pixels = context.createImageData(canvas.width, canvas.height);
  let state = 11;
  for (let i = 0; i < pixels.data.length; i += 4) {
    state = Math.imul(state, 1664525) + 1013904223;
    pixels.data[i] = state >>> 24;
    pixels.data[i + 1] = state >>> 16;
    pixels.data[i + 2] = state >>> 8;
    pixels.data[i + 3] = 255;
  }
  context.putImageData(pixels, 0, 0);
  canvas.toBlob(blob => {
    document.querySelector('img').src = URL.createObjectURL(blob);
  });
}

export const generatedImageChat = '<!doctype html><title>Generated image</title><main>'
  + '<div data-turn-key="image-turn"><div data-chatgpt-search-unit-key="image-turn:user">'
  + '<div data-user-message-bubble>Generate an image.</div></div>'
  + '<div data-chatgpt-search-message-ids="image-tool"><div data-testid="generated-image-gallery">'
  + '<button data-testid="generated-image-preview"><img alt="Generated image 1"></button>'
  + '<button>Edit</button></div></div>'
  + '</div></main><script>(' + loadGeneratedImage.toString() + ')();</script>';

export {fence};
