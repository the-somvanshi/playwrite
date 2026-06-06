import ImageScraperManager, { GroqScraper } from '../src/index.js';

/**
 * Example: Groq Console Usage
 * 
 * Prerequisites:
 * - Groq account (free at console.groq.com)
 * - Browser will be opened in non-headless mode
 * 
 * Note: Groq is primarily for fast text/code generation.
 * For actual image generation, use the Groq API with flux-1-dev or flux-1 model.
 */

async function exampleGroq() {
  const scraper = new GroqScraper();

  try {
    // Initialize and navigate
    await scraper.initialize();
    await scraper.navigateToService();

    console.log('📝 Browser opened. Please log in to Groq if needed.');
    console.log('⏳ Waiting for page to load...');
    
    await scraper.page.waitForTimeout(5000);

    // Generate text (Groq web is mainly for text)
    const prompt = 'Create a detailed description for an image of a enchanted forest with magical creatures';
    console.log(`\n💬 Generating content: "${prompt}"`);
    
    const result = await scraper.generateImage(prompt);

    if (result.success) {
      console.log('✅ Success!');
      console.log('Response preview:', result.response?.substring(0, 200) + '...');
      console.log('ℹ️ Note:', result.note);
    } else {
      console.log('❌ Failed:', result.error);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await scraper.close();
  }
}

/**
 * Alternative: Use Groq API directly for image generation
 * This is more suitable for programmatic image generation
 */
async function exampleGroqAPI() {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║  Groq API - For Image Generation with flux-1-dev          ║
╚════════════════════════════════════════════════════════════╝

Setup Instructions:
1. Install Groq SDK: npm install groq-sdk

2. Get API Key:
   - Visit: https://console.groq.com/keys
   - Create new API key
   - Save securely (e.g., in .env file)

3. Usage Example:

import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

async function generateImageWithGroq() {
  const message = await groq.chat.completions.create({
    model: "mixtral-8x7b-32768", // or your preferred model
    messages: [
      {
        role: "user",
        content: "Describe an image of a dragon flying over mountains"
      }
    ]
  });
  
  console.log(message.choices[0].message.content);
}

Note: Groq API for images requires flux-1-dev model (check availability)
  `);
}

// Run the example
exampleGroq().catch(console.error);
exampleGroqAPI();

export { exampleGroq, exampleGroqAPI };
