import BaseImageScraper from './base-scraper.js';

export class GroqScraper extends BaseImageScraper {
  constructor() {
    super('groq');
  }

  /**
   * Generate text using Groq API (Note: Groq primarily for text, not image generation)
   * For image generation with Groq, you'd need to use their API directly
   */
  async generateImage(prompt) {
    try {
      console.log(`[${this.serviceName}] Groq Console - Generating content with prompt: "${prompt}"`);

      // Initialize browser if not already done
      if (!this.page) {
        await this.initialize();
      }

      // Navigate to Groq Console
      await this.navigateToService();

      // Wait for page load
      await this.page.waitForTimeout(3000);

      // Check if user is logged in (textarea exists when console is ready)
      let isLoggedIn = await this.page.$('textarea');
      if (!isLoggedIn) {
        console.log(`[${this.serviceName}] Not logged in. Please log in manually in the opened browser window.`);

        // Wait up to 3 minutes for the user to complete login and for console to load
        const maxWaitMs = 3 * 60 * 1000; // 3 minutes
        const pollInterval = 5000; // 5 seconds
        let waited = 0;
        while (waited < maxWaitMs) {
          const found = await this.utils.waitForElement(this.page, 'textarea', pollInterval).catch(() => false);
          if (found) {
            isLoggedIn = true;
            break;
          }
          waited += pollInterval;
          console.log(`[${this.serviceName}] Waiting for manual login... ${Math.round(waited/1000)}s elapsed`);
        }

        if (!isLoggedIn) {
          throw new Error('Timed out waiting for manual Groq login');
        }
      }

      // Find message input (Groq uses textarea)
      const inputSelector = 'textarea[placeholder*="message"], textarea[placeholder*="input"]';
      await this.utils.waitForElement(this.page, inputSelector, 10000);

      // Type the prompt
      await this.utils.safeFill(this.page, inputSelector, prompt);

      // Find and click send button
      const sendButtonSelector = 'button[type="submit"], button[aria-label*="Send"]';
      await this.utils.safeClick(this.page, sendButtonSelector);

      // Wait for response
      await this.page.waitForTimeout(5000);

      // Get response text
      const responseSelector = 'div[role="article"], div[class*="message"], p[class*="response"]';
      const responseFound = await this.utils.waitForElement(this.page, responseSelector, 30000);

      if (responseFound) {
        const response = await this.utils.getText(this.page, responseSelector);
        console.log(`[${this.serviceName}] Response generated`);

        return {
          success: true,
          response: response,
          prompt: prompt,
          service: this.serviceName,
          note: 'Groq is primarily for text generation. For image generation, use the Groq API with flux-1 or flux-1-dev models.'
        };
      } else {
        throw new Error('Response generation failed or timed out');
      }

    } catch (error) {
      console.error(`[${this.serviceName}] Error:`, error.message);
      return {
        success: false,
        error: error.message,
        service: this.serviceName
      };
    }
  }

  /**
   * Alternative: Use Groq API for image generation with flux-1 model
   */
  async generateImageViaAPI(prompt, apiKey) {
    try {
      console.log(`[${this.serviceName}] Generating image via Groq API...`);
      
      // This would require calling Groq's API directly
      // Example implementation (requires proper setup):
      console.log('Note: Groq API integration requires additional setup');
      console.log('Install: npm install groq-sdk');
      
      return {
        success: false,
        error: 'API implementation requires Groq SDK',
        service: this.serviceName
      };
    } catch (error) {
      console.error(`[${this.serviceName}] Error:`, error.message);
      throw error;
    }
  }
}

export default GroqScraper;
