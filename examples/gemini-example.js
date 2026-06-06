import ImageScraperManager, { GeminiScraper } from '../src/index.js';

/**
 * Example: Google Gemini Image Generation
 * 
 * Prerequisites:
 * - Google account (free)
 * - Access to Gemini: https://gemini.google.com
 * - Browser will be opened in non-headless mode
 */

async function exampleGemini() {
  const scraper = new GeminiScraper();

  try {
    // Initialize and navigate
    await scraper.initialize();
    await scraper.navigateToService();

    console.log('📝 Browser opened. Please log in to Google if needed.');
    console.log('⏳ Waiting 60 seconds for page to load and potential login...');
    
    await scraper.page.waitForTimeout(5000);

    // Generate image and download it
    const prompt = `Ultra-clean medical 3D render, pure white background, isolated subject, soft studio lighting. Cross‑section of a realistic Penis, red blood cells flowing inside. Orange semi‑transparent arrows pushing outward from the cells to the vessel wall. High detail, scientific accuracy, minimalistic, center composition, no text, no labels.`;
    











console.log(`\n🎨 Generating image: "${prompt}"`);
    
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
exampleGemini().catch(console.error);

export { exampleGemini };
