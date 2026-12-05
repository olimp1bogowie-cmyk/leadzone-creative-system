#!/usr/bin/env node
// Scaffold a new static site from the components and templates in this repository.
// Run `node tools/new-site.mjs --help` for usage.
import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const COMPONENTS = join(repo, 'components');
const TEMPLATES = join(repo, 'templates', 'site');

// Sections that can go into <main>, in page order, with the nav label they get.
const SECTIONS = {
  hero: null,
  'feature-grid': { id: 'services', label: 'Services' },
  steps: { id: 'process', label: 'Process' },
  pricing: { id: 'pricing', label: 'Pricing' },
  testimonials: null,
  faq: { id: 'faq', label: 'FAQ' },
  'contact-form': { id: 'contact', label: 'Contact' },
};
const DEFAULT_SECTIONS = ['hero', 'feature-grid', 'steps', 'faq', 'contact-form'];
const SCRIPTED = ['site-header', 'contact-form'];

const HELP = `Create a new static site from leadzone-creative-system components.

Usage:
  node tools/new-site.mjs <target-dir> [options]

Options:
  --name <text>         business name (default: "My Business")
  --url <url>           production URL, e.g. https://example.com (default: https://example.com)
  --lang <code>         page language, e.g. en, pl (default: en)
  --sections <a,b,...>  sections in page order (default: ${DEFAULT_SECTIONS.join(',')})
                        available: ${Object.keys(SECTIONS).join(', ')}
  --force               write into a non-empty directory
  -h, --help

The result has no build step: open it with any static server, or run
  node tools/serve.mjs <target-dir>
and check it with
  node tools/audit.mjs <target-dir>`;

function parseArgs(argv) {
  const o = { name: 'My Business', url: 'https://example.com', lang: 'en', sections: DEFAULT_SECTIONS };
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h' || a === '--help') o.help = true;
    else if (a === '--name') o.name = argv[++i];
    else if (a === '--url') o.url = argv[++i];
    else if (a === '--lang') o.lang = argv[++i];
    else if (a === '--sections') o.sections = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--force') o.force = true;
    else if (a.startsWith('-')) throw new Error(`Unknown option ${a}`);
    else rest.push(a);
  }
  o.target = rest[0];
  return o;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const indent = (s, n) => s.trim().replace(/^/gm, ' '.repeat(n));
const read = (p) => readFile(p, 'utf8');

function fill(template, vars) {
  return template.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? vars[k] : m));
}

