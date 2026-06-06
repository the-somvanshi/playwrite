# 🐛 Troubleshooting Guide

## Common Issues & Solutions

### 1. "Element not found" Error

**Error Message:**
```
Error: Failed to find element: textarea[placeholder*="message"]
```

**Causes:**
- Website UI has changed
- Selector is incorrect
- Element hasn't loaded yet
- You're not logged in

**Solutions:**

```javascript
// Option 1: Increase wait timeout
await this.utils.waitForElement(page, selector, 30000); // 30 second timeout

// Option 2: Update selector using page.locator debugging
const elements = await page.locator('textarea').all();
console.log(`Found ${elements.length} textareas`);

// Option 3: Use page.screenshot to debug
await page.screenshot({ path: 'debug.png', fullPage: true });

// Option 4: Check current page state
console.log(await page.content()); // Print entire HTML
```

**How to find correct selectors:**
1. Open the website in your browser
2. Right-click → Inspect Element
3. Find the element in DevTools
4. Copy the selector (right-click → Copy selector)
5. Update in src/services/[service]-scraper.js

---

### 2. "Browser timeout" or "Page load timeout"

**Error Message:**
```
TimeoutError: Timeout 30000ms exceeded.
```

**Causes:**
- Slow internet connection
- Website is down or slow
- Cloudflare/security blocking
- Too many retries

**Solutions:**

```javascript
// Option 1: Increase timeout in config
import config from './src/config.js';
config.pageLoadTimeout = 60000; // Increase to 60 seconds

// Option 2: Add wait for specific element instead
await page.waitForSelector('button[data-testid="send-button"]', { timeout: 60000 });

// Option 3: Check network with debugging
page.on('response', response => {
  console.log(`${response.url()} → ${response.status()}`);
});

// Option 4: Use proxy if blocked
config.proxy = { server: 'http://proxy-server:port' };
```

---

### 3. "Not logged in" or "Session expired"

**Error Message:**
```
[service] Not logged in. Please log in manually.
```

**Causes:**
- Session cookies expired
- Browser cache cleared
- Too long between requests

**Solutions:**

```javascript
// Option 1: Re-authenticate
// Set headless: false to see browser and log in manually
config.services.chatgpt.headless = false;

// Option 2: Persist browser session
// Playwright keeps cookies between runs - clear if needed
// Delete browser cache: rm -r ~/.cache/ms-playwright

// Option 3: Handle login programmatically
const scraper = new ChatGPTScraper();
await scraper.initialize();
await scraper.page.goto('https://chat.openai.com/auth/login');

// Wait for user to log in
await scraper.page.waitForSelector('button[data-testid="send-button"]', { 
  timeout: 120000 // 2 minutes
});

// Option 4: Use headless: false to watch login
config.services.gemini.headless = false;
```

---

### 4. "Failed to click" Error

**Error Message:**
```
Error: Failed to click: button[data-testid="send-button"]
```

**Causes:**
- Element is behind another element
- Element is disabled
- Element hasn't appeared yet
- Coordinates are off-screen

**Solutions:**

```javascript
// Option 1: Scroll into view first
await page.locator('button[data-testid="send-button"]')
  .scrollIntoViewIfNeeded();
await page.click('button[data-testid="send-button"]');

// Option 2: Use keyboard instead
await page.focus('textarea');
await page.keyboard.press('Enter');

// Option 3: Use Playwright's locator
const button = page.locator('button:has-text("Send")');
await button.click();

// Option 4: Force click
await page.click('button[data-testid="send-button"]', { force: true });
```

---

### 5. "Failed to fill" - Input not receiving text

**Error Message:**
```
Error: Failed to fill: textarea[placeholder*="message"]
```

**Causes:**
- Element not focused
- Element disabled
- Rich text editor instead of textarea
- Keyboard events blocked

**Solutions:**

```javascript
// Option 1: Focus then clear then fill
const element = page.locator('textarea');
await element.focus();
await element.clear();
await element.fill('Your text here');

// Option 2: Use keyboard input instead
await page.focus('textarea');
await page.keyboard.type('Your text here');

// Option 3: For content-editable divs
await page.locator('[contenteditable="true"]').fill('Your text');

// Option 4: Use paste for rich text editors
await page.evaluate(() => navigator.clipboard.writeText('Your text'));
await page.keyboard.press('Control+V');
```

---

### 6. "Module not found" or "Cannot find package"

**Error Message:**
```
Error: Cannot find module 'playwright'
```

**Solutions:**

```bash
# Option 1: Install all dependencies
npm install

# Option 2: Clean install (removes node_modules)
rm -r node_modules
npm install

# Option 3: Check Node.js version (needs 16+)
node --version

# Option 4: Use npm ci (for production)
npm ci
```

---

### 7. "Service URL not configured"

**Error Message:**
```
Error: No URL configured for service_name
```

**Causes:**
- Service name misspelled
- Service not defined in config.js

**Solutions:**

```javascript
// Check config.js has service defined
import config from './src/config.js';

console.log(Object.keys(config.services)); // Should show: chatgpt, gemini, groq

// Add missing service
config.services.myservice = {
  url: 'https://example.com',
  timeout: 60000,
  headless: false,
  slowMo: 100
};
```

