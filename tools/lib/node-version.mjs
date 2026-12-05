// The audit's dependencies (Lighthouse, Puppeteer, html-validate) need Node.js
// 22.22+ on the 22 line, or 24.8+. Fail early with a clear message instead of an
// obscure syntax or import error deep inside a dependency.
// Keep in sync with "engines" in package.json.
export const NODE_REQUIREMENT = 'Node.js 22 LTS (22.22 or later) or Node.js 24.8 or later';

export function nodeVersionOk(version = process.versions.node) {
  const [major, minor] = version.split('.').map(Number);
  if (major === 22) return minor >= 22;
  if (major === 24) return minor >= 8;
  return major > 24;
}

export function assertNodeVersion() {
  if (!nodeVersionOk()) {
    console.error(`This tool needs ${NODE_REQUIREMENT}. You are running Node.js ${process.versions.node}. Install a supported version from https://nodejs.org and try again.`);
    process.exit(2);
  }
}
