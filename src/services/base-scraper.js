import { chromium, firefox, webkit } from 'playwright';
import config from '../config.js';
import PlaywrightUtils from '../utils/playwright-utils.js';
import fs from 'fs';
import path from 'path';

export class BaseImageScraper {
  constructor(serviceName) {
    this.serviceName = serviceName;
    this.browser = null;
    this.context = null;
    this.page = null;
    this.utils = PlaywrightUtils;
  }

  /**
   * Initialize browser
   */
  async initialize() {
    try {
      console.log(`[${this.serviceName}] Initializing browser...`);
      
      const serviceConfig = config.services[this.serviceName] || {};
      const browserConfig = {
        headless: serviceConfig.headless ?? false,
        slowMo: serviceConfig.slowMo ?? 100,
      };

      if (config.proxy) {
        browserConfig.proxy = { server: config.proxy };
      }

      const browserName = (serviceConfig.browserType || 'chromium').toLowerCase();
      const browserEngine = {
        chromium,
        firefox,
        webkit
      }[browserName] || chromium;

      if (serviceConfig.usePersistentContext) {
        const profilePath = path.resolve(process.cwd(), serviceConfig.userDataDir || `./user-data/${this.serviceName}`);
        const persistentConfig = {
          ...browserConfig,
          ignoreDefaultArgs: serviceConfig.ignoreDefaultArgs || ['--enable-automation'],
          args: serviceConfig.args || [],
          viewport: serviceConfig.viewport || { width: 1280, height: 900 },
          acceptDownloads: true,
          locale: serviceConfig.locale || 'en-US',
          userAgent: serviceConfig.userAgent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
        };

        this.context = await browserEngine.launchPersistentContext(profilePath, persistentConfig);
        this.page = this.context.pages()[0] || await this.context.newPage();
      } else {
        this.browser = await browserEngine.launch(browserConfig);
        this.context = await this.browser.newContext();
        this.page = await this.context.newPage();
      }
      
      console.log(`[${this.serviceName}] Browser initialized successfully`);
      return true;
    } catch (error) {
      console.error(`[${this.serviceName}] Failed to initialize browser:`, error.message);
      return false;
    }
  }

  /**
   * Navigate to service URL
   */
  async navigateToService() {
    try {
      const url = config.services[this.serviceName]?.url;
      if (!url) throw new Error(`No URL configured for ${this.serviceName}`);
      
      console.log(`[${this.serviceName}] Navigating to ${url}...`);
      await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: config.pageLoadTimeout * 2 });
      await this.page.waitForTimeout(3000);
      console.log(`[${this.serviceName}] Page loaded successfully`);
      return true;
    } catch (error) {
      console.error(`[${this.serviceName}] Failed to navigate:`, error.message);
      return false;
    }
  }

  /**
   * Generate image (to be implemented by subclasses)
   */
  async generateImage(prompt) {
    throw new Error('generateImage() must be implemented by subclass');
  }

  /**
   * Close browser
   */
  async close() {
    try {
      if (this.context) {
        await this.context.close();
        console.log(`[${this.serviceName}] Browser context closed`);
      }
      if (this.browser) {
        await this.browser.close();
        console.log(`[${this.serviceName}] Browser closed`);
      }
    } catch (error) {
      console.error(`[${this.serviceName}] Error closing browser:`, error.message);
    }
  }

  /**
   * Download the next file triggered by a click
   */
  async downloadViaClick(clickSelector, filename, timeout = 15000) {
    try {
      if (!fs.existsSync(config.downloadDir)) {
        fs.mkdirSync(config.downloadDir, { recursive: true });
      }

      const filepath = path.join(config.downloadDir, filename);
      const downloadPromise = this.page.waitForEvent('download', { timeout });
      await this.page.click(clickSelector, { force: true });
      const download = await downloadPromise;
      await download.saveAs(filepath);
      console.log(`[${this.serviceName}] Downloaded file: ${filepath}`);
      return filepath;
    } catch (error) {
      console.error(`[${this.serviceName}] downloadViaClick failed:`, error.message);
      return null;
    }
  }

  /**
   * Save image from URL
   */
  async saveImage(imageUrl, filename) {
    try {
      if (!fs.existsSync(config.downloadDir)) {
        fs.mkdirSync(config.downloadDir, { recursive: true });
      }

      const filepath = path.join(config.downloadDir, filename);
      const response = await this.page.request.get(imageUrl, { timeout: config.pageLoadTimeout });
      if (!response.ok()) {
        throw new Error(`HTTP ${response.status()} fetching image`);
      }
      const buffer = await response.body();
      fs.writeFileSync(filepath, buffer);
      console.log(`[${this.serviceName}] Image saved: ${filepath}`);
      return filepath;
    } catch (error) {
      console.error(`[${this.serviceName}] Failed to save image:`, error.message);
      return null;
    }
  }

  /**
   * Take screenshot
   */
  async takeScreenshot(filename) {
    return await this.utils.takeScreenshot(this.page, filename, config.screenshotDir);
  }
}

export default BaseImageScraper;
