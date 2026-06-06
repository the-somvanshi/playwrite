import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: false, slowMo: 100 });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  console.log('goto');
  await page.goto('https://gemini.google.com', { waitUntil: 'domcontentloaded', timeout: 60000 });
  console.log('domcontentloaded');
  await page.waitForTimeout(15000);

  const imgs = await page.locator('img').all();
  console.log('img count', imgs.length);
  for (let i = 0; i < Math.min(imgs.length, 20); i++) {
    const src = await imgs[i].getAttribute('src');
    const alt = await imgs[i].getAttribute('alt');
    console.log(i, 'src=', src, 'alt=', alt);
  }

  const buttons = await page.locator('button').all();
  console.log('button count', buttons.length);
  for (let i = 0; i < Math.min(buttons.length, 30); i++) {
    const label = await buttons[i].getAttribute('aria-label');
    const title = await buttons[i].getAttribute('title');
    const txt = await buttons[i].textContent();
    console.log(i, 'aria-label=', label, 'title=', title, 'text=', txt && txt.trim());
  }

  await browser.close();
})();
