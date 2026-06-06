import { chromium } from 'playwright';
import config from './src/config.js';
import path from 'path';

(async () => {
  const serviceConfig = config.services.chatgpt;
  const profilePath = path.resolve(process.cwd(), serviceConfig.userDataDir);
  const browser = await chromium.launchPersistentContext(profilePath, {
    headless: false,
    slowMo: 100,
    viewport: serviceConfig.viewport,
    acceptDownloads: true
  });
  const page = browser.pages()[0] || await browser.newPage();
  await page.goto(serviceConfig.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(12000);

  const readyState = await page.evaluate(() => document.readyState);
  const bodyText = await page.evaluate(() => document.body.innerText.slice(0, 1500));
  const buttonCount = await page.evaluate(() => document.querySelectorAll('button, [role="button"], a').length);
  const inputCount = await page.evaluate(() => document.querySelectorAll('input, textarea, div[role="textbox"], div[contenteditable]').length);
  const hiddenButtonCount = await page.evaluate(() => Array.from(document.querySelectorAll('button, [role="button"], a')).filter(el => el.offsetParent === null).length);

  const frames = await page.frames().map(frame => ({
    name: frame.name(),
    url: frame.url(),
    parent: frame.parentFrame()?.url() || null
  }));

  console.log({ readyState, bodyText, buttonCount, inputCount, hiddenButtonCount, frames });
  await browser.close();
})();
