import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { nodeVersionOk } from '../lib/node-version.mjs';

test('supported Node.js versions match package.json engines', async () => {
  for (const v of ['22.22.0', '22.23.5', '24.8.0', '24.11.1', '25.0.0', '26.1.0']) assert.ok(nodeVersionOk(v), v);
  for (const v of ['20.19.0', '22.21.9', '23.11.0', '24.7.0', '18.20.0']) assert.ok(!nodeVersionOk(v), v);
  const pkg = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.engines.node, '^22.22.0 || >=24.8.0', 'update tools/lib/node-version.mjs when engines change');
});
