// Checks that need no browser: HTML validity, on-page SEO, internal links and assets.
import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { parse } from 'node-html-parser';
import { HtmlValidate, FileSystemConfigLoader } from 'html-validate';

const toPosix = (p) => p.split(sep).join('/');

export async function discoverPages(siteDir, ignore = []) {
  const root = resolve(siteDir);
  const pages = [];
  async function walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
      const abs = join(dir, entry.name);
      const rel = toPosix(relative(root, abs));
      if (ignore.some((p) => rel === p || rel.startsWith(p.replace(/\/?$/, '/')))) continue;
      if (entry.isDirectory()) await walk(abs);
      else if (entry.name.endsWith('.html')) pages.push(rel);
    }
  }
  await walk(root);
  return pages.sort();
}

/** URL path a page is served at: "index.html" -> "/", "blog/index.html" -> "/blog/". */
export function pageUrlPath(rel) {
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

async function exists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------- HTML validity

export async function checkHtml(siteDir, pages) {
  const findings = [];
  const loader = new FileSystemConfigLoader({ extends: ['html-validate:recommended'] });
  const validator = new HtmlValidate(loader);
  for (const page of pages) {
    const report = await validator.validateFile(join(siteDir, page));
    for (const result of report.results) {
      for (const m of result.messages) {
        findings.push({
          level: m.severity === 2 ? 'error' : 'warning',
          check: 'html',
          page,
          message: `${m.ruleId}: ${m.message} (line ${m.line}:${m.column})`,
        });
      }
    }
  }
  return findings;
}

// ---------------------------------------------------------------- SEO

export async function checkSeo(siteDir, pages, config) {
  const findings = [];
  const add = (level, page, message) => findings.push({ level, check: 'seo', page, message });
  const titles = new Map();
  const descriptions = new Map();
  const indexable = [];
  const { titleLength, descriptionLength } = config.seo;

  for (const page of pages) {
    const doc = parse(await readFile(join(siteDir, page), 'utf8'));
    const noindexExpected = config.noindexPages.includes(page);
    const robots = doc.querySelector('meta[name="robots"]')?.getAttribute('content') || '';
    const isNoindex = /noindex/i.test(robots);

    if (isNoindex && !noindexExpected) add('warning', page, 'Page has noindex but is not listed in config.noindexPages.');
    if (!isNoindex) indexable.push(page);
    if (noindexExpected && !isNoindex) add('warning', page, 'Listed in noindexPages but has no <meta name="robots" content="noindex">.');

    if (!doc.querySelector('html')?.getAttribute('lang')) add('error', page, '<html> has no lang attribute.');

    const viewport = doc.querySelector('meta[name="viewport"]')?.getAttribute('content') || '';
    if (!/width=device-width/.test(viewport)) add('error', page, 'Missing <meta name="viewport" content="width=device-width, initial-scale=1">.');
    if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/.test(viewport)) add('error', page, 'Viewport blocks zooming (user-scalable=no or maximum-scale=1).');

    const title = doc.querySelector('title')?.text.trim() || '';
    if (!title) add('error', page, 'Missing <title>.');
    else {
      if (title.length < titleLength[0] || title.length > titleLength[1]) {
        add('warning', page, `Title is ${title.length} characters; aim for ${titleLength[0]}-${titleLength[1]}.`);
      }
      if (!noindexExpected) titles.set(title, [...(titles.get(title) || []), page]);
    }

    const desc = doc.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';
    if (!desc && !noindexExpected) add('error', page, 'Missing <meta name="description">.');
    else if (desc) {
      if (desc.length < descriptionLength[0] || desc.length > descriptionLength[1]) {
        add('warning', page, `Meta description is ${desc.length} characters; aim for ${descriptionLength[0]}-${descriptionLength[1]}.`);
      }
      if (!noindexExpected) descriptions.set(desc, [...(descriptions.get(desc) || []), page]);
    }

    const h1s = doc.querySelectorAll('h1');
    if (h1s.length !== 1) add('error', page, `Found ${h1s.length} <h1> elements; use exactly one.`);

    let prev = 0;
    for (const h of doc.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
      const lvl = Number(h.tagName[1]);
      if (prev && lvl > prev + 1) {
        add('warning', page, `Heading level skips from h${prev} to h${lvl} ("${h.text.trim().slice(0, 40)}").`);
      }
      prev = lvl;
    }

    if (!noindexExpected) {
      const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
      if (!canonical) add(config.siteUrl ? 'error' : 'warning', page, 'Missing <link rel="canonical">.');
      else if (!/^https?:\/\//.test(canonical)) add('error', page, `Canonical URL must be absolute, got "${canonical}".`);
      else if (config.siteUrl) {
        const expected = new URL(pageUrlPath(page), config.siteUrl).href;
        const expectedAlt = expected.replace(/\.html$/, '');
        if (canonical !== expected && canonical !== expectedAlt) {
          add('warning', page, `Canonical is ${canonical}; expected ${expected}.`);
        }
      }

      if (config.seo.requireOpenGraph) {
        const missingOg = ['og:title', 'og:description', 'og:image', 'og:url', 'og:type'].filter((prop) => !doc.querySelector(`meta[property="${prop}"]`));
        if (missingOg.length) add('warning', page, `Missing Open Graph tag${missingOg.length > 1 ? 's' : ''}: ${missingOg.join(', ')}.`);
        const ogImage = doc.querySelector('meta[property="og:image"]')?.getAttribute('content');
        if (ogImage && !/^https?:\/\//.test(ogImage)) add('error', page, 'og:image must be an absolute URL.');
        else if (ogImage && config.siteUrl && ogImage.startsWith(new URL(config.siteUrl).origin)) {
          const local = join(siteDir, decodeURIComponent(new URL(ogImage).pathname));
          if (!(await exists(local))) add('error', page, `og:image ${ogImage} has no matching file in the site directory.`);
        }
      }
    }

    if (!doc.querySelector('link[rel~="icon"]')) add('warning', page, 'No favicon (<link rel="icon">).');

    for (const img of doc.querySelectorAll('img')) {
      const src = img.getAttribute('src') || '(no src)';
      if (img.getAttribute('alt') === undefined) add('error', page, `<img src="${src}"> has no alt attribute (use alt="" for decorative images).`);
      if (!img.getAttribute('width') || !img.getAttribute('height')) {
        add('warning', page, `<img src="${src}"> has no width/height; this causes layout shift.`);
      }
    }

    for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
      try {
        JSON.parse(script.textContent);
      } catch (err) {
        add('error', page, `Invalid JSON-LD: ${err.message}`);
      }
    }
  }

  for (const [title, ps] of titles) if (ps.length > 1) add('error', ps.join(', '), `Duplicate <title> "${title}".`);
  for (const [, ps] of descriptions) if (ps.length > 1) add('warning', ps.join(', '), 'Duplicate meta description.');

  // Site-level files.
  if (config.seo.requireRobots) {
    const robotsPath = join(siteDir, 'robots.txt');
    if (!(await exists(robotsPath))) add('error', 'site-wide', 'Missing robots.txt.');
    else {
      const robotsTxt = await readFile(robotsPath, 'utf8');
      if (/^\s*Disallow:\s*\/\s*$/m.test(robotsTxt)) add('warning', 'site-wide', 'robots.txt contains "Disallow: /" (blocks the whole site). Intended?');
      if (config.seo.requireSitemap && !/^\s*Sitemap:\s*https?:\/\//im.test(robotsTxt)) {
        add('warning', 'site-wide', 'robots.txt has no absolute "Sitemap:" line.');
      }
    }
  }
  if (config.seo.requireSitemap) {
    const sitemapPath = join(siteDir, 'sitemap.xml');
    if (!(await exists(sitemapPath))) add('error', 'site-wide', 'Missing sitemap.xml.');
    else {
      const xml = await readFile(sitemapPath, 'utf8');
      const locs = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1]);
      if (!locs.length) add('error', 'site-wide', 'sitemap.xml has no <loc> entries.');
      const paths = new Set(
        locs.map((u) => {
          try {
            return new URL(u).pathname;
          } catch {
            add('error', 'site-wide', `sitemap.xml has a non-absolute <loc>: ${u}`);
            return null;
          }
        }),
      );
      for (const page of indexable) {
        const p = pageUrlPath(page);
        if (!paths.has(p) && !paths.has(p.replace(/\.html$/, ''))) {
          add('warning', page, `Indexable page is not listed in sitemap.xml (expected path ${p}).`);
        }
      }
      if (config.siteUrl) {
        const origin = new URL(config.siteUrl).origin;
        for (const u of locs) {
          try {
            if (new URL(u).origin !== origin) add('error', 'site-wide', `sitemap.xml entry ${u} is not on ${origin}.`);
          } catch {}
        }
      }
    }
  }

  return findings;
}

