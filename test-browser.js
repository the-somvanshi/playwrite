import { GeminiScraper } from './src/services/gemini-scraper.js';

async function testBrowser() {
  const scraper = new GeminiScraper();

  try {
    console.log('🚀 Starting...');
    console.log('📝 Initializing browser (headless: false)...\n');
    
    await scraper.initialize();
    console.log('✅ Browser initialized!');
    console.log('   → Browser window should be visible\n');

    console.log('🌐 Navigating to Gemini...');
    await scraper.navigateToService();
    console.log('✅ Page loaded!\n');

    console.log('⏸️  Keeping browser open for 30 seconds so you can see it...');
    console.log('   → You should see the Gemini website in the browser\n');
    
    await scraper.page.waitForTimeout(30000);

    console.log('✅ Done!');

  } catch (error) {
    console.error('❌ ERROR:', error.message);
    console.error('\nFull error details:');
    console.error(error);
  } finally {
    console.log('\n🔴 Closing browser...');
    await scraper.close();
  }
}

testBrowser();
