import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'meta', 'layout');
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  args: [
    '--host-resolver-rules=MAP www.07ok8.com 104.18.33.20,172.64.154.236'
  ]
});

async function inspect(url, viewport, name) {
  const context = await browser.newContext({ viewport, locale: 'pt-BR' });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(4000);

  const result = await page.evaluate(() => {
    const selectors = [
      'body',
      'ion-app',
      'ion-router-outlet',
      'ion-tabs',
      'ion-tab-bar',
      '.outer-wrap',
      '.tab-bar',
      '.inner-wrap',
      '.tab-bg',
      '[tab]',
      '#login-modal',
      '.login-modal',
      '.full-bg',
      '.home-c',
      '.header-c',
      '.banner-c',
      '.game-list'
    ];
    const entries = [];
    for (const selector of selectors) {
      for (const element of document.querySelectorAll(selector)) {
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        entries.push({
          selector,
          tag: element.tagName,
          class: element.className,
          tab: element.getAttribute('tab'),
          box: {
            x: box.x,
            y: box.y,
            width: box.width,
            height: box.height
          },
          style: {
            display: style.display,
            position: style.position,
            background: style.background,
            backgroundColor: style.backgroundColor,
            backgroundImage: style.backgroundImage,
            color: style.color,
            zIndex: style.zIndex,
            overflow: style.overflow
          }
        });
      }
    }
    for (const element of document.querySelectorAll('ion-app, ion-app *')) {
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      entries.push({
        selector: element.tagName.toLowerCase(),
        tag: element.tagName,
        class: element.className,
        tab: element.getAttribute('tab'),
        box: {
          x: box.x,
          y: box.y,
          width: box.width,
          height: box.height
        },
        style: {
          display: style.display,
          position: style.position,
          background: style.background,
          backgroundColor: style.backgroundColor,
          backgroundImage: style.backgroundImage,
          color: style.color,
          zIndex: style.zIndex,
          overflow: style.overflow
        }
      });
      if (style.backgroundImage !== 'none' || box.width > 400) {
        entries.push({
          selector: `${element.tagName.toLowerCase()}[bg]`,
          tag: element.tagName,
          class: element.className,
          tab: element.getAttribute('tab'),
          box: {
            x: box.x,
            y: box.y,
            width: box.width,
            height: box.height
          },
          style: {
            display: style.display,
            position: style.position,
            background: style.background,
            backgroundColor: style.backgroundColor,
            backgroundImage: style.backgroundImage,
            color: style.color,
            zIndex: style.zIndex,
            overflow: style.overflow
          }
        });
      }
    }
    return {
      title: document.title,
      url: location.href,
      bodyBackground: getComputedStyle(document.body).background,
      entries
    };
  });

  await writeFile(path.join(OUT, `${name}.json`), JSON.stringify(result, null, 2));
  await context.close();
}

await inspect(
  'https://www.07ok8.com/main/inicio?pid=466582068&fromPage=AGENCY_ONE',
  { width: 1440, height: 1000 },
  'target-desktop'
);
await inspect(
  'http://127.0.0.1:4173/main/inicio/',
  { width: 1440, height: 1000 },
  'local-desktop'
);
await inspect(
  'https://www.07ok8.com/main/inicio?pid=466582068&fromPage=AGENCY_ONE',
  { width: 390, height: 844 },
  'target-mobile'
);
await inspect(
  'http://127.0.0.1:4173/main/inicio/',
  { width: 390, height: 844 },
  'local-mobile'
);

await browser.close();
