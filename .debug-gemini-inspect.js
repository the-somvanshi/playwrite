import { chromium } from 'playwright';
import path from 'path';

(async () => {
  const userDataDir = path.resolve(process.cwd(), 'user-data', 'gemini');
  const browserContext = await chromium.launchPersistentContext(userDataDir, {
    headless: false,
    slowMo: 100,
    viewport: { width: 1280, height: 900 },
    acceptDownloads: true,
  });
  const page = browserContext.pages()[0] || await browserContext.newPage();
  await page.goto('https://gemini.google.com/app/89bd6e9d83099f1d', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);

  const imageLocator = page.locator('img[alt*="AI generated"]');
  console.log('ai generated images', await imageLocator.count());
  for (let i = 0; i < await imageLocator.count(); i++) {
    const img = imageLocator.nth(i);
    const src = await img.getAttribute('src');
    const alt = await img.getAttribute('alt');
    const html = await img.evaluate(node => node.outerHTML);
    console.log('img', i, { src, alt, html: html.slice(0, 300) });
    const parent = await img.evaluateHandle(node => node.parentElement);
    const parentHtml = await parent.evaluate(node => node.outerHTML);
    console.log('parent html', parentHtml.slice(0, 400));
  }

  const downloadButtons = page.locator('button[aria-label*="Download"]');
  console.log('download buttons', await downloadButtons.count());
  for (let i = 0; i < await downloadButtons.count(); i++) {
    const button = downloadButtons.nth(i);
    const label = await button.getAttribute('aria-label');
    const title = await button.getAttribute('title');
    const text = (await button.textContent())?.trim();
    const html = await button.evaluate(node => node.outerHTML);
    console.log('button', i, { label, title, text, html: html.slice(0, 300) });
  }

  await browserContext.close();
})();
