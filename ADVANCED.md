# 🔧 Advanced Usage Guide

## Advanced Scenarios

### 1. Batch Image Generation with Progress Tracking

```javascript
import ImageScraperManager from './src/index.js';

async function batchGeneration() {
  const manager = new ImageScraperManager();
  const prompts = [
    'A robot in a rain storm',
    'Digital art of a galaxy',
    'Steampunk architecture',
    'Underwater civilization',
    'Cyberpunk street market'
  ];

  const results = [];
  const total = prompts.length;

  try {
    for (let i = 0; i < total; i++) {
      const prompt = prompts[i];
      console.log(`\n[${i + 1}/${total}] Processing: "${prompt}"`);
      console.log('═'.repeat(50));

      try {
        const result = await manager.generateImage('gemini', prompt);
        results.push(result);

        if (result.success) {
          console.log(`✅ Success`);
          if (result.imageUrl) console.log(`🖼️  URL: ${result.imageUrl}`);
        } else {
          console.log(`❌ Failed: ${result.error}`);
        }
      } catch (error) {
        console.error(`⚠️  Error: ${error.message}`);
        results.push({ success: false, prompt, error: error.message });
      }

      // Wait between requests
      if (i < total - 1) {
        console.log('⏳ Waiting 5 seconds before next...');
        await new Promise(r => setTimeout(r, 5000));
      }
    }

    // Summary
    console.log('\n' + '═'.repeat(50));
    console.log('SUMMARY');
    console.log('═'.repeat(50));
    const successful = results.filter(r => r.success).length;
    console.log(`✅ Success: ${successful}/${total}`);
    console.log(`❌ Failed: ${total - successful}/${total}`);

  } finally {
    await manager.closeAll();
  }
}

batchGeneration();
```

### 2. Custom Retry Logic with Exponential Backoff

```javascript
import { ChatGPTScraper } from './src/index.js';

class SmartRetry {
  static async executeWithBackoff(fn, maxRetries = 5) {
    let lastError;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`Attempt ${attempt}/${maxRetries}`);
        return await fn();
      } catch (error) {
        lastError = error;
        const delay = Math.pow(2, attempt - 1) * 1000; // 1s, 2s, 4s, 8s, 16s
        
        if (attempt < maxRetries) {
          console.log(`❌ Failed: ${error.message}`);
          console.log(`⏳ Retrying in ${delay}ms...`);
          await new Promise(r => setTimeout(r, delay));
        }
      }
    }

    throw lastError;
  }
}

// Usage
const scraper = new ChatGPTScraper();

try {
  const result = await SmartRetry.executeWithBackoff(async () => {
    await scraper.initialize();
    await scraper.navigateToService();
    return await scraper.generateImage('A pixel art unicorn');
  });

  console.log('✅ Success:', result);
} finally {
  await scraper.close();
}
```

### 3. Monitoring and Logging

```javascript
import { ChatGPTScraper } from './src/index.js';
import fs from 'fs';

class Logger {
  constructor(logFile = './logs/scraper.log') {
    this.logFile = logFile;
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    const dir = './logs';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  log(level, message, data = null) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      data: data || {}
    };

    const logLine = JSON.stringify(logEntry);
    console.log(`[${level}] ${message}`, data || '');
    fs.appendFileSync(this.logFile, logLine + '\n');
  }

  info(msg, data) { this.log('INFO', msg, data); }
  error(msg, data) { this.log('ERROR', msg, data); }
  warn(msg, data) { this.log('WARN', msg, data); }
}

// Usage
const logger = new Logger();

async function monitoredGeneration() {
  const scraper = new ChatGPTScraper();

  try {
    logger.info('Starting image generation');

    await scraper.initialize();
    logger.info('Browser initialized');

    await scraper.navigateToService();
    logger.info('Navigated to ChatGPT');

    const result = await scraper.generateImage('A glowing crystal');
    
    if (result.success) {
      logger.info('Image generated successfully', result);
    } else {
      logger.error('Generation failed', result);
    }

  } catch (error) {
    logger.error('Fatal error', { message: error.message, stack: error.stack });
  } finally {
    await scraper.close();
  }
}

monitoredGeneration();
```

### 4. Concurrent Generation with Limits

```javascript
import ImageScraperManager from './src/index.js';

class ConcurrentManager {
  constructor(maxConcurrent = 2) {
    this.maxConcurrent = maxConcurrent;
    this.running = 0;
    this.queue = [];
  }

  async run(fn) {
    while (this.running >= this.maxConcurrent) {
      await new Promise(resolve => {
        this.queue.push(resolve);
      });
    }

    this.running++;

    try {
      return await fn();
    } finally {
      this.running--;
      const resolve = this.queue.shift();
      if (resolve) resolve();
    }
  }
}

// Usage
async function concurrentGeneration() {
  const manager = new ImageScraperManager();
  const concurrency = new ConcurrentManager(2); // Max 2 concurrent

  const prompts = [
    'Digital sunset',
    'Ocean storm',
    'Forest path',
    'Desert oasis'
  ];

  const tasks = prompts.map(prompt =>
    concurrency.run(async () => {
      console.log(`Starting: ${prompt}`);
      const result = await manager.generateImage('gemini', prompt);
      console.log(`Completed: ${prompt}`);
      return result;
    })
  );

  const results = await Promise.all(tasks);
  await manager.closeAll();
  return results;
}

concurrentGeneration();
```