// ---------------------------------------------------------------- Links and assets

const SKIP_SCHEMES = /^(mailto:|tel:|sms:|javascript:|data:|blob:)/i;

function collectRefs(doc) {
  const refs = [];
  const push = (el, attr, kind) => {
    const v = el.getAttribute(attr);
    if (v) refs.push({ url: v.trim(), kind, attr, tag: el.tagName.toLowerCase() });
  };
  for (const el of doc.querySelectorAll('a[href]')) push(el, 'href', 'link');
  for (const el of doc.querySelectorAll('link[href]')) {
    const rel = el.getAttribute('rel') || '';
    if (/canonical|alternate/.test(rel)) continue; // absolute production URLs, checked by SEO
    if (/preconnect|dns-prefetch/.test(rel)) continue;
    push(el, 'href', 'asset');
  }
  for (const el of doc.querySelectorAll('img[src], script[src], source[src], video[src], audio[src], iframe[src], track[src]')) push(el, 'src', 'asset');
  for (const el of doc.querySelectorAll('video[poster]')) push(el, 'poster', 'asset');
  for (const el of doc.querySelectorAll('img[srcset], source[srcset]')) {
    for (const part of el.getAttribute('srcset').split(',')) {
      const url = part.trim().split(/\s+/)[0];
      if (url) refs.push({ url, kind: 'asset', attr: 'srcset', tag: el.tagName.toLowerCase() });
    }
  }
  for (const el of doc.querySelectorAll('form[action]')) push(el, 'action', 'form');
  return refs;
}

