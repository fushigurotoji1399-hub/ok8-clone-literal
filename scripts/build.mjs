import { mkdir, readFile, writeFile, copyFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const RAW = path.join(ROOT, 'raw');
const SITE = path.join(ROOT, 'site');
const ORIGIN = 'https://www.07ok8.com';

await rm(SITE, { recursive: true, force: true });
await mkdir(path.join(SITE, 'assets'), { recursive: true });

const manifest = (await readFile(path.join(RAW, 'manifest.jsonl'), 'utf8'))
  .trim()
  .split(/\r?\n/)
  .filter(Boolean)
  .map((line) => JSON.parse(line));

const byUrl = new Map();
const extFrom = (type, url) => {
  const known = {
    'text/css': '.css',
    'text/javascript': '.js',
    'application/javascript': '.js',
    'image/svg+xml': '.svg',
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/webp': '.webp',
    'font/woff': '.woff',
    'font/woff2': '.woff2'
  };
  return known[type.split(';')[0]] || path.extname(new URL(url).pathname) || '.bin';
};

const outputManifest = [];
for (const item of manifest) {
  if (item.contentType.includes('html')) continue;
  const source = path.join(RAW, item.localPath);
  const digest = createHash('sha256').update(item.url).digest('hex').slice(0, 20);
  const outputName = `${digest}${extFrom(item.contentType, item.url)}`;
  const output = path.join(SITE, 'assets', outputName);
  await copyFile(source, output);
  const localUrl = `/assets/${outputName}`;
  byUrl.set(item.url, localUrl);
  byUrl.set(item.url.replace(ORIGIN, ''), localUrl);
  outputManifest.push({
    sourceUrl: item.url,
    sourceSha256: item.sha256,
    outputUrl: localUrl,
    layer: 'RECONSTRUÍDO'
  });
}

const replaceReferences = (text) => {
  let result = text;
  for (const [source, local] of byUrl) result = result.replaceAll(source, local);
  return result;
};

const cssFiles = manifest.filter((item) =>
  item.contentType.startsWith('text/css') && byUrl.has(item.url)
);

for (const [source, local] of byUrl) {
  if (!local.endsWith('.css') || !source.startsWith('/')) continue;
  const disk = path.join(SITE, local.replace(/^\//, ''));
  const css = await readFile(disk, 'utf8');
  await writeFile(disk, replaceReferences(css));
}

const navigate = `
<script>
(() => {
  const go = (path) => {
    const url = new URL(path, location.origin);
    url.search = location.search;
    location.href = url;
  };
  for (const item of document.querySelectorAll('[tab]')) {
    item.addEventListener('click', () => {
      const tab = item.getAttribute('tab');
      if (tab === 'inicio') go('/main/inicio/');
      if (tab === 'perfil') go('/perfil/');
      if (tab === 'promo') go('/promo/');
      if (tab === 'withdraw') go('/saque/');
    });
  }
})();
</script>`;

const fixCss = `
<style id="clone-fixes">
  html, body {
    position: fixed !important;
    inset: 0 !important;
    margin: 0 !important;
    width: 100% !important;
    height: 100% !important;
    overflow: hidden !important;
    background: #090f1f !important;
  }
  #app, ion-app { display: flex !important; position: absolute !important; inset: 0 !important; }
  ion-app, .ion-page {
    flex-direction: column !important;
    width: 100% !important;
    height: 100% !important;
  }
  .ion-page { display: flex !important; position: relative !important; }
  /* ion-content normally scrolls via shadow DOM; without serialized shadow the
     light-DOM children are direct children, so the host itself must scroll. */
  ion-content {
    display: flex !important;
    position: relative !important;
    flex-direction: column !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    -webkit-overflow-scrolling: touch;
  }
  ion-content#app-content {
    position: absolute !important;
    inset: 0 !important;
    width: 100% !important;
    height: 100% !important;
    overflow: hidden !important;
    background: #090f1f !important;
  }
  ion-content#main-content {
    position: absolute !important;
    inset: 0 !important;
    width: 100% !important;
    height: 100% !important;
    overflow: hidden !important;
  }
  ion-router-outlet {
    display: block !important;
    position: absolute !important;
    inset: 0 !important;
    width: auto !important;
    height: 100% !important;
    margin: auto !important;
    overflow: hidden !important;
    background: #090f1f !important;
  }
  ion-router-outlet > .ion-page { display: flex !important; position: absolute !important; inset: 0 !important; z-index: 0 !important; }
  ion-tabs { display: flex !important; position: absolute !important; inset: 0 !important; flex-direction: column !important; z-index: 0 !important; }
  ion-tab-bar { display: flex !important; flex-shrink: 0 !important; height: 69.78125px !important; }
  .outer-wrap { position: absolute !important; bottom: 0 !important; left: 0 !important; right: 0 !important; height: 69.78125px !important; z-index: 30 !important; }
  ion-tabs > ion-router-outlet > .ion-page > ion-content { padding-bottom: 69.78125px !important; }
  ion-header, ion-toolbar, ion-grid, ion-col { display: block !important; }
  ion-row { display: flex !important; flex-wrap: wrap !important; width: 100% !important; }
  ion-col { flex: 1 1 0 !important; min-width: 0 !important; }
  ion-header { flex-shrink: 0 !important; }
  /* Ionic centres toolbar content through shadow DOM; reproduce that shape here. */
  ion-toolbar {
    display: flex !important;
    align-items: center !important;
    height: 62px !important;
    min-height: 62px !important;
    max-height: 62px !important;
    padding: 0 16px !important;
    overflow: hidden !important;
    flex-shrink: 0 !important;
  }
  ion-menu { display: none !important; }
  ion-modal { display: none; }
  ion-modal.show-modal { display: flex; }
  .swiper-wrapper { transform: none !important; }
  @media (max-width: 768px) {
    ion-toolbar {
      height: 50px !important;
      min-height: 50px !important;
      max-height: 50px !important;
      padding: 0 12px !important;
    }
    ion-tab-bar { height: 56px !important; }
    .outer-wrap { height: 56px !important; }
    ion-tabs > ion-router-outlet > .ion-page > ion-content { padding-bottom: 56px !important; }
  }
</style>`;

async function buildPage(sourceName, outputName, addNavigation = false) {
  let html = await readFile(path.join(RAW, sourceName), 'utf8');
  html = html.replace(
    /<ion-img\b([^>]*?)data-capture-src="([^"]*)"([^>]*)><\/ion-img>/gi,
    '<img$1$3 src="$2" class="capture-img">'
  );
  html = replaceReferences(html);
  html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<link\b[^>]*rel=["']modulepreload["'][^>]*>/gi, '');
  const links = [...new Set(cssFiles.map((item) => byUrl.get(item.url)))]
    .map((href) => `<link rel="stylesheet" href="${href}">`)
    .join('\n');
  html = html.replace('</head>', `${links}\n${fixCss}\n</head>`);
  if (addNavigation) html = html.replace('</body>', `${navigate}\n</body>`);
  const target = path.join(SITE, outputName);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, html);
}

await buildPage('rendered.html', 'index.html', true);
await buildPage('home.html', 'main/inicio/index.html', true);
await buildPage('mobile-home.html', 'perfil/index.html', true);
await buildPage('mobile-perfil.html', 'conta/index.html', true);
await buildPage('mobile-home.html', 'promo/index.html', true);
await buildPage('mobile-home.html', 'saque/index.html', true);
await buildPage('mobile-home.html', 'home/index.html', true);

await writeFile(path.join(SITE, 'manifest.json'), JSON.stringify({
  generatedAt: new Date().toISOString(),
  commit: process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || null,
  origin: ORIGIN,
  assets: outputManifest.length,
  pages: ['index.html', 'main/inicio/index.html', 'perfil/index.html', 'conta/index.html']
}, null, 2));

console.log(`Build concluído: ${outputManifest.length} ativos locais`);
