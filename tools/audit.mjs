#!/usr/bin/env node
// lz-audit: quality gate for a static website directory.
// Run `node tools/audit.mjs --help` for usage.
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { assertNodeVersion, NODE_REQUIREMENT } from './lib/node-version.mjs';
import { loadConfig } from './lib/config.mjs';
import { startServer } from './lib/server.mjs';
import { discoverPages, checkHtml, checkSeo, checkLinks, checkContent } from './lib/static-checks.mjs';

const HELP = `lz-audit: quality gate for a static website

Usage:
  node tools/audit.mjs <site-dir> [options]

Checks:
  html        HTML validity (html-validate, recommended rules)
  seo         title, description, h1, canonical, Open Graph, lang, viewport,
              robots.txt, sitemap.xml, JSON-LD syntax, image dimensions
  links       broken internal links, assets, srcset, anchors, tel:/mailto: format
  content     leftover placeholders in English and Polish (lorem ipsum, TODO,
              [MISSING: ...], "do uzupełnienia", example.com emails, demo-mode
              forms). Warnings: use --strict before launch
  responsive  horizontal overflow at each configured viewport width   (browser)
  a11y        axe-core WCAG 2.2 A/AA rules at mobile and desktop width (browser)
  browser     console errors and failed requests                       (browser)
  lighthouse  performance, accessibility, best practices, SEO scores   (browser)

Options:
  --config <file>     config file (default: <site-dir>/lz-audit.config.json)
  --pages <a,b>       audit only these pages (paths relative to site dir)
  --no-browser        static checks only, no Chrome needed
  --no-lighthouse     skip Lighthouse (browser checks still run)
  --desktop           Lighthouse desktop profile instead of mobile
  --external          also request external URLs (network, slower)
  --strict            warnings fail the run too
  --out <dir>         where to write report.md and report.json (default: .lz-audit)
  --quiet             print only the summary
  -h, --help          show this help

Exit code: 0 = passed, 1 = errors found (or warnings with --strict), 2 = could not run.
Requires ${NODE_REQUIREMENT}. Browser checks need Google Chrome or Chromium (set CHROME_PATH if not found).`;

function parseArgs(argv) {
  const opts = { browser: true, lighthouse: true, external: false, strict: false, quiet: false, out: '.lz-audit' };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') opts.help = true;
    else if (a === '--config') opts.config = argv[++i];
    else if (a === '--pages') opts.pages = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--no-browser') opts.browser = false;
    else if (a === '--no-lighthouse') opts.lighthouse = false;
    else if (a === '--desktop') opts.desktop = true;
    else if (a === '--external') opts.external = true;
    else if (a === '--strict') opts.strict = true;
    else if (a === '--out') opts.out = argv[++i];
    else if (a === '--quiet') opts.quiet = true;
    else if (a.startsWith('-')) throw new Error(`Unknown option ${a}. See --help.`);
    else rest.push(a);
  }
  opts.dir = rest[0];
  return opts;
}

function table(rows, cols) {
  const widths = cols.map((c) => Math.max(c.length, ...rows.map((r) => String(r[c] ?? '').length)));
  const line = (vals) => '| ' + vals.map((v, i) => String(v ?? '').padEnd(widths[i])).join(' | ') + ' |';
  return [line(cols), '|' + widths.map((w) => '-'.repeat(w + 2)).join('|') + '|', ...rows.map((r) => line(cols.map((c) => r[c])))].join('\n');
}

const CHECK_ORDER = ['html', 'seo', 'links', 'content', 'responsive', 'a11y', 'browser', 'lighthouse'];

const CHECK_HELP = {
  html: 'invalid or deprecated markup (html-validate)',
  seo: 'titles, descriptions, headings, canonical, Open Graph, robots.txt, sitemap',
  links: 'broken links, missing files and anchors, malformed tel:/mailto:',
  content: 'leftover placeholders and demo-mode forms',
  responsive: 'horizontal scrolling at the tested widths',
  a11y: 'WCAG 2.2 A/AA violations found by axe-core',
  browser: 'console errors and failed requests',
  lighthouse: 'Lighthouse scores below the thresholds',
};

