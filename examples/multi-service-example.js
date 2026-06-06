import ImageScraperManager from '../src/index.js';

/**
 * Example: Generate from Multiple Services
 * 
 * This example shows how to:
 * 1. Use the manager to generate from multiple services
 * 2. Handle results from each service
 * 3. Save outputs
 */

async function exampleMultiService() {
  const manager = new ImageScraperManager();

  try {
    const prompt = 'A serene Japanese garden with koi fish pond at sunset';
    
    console.log('🚀 Starting multi-service image generation');
    console.log(`📝 Prompt: "${prompt}"\n`);

    // Generate from multiple services
    const results = await manager.generateFromMultiple(
      ['chatgpt', 'gemini', 'groq'], 
      prompt
    );

    // Display results
    console.log('\n' + '═'.repeat(60));
    console.log('RESULTS SUMMARY');
    console.log('═'.repeat(60));

    for (const [service, result] of Object.entries(results)) {
      console.log(`\n${service.toUpperCase()}:`);
      
      if (result.success) {
        console.log(`  ✅ Status: Success`);
        if (result.imageUrl) {
          console.log(`  🖼️  Image: ${result.imageUrl}`);
        }
        if (result.response) {
          console.log(`  💬 Response: ${result.response.substring(0, 100)}...`);
        }
      } else {
        console.log(`  ❌ Status: Failed`);
        console.log(`  Error: ${result.error}`);
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await manager.closeAll();
  }
}

/**
 * Example: Sequential Generation with Delays
 */
async function exampleSequential() {
  const manager = new ImageScraperManager();

  try {
    const prompts = [
      'A magical forest with glowing trees',
      'An underwater city with glass domes',
      'A steampunk airship in the clouds'
    ];

    console.log('🚀 Sequential image generation\n');

    for (const prompt of prompts) {
      console.log(`📝 Processing: "${prompt}"`);
      
      try {
        const result = await manager.generateImage('chatgpt', prompt);
        
        if (result.success) {
          console.log('✅ Generated successfully\n');
        } else {
          console.log(`❌ Failed: ${result.error}\n`);
        }
      } catch (error) {
        console.error(`Error: ${error.message}\n`);
      }

      // Wait between generations
      await new Promise(resolve => setTimeout(resolve, 5000));
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await manager.closeAll();
  }
}

// Run a simple demo by default
console.log(`
╔════════════════════════════════════════════════════════════╗
║       Multi-Service Image Generation Examples              ║
╚════════════════════════════════════════════════════════════╝

Available examples:

1. Multi-Service (Parallel):
   - Generates from ChatGPT, Gemini, and Groq simultaneously
   - Uncomment: exampleMultiService()

2. Sequential Generation:
   - Generates multiple prompts from ChatGPT one by one
   - Uncomment: exampleSequential()

To run specific example, uncomment the function call above.
  `);

export { exampleMultiService, exampleSequential };
