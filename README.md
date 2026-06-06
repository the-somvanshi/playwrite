# 🎨 Playwright AI Image Scraper

A powerful web scraping tool built with Playwright to generate images from multiple AI services: **ChatGPT**, **Google Gemini**, and **Groq**.

## ✨ Features

- 🤖 Support for multiple AI image generation services
- 🎯 Automated browser interaction with Playwright
- 📸 Screenshot capture and image downloading
- ⚡ Retry logic and error handling
- 🔄 Sequential and parallel generation
- 🎨 High-level API for easy integration
- 📦 Modular service architecture

## 📋 Prerequisites

### System Requirements
- **Node.js** 16+ 
- **npm** 7+
- **Windows/macOS/Linux**

### Service Requirements

#### ChatGPT (DALL-E 3)
- ✅ ChatGPT Plus subscription ($20/month)
- ✅ Access to https://chat.openai.com
- ✅ Manual login (first time only)

#### Google Gemini
- ✅ Google account (free)
- ✅ Access to https://gemini.google.com
- ✅ Manual login (first time only)

#### Groq
- ✅ Groq account (free at console.groq.com)
- ✅ Access to https://console.groq.com
- ✅ For API: Get API key from https://console.groq.com/keys

## 🚀 Quick Start

### 1. Clone/Setup Project

```bash
# Navigate to project folder
cd e:\JS_PROJECTS\PLAYWIRTE

# Install dependencies
npm install
```

### 2. Basic Usage

#### Generate Image from ChatGPT
```bash
node examples/chatgpt-example.js
```

#### Generate Image from Gemini
```bash
node examples/gemini-example.js
```

#### Generate Text from Groq
```bash
node examples/groq-example.js
```

#### Multi-Service Generation
```bash
# Edit examples/multi-service-example.js and uncomment the function you want
node examples/multi-service-example.js
```

## 📖 Usage Guide

### Using as Module

```javascript
import ImageScraperManager, { ChatGPTScraper } from './src/index.js';

// Method 1: Using Individual Scraper
const scraper = new ChatGPTScraper();
await scraper.initialize();
await scraper.navigateToService();

const result = await scraper.generateImage('A beautiful sunset');
console.log(result);
await scraper.close();
```

### Method 2: Using Manager

```javascript
const manager = new ImageScraperManager();

// Single service
const result = await manager.generateImage('chatgpt', 'Your prompt here');

// Multiple services
const results = await manager.generateFromMultiple(
  ['chatgpt', 'gemini', 'groq'],
  'Your prompt here'
);

await manager.closeAll();
```

## 📁 Project Structure

```
PLAYWIRTE/
├── src/
│   ├── index.js                 # Main manager class
│   ├── config.js                # Configuration
│   ├── utils/
│   │   └── playwright-utils.js  # Utility functions
│   └── services/
│       ├── base-scraper.js      # Base scraper class
│       ├── chatgpt-scraper.js   # ChatGPT implementation
│       ├── gemini-scraper.js    # Gemini implementation
│       └── groq-scraper.js      # Groq implementation
├── examples/
│   ├── chatgpt-example.js       # ChatGPT example
│   ├── gemini-example.js        # Gemini example
│   ├── groq-example.js          # Groq example
│   └── multi-service-example.js # Multi-service example
├── output/                       # Generated files (created automatically)
├── screenshots/                  # Screenshots (created automatically)
├── downloads/                    # Downloaded images (created automatically)
├── package.json
└── README.md
```

## ⚙️ Configuration

Edit `src/config.js` to customize:

```javascript
const config = {
  services: {
    chatgpt: {
      url: 'https://chat.openai.com',
      timeout: 60000,
      headless: false,      // Set to true for background operation
      slowMo: 100          // Milliseconds to slow down operations
    },
    // ... other services
  },
  
  // File locations
  outputDir: './output',
  screenshotDir: './screenshots',
  downloadDir: './downloads',
  
  // Retry configuration
  maxRetries: 3,
  retryDelay: 2000,
  
  // Timeouts
  pageLoadTimeout: 30000,
  elementWaitTimeout: 10000
};
```

## 🎯 Common Tasks

### Task 1: Generate Single Image from ChatGPT

```javascript
import { ChatGPTScraper } from './src/index.js';

const scraper = new ChatGPTScraper();

try {
  await scraper.initialize();
  await scraper.navigateToService();
  
  // Wait for manual login
  await scraper.page.waitForSelector('button[data-testid="send-button"]', { 
    timeout: 60000 
  });
  
  const result = await scraper.generateImage('A cat wearing sunglasses');
  console.log('Result:', result);
  
} finally {
  await scraper.close();
}
```