---

### 8. "Image not generating" or "No image found"

**Causes:**
- Service returned error instead of image
- Different response format
- Rate limiting
- Browser/session issue

**Solutions:**

```javascript
// Option 1: Check actual response
const result = await scraper.generateImage('test prompt');
console.log('Full result:', JSON.stringify(result, null, 2));

// Option 2: Take screenshot to debug
await scraper.page.screenshot({ path: 'debug.png', fullPage: true });

// Option 3: Check browser console errors
page.on('console', msg => console.log(msg.text()));

// Option 4: Wait longer for generation
await page.waitForTimeout(10000); // Wait 10 seconds for image

// Option 5: Check for error messages
const errorMessage = await page.$eval('[role="alert"]', el => el.textContent).catch(() => null);
if (errorMessage) console.log('Error:', errorMessage);
```

---

### 9. "Promise timeout" or hanging process

**Causes:**
- Infinite wait loop
- Browser not responding
- Network issues

**Solutions:**

```bash
# Option 1: Stop the process
Ctrl+C

# Option 2: Kill hung process
taskkill /F /IM node.exe  # Windows
# or
pkill -9 node  # Mac/Linux

# Option 3: Add timeout wrapper
Promise.race([
  scraper.generateImage(prompt),
  new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Timeout')), 60000)
  )
]);

// Option 4: Add cleanup
try {
  result = await scraper.generateImage(prompt);
} finally {
  await scraper.close(); // Always close
}
```

---

### 10. "Proxy connection failed"

**Error Message:**
```
Error: proxy connect failed
```

**Causes:**
- Proxy URL incorrect
- Proxy server down
- Proxy requires authentication

**Solutions:**

```javascript
// Option 1: Check proxy URL format
config.proxy = { server: 'http://proxy-server:8080' };

// Option 2: With authentication
config.proxy = {
  server: 'http://proxy-server:8080',
  username: 'user',
  password: 'pass'
};

// Option 3: Disable proxy to test
config.proxy = null;

// Option 4: Test proxy connectivity
import axios from 'axios';
axios.get('http://example.com', { httpAgent: proxy })
  .then(() => console.log('Proxy works'))
  .catch(err => console.error('Proxy failed:', err));
```

---

## Debugging Techniques

### Enable Verbose Logging

```javascript
import config from './src/config.js';

// Enable slow motion for debugging
config.services.chatgpt.slowMo = 500; // 500ms between actions

// Enable headless: false to see what's happening
config.services.chatgpt.headless = false;

// Log all network requests
page.on('request', request => {
  console.log('→', request.method(), request.url());
});

page.on('response', response => {
  console.log('←', response.status(), response.url());
});

// Log console messages
page.on('console', message => {
  console.log('PAGE LOG:', message.text());
});

// Log page errors
page.on('pageerror', error => {
  console.error('PAGE ERROR:', error);
});
```

### Take Screenshots During Process

```javascript
const scraper = new ChatGPTScraper();

// Screenshot at each step
await scraper.initialize();
await scraper.takeScreenshot('01-initialized.png');

await scraper.navigateToService();
await scraper.takeScreenshot('02-navigated.png');

await scraper.generateImage('prompt');
await scraper.takeScreenshot('03-generated.png');
```

### Inspector Mode

```javascript
// Pause and inspect
await scraper.page.pause();

// Opens Chrome DevTools-like interface for debugging
// You can inspect elements, run console commands, etc.
```

---

## Performance Issues

### Slow Generation

```javascript
// Make it faster by:
// 1. Disable headless mode overhead
config.services.chatgpt.headless = true;

// 2. Reduce slowMo
config.services.chatgpt.slowMo = 0;

// 3. Shorter timeouts (if acceptable)
config.elementWaitTimeout = 5000;

// 4. Use concurrent operations
const results = await Promise.all([
  manager.generateImage('chatgpt', prompt1),
  manager.generateImage('gemini', prompt2)
]);
```

### High Memory Usage

```javascript
// Close browsers when done
await scraper.close();

// Use headless mode (lower memory)
config.services.chatgpt.headless = true;

// Process in batches, not all at once
for (const prompt of prompts) {
  const result = await manager.generateImage('gemini', prompt);
  // Process result
  // Avoid storing huge arrays
}
```

---

## Getting Help

1. **Check Logs**: Look at console output and screenshots
2. **Check Selectors**: Right-click inspect element on website
3. **Try Simple Test**: Use hardcoded values to isolate issues
4. **Check Dependencies**: Run `npm install`
5. **Check Network**: Ensure internet works
6. **Update Playwright**: `npm install --save-dev @latest playwright`

---

## Common Checklist

- [ ] Node.js 16+ installed
- [ ] Dependencies installed (`npm install`)
- [ ] Can access website in normal browser
- [ ] Can see correct selectors in DevTools
- [ ] Have valid credentials for service
- [ ] Internet connection working
- [ ] No VPN/proxy blocking site
- [ ] Browser not already running that process

---

If stuck, enable debugging and take screenshots at each step!
