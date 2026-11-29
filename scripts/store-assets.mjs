import {copyFile, mkdir, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {Resvg} from '@resvg/resvg-js';

const release = new URL('../release/store/', import.meta.url);
const checkedIn = new URL('../assets/store/', import.meta.url);
await Promise.all([release, checkedIn].map(path => mkdir(path, {recursive: true})));

const tile = '<svg xmlns="http://www.w3.org/2000/svg" width="440" height="280" viewBox="0 0 440 280">'
  + '<rect width="440" height="280" fill="#172540"/>'
  + '<path d="M265 0h175v280h-57z" fill="#2749bd"/>'
  + '<g transform="translate(291 63) rotate(8 52 62)">'
  + '<rect x="11" y="10" width="98" height="134" rx="10" fill="#172540" opacity=".24"/>'
  + '<path d="M0 0h74l25 25v109H0z" fill="#fff"/>'
  + '<path d="M74 0v26h25z" fill="#a9baff"/>'
  + '<path d="M16 39h66v35H40l-13 11V74H16z" fill="#2749bd" stroke="#2749bd" stroke-width="4" stroke-linejoin="round"/>'
  + '<path d="M27 52h44M27 61h32" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'
  + '<path d="M17 102h65M17 115h50" stroke="#c8d2e5" stroke-width="4" stroke-linecap="round"/>'
  + '</g>'
  + '<g font-family="Segoe UI, Arial, sans-serif"><text x="34" y="107" fill="#fff" font-size="36" font-weight="700">ChatPDF Pro</text>'
  + '<text x="36" y="214" fill="#b6c7ff" font-size="15" font-weight="600">PDF  /  Markdown  /  HTML</text></g></svg>';
await writeFile(new URL('promo-440x280.png', release), new Resvg(tile).render().asPng());
await copyFile(new URL('../dist/icons/icon128.png', import.meta.url), new URL('icon-128x128.png', release));
await copyFile(new URL('../test-results/preview-light-1280x800.png', import.meta.url),
  new URL('preview-light-1280x800.png', release));
await copyFile(new URL('../test-results/options-1280x800.png', import.meta.url),
  new URL('options-1280x800.png', release));
await Promise.all(['promo-440x280.png', 'icon-128x128.png', 'preview-light-1280x800.png', 'options-1280x800.png']
  .map(name => copyFile(new URL(name, release), new URL(name, checkedIn))));
console.log('Store images are in ' + fileURLToPath(release));
