import fs from 'fs';
import path from 'path';
import config from '../config.js';
import BaseImageScraper from './base-scraper.js';

export class ChatGPTScraper extends BaseImageScraper {
  constructor() {
    super('chatgpt');
  }

  /**
   * Generate image using ChatGPT DALL-E
   * Note: Requires active ChatGPT Plus subscription
   */
  async generateImage(prompt) {
    try {
      console.log(`[${this.serviceName}] Generating image with prompt: "${prompt}"`);

      if (!this.page || this.page.isClosed()) {
        console.log(`[${this.serviceName}] Page is closed or invalid, reinitializing...`);
        await this.initialize();
        await this.navigateToService();
      }

      // Wait for page load and login state
      await this.page.waitForTimeout(2000);

      const isLoggedIn = await this.page.$('textarea[placeholder*="Send a message"], div[role="textbox"]');
      if (!isLoggedIn) {
        console.log(`[${this.serviceName}] Not logged in. Please log in manually.`);
        await this.page.waitForSelector('textarea[placeholder*="Send a message"], div[role="textbox"]', { timeout: 60000 });
      }

      const inputSelector = 'textarea[placeholder*="Send a message"], textarea[placeholder*="Send a message…"], textarea[placeholder*="Message" i], textarea[aria-label*="Send a message"], div[role="textbox"][contenteditable="true"]';
      const inputFound = await this.utils.waitForElement(this.page, inputSelector, 15000);

      if (!inputFound) {
        throw new Error('Failed to find ChatGPT prompt input');
      }

      const inputLocator = this.page.locator(inputSelector).first();
      await inputLocator.click({ clickCount: 3 });
      await inputLocator.fill(prompt);
      await this.page.keyboard.press('Enter');

      // Wait for response
      await this.page.waitForTimeout(5000);

      const imageSelector = 'img[alt*="generated"], img[alt*="DALL·E"], img[alt*="DALL-E"], img[alt*="generated image"], article img, div[role="main"] img';
      const imageFound = await this.utils.waitForElement(this.page, imageSelector, 60000);

      if (imageFound) {
        const imageLocator = this.page.locator(imageSelector).first();
        const imageUrl = await imageLocator.getAttribute('src') || await imageLocator.getAttribute('currentSrc');
        console.log(`[${this.serviceName}] Image generated: ${imageUrl}`);

        const filename = `chatgpt-${Date.now()}.png`;
        const downloadPath = await this.downloadGeneratedImage(imageLocator, filename);

        return {
          success: true,
          imageUrl: imageUrl,
          downloadPath: downloadPath,
          prompt: prompt,
          service: this.serviceName
        };
      } else {
        throw new Error('Image generation failed or timed out');
      }
    } catch (error) {
      console.error(`[${this.serviceName}] Error generating image:`, error.message);
      return {
        success: false,
        error: error.message,
        service: this.serviceName
      };
    }
  }

  async findPreviewButtonNearImage(imageLocator) {
    try {
      const imageBox = await imageLocator.boundingBox();
      if (!imageBox) return null;

      const candidates = this.page.locator('button, [role="button"], a');
      const count = await candidates.count();
      const scored = [];

      for (let i = 0; i < count; i += 1) {
        const button = candidates.nth(i);
        if (!await button.isVisible()) continue;
        const box = await button.boundingBox();
        if (!box) continue;

        const ariaLabel = await button.getAttribute('aria-label') || '';
        const title = await button.getAttribute('title') || '';
        const text = `${ariaLabel} ${title} ${(await button.innerText()) || ''}`.trim();
        const keyword = /(view|open|preview|expand|fullscreen|download|save)/i.test(text);

        const centerX = box.x + box.width / 2;
        const centerY = box.y + box.height / 2;
        const dx = Math.max(0, imageBox.x - centerX, centerX - (imageBox.x + imageBox.width));
        const dy = Math.max(0, imageBox.y - centerY, centerY - (imageBox.y + imageBox.height));
        const distance = Math.sqrt(dx * dx + dy * dy);

        const score = (keyword ? 0 : 1) + (distance / 100);
        scored.push({ score, index: i });
      }

      if (scored.length === 0) return null;
      scored.sort((a, b) => a.score - b.score);
      return candidates.nth(scored[0].index);
    } catch (error) {
      console.error(`[${this.serviceName}] Failed to find preview button near image:`, error.message);
      return null;
    }
  }

