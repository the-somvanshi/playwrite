// Configuration file for all services
const config = {
  services: {
    chatgpt: {
      url: 'https://chat.openai.com/chat',
      timeout: 60000,
      browserType: 'firefox',
      headless: false, // Set to true for background operation
      slowMo: 100, // Slow down operations for better detection
      usePersistentContext: false,
      userDataDir: './user-data/chatgpt',
      ignoreDefaultArgs: [],
      args: [],
      viewport: { width: 1280, height: 900 },
      locale: 'en-US',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
    },
    gemini: {
      url: 'https://gemini.google.com',
      timeout: 60000,
      headless: false,
      slowMo: 100,
      usePersistentContext: true,
      userDataDir: './user-data/gemini',
      ignoreDefaultArgs: ['--enable-automation'],
      args: [
        '--disable-blink-features=AutomationControlled',
        '--disable-features=IsolateOrigins,site-per-process',
        '--no-sandbox'
      ],
      viewport: { width: 1280, height: 900 },
      locale: 'en-US',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
    },
    groq: {
      url: 'https://console.groq.com',
      timeout: 60000,
      headless: false,
      slowMo: 100,
      usePersistentContext: true,
      userDataDir: './user-data/groq',
      viewport: { width: 1280, height: 900 }
    }
  },
  
  // Proxy settings (optional)
  proxy: process.env.PROXY_URL || null,
  
  // Screenshot and download settings
  outputDir: './output',
  screenshotDir: './screenshots',
  downloadDir: './downloads',
  
  // Retry settings
  maxRetries: 3,
  retryDelay: 2000, // milliseconds
  
  // Wait times
  pageLoadTimeout: 30000,
  elementWaitTimeout: 10000
};

export default config;
