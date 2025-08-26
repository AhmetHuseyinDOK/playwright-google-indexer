# Google Search Console Indexing Automation

This Playwright automation script connects to an existing Google Chrome browser and automates the process of requesting indexing for URLs in Google Search Console.

## Features

- Connects to existing Chrome browser instance (no need to handle authentication)
- Navigates to Google Search Console URL inspection page
- Inputs URL to inspect
- Automatically clicks "Request Indexing" button
- Takes screenshots at each step for debugging
- Comprehensive error handling and logging

## Prerequisites

1. **Node.js** (version 14 or higher)
2. **Google Chrome** browser
3. **Access to Google Search Console** for the target domain

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start Chrome with remote debugging enabled:**
   
   **On macOS:**
   ```bash
   /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --remote-debugging-port=9222
   ```
   
   **On Windows:**
   ```cmd
   "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222
   ```
   
   **On Linux:**
   ```bash
   google-chrome --remote-debugging-port=9222
   ```

3. **Login to Google Search Console:**
   - In the Chrome browser that's running with debugging enabled
   - Go to [Google Search Console](https://search.google.com/search-console/)
   - Login with your Google account that has access to the domain
   - Make sure you're logged in and can access the essaytutor.app property

## Usage

### Basic Usage

```bash
npm start "https://essaytutor.app/your-page-url"
```

### Alternative Usage

```bash
node index.js "https://essaytutor.app/your-page-url"
```

### Examples

```bash
# Request indexing for a blog post
npm start "https://essaytutor.app/en/blog/toefl-discussion-responses"

# Request indexing for a landing page
npm start "https://essaytutor.app/pricing"

# Request indexing for a category page
npm start "https://essaytutor.app/categories/academic-writing"
```

## How It Works

1. **Connection**: The script connects to your existing Chrome browser using Chrome DevTools Protocol
2. **Navigation**: Navigates to the Google Search Console URL inspection page
3. **URL Input**: Finds the URL input field and enters the URL you want to inspect
4. **Inspection**: Triggers the URL inspection process
5. **Request Indexing**: Locates and clicks the "Request Indexing" button
6. **Confirmation**: Waits for confirmation that the request was submitted
7. **Screenshots**: Takes screenshots at each step for debugging purposes

## Screenshots

The script automatically takes screenshots at key points:
- `01-initial-page.png` - Initial Search Console page
- `02-url-input-failed.png` - If URL input fails
- `03-after-url-input.png` - After entering the URL
- `04-indexing-failed.png` - If indexing request fails
- `05-final-success.png` - Final success state
- `error-screenshot.png` - If any unexpected error occurs

## Troubleshooting

### Chrome Connection Issues

**Error: Failed to connect to Chrome browser**

1. Make sure Chrome is running with the correct debugging port:
   ```bash
   /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --remote-debugging-port=9222
   ```

2. Check if port 9222 is available:
   ```bash
   lsof -i :9222
   ```

3. Try closing all Chrome instances and restart with debugging enabled

### Authentication Issues

**Error: Not logged in to Google Search Console**

1. In the Chrome browser with debugging enabled, manually navigate to:
   ```
   https://search.google.com/search-console/
   ```

2. Login with your Google account

3. Verify you have access to the essaytutor.app property

4. Run the script again

### Element Not Found Issues

**Error: URL input field not found / Request Indexing button not found**

1. Check the screenshots to see the current page state
2. Google may have updated their interface
3. You may need to update the selectors in the script
4. Make sure you're on the correct Search Console property

### Rate Limiting

**Error: Too many requests**

1. Google Search Console has rate limits for indexing requests
2. Wait a few minutes before trying again
3. Don't run the script too frequently for the same domain

## Configuration

You can modify the script to work with different properties by updating these values in `index.js`:

```javascript
this.propertyId = 'sc-domain:essaytutor.app'; // Change to your domain
this.inspectionId = '-SHo57nkKE8ov8oJvoBq4g'; // This can remain the same
```

## API Usage

You can also use this as a module in other Node.js applications:

```javascript
const GoogleSearchConsoleAutomation = require('./index.js');

async function requestIndexing() {
  const automation = new GoogleSearchConsoleAutomation();
  const success = await automation.run('https://essaytutor.app/your-page');
  
  if (success) {
    console.log('Indexing requested successfully!');
  } else {
    console.log('Failed to request indexing');
  }
}

requestIndexing();
```

## Limitations

1. **Manual Login Required**: You need to be logged in to Google Search Console in the Chrome browser
2. **Rate Limits**: Google Search Console has limits on how many indexing requests you can make
3. **UI Dependencies**: The script depends on Google's current UI structure, which may change
4. **Single Domain**: Currently configured for essaytutor.app domain

## Security Notes

- The script connects to your existing Chrome browser, so it uses your existing authentication
- No credentials are stored or transmitted
- Make sure to close the debugging Chrome instance when done for security

## Support

If you encounter issues:

1. Check the console output for error messages
2. Review the screenshots in the project directory
3. Ensure you're logged in to Google Search Console
4. Verify the URL you're trying to index is valid and belongs to your property

## License

MIT License - Feel free to modify and use as needed.
