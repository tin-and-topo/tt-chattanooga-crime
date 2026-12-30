import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function read(rel) {
  return readFileSync(join(root, rel), 'utf8');
}

test('Node pin files match package.json engines', () => {
  const nvmrc = read('.nvmrc').trim();
  const nodeVersion = read('.node-version').trim();
  const pkg = JSON.parse(read('package.json'));

  assert.equal(nvmrc, '26.15.1');
  assert.equal(nodeVersion, nvmrc);
  assert.equal(pkg.engines?.node, nvmrc);
  assert.match(pkg.packageManager ?? '', /^npm@\d+\.\d+\.\d+$/);
});

test('.env.example lists public Vite names with empty values', () => {
  const example = read('.env.example');
  assert.match(example, /^VITE_SUPABASE_URL=$/m);
  assert.match(example, /^VITE_SUPABASE_ANON_KEY=$/m);
  for (const line of example.split('\n')) {
    if (!line || line.startsWith('#')) continue;
    assert.match(line, /^[A-Z0-9_]+=$/);
  }
  assert.doesNotMatch(example, /^FBI_CRIME_API_KEY=/m);
});

test('the Vite entry files required to build exist', () => {
  for (const rel of ['index.html', 'src/main.tsx', 'src/App.tsx', 'src/components/Map.tsx']) {
    assert.ok(read(rel).length > 0, `${rel} should exist`);
  }
});
