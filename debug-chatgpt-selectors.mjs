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

  const inputs = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('input, textarea, div[role="textbox"], div[contenteditable]')).map(el => ({
      tag: el.tagName,
      role: el.getAttribute('role'),
      placeholder: el.getAttribute('placeholder'),
      aria: el.getAttribute('aria-label'),
      text: el.textContent?.trim().slice(0, 100) || ''
    }));
  });

  const buttons = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('button, [role="button"], a')).map(el => ({
      tag: el.tagName,
      role: el.getAttribute('role'),
      aria: el.getAttribute('aria-label'),
      title: el.getAttribute('title'),
      href: el.getAttribute('href'),
      text: el.textContent?.trim().slice(0, 100) || ''
    })).filter(x => x.text || x.aria || x.title).slice(0, 200);
  });

  console.log('inputs:', JSON.stringify(inputs, null, 2));
  console.log('buttons:', JSON.stringify(buttons, null, 2));
  await browser.close();
})();
