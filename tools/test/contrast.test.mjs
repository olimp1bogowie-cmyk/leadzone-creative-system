// A palette change must not silently break accessibility: check the core tokens
// and the demo site's rebranded tokens.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { checkTokenContrast, contrast } from '../lib/contrast.mjs';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

test('contrast() matches known WCAG values', () => {
  assert.equal(contrast('#000000', '#ffffff').toFixed(0), '21');
  assert.equal(contrast('#777777', '#ffffff').toFixed(2), '4.48');
  assert.equal(contrast('#fff', '#ffffff').toFixed(0), '1');
  assert.equal(contrast('red', '#ffffff'), null);
});

for (const file of ['components/core/tokens.css', 'examples/demo-site/css/styles.css']) {
  test(`token contrast in ${file}`, async () => {
    const results = checkTokenContrast(await readFile(join(repo, file), 'utf8'));
    const bad = results.filter((r) => !r.ok).map((r) => `${r.fg} on ${r.bg}: ${r.ratio?.toFixed(2) ?? 'unresolved'} < ${r.min}`);
    assert.deepEqual(bad, []);
  });
}
