// The scaffolder output must pass the static checks, and the gallery must match the snippets.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadConfig } from '../lib/config.mjs';
import { discoverPages, checkHtml, checkSeo, checkLinks } from '../lib/static-checks.mjs';

const run = promisify(execFile);
const tools = join(dirname(fileURLToPath(import.meta.url)), '..');

for (const sections of ['hero,feature-grid,steps,pricing,testimonials,faq,contact-form', 'hero,pricing']) {
  test(`new-site with sections ${sections} passes static checks`, async () => {
    const dir = await mkdtemp(join(tmpdir(), 'lz-site-'));
    try {
      await run('node', [join(tools, 'new-site.mjs'), dir, '--force', '--name', 'Test & Co', '--sections', sections]);
      const config = await loadConfig(dir);
      const pages = await discoverPages(dir);
      assert.deepEqual(pages, ['404.html', 'index.html', 'privacy.html']);
      const errors = [
        ...(await checkHtml(dir, pages)),
        ...(await checkSeo(dir, pages, config)),
        ...(await checkLinks(dir, pages, config)).findings,
      ].filter((f) => f.level === 'error');
      assert.deepEqual(errors, []);
      const ld = (await readFile(join(dir, 'index.html'), 'utf8')).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
      assert.equal(JSON.parse(ld).name, 'Test & Co');
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
}

test('component gallery is up to date', async () => {
  await run('node', [join(tools, 'build-gallery.mjs'), '--check']);
});
