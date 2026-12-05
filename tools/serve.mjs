#!/usr/bin/env node
// Usage: node tools/serve.mjs <site-dir> [--port 8080]
import { startServer } from './lib/server.mjs';

const args = process.argv.slice(2);
const dir = args.find((a) => !a.startsWith('--')) || '.';
const portIdx = args.indexOf('--port');
const port = portIdx > -1 ? Number(args[portIdx + 1]) : 8080;

const { url } = await startServer(dir, { port, quiet: false });
console.log(`Serving ${dir} at ${url} (Ctrl+C to stop)`);
