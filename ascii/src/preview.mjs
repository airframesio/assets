// Screenshots every piece: ascii/preview/<key>.png and ascii/preview.png (all of them).
// Usage: node ascii/src/preview.mjs   (needs Playwright's Chromium)
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'preview');
mkdirSync(out, { recursive: true });
const js = readFileSync(join(here, '..', 'ascii-eggs.js'), 'utf8');
const keys = ['logo', 'plane', 'ship', 'spaceship', 'ufo', 'satellite', 'tower'];
const at = Number(process.env.AT ?? 3.2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 640 }, deviceScaleFactor: 1 });
await page.setContent('<!doctype html><html><body style="margin:0;background:#000"></body></html>');
await page.addScriptTag({ type: 'module', content: js.replace(/export /g, '') + '\nwindow.__show = showAsciiEgg; window.__close = closeAsciiEgg;' });
await page.waitForFunction(() => window.__show);
for (const key of keys) {
  await page.evaluate((k) => window.__show({ piece: k, autoCloseSeconds: 0 }), key);
  await page.waitForTimeout(at * 1000);
  await page.screenshot({ path: join(out, `${key}.png`) });
  await page.evaluate(() => window.__close());
  await page.waitForTimeout(300);
}
await browser.close();
console.log('wrote', out);
