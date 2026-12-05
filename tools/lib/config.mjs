// Audit configuration. Every key is optional; a project overrides only what it needs
// in `lz-audit.config.json` placed in the site directory (or passed with --config).
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const DEFAULTS = {
  // Absolute production URL, e.g. "https://example.com". Used to check canonical
  // URLs and sitemap entries. Leave null if the domain is not known yet.
  siteUrl: null,
  // Paths (relative to the site dir, forward slashes) that are not audited.
  ignore: [],
  // Pages that are intentionally not indexable and not listed in the sitemap.
  noindexPages: ['404.html'],
  seo: {
    titleLength: [10, 60],
    descriptionLength: [50, 160],
    requireSitemap: true,
    requireRobots: true,
    requireOpenGraph: true,
  },
  responsive: {
    // Every page is loaded at each width and checked for horizontal overflow.
    viewports: [320, 375, 768, 1024, 1440],
  },
  accessibility: {
    // axe-core tags treated as errors. Other axe findings ("best-practice") are warnings.
    errorTags: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
    widths: [375, 1280],
  },
  lighthouse: {
    enabled: true,
    formFactor: 'mobile', // "mobile" (simulated slow 4G, mid-tier phone) or "desktop"
    thresholds: { performance: 90, accessibility: 100, 'best-practices': 95, seo: 100 },
    // Lighthouse runs against a local server, so audits that depend on the real
    // domain or on HTTPS give false results. They are checked statically instead.
    skipAudits: ['canonical', 'is-on-https', 'redirects-http'],
  },
  content: {
    // Set true only for sites that intentionally ship a demo-mode form (like the example site).
    allowDemoForm: false,
    // Set true only for demo sites that use example.com on purpose.
    allowExampleDomain: false,
    // Phrases the site uses on purpose that would otherwise be reported as placeholders,
    // e.g. ["przykładowy tekst"] for a print shop. Case-insensitive substrings.
    ignorePhrases: [],
  },
  links: {
    checkExternal: false, // network calls; enable with --external
    externalTimeoutMs: 8000,
  },
};

function merge(base, over) {
  if (Array.isArray(base) || typeof base !== 'object' || base === null) return over ?? base;
  const out = { ...base };
  for (const [k, v] of Object.entries(over || {})) {
    out[k] = k in base && typeof base[k] === 'object' && base[k] !== null && !Array.isArray(base[k]) ? merge(base[k], v) : v;
  }
  return out;
}

export async function loadConfig(siteDir, explicitPath) {
  const path = explicitPath || join(siteDir, 'lz-audit.config.json');
  let user = {};
  try {
    user = JSON.parse(await readFile(path, 'utf8'));
  } catch (err) {
    if (explicitPath || err.code !== 'ENOENT') {
      throw new Error(`Cannot read config ${path}: ${err.message}`);
    }
  }
  return merge(DEFAULTS, user);
}