  async downloadGeneratedImage(imageLocator, filename) {
    try {
      await imageLocator.scrollIntoViewIfNeeded();
      await this.page.waitForTimeout(1000);

      const previewButton = await this.findPreviewButtonNearImage(imageLocator);
      const downloadSelectors = [
        'button[aria-label*="Download full size image"]',
        'button[aria-label*="Download"]',
        'button[aria-label*="Download image"]',
        'button[aria-label*="Save"]',
        'button[aria-label*="Save image"]',
        // ChatGPT token-style download button (small div with Download text)
        'div.text-token-text-primary.w-full.text-center.text-xs.whitespace-nowrap:has-text("Download")',
        '[role="button"][aria-label*="Download"]',
        '[role="button"][aria-label*="Save"]',
        '[role="button"]:has-text("Download")',
        '[role="button"]:has-text("Save")',
        'button:has-text("Download")',
        'button:has-text("Save")',
        'a[download]',
        'a[aria-label*="Download"]',
        'a:has-text("Download")',
        'a:has-text("Save")'
      ];

      if (previewButton) {
        console.log(`[${this.serviceName}] Clicking preview/download button near image`);
        const popupPromise = this.page.waitForEvent('popup', { timeout: 10000 }).catch(() => null);
        const navPromise = this.page.waitForNavigation({ timeout: 10000 }).catch(() => null);

        await previewButton.click({ force: true });
        const popup = await popupPromise;
        await navPromise;

        if (popup) {
          const result = await this.downloadFromPage(popup, filename);
          if (result) return result;
        }

        const overlayResult = await this.tryDownloadFromPage(this.page, downloadSelectors, filename);
        if (overlayResult) return overlayResult;
      }

      let download = await this.tryDownloadFromPage(this.page, downloadSelectors, filename);
      if (download) {
        return download;
      }

      try {
        await imageLocator.click({ force: true });
        await this.page.waitForTimeout(2000);
      } catch (error) {
        console.log(`[${this.serviceName}] Failed to click image directly: ${error.message}`);
      }

      download = await this.tryDownloadFromPage(this.page, downloadSelectors, filename);
      if (download) {
        return download;
      }

      const imageUrl = await imageLocator.getAttribute('src') || await imageLocator.getAttribute('currentSrc');
      if (imageUrl) {
        return await this.saveImage(imageUrl, filename);
      }

      console.warn(`[${this.serviceName}] Download button not found; saved via image URL fallback`);
      return null;
    } catch (error) {
      console.error(`[${this.serviceName}] Failed to download generated image:`, error.message);
      return null;
    }
  }

  async tryDownloadFromPage(page, downloadSelectors, filename) {
    for (const selector of downloadSelectors) {
      const downloadButton = page.locator(selector).first();
      if (await downloadButton.count() > 0 && await downloadButton.isVisible()) {
        console.log(`[${this.serviceName}] Clicking download button: ${selector}`);
        const download = await Promise.all([
          page.waitForEvent('download', { timeout: 20000 }).catch(() => null),
          downloadButton.click({ force: true })
        ]).then(([downloadEvent]) => downloadEvent).catch(() => null);

        if (download) {
          if (!fs.existsSync(config.downloadDir)) {
            fs.mkdirSync(config.downloadDir, { recursive: true });
          }
          const filepath = path.join(config.downloadDir, filename);
          await download.saveAs(filepath);
          console.log(`[${this.serviceName}] Image downloaded: ${filepath}`);
          return filepath;
        }
      }
    }
    return null;
  }

  async downloadFromPage(page, filename) {
    try {
      await page.waitForTimeout(1500);

      const downloadSelectors =  [
        'button[aria-label*="Share this image"]',
        'button[aria-label*="Download"]',
        'button[aria-label*="Save"]',
        // Also support the token-style div used by ChatGPT's share/download UI
        'div.text-token-text-primary.w-full.text-center.text-xs.whitespace-nowrap:has-text("Download")',
        'div:has-text("Download")'
      ];

      let download = null;
      for (const selector of downloadSelectors) {
        const downloadButton = page.locator(selector).first();
        if (await downloadButton.count() > 0 && await downloadButton.isVisible()) {
          console.log(`[${this.serviceName}] Clicking page download button: ${selector}`);
          download = await Promise.all([
            page.waitForEvent('download', { timeout: 20000 }),
            downloadButton.click({ force: true })
          ]).then(([downloadEvent]) => downloadEvent).catch(() => null);
          if (download) break;
        }
      }

      if (download) {
        if (!fs.existsSync(config.downloadDir)) {
          fs.mkdirSync(config.downloadDir, { recursive: true });
        }
        const filepath = path.join(config.downloadDir, filename);
        await download.saveAs(filepath);
        console.log(`[${this.serviceName}] Image downloaded from popup: ${filepath}`);
        return filepath;
      }

      const anchorSelector = 'a[download], a[href*=".png"], a[href*=".jpg"], a[href*=".jpeg"], a[href*=".webp"]';
      const imageLink = await page.locator(anchorSelector).first();
      if (await imageLink.count() > 0 && await imageLink.isVisible()) {
        const href = await imageLink.getAttribute('href');
        if (href) {
          return await this.saveImage(href, filename);
        }
      }

      const imageUrl = await page.locator('img').first().getAttribute('src');
      if (imageUrl) {
        return await this.saveImage(imageUrl, filename);
      }

      console.warn(`[${this.serviceName}] Download button not found on popup/page; saved via image URL fallback`);
      return null;
    } catch (error) {
      console.error(`[${this.serviceName}] Failed to download from popup/page:`, error.message);
      return null;
    }
  }

  /**
   * Download generated image
   */
  async downloadImage(prompt) {
    try {
      const result = await this.generateImage(prompt);
      return result;
    } catch (error) {
      console.error(`[${this.serviceName}] Error downloading image:`, error.message);
      throw error;
    }
  }
}

export default ChatGPTScraper;
