import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'meta', 'public');
const BASE_URL = (process.argv[2] || process.env.BASE_URL || '').replace(/\/$/, '');

if (!BASE_URL) {
  console.error('Uso: npm run smoke:public -- https://url-publica');
  process.exit(2);
}

await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const routes = ['/', '/main/inicio/', '/perfil/', '/saque/', '/promo/'];
const cases = [
  ...routes.map((route) => ({ route, viewport: { width: 390, height: 844 } })),
  { route: '/main/inicio/', viewport: { width: 1440, height: 1000 } }
];
const results = [];

for (const item of cases) {
  const context = await browser.newContext({ viewport: item.viewport, locale: 'pt-BR' });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  const failedResponses = [];

  page.on('pageerror', (error) => pageErrors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) {
      failedResponses.push(`${response.status()} ${response.url()}`);
    }
  });

  let status = 0;
  let navigationError = null;
  try {
    const response = await page.goto(BASE_URL + item.route, {
      waitUntil: 'networkidle',
      timeout: 60000
    });
    status = response?.status() || 0;
    await page.evaluate(async () => {
      const host = document.querySelector('ion-content');
      if (host) host.scrollTop = host.scrollHeight;
      window.scrollTo(0, document.body.scrollHeight);
      await new Promise((resolve) => setTimeout(resolve, 600));
      if (host) host.scrollTop = 0;
    });
  } catch (error) {
    navigationError = String(error);
  }

  const inspection = await page.evaluate(() => ({
    title: document.title,
    textLength: document.body.innerText.trim().length,
    images: document.querySelectorAll('img').length,
    brokenImages: [...document.querySelectorAll('img')]
      .filter((image) => image.complete && image.naturalWidth === 0)
      .map((image) => image.currentSrc || image.src),
    hasApp: Boolean(document.querySelector('ion-app'))
  }));

  const slug = `${item.route === '/' ? 'home' : item.route.replaceAll('/', '-').replace(/^-|-$/g, '')}-${item.viewport.width}`;
  await page.screenshot({ path: path.join(OUT, `${slug}.png`) });
  const result = {
    route: item.route,
    viewport: item.viewport,
    status,
    ...inspection,
    pageErrors,
    consoleErrors,
    failedResponses,
    navigationError,
    ok:
      status === 200 &&
      !navigationError &&
      pageErrors.length === 0 &&
      inspection.hasApp &&
      inspection.textLength > 40 &&
      inspection.images >= 5 &&
      inspection.brokenImages.length === 0 &&
      failedResponses.length === 0
  };
  results.push(result);
  await context.close();
}

await writeFile(path.join(OUT, 'report.json'), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results.map(({ viewport, ...result }) => result), null, 2));

await browser.close();
if (results.some((result) => !result.ok)) process.exitCode = 1;
