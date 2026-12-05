// Tests for the checks that run without a browser. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { DEFAULTS } from '../lib/config.mjs';
import { discoverPages, checkHtml, checkSeo, checkLinks, checkContent, pageUrlPath } from '../lib/static-checks.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const broken = join(here, 'fixtures', 'broken');
const has = (findings, check, text) => findings.some((f) => f.check === check && f.message.includes(text));

test('pageUrlPath maps files to served URLs', () => {
  assert.equal(pageUrlPath('index.html'), '/');
  assert.equal(pageUrlPath('blog/index.html'), '/blog/');
  assert.equal(pageUrlPath('about.html'), '/about.html');
});

test('discoverPages finds html files and honours ignore', async () => {
  assert.deepEqual(await discoverPages(broken), ['about.html', 'index.html']);
  assert.deepEqual(await discoverPages(broken, ['about.html']), ['index.html']);
});

test('html validation reports errors', async () => {
  const f = await checkHtml(broken, ['index.html']);
  assert.ok(f.some((x) => x.level === 'error'), 'expected at least one html error');
});

test('seo check catches the classic mistakes', async () => {
  const f = await checkSeo(broken, ['index.html', 'about.html'], DEFAULTS);
  assert.ok(has(f, 'seo', 'no lang attribute'));
  assert.ok(has(f, 'seo', 'Missing <meta name="viewport"'));
  assert.ok(has(f, 'seo', 'Found 2 <h1>'));
  assert.ok(has(f, 'seo', 'Missing <meta name="description">'));
  assert.ok(has(f, 'seo', 'Duplicate <title>'));
  assert.ok(has(f, 'seo', 'skips from h1 to h4'));
  assert.ok(has(f, 'seo', 'has no alt attribute'));
  assert.ok(has(f, 'seo', 'Missing robots.txt'));
  assert.ok(has(f, 'seo', 'Missing sitemap.xml'));
});

test('link check finds broken files, anchors and bad tel: links', async () => {
  const { findings } = await checkLinks(broken, ['index.html'], DEFAULTS);
  assert.ok(has(findings, 'links', 'Broken img[src] "missing.png"'));
  assert.ok(has(findings, 'links', 'Anchor "#nope" not found'));
  assert.ok(has(findings, 'links', 'Invalid tel: link'));
  assert.ok(has(findings, 'links', 'href="#"'));
});

test('content check flags placeholders but not the own-domain email', async () => {
  const demo = join(here, '..', '..', 'examples', 'demo-site');
  const clean = await checkContent(demo, ['index.html'], { siteUrl: 'https://example.com', content: { allowDemoForm: true, allowExampleDomain: true } });
  assert.deepEqual(clean, []);
  const strict = await checkContent(demo, ['index.html'], { siteUrl: 'https://other.example', content: { allowDemoForm: false } });
  assert.ok(has(strict, 'content', 'demo mode'));
  assert.ok(has(strict, 'content', 'example.com email'));
});

const contentDir = join(here, 'fixtures', 'content');

test('content check finds Polish and English placeholders', async () => {
  const f = await checkContent(contentDir, ['placeholders-pl.html'], {});
  const msgs = f.map((x) => x.message).join('\n');
  for (const expected of [
    'Lorem ipsum',
    'TODO/FIXME',
    '[MISSING',
    '"tekst zastępczy"',
    '"przykładowy tekst"',
    '"wstaw tutaj"',
    '"uzupełnij" placeholder ("[Uzupełnij nazwę firmy]")',
    '"uzupełnij" placeholder ("UZUPEŁNIJ")',
    '"wpisz nazwę" placeholder ("Wpisz nazwę:")',
    '"do uzupełnienia" placeholder',
  ]) {
    assert.ok(msgs.includes(expected), `expected a finding containing ${expected}\n--- got:\n${msgs}`);
  }
  assert.ok(f.every((x) => x.level === 'warning'), 'placeholders are warnings, not errors');
});

test('content check does not flag normal Polish copy, form labels or scripts', async () => {
  const f = await checkContent(contentDir, ['real-copy-pl.html'], {});
  assert.deepEqual(f.map((x) => x.message), []);
});

test('content.ignorePhrases allows phrases used on purpose', async () => {
  const f = await checkContent(contentDir, ['placeholders-pl.html'], { content: { ignorePhrases: ['przykładowy tekst'] } });
  assert.ok(!f.some((x) => x.message.includes('przykładowy tekst')));
  assert.ok(f.some((x) => x.message.includes('tekst zastępczy')));
});

test('content check warns when siteUrl is still example.com', async () => {
  const demo = join(here, '..', '..', 'examples', 'demo-site');
  const f = await checkContent(demo, ['index.html'], { siteUrl: 'https://example.com', content: { allowDemoForm: true } });
  assert.ok(has(f, 'content', 'reserved example domain'));
  assert.ok(has(f, 'content', 'example.com email'));
});
