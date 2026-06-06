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

  const signInCount = await page.locator('button', { hasText: 'Sign in' }).count();
  console.log('sign in count', signInCount);
  if (signInCount) {
    console.log('Sign in required. Exiting.');
    await browserContext.close();
    return;
  }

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
    await textbox.first().fill('A futuristic city skyline with neon lights and flying cars in cyberpunk style');
    await page.keyboard.press('Enter');
    console.log('prompt sent');
  }

  // Wait for generated result
  const generatedImage = page.locator('img[alt*="AI generated"]');
  let generatedCount = 0;
  try {
    await generatedImage.first().waitFor({ state: 'visible', timeout: 45000 });
    generatedCount = await generatedImage.count();
  } catch (error) {
    console.log('no generated image found in 45 seconds');
  }

  console.log('generated images count', generatedCount);
  for (let i = 0; i < generatedCount; i++) {
    const img = generatedImage.nth(i);
    const src = await img.getAttribute('src');
    const alt = await img.getAttribute('alt');
    console.log('img', i, 'src=', src, 'alt=', alt);
  }

  const downloadButtons = page.locator('button[aria-label*="Download"]');
  console.log('download buttons count', await downloadButtons.count());
  for (let i = 0; i < await downloadButtons.count(); i++) {
    const button = downloadButtons.nth(i);
    const label = await button.getAttribute('aria-label');
    const title = await button.getAttribute('title');
    const text = (await button.textContent())?.trim();
    console.log('button', i, { label, title, text });
  }

  await browserContext.close();
})();