async function checkExternal(url, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    let res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: ctrl.signal });
    if (res.status === 405 || res.status === 403) res = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctrl.signal });
    return res.status;
  } catch (err) {
    return err.name === 'AbortError' ? 'timeout' : err.message;
  } finally {
    clearTimeout(t);
  }
}

export async function checkLinks(siteDir, pages, config, { external = false } = {}) {
  const root = resolve(siteDir);
  const findings = [];
  const add = (level, page, message) => findings.push({ level, check: 'links', page, message });
  const idCache = new Map();
  const externals = new Map();

  async function idsOf(absFile) {
    if (!idCache.has(absFile)) {
      const doc = parse(await readFile(absFile, 'utf8'));
      idCache.set(absFile, new Set(doc.querySelectorAll('[id]').map((e) => e.getAttribute('id'))));
    }
    return idCache.get(absFile);
  }

  async function resolveLocal(fromPage, url) {
    const [pathPart, hash = ''] = url.split('#');
    const clean = decodeURIComponent(pathPart.split('?')[0]);
    let target;
    if (!clean) target = join(root, fromPage);
    else if (clean.startsWith('/')) target = join(root, clean);
    else target = join(root, dirname(fromPage), clean);
    if (!target.startsWith(root)) return { ok: false, reason: 'points outside the site directory' };
    const candidates = clean.endsWith('/') || clean === '' ? [target, join(target, 'index.html')] : [target, target + '.html', join(target, 'index.html')];
    for (const c of candidates) {
      try {
        const s = await stat(c);
        if (s.isFile()) return { ok: true, file: c, hash };
      } catch {}
    }
    return { ok: false, reason: 'file not found' };
  }

  for (const page of pages) {
    const doc = parse(await readFile(join(root, page), 'utf8'));
    for (const ref of collectRefs(doc)) {
      const { url } = ref;
      if (SKIP_SCHEMES.test(url)) {
        if (/^tel:/i.test(url) && !/^tel:\+?[0-9-]{6,}$/i.test(url.replace(/\s/g, ''))) {
          add('error', page, `Invalid tel: link "${url}" (use international format, e.g. tel:+48500100200).`);
        }
        if (/^mailto:/i.test(url) && !/^mailto:[^@\s]+@[^@\s]+\.[^@\s]+/i.test(url)) add('error', page, `Invalid mailto: link "${url}".`);
        continue;
      }
      if (/^https?:\/\//i.test(url) || url.startsWith('//')) {
        const abs = url.startsWith('//') ? 'https:' + url : url;
        if (config.siteUrl && abs.startsWith(new URL(config.siteUrl).origin)) {
          add('warning', page, `Absolute link to own domain (${url}); prefer a relative URL so it works before launch.`);
          continue;
        }
        if (/^http:\/\//i.test(abs) && !/^http:\/\/(localhost|127\.)/.test(abs)) add('warning', page, `Insecure http:// URL: ${url}`);
        externals.set(abs, [...(externals.get(abs) || []), page]);
        continue;
      }
      if (ref.kind === 'link' && url === '#') {
        add('warning', page, 'Link with href="#" (placeholder). Use a real target or a <button>.');
        continue;
      }
      const r = await resolveLocal(page, url);
      if (!r.ok) {
        add('error', page, `Broken ${ref.tag}[${ref.attr}] "${url}": ${r.reason}.`);
        continue;
      }
      if (r.hash && r.file.endsWith('.html')) {
        const ids = await idsOf(r.file);
        if (!ids.has(decodeURIComponent(r.hash))) add('error', page, `Anchor "#${r.hash}" not found in ${toPosix(relative(root, r.file))}.`);
      }
    }
  }

  if (external || config.links.checkExternal) {
    for (const [url, ps] of externals) {
      const status = await checkExternal(url, config.links.externalTimeoutMs);
      if (typeof status !== 'number' || status >= 400) {
        add('warning', [...new Set(ps)].join(', '), `External URL ${url} returned ${status}.`);
      }
    }
  }

  return { findings, externalCount: externals.size };
}


// ---------------------------------------------------------------- Unfinished content

// Placeholder detection. Findings are warnings, so a fresh scaffold passes but
// --strict (use it before launch) fails.
//
// Two kinds of patterns:
// - STRONG: phrases that practically never appear in finished copy. Matched anywhere
//   in visible text, <title>, meta description and alt text.
// - WEAK: words that are also normal copy ("Uzupełnij formularz, a oddzwonimy").
//   Matched only when written as a placeholder: in brackets, in capitals, followed by
//   a colon or ellipsis, as the entire text of an element, or as the value after a
//   label at the end of an element ("Godziny otwarcia: do uzupełnienia"). Form labels, buttons
//   and input placeholders are never checked for weak patterns.
// Text inside <script>, <style>, <noscript> and <template> is ignored.
// Phrases a site uses on purpose can be allowed with content.ignorePhrases.

const L = '[\\p{L}\\p{N}_]';
const word = (src, flags = 'iu') => new RegExp(`(?<!${L})(?:${src})(?!${L})`, flags);

const STRONG = [
  [/lorem ipsum/i, 'Lorem ipsum text'],
  [/\bTODO\b|\bFIXME\b/, 'TODO/FIXME marker'],
  [/\[\s*(MISSING|BRAK)\b[^\]]*\]/i, '[MISSING: ...] marker from the brief'],
  [word('replace (?:this|every)'), '"Replace this" template text'],
  [word('Brand name|Customer name|Included item', 'u'), 'component placeholder text'],
  [word('tekst zastępczy'), '"tekst zastępczy"'],
  [word('przykładowy tekst'), '"przykładowy tekst"'],
  [word('wstaw tutaj'), '"wstaw tutaj"'],
  [/\+48[\s ]?000/, 'placeholder phone number'],
  [/\b[\w.+-]+@example\.(com|org|net)\b/, 'example.com email address'],
];

