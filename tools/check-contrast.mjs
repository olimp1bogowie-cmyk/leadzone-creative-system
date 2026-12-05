#!/usr/bin/env node
// Usage: node tools/check-contrast.mjs <css-file-with-tokens>
// Checks WCAG contrast of the semantic color tokens. Exit 1 if any pair fails.
import { readFile } from 'node:fs/promises';
import { checkTokenContrast } from './lib/contrast.mjs';

const file = process.argv[2];
if (!file || file === '--help' || file === '-h') {
  console.log('Usage: node tools/check-contrast.mjs <css-file>\nChecks the semantic color tokens (--color-*) against WCAG 2 AA. Colors must be hex values (#rgb or #rrggbb).');
  process.exit(file ? 0 : 2);
}
const results = checkTokenContrast(await readFile(file, 'utf8'));
let failed = 0;
for (const r of results) {
  const status = r.unresolved ? 'SKIP' : r.ok ? 'ok  ' : 'FAIL';
  if (!r.ok) failed++;
  const ratio = r.ratio ? r.ratio.toFixed(2) : 'n/a';
  console.log(`${status} ${ratio.padStart(5)} (min ${r.min})  ${r.fg} on ${r.bg}  ${r.why}${r.unresolved ? `  [not a hex color: ${r.a} / ${r.b}]` : ''}`);
}
console.log(failed ? `\n${failed} pair(s) failed or could not be checked.` : '\nAll pairs pass.');
process.exit(failed ? 1 : 0);
