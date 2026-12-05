// End-to-end: the CLI exit codes and the structure of report.md (static checks only, no Chrome).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const run = promisify(execFile);
const tools = join(dirname(fileURLToPath(import.meta.url)), '..');
const audit = (args) => run('node', [join(tools, 'audit.mjs'), ...args]).then(() => 0, (e) => e.code);

test('failed audit: exit 1, errors listed before warnings', async () => {
  const out = await mkdtemp(join(tmpdir(), 'lz-rep-'));
  try {
    assert.equal(await audit([join(tools, 'test', 'fixtures', 'broken'), '--no-browser', '--quiet', '--out', out]), 1);
    const md = await readFile(join(out, 'report.md'), 'utf8');
    assert.match(md, /^# lz-audit report\n\n\*\*FAILED: \d+ error\(s\) to fix\*\*/);
    const e = md.indexOf('## Errors: must fix');
    const w = md.indexOf('## Warnings: should fix');
    assert.ok(e > 0 && w > e, 'errors section comes before warnings section');
    const json = JSON.parse(await readFile(join(out, 'report.json'), 'utf8'));
    assert.ok(json.findings.every((f) => ['error', 'warning'].includes(f.level)));
  } finally {
    await rm(out, { recursive: true, force: true });
  }
});

test('warnings only: passes normally, fails with --strict', async () => {
  const site = await mkdtemp(join(tmpdir(), 'lz-site-'));
  const out = await mkdtemp(join(tmpdir(), 'lz-rep-'));
  try {
    await run('node', [join(tools, 'new-site.mjs'), site, '--force']);
    assert.equal(await audit([site, '--no-browser', '--quiet', '--out', out]), 0);
    assert.match(await readFile(join(out, 'report.md'), 'utf8'), /\*\*PASSED with \d+ warning\(s\)\.\*\*/);
    assert.equal(await audit([site, '--no-browser', '--quiet', '--strict', '--out', out]), 1);
    assert.match(await readFile(join(out, 'report.md'), 'utf8'), /\*\*FAILED in strict mode/);
  } finally {
    await rm(site, { recursive: true, force: true });
    await rm(out, { recursive: true, force: true });
  }
});

test('bad arguments: exit 2', async () => {
  assert.equal(await audit(['/nonexistent-dir-for-lz-test']), 2);
  assert.equal(await audit(['--bogus-flag']), 2);
});
