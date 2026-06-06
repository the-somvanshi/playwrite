# ⚡ Quick Start Guide

## 1️⃣ Installation (2 minutes)

```bash
# Open PowerShell in the project folder
cd e:\JS_PROJECTS\PLAYWIRTE

# Install dependencies
npm install
```

**✅ You should see something like:**
```
added 500+ packages
```

## 2️⃣ Try Your First Generation (5 minutes)

### Option A: ChatGPT (Requires Plus - $20/month)
```bash
node examples/chatgpt-example.js
```
- Browser will open to ChatGPT
- Log in manually (60 seconds timeout)
- It will generate an image automatically

### Option B: Google Gemini (FREE!)
```bash
node examples/gemini-example.js
```
- Browser will open to Gemini
- Log in with your Google account (free)
- It will generate an image automatically

### Option C: Groq (FREE!)
```bash
node examples/groq-example.js
```
- Browser will open to Groq Console
- Log in with free Groq account
- It will interact with Groq API

## 3️⃣ Use in Your Code

### Simple Example:
```javascript
import { ChatGPTScraper } from './src/index.js';

const scraper = new ChatGPTScraper();

try {
  await scraper.initialize();
  await scraper.navigateToService();
  
  // First time: Log in manually (60 seconds)
  console.log('🔐 Waiting for login...');
  
  const result = await scraper.generateImage('A cute robot');
  console.log('✅ Done!', result);
  
} finally {
  await scraper.close();
}
```

### Multiple Services:
```javascript
import ImageScraperManager from './src/index.js';

const manager = new ImageScraperManager();

// Generate from multiple services at once
const results = await manager.generateFromMultiple(
  ['chatgpt', 'gemini', 'groq'],
  'A beautiful butterfly'
);

console.log(results);
await manager.closeAll();
```

## 📁 Project Structure

```
Your project has:
✅ src/ - Main code (scrapers, utilities)
✅ examples/ - Ready-to-run examples
✅ Screenshots and downloads save automatically
✅ Logging and error handling included
```

## ⚡ Common Commands

```bash
# Run ChatGPT example
npm run chatgpt

# Run Gemini example
npm run gemini

# Run Groq example
npm run groq

# Start with nodemon (auto-reload)
npm run dev

# Run main script
npm start
```

## 🎯 3 Things to Know

### 1. First Login is Manual
- Browser opens automatically
- Log in manually (60 second timeout)
- Subsequent runs use the same session

### 2. File Organization
```
your_project/
├── output/       ← Generated files
├── screenshots/  ← Screenshots saved here
├── downloads/    ← Images saved here
└── src/
```

### 3. Service Requirements

| Service | Cost | Works | Notes |
|---------|------|-------|-------|
| ChatGPT | $20/mo | ✅ | Needs Plus for DALL-E |
| Gemini | Free | ✅ | Google account only |
| Groq | Free | ✅ | Text-based mainly |

## 🚨 Quick Troubleshooting

**Q: "Browser opened but nothing happens"**
- A: You need to log in! Browser waits 60 seconds for manual login.

**Q: "Element not found error"**
- A: The website UI may have changed. Check selectors in src/services/*.js

**Q: "Can't find package"**
- A: Run `npm install` again in the project folder

**Q: "What is this tool good for?"**
- A: Automating image generation from AI services, batch processing, testing

## 💡 Pro Tips

1. **Background Mode**: Set `headless: true` in src/config.js for faster, hidden operation
2. **Batch Processing**: Loop through multiple prompts with delays
3. **Error Handling**: Always wrap in try/catch
4. **Save Outputs**: Automatically saved to screenshots/ and downloads/ folders

## 🎓 Next Steps

1. ✅ Run one of the examples
2. ✅ Modify a prompt and try again
3. ✅ Check the generated screenshots
4. ✅ Read full README.md for advanced usage
5. ✅ Customize for your needs

---

**Need help?** Check README.md for detailed documentation!

**Ready?** Try: `node examples/gemini-example.js` 🚀
