import { chromium } from 'playwright-core';
import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const RAW = path.join(ROOT, 'raw');
const ORIGIN = 'https://www.07ok8.com';
const sha256 = (data) => createHash('sha256').update(data).digest('hex');

const manifestPath = path.join(RAW, 'manifest.jsonl');
const manifest = (await readFile(manifestPath, 'utf8')).trim().split(/\r?\n/).filter(Boolean);
const known = new Set(manifest.map((line) => JSON.parse(line).url));
const candidates = new Set();

function refsFrom(text, base = ORIGIN) {
  const refs = [
    ...text.matchAll(/(?:href|src)=["']([^"']+)["']/gi),
    ...text.matchAll(/url\((?:"|&quot;|')?([^)"'&]+)/gi)
  ].map((match) => match[1]?.replaceAll('&amp;', '&'));
  for (const ref of refs) {
    if (!ref || ref.startsWith('data:') || ref.startsWith('#')) continue;
    try {
      const url = new URL(ref, base);
      if (url.hostname === 'www.07ok8.com') candidates.add(url.href);
    } catch {}
  }
}

for (const name of await readdir(RAW)) {
  if (!name.endsWith('.html')) continue;
  refsFrom(await readFile(path.join(RAW, name), 'utf8'));
}
for (const name of await readdir(path.join(RAW, 'assets'))) {
  if (!name.endsWith('.css')) continue;
  refsFrom(await readFile(path.join(RAW, 'assets', name), 'utf8'));
}

const missing = [...candidates].filter((url) => !known.has(url));
if (!missing.length) {
  console.log('Nenhuma referência ausente');
  process.exit(0);
}

const browser = await chromium.launch({
  headless: true,
  args: ['--host-resolver-rules=MAP www.07ok8.com 104.18.33.20,172.64.154.236']
});
const context = await browser.newContext({ locale: 'pt-BR' });
const page = await context.newPage();
await page.goto(`${ORIGIN}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);

await mkdir(path.join(RAW, 'assets'), { recursive: true });
const additions = [];
let index = manifest.length;
for (let offset = 0; offset < missing.length; offset += 20) {
  const batch = missing.slice(offset, offset + 20);
  const fetched = await page.evaluate(async (urls) => {
    const output = [];
    for (const url of urls) {
      try {
        const response = await fetch(url, { credentials: 'include' });
        const bytes = new Uint8Array(await response.arrayBuffer());
        let binary = '';
        for (let i = 0; i < bytes.length; i += 0x8000) {
          binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        }
        output.push({
          url,
          status: response.status,
          contentType: response.headers.get('content-type') || '',
          base64: btoa(binary)
        });
      } catch (error) {
        output.push({ url, status: 0, contentType: '', error: String(error) });
      }
    }
    return output;
  }, batch);
  for (const item of fetched) {
    if (!item.base64) continue;
    const body = Buffer.from(item.base64, 'base64');
    const pathname = new URL(item.url).pathname;
    const ext = path.extname(pathname) || (
      item.contentType.includes('svg') ? '.svg' :
      item.contentType.includes('png') ? '.png' :
      item.contentType.includes('jpeg') ? '.jpg' :
      item.contentType.includes('css') ? '.css' :
      item.contentType.includes('javascript') ? '.js' :
      item.contentType.includes('font') ? '.woff2' : '.bin'
    );
    const name = `${String(index++).padStart(4, '0')}-${sha256(item.url).slice(0, 10)}${ext}`;
    await writeFile(path.join(RAW, 'assets', name), body);
    const row = {
      url: item.url,
      status: item.status,
      contentType: item.contentType,
      bytes: body.length,
      sha256: sha256(body),
      localPath: `assets/${name}`,
      layer: 'LITERAL'
    };
    additions.push(row);
    known.add(item.url);
  }
}

await writeFile(manifestPath, manifest.concat(additions.map((row) => JSON.stringify(row))).join('\n') + '\n');
console.log(`Referências adicionadas: ${additions.length}/${missing.length}`);
await context.close();
await browser.close();
