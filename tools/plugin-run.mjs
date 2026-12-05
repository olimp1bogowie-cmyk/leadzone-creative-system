#!/usr/bin/env node
// Runs a tool from this repository when it is installed as a Claude Code plugin.
//
// A plugin's install directory (${CLAUDE_PLUGIN_ROOT}) changes on every update and
// should not be written to, so the tools and their npm dependencies are installed
// once into the plugin's persistent data directory (${CLAUDE_PLUGIN_DATA}) and
// reinstalled only when package-lock.json changes.
//
// Usage (the skills call it like this):
//   node "${CLAUDE_PLUGIN_ROOT}/tools/plugin-run.mjs" --data "${CLAUDE_PLUGIN_DATA}" <tool> [args...]
// <tool> is one of: audit, new-site, serve, check-contrast, optimize-images, build-gallery
//
// No dependencies of its own: it must run before anything is installed.
import { spawnSync } from 'node:child_process';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { assertNodeVersion, NODE_REQUIREMENT } from './lib/node-version.mjs';

assertNodeVersion();
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOOLS = ['audit', 'new-site', 'serve', 'check-contrast', 'optimize-images', 'build-gallery'];
const COPY = ['package.json', 'package-lock.json', 'tools', 'components', 'templates'];

const args = process.argv.slice(2);
const dataIdx = args.indexOf('--data');
if (dataIdx === -1 || !args[dataIdx + 1]) fail('Missing --data <dir> (pass "${CLAUDE_PLUGIN_DATA}").');
const data = args[dataIdx + 1];
args.splice(dataIdx, 2);
const [tool, ...toolArgs] = args;
if (!TOOLS.includes(tool)) fail(`Unknown tool "${tool}". Available: ${TOOLS.join(', ')}`);

const runtime = join(data, 'runtime');
const lock = await readFile(join(root, 'package-lock.json'), 'utf8');
const installedLock = await readFile(join(runtime, 'package-lock.json'), 'utf8').catch(() => null);
const installedVersion = await readFile(join(runtime, '.source-version'), 'utf8').catch(() => null);
const { version } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));

if (installedLock !== lock || installedVersion !== version) {
  console.error(`[lz] Installing tools into ${runtime} (first run or after an update)...`);
  await rm(runtime, { recursive: true, force: true });
  await mkdir(runtime, { recursive: true });
  for (const item of COPY) await cp(join(root, item), join(runtime, item), { recursive: true });
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const res = spawnSync(npm, ['ci', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: runtime, stdio: 'inherit', shell: process.platform === 'win32' });
  if (res.status !== 0) {
    await rm(join(runtime, 'package-lock.json'), { force: true }); // force a retry next time
    fail(`npm ci failed. Check your network connection and that you run ${NODE_REQUIREMENT}, then try again.`);
  }
  await writeFile(join(runtime, '.source-version'), version);
} else {
  // Same dependencies, but the tool sources may have changed in a patch: refresh them.
  for (const item of ['tools', 'components', 'templates']) await cp(join(root, item), join(runtime, item), { recursive: true, force: true });
}

const res = spawnSync(process.execPath, [join(runtime, 'tools', `${tool}.mjs`), ...toolArgs], { stdio: 'inherit' });
process.exit(res.status ?? 1);

function fail(msg) {
  console.error(`[lz] ${msg}`);
  process.exit(2);
}
