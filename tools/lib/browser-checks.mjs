// Checks that need a real browser: responsive overflow, accessibility (axe-core),
// console errors, failed requests, and Lighthouse scores.
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import * as chromeLauncher from 'chrome-launcher';
import puppeteer from 'puppeteer-core';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { pageUrlPath } from './static-checks.mjs';

const require = createRequire(import.meta.url);

export async function launchChrome() {
  const flags = ['--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions'];
  // Root in containers (Docker, some CI) cannot use the Chrome sandbox.
  if (process.getuid?.() === 0 || process.env.LZ_NO_SANDBOX) flags.push('--no-sandbox');
  let chrome;
  try {
    chrome = await chromeLauncher.launch({ chromeFlags: flags, chromePath: process.env.CHROME_PATH || undefined });
  } catch (err) {
    throw new Error(
      `Could not start Chrome (${err.message}). Install Google Chrome or Chromium, or set CHROME_PATH. ` +
        'To run only the static checks use --no-browser.',
    );
  }
  const browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${chrome.port}`, defaultViewport: null });
  return {
    chrome,
    browser,
    async close() {
      await browser.disconnect();
      await chrome.kill();
    },
  };
}

// Elements wider than the viewport, reported as short CSS paths so they can be found.
const OVERFLOW_PROBE = () => {
  const vw = document.documentElement.clientWidth;
  const overflow = document.documentElement.scrollWidth - vw;
  if (overflow <= 1) return null;
  const describe = (el) => {
    const parts = [];
    for (let e = el; e && e !== document.body && parts.length < 3; e = e.parentElement) {
      let s = e.tagName.toLowerCase();
      if (e.id) s += '#' + e.id;
      else if (e.classList.length) s += '.' + [...e.classList].slice(0, 2).join('.');
      parts.unshift(s);
    }
    return parts.join(' > ');
  };
  const offenders = [];
  for (const el of document.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.width && r.right > vw + 1) {
      const style = getComputedStyle(el);
      if (style.position === 'fixed' && style.visibility === 'hidden') continue;
      // Report the outermost offender only.
      if (!offenders.some((o) => o.el.contains(el))) offenders.push({ el, right: Math.round(r.right) });
    }
    if (offenders.length >= 3) break;
  }
  return { overflow, offenders: offenders.map((o) => `${describe(o.el)} (right edge ${o.right}px)`) };
};

export async function checkInBrowser(browser, baseUrl, pages, config) {
  const findings = [];
  const add = (level, check, page, message) => findings.push({ level, check, page, message });
  const axeSource = await readFile(require.resolve('axe-core/axe.min.js'), 'utf8');
  const widths = [...new Set([...config.responsive.viewports, ...config.accessibility.widths])].sort((a, b) => a - b);

  for (const page of pages) {
    const url = baseUrl + pageUrlPath(page);
    const tab = await browser.newPage();
    const consoleErrors = new Set();
    const failed = new Set();
    tab.on('console', (msg) => {
      // Resource failures are reported once, with their URL, by the request listeners below.
      if (msg.type() === 'error' && !msg.text().startsWith('Failed to load resource')) consoleErrors.add(msg.text());
    });
    tab.on('pageerror', (err) => consoleErrors.add(err.message));
    tab.on('requestfailed', (req) => {
      if (req.url().startsWith(baseUrl)) failed.add(`${req.url().slice(baseUrl.length)} (${req.failure()?.errorText})`);
    });
    tab.on('response', (res) => {
      if (res.url().startsWith(baseUrl) && res.status() >= 400 && res.url() !== url) failed.add(`${res.url().slice(baseUrl.length)} (HTTP ${res.status()})`);
    });

    try {
      for (const width of widths) {
        await tab.setViewport({ width, height: width < 768 ? 800 : 900 });
        await tab.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });

        if (config.responsive.viewports.includes(width)) {
          const result = await tab.evaluate(OVERFLOW_PROBE);
          if (result) {
            add('error', 'responsive', page, `Horizontal overflow of ${result.overflow}px at ${width}px wide. Widest: ${result.offenders.join('; ') || 'unknown'}.`);
          }
        }

        if (config.accessibility.widths.includes(width)) {
          await tab.evaluate(axeSource);
          const res = await tab.evaluate(async () =>
            // target-size (WCAG 2.2 SC 2.5.8) is off by default in axe-core; turn it on.
            // eslint-disable-next-line no-undef
            axe.run(document, { resultTypes: ['violations'], rules: { 'target-size': { enabled: true } } }),
          );
          for (const v of res.violations) {
            const isError = v.tags.some((t) => config.accessibility.errorTags.includes(t));
            const targets = v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join('; ');
            add(isError ? 'error' : 'warning', 'a11y', page, `[${width}px] ${v.id}: ${v.help} (${v.nodes.length}x: ${targets})`);
          }
        }
      }
    } catch (err) {
      add('error', 'browser', page, `Could not load page: ${err.message}`);
    }

    for (const e of consoleErrors) add('error', 'browser', page, `Console error: ${e}`);
    for (const f of failed) add('error', 'browser', page, `Failed request: ${f}`);
    await tab.close();
  }

  // a11y findings repeat per width; keep one copy when the rule and nodes match.
  const seen = new Set();
  return findings.filter((f) => {
    const key = f.check + f.page + f.message.replace(/^\[\d+px\] /, '');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function runLighthouse(port, baseUrl, pages, config) {
  const findings = [];
  const scores = [];
  const lh = config.lighthouse;
  const categories = Object.keys(lh.thresholds);
  const lhConfig = lh.formFactor === 'desktop' ? desktopConfig : undefined;

  for (const page of pages) {
    const url = baseUrl + pageUrlPath(page);
    // A page that is noindex on purpose (404, thank-you) should not fail the crawlability audit.
    const skipAudits = config.noindexPages.includes(page) ? [...lh.skipAudits, 'is-crawlable'] : lh.skipAudits;
    const result = await lighthouse(
      url,
      { port, output: 'json', logLevel: 'error', onlyCategories: categories, skipAudits },
      lhConfig,
    );
    const lhr = result.lhr;
    if (lhr.runtimeError) {
      findings.push({ level: 'error', check: 'lighthouse', page, message: `Lighthouse failed: ${lhr.runtimeError.message}` });
      continue;
    }
    const row = { page };
    for (const cat of categories) {
      const score = Math.round((lhr.categories[cat]?.score ?? 0) * 100);
      row[cat] = score;
      if (score < lh.thresholds[cat]) {
        const failing = lhr.categories[cat].auditRefs
          .map((ref) => lhr.audits[ref.id])
          .filter((a) => a && a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'manual')
          .slice(0, 5)
          .map((a) => a.id);
        findings.push({
          level: 'error',
          check: 'lighthouse',
          page,
          message: `${cat} ${score} < ${lh.thresholds[cat]}${failing.length ? ` (failing audits: ${failing.join(', ')})` : ''}`,
        });
      }
    }
    row.LCP = lhr.audits['largest-contentful-paint']?.displayValue ?? '-';
    row.CLS = lhr.audits['cumulative-layout-shift']?.displayValue ?? '-';
    row.TBT = lhr.audits['total-blocking-time']?.displayValue ?? '-';
    scores.push(row);
  }
  return { findings, scores };
}
