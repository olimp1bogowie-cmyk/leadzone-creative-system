// WCAG 2 contrast for design tokens. Reads custom properties from a CSS file,
// resolves var() chains and checks the text/background pairs components rely on.

export function readTokens(css) {
  const map = {};
  for (const [, name, value] of css.matchAll(/(--[\w-]+):\s*([^;]+);/g)) if (!(name in map)) map[name] = value.replace(/\/\*.*?\*\//g, '').trim();
  const resolve = (v, depth = 0) => {
    const m = v?.match(/^var\((--[\w-]+)\)$/);
    return m && depth < 10 ? resolve(map[m[1]], depth + 1) : v;
  };
  return (name) => resolve(map[name]);
}

function toRgb(color) {
  const hex = color?.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (!hex) return null;
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
}

function luminance([r, g, b]) {
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(a, b) {
  const [ra, rb] = [toRgb(a), toRgb(b)];
  if (!ra || !rb) return null;
  const [l1, l2] = [luminance(ra), luminance(rb)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// [foreground, background, minimum, why]
export const PAIRS = [
  ['--color-text', '--color-bg', 4.5, 'body text'],
  ['--color-text', '--color-surface', 4.5, 'body text on surface sections'],
  ['--color-text-muted', '--color-bg', 4.5, 'secondary text'],
  ['--color-text-muted', '--color-surface', 4.5, 'secondary text on surface sections'],
  ['--color-primary', '--color-bg', 4.5, 'links and outline buttons'],
  ['--color-primary', '--color-surface', 4.5, 'links on surface sections'],
  ['--color-primary-hover', '--color-primary-soft', 4.5, 'secondary button hover'],
  ['--color-on-primary', '--color-primary', 4.5, 'primary button label'],
  ['--color-on-primary', '--color-primary-hover', 4.5, 'primary button label on hover'],
  ['--color-danger', '--color-bg', 4.5, 'form error text'],
  ['--color-danger', '--color-surface', 4.5, 'form error text on surface'],
  ['--color-success', '--color-bg', 3, 'success border/state'],
  ['--color-inverse-text', '--color-inverse-bg', 4.5, 'footer text'],
  ['--color-inverse-muted', '--color-inverse-bg', 4.5, 'footer secondary text'],
  ['--color-focus', '--color-bg', 3, 'focus ring (non-text contrast)'],
  ['--color-text-muted', '--color-bg', 3, 'form field borders (non-text contrast)'],
];

export function checkTokenContrast(css) {
  const get = readTokens(css);
  return PAIRS.map(([fg, bg, min, why]) => {
    const [a, b] = [get(fg), get(bg)];
    const ratio = contrast(a, b);
    return { fg, bg, a, b, min, why, ratio, ok: ratio !== null && ratio >= min, unresolved: ratio === null };
  });
}