// "do uzupełnienia" is also normal Polish ("materiał do uzupełnienia ubytków"), so it is weak.
const WEAK_WORDS = ['uzupełnij', 'wpisz nazwę', 'do uzupełnienia'];

function weakMatch(text, standalone) {
  for (const w of WEAK_WORDS) {
    const forms = [
      new RegExp(`[\\[{(<]\\s*${w}[^\\]})>]{0,80}[\\]})>]`, 'iu'), // [uzupełnij], (wpisz nazwę firmy)
      new RegExp(`(?<!${L})${w}\\s*(?::|…|\\.\\.\\.)`, 'iu'), // "Uzupełnij:" or "uzupełnij..."
      new RegExp(`(?<!${L})${w.toLocaleUpperCase('pl')}(?!${L})`, 'u'), // UZUPEŁNIJ
    ];
    // The whole element is only the placeholder, or it is the value after a label ("Godziny: do uzupełnienia").
    if (standalone) forms.push(new RegExp(`(?:^|:)\\s*${w}\\s*[.!]?\\s*$`, 'iu'));
    for (const re of forms) {
      const m = text.match(re);
      if (m) return { word: w, match: m[0].trim() };
    }
  }
  return null;
}

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE']);
const FORM_TAGS = new Set(['LABEL', 'BUTTON', 'OPTION', 'SELECT', 'TEXTAREA', 'LEGEND']);

