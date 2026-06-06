import fs from 'fs';
import path from 'path';

export class PlaywrightUtils {
  /**
   * Wait for element to be visible
   */
  static async waitForElement(page, selector, timeout = 10000) {
    try {
      await page.waitForSelector(selector, { timeout });
      await page.locator(selector).first().waitFor({ state: 'visible', timeout });
      return true;
    } catch (error) {
      // Silent failure: caller handles retry/logging
      return false;
    }
  }

  /**
   * Click element safely
   */
  static async safeClick(page, selector, timeout = 10000) {
    try {
      await this.waitForElement(page, selector, timeout);
      await page.click(selector);
      return true;
    } catch (error) {
      console.error(`Failed to click: ${selector}`, error.message);
      return false;
    }
  }

  /**
   * Fill input field safely
   */
  static async safeFill(page, selector, text, timeout = 10000) {
    try {
      await this.waitForElement(page, selector, timeout);
      await page.fill(selector, text);
      return true;
    } catch (error) {
      console.error(`Failed to fill: ${selector}`, error.message);
      return false;
    }
  }

  /**
   * Get text content
   */
  static async getText(page, selector) {
    try {
      const element = await page.$(selector);
      if (!element) return null;
      return await element.textContent();
    } catch (error) {
      console.error(`Failed to get text: ${selector}`, error.message);
      return null;
    }
  }

  /**
   * Screenshot page
   */
  static async takeScreenshot(page, filename, dir = './screenshots') {
    try {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const filepath = path.join(dir, filename);
      await page.screenshot({ path: filepath, fullPage: true });
      console.log(`Screenshot saved: ${filepath}`);
      return filepath;
    } catch (error) {
      console.error(`Failed to take screenshot: ${filename}`, error.message);
      return null;
    }
  }

  /**
   * Download file
   */
  static async setupDownloadHandler(page, downloadDir = './downloads') {
    if (!fs.existsSync(downloadDir)) {
      fs.mkdirSync(downloadDir, { recursive: true });
    }

    return new Promise((resolve) => {
      page.on('download', async (download) => {
        const filepath = path.join(downloadDir, download.suggestedFilename());
        await download.saveAs(filepath);
        console.log(`File downloaded: ${filepath}`);
        resolve(filepath);
      });
    });
  }

  /**
   * Wait for navigation
   */
  static async waitForNavigation(page, timeout = 30000) {
    try {
      await page.waitForLoadState('networkidle', { timeout });
      return true;
    } catch (error) {
      console.error('Navigation timeout', error.message);
      return false;
    }
  }

  /**
   * Retry operation
   */
  static async retry(fn, maxRetries = 3, delay = 2000) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (error) {
        if (i === maxRetries - 1) throw error;
        console.log(`Attempt ${i + 1} failed, retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  /**
   * Execute with retry
   */
  static async executeWithRetry(page, fn, maxRetries = 3, delay = 2000) {
    return this.retry(async () => {
      return await fn(page);
    }, maxRetries, delay);
  }
}

export default PlaywrightUtils;