function findingsSection(title, intro, list, limit = Infinity) {
  if (!list.length) return [];
  const out = [`## ${title} (${list.length})`, '', intro, ''];
  let shown = 0;
  for (const c of CHECK_ORDER) {
    const items = list.filter((f) => f.check === c);
    if (!items.length) continue;
    if (shown >= limit) break;
    out.push(`### ${c}: ${CHECK_HELP[c]}`, '');
    for (const f of items) {
      if (shown >= limit) break;
      out.push(`- \`${f.page}\`: ${f.message}`);
      shown++;
    }
    out.push('');
  }
  if (shown < list.length) out.push(`...and ${list.length - shown} more in the report file.`, '');
  return out;
}

function buildReport({ dir, pages, findings, scores, ran, failed, strict, externalCount, warningLimit = Infinity }) {
  const errors = findings.filter((f) => f.level === 'error');
  const warnings = findings.filter((f) => f.level === 'warning');
  const out = [];
  out.push(`# lz-audit report`, '');

  let verdict;
  if (!failed && !warnings.length) verdict = '**PASSED.** No errors, no warnings.';
  else if (!failed) verdict = `**PASSED with ${warnings.length} warning(s).** Nothing blocks the build, but review the warnings. Before launch, run with \`--strict\`: warnings then fail the audit.`;
  else if (errors.length) verdict = `**FAILED: ${errors.length} error(s) to fix**${warnings.length ? `, plus ${warnings.length} warning(s) to review` : ''}.`;
  else verdict = `**FAILED in strict mode: ${warnings.length} warning(s).** No errors, but \`--strict\` treats every warning as a failure.`;
  out.push(verdict, '');

  out.push(`- Site: \`${dir}\``);
  out.push(`- Pages (${pages.length}): ${pages.join(', ')}`);
  out.push(`- Checks: ${ran.join(', ')}${strict ? ' (strict mode)' : ''}`);
  if (externalCount) out.push(`- External URLs: ${externalCount}${ran.includes('external') ? ' (checked)' : ' (not checked; add --external)'}`);
  out.push('');
  out.push('**Errors** break something for visitors or search engines and fail the audit. **Warnings** are likely problems or unfinished work; they fail only with `--strict`. The same root cause can show up in more than one check (a missing `lang` is reported by html, seo and a11y): fixing it clears all of them.', '');

  const summary = CHECK_ORDER.filter((c) => ran.includes(c)).map((c) => ({
    check: c,
    errors: errors.filter((f) => f.check === c).length || '-',
    warnings: warnings.filter((f) => f.check === c).length || '-',
  }));
  out.push('## Summary by check', '', table(summary, ['check', 'errors', 'warnings']), '');

  if (pages.length > 1 && findings.length) {
    const byPage = [...pages, 'site-wide'].map((p) => ({
      page: p,
      errors: errors.filter((f) => f.page.split(', ').includes(p)).length || '-',
      warnings: warnings.filter((f) => f.page.split(', ').includes(p)).length || '-',
    })).filter((r) => r.page !== 'site-wide' || r.errors !== '-' || r.warnings !== '-');
    out.push('## Summary by page', '', table(byPage, ['page', 'errors', 'warnings']), '');
    if (findings.some((f) => f.page.includes(', '))) out.push('A finding that affects several pages (for example a duplicate title) is counted for each of them.', '');
  }

  if (scores?.length) {
    const cols = ['page', ...Object.keys(scores[0]).filter((k) => k !== 'page')];
    out.push('## Lighthouse', '', table(scores, cols), '');
  }

  out.push(...findingsSection('Errors: must fix', 'Each of these fails the audit.', errors));
  out.push(
    ...findingsSection(
      'Warnings: should fix',
      strict ? 'Strict mode: each of these fails the audit.' : 'These do not fail the audit unless you run it with `--strict`.',
      warnings,
      warningLimit,
    ),
  );
  return out.join('\n');
}

