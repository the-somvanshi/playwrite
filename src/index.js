import ChatGPTScraper from './services/chatgpt-scraper.js';
import GeminiScraper from './services/gemini-scraper.js';
import GroqScraper from './services/groq-scraper.js';

/**
 * Main Image Scraper Manager
 * Handles multiple AI services for image generation
 */
export class ImageScraperManager {
  constructor() {
    this.scrapers = {
      chatgpt: null,
      gemini: null,
      groq: null
    };
  }

  /**
   * Generate image from specific service
   */
  async generateImage(service, prompt) {
    try {
      let scraper;

      switch (service.toLowerCase()) {
        case 'chatgpt':
          if (!this.scrapers.chatgpt) {
            this.scrapers.chatgpt = new ChatGPTScraper();
          }
          scraper = this.scrapers.chatgpt;
          break;

        case 'gemini':
          if (!this.scrapers.gemini) {
            this.scrapers.gemini = new GeminiScraper();
          }
          scraper = this.scrapers.gemini;
          break;

        case 'groq':
          if (!this.scrapers.groq) {
            this.scrapers.groq = new GroqScraper();
          }
          scraper = this.scrapers.groq;
          break;

        default:
          throw new Error(`Unknown service: ${service}`);
      }

      return await scraper.generateImage(prompt);
    } catch (error) {
      console.error(`Error in ${service}:`, error.message);
      throw error;
    }
  }

  /**
   * Generate images from multiple services
   */
  async generateFromMultiple(services, prompt) {
    const results = {};

    for (const service of services) {
      try {
        console.log(`\n🔄 Processing ${service}...`);
        results[service] = await this.generateImage(service, prompt);
      } catch (error) {
        results[service] = {
          success: false,
          error: error.message
        };
      }
    }

    return results;
  }

  /**
   * Close all browser instances
   */
  async closeAll() {
    for (const [name, scraper] of Object.entries(this.scrapers)) {
      if (scraper) {
        await scraper.close();
      }
    }
  }
}

export { ChatGPTScraper, GeminiScraper, GroqScraper };

// Export for use as module
export default ImageScraperManager;
