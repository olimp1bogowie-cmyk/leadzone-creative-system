import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { startServer, resolveFile } from '../lib/server.mjs';

const site = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'broken');

test('resolveFile refuses paths outside the root', async () => {
  assert.equal(await resolveFile(site, '/../../package.json'), null);
  assert.equal(await resolveFile(site, '/%2e%2e/%2e%2e/package.json'), null);
});

test('resolveFile maps / and extensionless URLs', async () => {
  assert.equal(await resolveFile(site, '/'), join(site, 'index.html'));
  assert.equal(await resolveFile(site, '/about'), join(site, 'about.html'));
});

test('server serves files with content types and 404s', async () => {
  const s = await startServer(site);
  try {
    const ok = await fetch(s.url + '/about.html');
    assert.equal(ok.status, 200);
    assert.match(ok.headers.get('content-type'), /text\/html/);
    assert.equal((await fetch(s.url + '/nope.html')).status, 404);
  } finally {
    await s.close();
  }
});