### Task 2: Batch Processing

```javascript
import ImageScraperManager from './src/index.js';

const manager = new ImageScraperManager();
const prompts = [
  'Mountain landscape',
  'Ocean waves',
  'Forest sunset'
];

try {
  for (const prompt of prompts) {
    console.log(`Generating: ${prompt}`);
    const result = await manager.generateImage('gemini', prompt);
    console.log(result);
    
    // Wait between requests
    await new Promise(r => setTimeout(r, 3000));
  }
} finally {
  await manager.closeAll();
}
```

### Task 3: Error Handling

```javascript
import { ChatGPTScraper } from './src/index.js';

const scraper = new ChatGPTScraper();

try {
  const result = await scraper.generateImage('Your prompt');
  
  if (result.success) {
    console.log('✅ Image generated:', result.imageUrl);
  } else {
    console.log('❌ Generation failed:', result.error);
  }
  
} catch (error) {
  console.error('Fatal error:', error);
} finally {
  await scraper.close();
}
```

## 🔧 Advanced Features

### Custom Playwright Configuration

```javascript
import config from './src/config.js';

// Edit config before using scraper
config.services.chatgpt.headless = true;
config.services.chatgpt.proxy = { server: 'http://proxy:port' };
```

### Using Retry Logic

```javascript
import PlaywrightUtils from './src/utils/playwright-utils.js';

// Retry an operation up to 3 times
const result = await PlaywrightUtils.retry(
  async () => {
    // Your operation here
    return await scraper.generateImage('prompt');
  },
  3,        // maxRetries
  2000      // delayMs
);
```

### Taking Screenshots

```javascript
// Take full-page screenshot
const filepath = await scraper.takeScreenshot('my-screenshot.png');
console.log('Screenshot saved at:', filepath);
```

## ⚠️ Important Notes

### Login Handling
- First run requires **manual login** in browser window
- Browser stays open for you to log in (60-second timeout)
- Subsequent runs will use the same session

### Service Limitations

| Service | Image Generation | Status | Notes |
|---------|------------------|--------|-------|
| **ChatGPT** | ✅ Yes (DALL-E 3) | Working | Requires Plus subscription |
| **Gemini** | ✅ Yes | Working | Free tier available |
| **Groq** | ⚠️ Limited | Text-based | Better via API with flux-1 model |

### Image Download
- **ChatGPT**: Images saved directly
- **Gemini**: Use right-click → Save in browser
- **Groq**: Primarily for text; use API for images

## 🐛 Troubleshooting

### Issue: "Element not found"
```
Solution: The UI selectors may have changed. Update the selectors in the service files.
```

### Issue: "Browser timeout"
```
Solution: Increase timeout in config.js or ensure internet connection is stable.
```

### Issue: "Not logged in"
```
Solution: Browser window opened - please log in manually before timeout.
```

### Issue: Can't find installed packages
```
Solution: Run 'npm install' again or delete node_modules and reinstall.
```

## 🚀 Performance Tips

1. **Headless Mode**: Set `headless: true` for faster operation
2. **Parallel Execution**: Use `generateFromMultiple()` for multiple services
3. **Connection**: Ensure stable internet for reliable scraping
4. **Delays**: Adjust `slowMo` in config for reliability vs speed

## 📚 Dependencies

- **playwright**: ^1.40.0 - Browser automation
- **dotenv**: ^16.3.1 - Environment variables
- **axios**: ^1.6.2 - HTTP requests
- **nodemon**: ^3.0.2 (dev) - Auto-reload during development

## 🔐 Security

- Never commit credentials to repository
- Use environment variables for sensitive data
- Keep dependencies updated: `npm update`

## 📝 License

MIT License

## 🤝 Contributing

Feel free to modify and extend for your needs. Consider:
- Adding more AI services
- Improving selectors for better reliability
- Adding proxy support
- Implementing API alternatives

## 📞 Support

For issues:
1. Check [Playwright Documentation](https://playwright.dev)
2. Verify service URLs are correct
3. Check console output for error messages
4. Review service-specific selectors

## 🎯 Future Enhancements

- [ ] API-based image generation (reduce web scraping)
- [ ] Image post-processing
- [ ] Batch prompt processing
- [ ] Database storage for results
- [ ] Web UI for management
- [ ] Scheduled image generation
- [ ] Integration with other AI services

---

Happy Image Generation! 🎨✨