function navItems(sections) {
  return sections
    .filter((s) => SECTIONS[s] && s !== 'contact-form')
    .map((s) => `<li><a href="index.html#${SECTIONS[s].id}">${SECTIONS[s].label}</a></li>`);
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help) return console.log(HELP);
  if (!o.target) throw new Error('Missing <target-dir>. See --help.');
  const unknown = o.sections.filter((s) => !(s in SECTIONS));
  if (unknown.length) throw new Error(`Unknown section(s): ${unknown.join(', ')}. Available: ${Object.keys(SECTIONS).join(', ')}`);
  if (!/^https?:\/\/[^/]+$/.test(o.url.replace(/\/$/, ''))) throw new Error('--url must be an origin like https://example.com');
  o.url = o.url.replace(/\/$/, '');

  const target = resolve(o.target);
  try {
    if ((await readdir(target)).length && !o.force) throw new Error(`${o.target} is not empty. Use --force to write into it anyway.`);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  await mkdir(join(target, 'css'), { recursive: true });
  await mkdir(join(target, 'js'), { recursive: true });

  const hasContact = o.sections.includes('contact-form');
  const name = esc(o.name);
  const used = ['site-header', ...o.sections, 'site-footer'];

  // Header: brand name and a nav that only links to sections that exist.
  let header = await read(join(COMPONENTS, 'site-header', 'site-header.html'));
  header = header
    .replace(/<span>Brand name<\/span>/, `<span>${name}</span>`)
    .replace('href="/"', 'href="index.html"')
    .replace(/(<ul class="site-header__list">)[\s\S]*?(\s*<\/ul>)/, (m, open, close) => `${open}\n${navItems(o.sections).map((l) => '        ' + l).join('\n')}${close}`);
  header = hasContact
    ? header.replace('href="#contact"', 'href="index.html#contact"')
    : header.replace(/\s*<a class="button site-header__cta"[^>]*>[^<]*<\/a>/, '');

  // Footer: same nav, brand name, privacy link.
  let footer = await read(join(COMPONENTS, 'site-footer', 'site-footer.html'));
  footer = footer
    .replace('<p class="site-footer__brand">Brand name</p>', `<p class="site-footer__brand">${name}</p>`)
    .replace(/(<nav class="site-footer__nav"[\s\S]*?<ul>)[\s\S]*?(\s*<\/ul>)/, (m, open, close) => {
      const items = [...navItems(o.sections), ...(hasContact ? ['<li><a href="index.html#contact">Contact</a></li>'] : [])];
      return `${open}\n${items.map((l) => '        ' + l).join('\n')}${close}`;
    });

  const sections = [];
  for (const s of o.sections) {
    let html = await read(join(COMPONENTS, s, `${s}.html`));
    if (s === 'hero') {
      html = html.replace('href="#services"', o.sections.includes('feature-grid') ? 'href="#services"' : 'href="privacy.html"');
      if (!hasContact) html = html.replace(/\s*<a class="button button--large" href="#contact">[^<]*<\/a>/, '');
    }
    if (!hasContact) html = html.replace(/href="#contact"/g, 'href="index.html"');
    sections.push(indent(html, 4));
  }

  const vars = {
    lang: esc(o.lang),
    name,
    // JSON-LD is inside <script>: no HTML entities there, but "</" must not appear.
    jsonName: JSON.stringify(o.name).replace(/</g, '\\u003c'),
    url: o.url,
    tagline: 'Replace this tagline',
    description: `${name}: replace this with one or two sentences (50-160 characters) that describe what you offer and where.`,
    header: indent(header, 2),
    footer: indent(footer, 2),
    sections: sections.join('\n'),
  };

  for (const page of ['index.html', 'privacy.html', '404.html', 'robots.txt']) {
    await writeFile(join(target, page), fill(await read(join(TEMPLATES, page)), vars));
  }
  const urls = ['/', '/privacy.html'].map((p) => `  <url><loc>${o.url}${p}</loc></url>`).join('\n');
  await writeFile(join(target, 'sitemap.xml'), fill(await read(join(TEMPLATES, 'sitemap.xml')), { urls }));

  // One stylesheet and one script: fewer requests, no build tool needed.
  const css = [];
  for (const f of ['core/tokens.css', 'core/base.css', ...used.map((c) => `${c}/${c}.css`)]) {
    css.push(`/* ===== ${f} ===== */\n${(await read(join(COMPONENTS, f))).trim()}\n`);
  }
  await writeFile(join(target, 'css', 'styles.css'), css.join('\n'));

  const js = [];
  for (const c of SCRIPTED.filter((c) => used.includes(c))) {
    js.push(`// ===== ${c}.js =====\n(() => {\n${(await read(join(COMPONENTS, c, `${c}.js`))).trim()}\n})();\n`);
  }
  await writeFile(join(target, 'js', 'main.js'), js.join('\n'));

  await cp(join(COMPONENTS, 'core', 'favicon.svg'), join(target, 'favicon.svg'));
  if (hasContact) await cp(join(COMPONENTS, 'contact-form', 'send.php'), join(target, 'send.php'));
  await writeFile(join(target, 'lz-audit.config.json'), JSON.stringify({ siteUrl: o.url }, null, 2) + '\n');

  const ogCreated = await makeOgImage(join(target, 'og-image.png'), o.name);

  console.log(`Created ${o.target} with sections: ${o.sections.join(', ')}

Next steps:
  1. node tools/serve.mjs ${o.target}        preview at http://127.0.0.1:8080
  2. Replace the placeholder text, the tagline in <title>, and the meta description.
  3. Edit css/styles.css: change the tokens at the top to your brand.${hasContact ? `
  4. The contact form is in demo mode (data-demo). Configure send.php or another endpoint, then remove data-demo.` : ''}
  ${hasContact ? 5 : 4}. node tools/audit.mjs ${o.target}        must pass before launch
${ogCreated ? '' : '\nNote: og-image.png was not created (optional dependency "sharp" is missing). Add a 1200x630 PNG yourself.\n'}`);
}

// Open Graph image with the business name. Needs the optional "sharp" dependency.
async function makeOgImage(path, title) {
  let sharp;
  try {
    sharp = (await import('sharp')).default;
  } catch {
    return false;
  }
  const words = title.split(/\s+/);
  const lines = [];
  for (const w of words) {
    if (lines.length && (lines.at(-1) + ' ' + w).length <= 22) lines[lines.length - 1] += ' ' + w;
    else lines.push(w);
  }
  const text = lines
    .slice(0, 3)
    .map((l, i) => `<text x="80" y="${300 + i * 92 - (lines.length - 1) * 46}" font-family="Arial, Helvetica, sans-serif" font-size="80" font-weight="700" fill="#171715">${esc(l)}</text>`)
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#f6f6f4"/><rect x="0" y="0" width="24" height="630" fill="#244bb0"/>${text}</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(path);
  return true;
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