/** Visible text nodes of an element, with a flag for nodes inside form controls. */
function textNodes(root) {
  const out = [];
  const walk = (node, inForm) => {
    for (const child of node.childNodes) {
      if (child.nodeType === 3) {
        const text = child.text.replace(/\s+/g, ' ');
        if (text.trim()) out.push({ text, inForm, parent: node });
      } else if (child.nodeType === 1 && !SKIP_TAGS.has(child.tagName)) {
        walk(child, inForm || FORM_TAGS.has(child.tagName));
      }
    }
  };
  if (root) walk(root, false);
  return out;
}

export async function checkContent(siteDir, pages, config = {}) {
  const findings = [];
  const add = (page, message) => findings.push({ level: 'warning', check: 'content', page, message });
  // Emails on the site's own domain are real addresses, even if the domain is example.com.
  const siteHost = config.siteUrl ? new URL(config.siteUrl).hostname.replace(/^www\./, '') : null;
  const exampleDomain = siteHost && /(^|\.)example\.(com|org|net)$/.test(siteHost);
  // example.com is only "own" for sites that are demos on purpose (like examples/demo-site).
  const ownHost = exampleDomain && !config.content?.allowExampleDomain ? null : siteHost;
  const isOwnEmail = (s) => ownHost && s.toLowerCase().endsWith('@' + ownHost);
  const ignore = (config.content?.ignorePhrases || []).map((p) => p.toLocaleLowerCase('pl'));
  const clean = (t) => {
    let out = t;
    for (const p of ignore) {
      let i;
      while ((i = out.toLocaleLowerCase('pl').indexOf(p)) !== -1) out = out.slice(0, i) + ' ' + out.slice(i + p.length);
    }
    return out;
  };

  if (exampleDomain && !config.content?.allowExampleDomain) {
    add('site-wide', `siteUrl in lz-audit.config.json is the reserved example domain ${siteHost}. Set the real domain before launch (canonical, sitemap and Open Graph URLs use it).`);
  }
  for (const page of pages) {
    const doc = parse(await readFile(join(siteDir, page), 'utf8'));
    const nodes = textNodes(doc.querySelector('body'));
    const extra = [
      doc.querySelector('title')?.text || '',
      doc.querySelector('meta[name="description"]')?.getAttribute('content') || '',
      ...doc.querySelectorAll('img[alt]').map((i) => i.getAttribute('alt')),
    ];
    const allText = clean([...extra, ...nodes.map((n) => n.text)].join(' ').replace(/\s+/g, ' '));

    for (const [re, label] of STRONG) {
      const global = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
      const found = [...new Map([...allText.matchAll(global)].map((m) => [m[0].toLocaleLowerCase('pl'), m[0]])).values()].filter((t) => !(label.includes('email') && isOwnEmail(t)));
      if (found.length) add(page, `Unfinished content: ${label} (${found.slice(0, 3).map((t) => `"${t}"`).join(', ')}${found.length > 3 ? ', ...' : ''}).`);
    }

    // Weak words: per element, so "the whole element is the placeholder" can be detected.
    const byParent = new Map();
    for (const n of nodes) if (!n.inForm) byParent.set(n.parent, (byParent.get(n.parent) || '') + n.text);
    const weakHits = new Set();
    for (const text of [...byParent.values(), ...extra]) {
      const hit = weakMatch(clean(text), true);
      if (hit && !weakHits.has(hit.match.toLocaleLowerCase('pl'))) {
        weakHits.add(hit.match.toLocaleLowerCase('pl'));
        add(page, `Unfinished content: "${hit.word}" placeholder ("${hit.match}").`);
      }
    }

    for (const a of doc.querySelectorAll('a[href^="mailto:"], a[href^="tel:"]')) {
      const href = a.getAttribute('href');
      if (href.startsWith('mailto:') && isOwnEmail(href.slice(7).split('?')[0])) continue;
      if (/example\.(com|org|net)|\+?48?0{6,}/.test(href)) add(page, `Placeholder contact link ${href}.`);
    }
    if (doc.querySelector('form[data-demo]') && !config.content?.allowDemoForm) {
      add(page, 'Contact form is in demo mode (data-demo): it validates but sends nothing.');
    }
  }
  return findings;
}
