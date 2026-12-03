import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SITE = path.join(ROOT, 'site');
const files = [];

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else files.push(full);
  }
}
await walk(SITE);

const missing = [];
let remote = [];
for (const file of files.filter((item) => /\.(html|css)$/i.test(item))) {
  const text = await readFile(file, 'utf8');
  const refs = [
    ...text.matchAll(/(?:href|src)=["']([^"']+)["']/gi),
    ...text.matchAll(/url\((?:"|&quot;)?([^)"&]+)/gi)
  ].map((match) => match[1]).filter((ref) => ref && !ref.startsWith('data:'));
  for (const ref of refs) {
    if (ref === '/') continue;
    if (/^https?:\/\//.test(ref)) {
      remote.push({ file: path.relative(SITE, file), ref });
      continue;
    }
    if (!ref.startsWith('/')) continue;
    const local = path.join(SITE, ref.replace(/^\//, '').split('?')[0]);
    try {
      if (!(await stat(local)).isFile()) missing.push(ref);
    } catch {
      missing.push(ref);
    }
  }
}

const report = {
  files: files.length,
  missing: [...new Set(missing)],
  remote: [...new Set(remote.map((item) => item.ref))],
  ok: missing.length === 0
};
console.log(JSON.stringify(report, null, 2));
if (missing.length) process.exitCode = 1;