### 5. Custom Selectors for Dynamic Websites

```javascript
import BaseImageScraper from './src/services/base-scraper.js';

class CustomScraper extends BaseImageScraper {
  constructor(serviceName, selectors) {
    super(serviceName);
    this.selectors = {
      inputField: 'textarea',
      sendButton: 'button[type="submit"]',
      imageContainer: 'img',
      ...selectors
    };
  }

  async generateImage(prompt) {
    try {
      if (!this.page) await this.initialize();
      await this.navigateToService();

      // Use custom selectors
      await this.utils.safeFill(
        this.page,
        this.selectors.inputField,
        prompt
      );

      await this.utils.safeClick(this.page, this.selectors.sendButton);

      await this.page.waitForTimeout(5000);

      const imageUrl = await this.page.$eval(
        this.selectors.imageContainer,
        el => el.src
      );

      return {
        success: true,
        imageUrl,
        prompt,
        service: this.serviceName
      };

    } catch (error) {
      return {
        success: false,
        error: error.message,
        service: this.serviceName
      };
    }
  }
}

// Usage
const scraper = new CustomScraper('custom-service', {
  inputField: '#custom-input',
  sendButton: '#generate-btn',
  imageContainer: '.generated-image img'
});

const result = await scraper.generateImage('Your prompt');
```

### 6. Performance Optimization

```javascript
import config from './src/config.js';

// Headless mode for better performance
config.services.chatgpt.headless = true;
config.services.gemini.headless = true;

// Faster operation (less slowMo)
config.services.chatgpt.slowMo = 0;

// Shorter timeouts for faster failure
config.elementWaitTimeout = 5000;

// Use these settings for batch operations
import ImageScraperManager from './src/index.js';

async function fastBatchGeneration() {
  const manager = new ImageScraperManager();
  // Now runs much faster in background
}
```

### 7. Error Recovery

```javascript
import { ChatGPTScraper } from './src/index.js';

class ResilientScraper {
  constructor() {
    this.scraper = new ChatGPTScraper();
    this.attempts = 0;
    this.maxAttempts = 5;
  }

  async generateWithRecovery(prompt) {
    for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
      try {
        console.log(`Attempt ${attempt}/${this.maxAttempts}`);

        await this.scraper.initialize();
        const result = await this.scraper.generateImage(prompt);

        if (result.success) {
          console.log('✅ Success');
          return result;
        } else {
          throw new Error(result.error);
        }

      } catch (error) {
        console.error(`❌ Error: ${error.message}`);

        // Clean up before retry
        try {
          await this.scraper.close();
        } catch (e) {
          // Ignore close errors
        }

        // Reset scraper
        this.scraper = new ChatGPTScraper();

        if (attempt === this.maxAttempts) {
          throw new Error(`Failed after ${this.maxAttempts} attempts: ${error.message}`);
        }

        // Wait before retry
        await new Promise(r => setTimeout(r, 3000 * attempt));
      }
    }
  }
}

// Usage
const resilient = new ResilientScraper();
const result = await resilient.generateWithRecovery('Beautiful landscape');
```

### 8. Scheduled Generation

```javascript
import ImageScraperManager from './src/index.js';

class ScheduledGenerator {
  constructor() {
    this.manager = new ImageScraperManager();
    this.isRunning = false;
  }

  scheduleDaily(time, prompts) {
    const now = new Date();
    const [hours, minutes] = time.split(':').map(Number);
    
    const scheduled = new Date();
    scheduled.setHours(hours, minutes, 0, 0);

    if (scheduled < now) {
      scheduled.setDate(scheduled.getDate() + 1);
    }

    const delay = scheduled - now;
    console.log(`⏳ Scheduled for ${time} (in ${Math.floor(delay / 1000)}s)`);

    setTimeout(() => this.generate(prompts), delay);
  }

  async generate(prompts) {
    if (this.isRunning) {
      console.log('⚠️  Already running');
      return;
    }

    this.isRunning = true;

    try {
      console.log('🚀 Starting scheduled generation');
      
      for (const prompt of prompts) {
        const result = await this.manager.generateImage('gemini', prompt);
        console.log(result.success ? '✅' : '❌', prompt);
        await new Promise(r => setTimeout(r, 2000));
      }

      console.log('✅ Scheduled generation complete');
    } finally {
      this.isRunning = false;
      await this.manager.closeAll();
    }
  }
}

// Usage
const scheduler = new ScheduledGenerator();
scheduler.scheduleDaily('10:00', [
  'Daily landscape',
  'Daily portrait'
]);
```

---

For more examples and advanced use cases, check the examples/ folder!
