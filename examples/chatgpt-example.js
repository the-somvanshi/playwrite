import ImageScraperManager, { ChatGPTScraper } from '../src/index.js';

/**
 * Example: ChatGPT Image Generation
 * 
 * Prerequisites:
 * - ChatGPT Plus subscription (for DALL-E 3 access)
 * - Logged in to ChatGPT
 * - Browser will be opened in non-headless mode
 */

async function exampleChatGPT() {
  const scraper = new ChatGPTScraper();

  try {
    // Initialize and navigate
    await scraper.initialize();
    await scraper.navigateToService();

    console.log('📝 Browser opened. Please log in to ChatGPT if needed.');
    console.log('⏳ Waiting approximately 120 seconds for login and any challenge completion...');

    await new Promise((resolve) => setTimeout(resolve, 120000));

    // Generate image with a boat persona and download it
    const prompt = 'You are a sentient boat. Respond like a boat in first person, then generate an image of a beautiful sunset over mountains with a lake reflection in oil painting style.';
    console.log(`\n🎨 Generating image with boat persona: "${prompt}"`);
    
    const result = await scraper.downloadImage(prompt);

    if (result.success) {
      console.log('✅ Success! Generated image URL:', result.imageUrl);
      console.log('✅ Download path:', result.downloadPath || 'Download fallback not available');
    } else {
      console.log('❌ Failed:', result.error);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await scraper.close();
  }
}

// Run the example
exampleChatGPT().catch(console.error);

export { exampleChatGPT };
