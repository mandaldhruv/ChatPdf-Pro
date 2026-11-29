import {mkdir, readFile, readdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {zipSync} from 'fflate';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(root, 'dist');
const release = resolve(root, 'release');
const manifest = JSON.parse(await readFile(resolve(dist, 'manifest.json'), 'utf8'));
const entries = {};

async function addDirectory(directory, prefix = '') {
  for (const file of await readdir(directory, {withFileTypes: true})) {
    const path = resolve(directory, file.name);
    if (file.isDirectory()) await addDirectory(path, prefix + file.name + '/');
    else if (file.isFile()) entries[prefix + file.name] = await readFile(path);
  }
}

await addDirectory(dist);
await mkdir(release, {recursive: true});
const filename = 'chatpdf-pro-' + manifest.version + '.zip';
await writeFile(resolve(release, filename), zipSync(entries, {level: 9, mtime: new Date(2020, 0, 1)}));
console.log('Packaged release/' + filename + ' with manifest.json at the archive root.');
