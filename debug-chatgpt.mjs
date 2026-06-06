import { chromium } from 'playwright';
import config from './src/config.js';
import path from 'path';
import fs from 'fs';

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
  const screenshotPath = path.resolve(process.cwd(), 'screenshots', 'chatgpt-debug.png');
  fs.mkdirSync(path.dirname(screenshotPath), { recursive: true });
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log('screenshot:', screenshotPath);
  const items = await page.$$eval('button, [role=button], a', els => els.map(el => ({
    tag: el.tagName,
    role: el.getAttribute('role'),
    aria: el.getAttribute('aria-label'),
    title: el.getAttribute('title'),
    text: el.innerText.trim().slice(0, 120)
  })).filter(x => x.text || x.aria || x.title).slice(0,200));
  console.log(JSON.stringify(items, null, 2));
  await browser.close();
})();
