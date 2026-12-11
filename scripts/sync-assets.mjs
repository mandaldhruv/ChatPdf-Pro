import {cp, readdir, unlink} from 'node:fs/promises';
import {relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

// Only these two directories contain generated runtime assets. Never copy
// application code back from dist or ship node_modules in a source download.
const root = fileURLToPath(new URL('../', import.meta.url));
for (const dir of ['icons', 'vendor']) {
  const source = resolve(root, 'dist', dir);
  const target = resolve(root, dir);
  await cp(source, target, {recursive: true});
  const current = new Set(await readdir(source, {recursive: true}));
  for (const file of await readdir(target, {recursive: true, withFileTypes: true})) {
    if (!file.isFile()) continue;
    const path = resolve(file.parentPath, file.name);
    if (!current.has(relative(target, path))) await unlink(path);
  }
}
console.log('Updated the icons and vendor files for GitHub source downloads.');
