import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'meta', 'local');
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  locale: 'pt-BR'
});
const page = await context.newPage();
const consoleMessages = [];
page.on('console', (message) => consoleMessages.push({
  type: message.type(),
  text: message.text()
}));
page.on('pageerror', (error) => consoleMessages.push({
  type: 'pageerror',
  text: String(error)
}));

await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(1000);
await page.screenshot({ path: path.join(OUT, 'desktop-login.png') });
await page.goto('http://127.0.0.1:4173/main/inicio/', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(1000);
await page.screenshot({ path: path.join(OUT, 'desktop-home.png') });

await page.setViewportSize({ width: 390, height: 844 });
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(1000);
await page.screenshot({ path: path.join(OUT, 'mobile-home.png') });

await writeFile(path.join(OUT, 'console.json'), JSON.stringify(consoleMessages, null, 2));
await context.close();
await browser.close();