async function main() {
  assertNodeVersion();
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    return 2;
  }
  if (opts.help) {
    console.log(HELP);
    return 0;
  }
  if (!opts.dir) {
    console.error('Missing <site-dir>. Example: node tools/audit.mjs ./site\n');
    console.log(HELP);
    return 2;
  }
  const dir = resolve(opts.dir);
  try {
    if (!(await stat(dir)).isDirectory()) throw new Error();
  } catch {
    console.error(`Not a directory: ${opts.dir}`);
    return 2;
  }

  const config = await loadConfig(dir, opts.config);
  if (opts.desktop) config.lighthouse.formFactor = 'desktop';
  let pages = await discoverPages(dir, config.ignore);
  if (opts.pages) {
    const missing = opts.pages.filter((p) => !pages.includes(p));
    if (missing.length) {
      console.error(`Pages not found: ${missing.join(', ')}`);
      return 2;
    }
    pages = opts.pages;
  }
  if (!pages.length) {
    console.error(`No .html files found in ${opts.dir}`);
    return 2;
  }

  const log = (...a) => !opts.quiet && console.log(...a);
  const findings = [];
  const ran = [];
  let scores = [];

  log(`lz-audit: ${pages.length} page(s) in ${opts.dir}`);

  log('- html validity');
  findings.push(...(await checkHtml(dir, pages)));
  ran.push('html');

  log('- seo');
  findings.push(...(await checkSeo(dir, pages, config)));
  ran.push('seo');

  log(`- links${opts.external ? ' (with external)' : ''}`);
  const links = await checkLinks(dir, pages, config, { external: opts.external });
  findings.push(...links.findings);
  ran.push('links');
  if (opts.external || config.links.checkExternal) ran.push('external');

  log('- unfinished content');
  findings.push(...(await checkContent(dir, pages, config)));
  ran.push('content');

  if (opts.browser) {
    const { launchChrome, checkInBrowser, runLighthouse } = await import('./lib/browser-checks.mjs');
    const server = await startServer(dir);
    let chrome;
    try {
      chrome = await launchChrome();
      log('- responsive, a11y, console (Chrome)');
      findings.push(...(await checkInBrowser(chrome.browser, server.url, pages, config)));
      ran.push('responsive', 'a11y', 'browser');
      if (opts.lighthouse && config.lighthouse.enabled) {
        log(`- lighthouse (${config.lighthouse.formFactor})`);
        const lh = await runLighthouse(chrome.chrome.port, server.url, pages, config);
        findings.push(...lh.findings);
        scores = lh.scores;
        ran.push('lighthouse');
      }
    } catch (err) {
      console.error(err.message);
      await chrome?.close().catch(() => {});
      await server.close();
      return 2;
    }
    await chrome.close().catch(() => {});
    await server.close();
  }

  const errors = findings.filter((f) => f.level === 'error').length;
  const warnings = findings.filter((f) => f.level === 'warning').length;
  const failed = errors > 0 || (opts.strict && warnings > 0);
  const reportArgs = { dir: opts.dir, pages, findings, scores, ran, failed, strict: opts.strict, externalCount: links.externalCount };
  const report = buildReport(reportArgs);

  const outDir = resolve(opts.out);
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, 'report.md'), report + '\n');
  await writeFile(join(outDir, 'report.json'), JSON.stringify({ site: opts.dir, pages, ran, failed, errors, warnings, scores, findings }, null, 2) + '\n');

  if (opts.quiet) {
    console.log(`${failed ? 'FAILED' : 'PASSED'}: ${errors} error(s), ${warnings} warning(s)${opts.strict ? ' [strict]' : ''}. Report: ${join(opts.out, 'report.md')}`);
  } else {
    // The console shows every error but caps the warnings; the file has everything.
    console.log('\n' + buildReport({ ...reportArgs, warningLimit: 15 }));
    console.log(`Report written to ${join(opts.out, 'report.md')} and report.json`);
  }
  return failed ? 1 : 0;
}

main().then(
  (code) => process.exit(code),
  (err) => {
    console.error(err.stack || err.message);
    process.exit(2);
  },
);
