import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {relative, resolve} from 'node:path';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

test('GitHub source download contains the complete release runtime', async () => {
  const dist = resolve(root, 'dist');
  const source = resolve(root, process.env.CHATPDF_TEST_EXTENSION || '.');
  const files = await readdir(dist, {recursive: true, withFileTypes: true});
  for (const file of files.filter(entry => entry.isFile())) {
    const path = resolve(file.parentPath, file.name);
    const name = relative(dist, path);
    const [built, downloaded] = await Promise.all([readFile(path), readFile(resolve(source, name))]);
    // Git may check out application text with platform-specific line endings.
    const same = built.equals(downloaded) || (!built.includes(0) &&
      built.toString().replaceAll('\r\n', '\n') === downloaded.toString().replaceAll('\r\n', '\n'));
    assert.ok(same, name + ' differs from dist. Rebuild and run npm run sync-assets.');
  }
  const manifest = JSON.parse(await readFile(resolve(source, 'manifest.json'), 'utf8'));
  assert.equal(manifest.version, JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8')).version);
});
