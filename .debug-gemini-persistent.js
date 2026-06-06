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
  await page.goto('https://gemini.google.com', { waitUntil: 'domcontentloaded', timeout: 60000 });
  console.log('url', page.url());
  await page.waitForTimeout(5000);

  const signIn = await page.locator('button', { hasText: 'Sign in' }).count();
  console.log('sign in button count', signIn);

  const writeButton = page.locator('button[aria-label*="Write"]');
  if (await writeButton.count()) {
    console.log('clicking Write');
    await writeButton.first().click();
    await page.waitForTimeout(3000);
  }

  const textbox = page.locator('div[role="textbox"]');
  console.log('textbox count', await textbox.count());
  if (await textbox.count()) {
    await textbox.first().click();
    await textbox.first().fill('Generate an image of a futuristic cityscape with neon lights and flying cars');
    await page.keyboard.press('Enter');
    console.log('prompt sent');
  }

  await page.waitForTimeout(20000);
  console.log('after prompt url', page.url());

  const imgs = await page.locator('img').all();
  console.log('img count', imgs.length);
  for (let i = 0; i < Math.min(imgs.length, 50); i++) {
    const src = await imgs[i].getAttribute('src');
    const alt = await imgs[i].getAttribute('alt');
    console.log(i, 'src=', src, 'alt=', alt);
  }

  const buttons = await page.locator('button').all();
  console.log('button count', buttons.length);
  for (let i = 0; i < Math.min(buttons.length, 80); i++) {
    const label = await buttons[i].getAttribute('aria-label');
    const title = await buttons[i].getAttribute('title');
    const txt = await buttons[i].textContent();
    const out = txt ? txt.trim() : '';
    if (label || title || out) console.log(i, 'aria-label=', label, 'title=', title, 'text=', out);
  }

  await browserContext.close();
})();
