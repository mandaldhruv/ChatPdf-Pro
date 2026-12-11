import {cp, mkdir, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Resvg} from '@resvg/resvg-js';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(root, 'dist');
const from = path => resolve(root, path);
const to = path => resolve(output, path);
const sources = [
  'background.js', 'common.js', 'content.js', 'controls.js', 'floating.css',
  'floating.js', 'media.js', 'markdown.js', 'message.css', 'options.html', 'options.js', 'popup.css', 'popup.html',
  'popup.js', 'pdf-links.js', 'print.css', 'print.html', 'print.js', 'sanitize.js', 'selectors.js', 'store.js'
];
const vendors = {
  'dompurify/dist/purify.min.js': 'purify.min.js',
  'dompurify/LICENSE': 'DOMPurify-LICENSE',
  'katex/dist/katex.min.js': 'katex.min.js',
  'katex/LICENSE': 'KaTeX-LICENSE',
  'pdf-lib/dist/pdf-lib.esm.min.js': 'pdf-lib.esm.min.js',
  'pdf-lib/LICENSE.md': 'PDF-LIB-LICENSE',
  '@pdf-lib/standard-fonts/LICENSE.md': 'PDF-Standard-Fonts-LICENSE',
  '@pdf-lib/upng/LICENSE': 'UPNG-LICENSE',
  'pako/LICENSE': 'Pako-LICENSE',
  'tslib/LICENSE.txt': 'TSLib-LICENSE',
  '@highlightjs/cdn-assets/highlight.min.js': 'highlight.min.js',
  '@highlightjs/cdn-assets/LICENSE': 'Highlight.js-LICENSE',
  '@fontsource-variable/inter/LICENSE': 'Inter-LICENSE',
  '@fontsource-variable/source-serif-4/LICENSE': 'Source-Serif-4-LICENSE',
  '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2': 'fonts/inter-latin.woff2',
  '@fontsource-variable/source-serif-4/files/source-serif-4-latin-wght-normal.woff2': 'fonts/source-serif-4-latin.woff2'
};

await rm(output, {force: true, recursive: true});
await Promise.all(['icons', 'vendor/fonts', 'src'].map(dir => mkdir(to(dir), {recursive: true})));
await Promise.all(sources.map(path => cp(from('src/' + path), to('src/' + path))));
await cp(from('manifest.json'), to('manifest.json'));
await cp(from('LICENSE'), to('LICENSE'));
await Promise.all(Object.entries(vendors).map(async ([source, target]) => {
  if (!target.endsWith('.js')) {
    await cp(from('node_modules/' + source), to('vendor/' + target));
    return;
  }
  const code = await readFile(from('node_modules/' + source), 'utf8');
  await writeFile(to('vendor/' + target), code.replace(/\n\/\/# sourceMappingURL=.*$/gm, ''));
}));

const katex = from('node_modules/katex/dist');
const fonts = (await readdir(resolve(katex, 'fonts'))).filter(name => name.endsWith('.woff2'));
await Promise.all(fonts.map(font => cp(resolve(katex, 'fonts', font), to('vendor/fonts/' + font))));
const css = (await readFile(resolve(katex, 'katex.min.css'), 'utf8'))
  .replace(/,url\((?:\.\/)?fonts\/[^)]+\.(?:woff|ttf)\) format\([^)]+\)/g, '')
  .replace(/url\(\.\/fonts\//g, 'url(fonts/');
const cssFonts = [...css.matchAll(/url\(([^)]+)\)/g)].map(match => match[1]);
if (!cssFonts.length || cssFonts.some(path => !fonts.includes(path.replace(/^fonts\//, '')))) {
  throw new Error('KaTeX CSS references a font that was not bundled.');
}
await writeFile(to('vendor/katex.min.css'), css);
await writeFile(to('vendor/fonts.css'), (await readFile(from('src/fonts.css'), 'utf8')).replace(/\r\n/g, '\n'));

const languages = from('node_modules/@highlightjs/cdn-assets/languages');
const grammarFiles = (await readdir(languages)).filter(name => name.endsWith('.min.js')).sort();
const grammars = await Promise.all(grammarFiles.map(async name => {
  const code = await readFile(resolve(languages, name), 'utf8');
  const language = JSON.stringify(name.replace(/\.min\.js$/, ''));
  return 'if (!hljs.getLanguage(' + language + ')) {\n' + code + '\n}';
}));
await writeFile(to('vendor/highlight-languages.js'), grammars.join('\n'));

const svg = await readFile(from('assets/icons/icon.svg'));
await Promise.all([16, 32, 48, 128].map(async width => {
  const icon = new Resvg(svg, {fitTo: {mode: 'width', value: width}, font: {loadSystemFonts: false}});
  await writeFile(to('icons/icon' + width + '.png'), icon.render().asPng());
}));
console.log('Built the unpacked Chrome extension in dist.');
