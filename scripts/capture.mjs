import { chromium } from 'playwright-core';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const RAW = path.join(ROOT, 'raw');
const TARGET = 'https://www.07ok8.com/main/perfil?pid=466582068&fromPage=AGENCY_ONE';
const RUN_AT = new Date().toISOString();

await mkdir(RAW, { recursive: true });

const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const safeName = (url, index, contentType = '') => {
  const parsed = new URL(url);
  const base = path.basename(parsed.pathname) || 'index';
  const ext = path.extname(base) || (
    contentType.includes('css') ? '.css' :
    contentType.includes('javascript') ? '.js' :
    contentType.includes('html') ? '.html' :
    contentType.includes('png') ? '.png' :
    contentType.includes('jpeg') ? '.jpg' :
    contentType.includes('svg') ? '.svg' :
    contentType.includes('font') ? '.woff2' : '.bin'
  );
  return `${String(index).padStart(4, '0')}-${sha256(url).slice(0, 10)}${ext}`;
};

const browser = await chromium.launch({
  headless: true,
  args: ['--host-resolver-rules=MAP www.07ok8.com 104.18.33.20,172.64.154.236']
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  locale: 'pt-BR',
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
});

const requests = [];
const responses = [];
const bodies = new Map();

context.on('request', (request) => {
  requests.push({
    utc: new Date().toISOString(),
    method: request.method(),
    url: request.url(),
    resourceType: request.resourceType(),
    headers: request.headers(),
    postData: request.postData()
  });
});

context.on('response', async (response) => {
  const url = response.url();
  let body = null;
  try {
    body = await response.body();
  } catch {}
  let headers = {};
  try {
    headers = await response.allHeaders();
  } catch {}
  const contentType = headers['content-type'] || '';
  responses.push({
    utc: new Date().toISOString(),
    url,
    status: (() => {
      try { return response.status(); } catch { return null; }
    })(),
    headers,
    bytes: body?.length ?? null,
    sha256: body ? sha256(body) : null
  });
  if (body) bodies.set(url, { body, contentType });
});

const page = await context.newPage();
const navigation = await page.goto(TARGET, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(8000);

const finalUrl = page.url();
const title = await page.title();
const freezeImages = () => page.evaluate(() => {
  for (const element of document.querySelectorAll('ion-img')) {
    const shadowImage = element.shadowRoot?.querySelector('img');
    const source = element.src || shadowImage?.currentSrc || shadowImage?.src;
    if (source) element.setAttribute('data-capture-src', source);
  }
});
await freezeImages();
const rendered = await page.content();
const visibleText = await page.locator('body').innerText();
const storage = await page.evaluate(() => ({
  localStorage: { ...localStorage },
  sessionStorage: { ...sessionStorage }
}));

await writeFile(path.join(RAW, 'navigation.json'), JSON.stringify({
  requestedUrl: TARGET,
  finalUrl,
  status: navigation?.status() ?? null,
  title,
  utc: RUN_AT,
  context: { viewport: '1440x1000', locale: 'pt-BR' }
}, null, 2));
await writeFile(path.join(RAW, 'rendered.html'), rendered);
await writeFile(path.join(RAW, 'visible.txt'), visibleText);
await writeFile(path.join(RAW, 'storage.json'), JSON.stringify(storage, null, 2));
await writeFile(path.join(RAW, 'cookies.json'), JSON.stringify(await context.cookies(), null, 2));
await page.screenshot({ path: path.join(RAW, 'desktop-login.png'), fullPage: true });

const loginOpen = await page.locator('#login-modal.show-modal').count();
if (loginOpen) {
  await page.locator('#login-modal .btn-close').click();
  await page.waitForTimeout(1000);
}
await freezeImages();
await writeFile(path.join(RAW, 'home.html'), await page.content());
await page.screenshot({ path: path.join(RAW, 'desktop-home.png'), fullPage: true });

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(1000);
await freezeImages();
await writeFile(path.join(RAW, 'mobile-home.html'), await page.content());
await page.screenshot({ path: path.join(RAW, 'mobile-home.png'), fullPage: true });
if (loginOpen) {
  await page.locator('[tab="perfil"]').click();
  await page.waitForTimeout(800);
  await freezeImages();
  await writeFile(path.join(RAW, 'mobile-perfil.html'), await page.content());
  await page.screenshot({ path: path.join(RAW, 'mobile-perfil.png'), fullPage: true });
}

await writeFile(path.join(RAW, 'requests.jsonl'), requests.map((item) => JSON.stringify(item)).join('\n') + '\n');

let index = 0;
const assetManifest = [];
for (const response of responses) {
  const saved = bodies.get(response.url);
  if (!saved) continue;
  const name = safeName(response.url, index++, saved.contentType);
  const localPath = path.join(RAW, 'assets', name);
  await mkdir(path.dirname(localPath), { recursive: true });
  await writeFile(localPath, saved.body);
  assetManifest.push({
    url: response.url,
    status: response.status,
    contentType: saved.contentType,
    bytes: saved.body.length,
    sha256: sha256(saved.body),
    localPath: path.relative(RAW, localPath).replaceAll('\\', '/'),
    layer: 'LITERAL'
  });
}
await writeFile(path.join(RAW, 'manifest.jsonl'), assetManifest.map((item) => JSON.stringify(item)).join('\n') + '\n');

const second = await context.newPage();
await second.goto(TARGET, { waitUntil: 'domcontentloaded', timeout: 60000 });
await second.waitForTimeout(5000);
const secondHtml = await second.content();
await writeFile(path.join(RAW, 'sample-2.html'), secondHtml);

const probe = await context.newPage();
const probeResponse = await probe.goto('https://www.07ok8.com/__rota_inexistente__clone_probe__', {
  waitUntil: 'domcontentloaded',
  timeout: 60000
});
await probe.waitForTimeout(1500);
await writeFile(path.join(RAW, 'soft404.html'), await probe.content());
await writeFile(path.join(RAW, 'soft404.json'), JSON.stringify({
  status: probeResponse?.status() ?? null,
  finalUrl: probe.url(),
  title: await probe.title(),
  sha256: sha256(await probe.content())
}, null, 2));

await writeFile(path.join(RAW, 'capture-summary.json'), JSON.stringify({
  runAt: RUN_AT,
  target: TARGET,
  finalUrl,
  responses: responses.length,
  assets: assetManifest.length,
  renderedBytes: Buffer.byteLength(rendered),
  renderedSha256: sha256(rendered),
  sample2Sha256: sha256(secondHtml),
  loginModalInitiallyOpen: Boolean(loginOpen)
}, null, 2));

await context.close();
await browser.close();
