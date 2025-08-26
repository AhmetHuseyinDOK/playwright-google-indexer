# Google Search Console Indexing Automation

This Playwright automation script connects to an existing Google Chrome browser and automates the process of requesting indexing for URLs in Google Search Console. It supports both individual URL indexing and batch processing from sitemaps.

## Features

- Connects to existing Chrome browser instance (no need to handle authentication)
- Navigates to Google Search Console URL inspection page
- Supports individual URL indexing and batch processing
- Automatically extracts URLs from sitemaps for bulk indexing
- Inputs URL to inspect and automatically clicks "Request Indexing" button
- Takes screenshots at each step for debugging
- Comprehensive error handling and logging
- Progress tracking and result reporting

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
   - Make sure you're logged in and can access the target property

## Usage

### Option 1: Individual URL Indexing

```bash
npm start
```

This runs the default example with predefined URLs. Edit `index.js` to customize the URLs:

```javascript
const urlsToIndex = [
  'https://essaytutor.app/en/blog/toefl-writing-timed-practice',
  'https://essaytutor.app/kr/blog/jakga-deumja-gyug',
];
```

### Option 2: Sitemap-Based Batch Indexing

```bash
node sitemap-indexer.js
```

This automatically:
1. Fetches your sitemap.xml
2. Extracts all English blog URLs (`/en/blog/`)
3. Requests indexing for each URL in batch

### Option 3: Custom Domain and URLs

```javascript
const { GoogleSearchConsoleIndexer } = require('./google-search-indexer.js');

async function customIndexing() {
  const domain = 'yourdomain.com';
  const urls = [
    'https://yourdomain.com/page1',
    'https://yourdomain.com/page2'
  ];

  const indexer = new GoogleSearchConsoleIndexer(domain);
  
  try {
    await indexer.init();
    const results = await indexer.processUrls(urls);
    indexer.printResults(results);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await indexer.close();
  }
}
```

### Examples

```bash
# Run default example with predefined URLs
npm start

# Index all English blog URLs from sitemap
node sitemap-indexer.js

# Custom domain indexing
node -e "
const { GoogleSearchConsoleIndexer } = require('./google-search-indexer.js');
const indexer = new GoogleSearchConsoleIndexer('yourdomain.com');
indexer.init().then(() => 
  indexer.processUrls(['https://yourdomain.com/page1'])
).then(results => {
  indexer.printResults(results);
  indexer.close();
});
"
```

## How It Works

1. **Connection**: The script connects to your existing Chrome browser using Chrome DevTools Protocol
2. **Navigation**: Navigates to the Google Search Console URL inspection page for your domain
3. **Batch Processing**: For each URL in the list:
   - Finds the URL input field and enters the URL
   - Triggers the URL inspection process
   - Locates and clicks the "Request Indexing" button
   - Waits for confirmation that the request was submitted
4. **Progress Tracking**: Shows progress and results for each URL
5. **Screenshots**: Takes screenshots at each step for debugging purposes

## Sitemap Integration

The `sitemap-indexer.js` provides automatic URL discovery:

- Fetches your sitemap.xml file
- Parses XML to extract all URLs
- Filters for specific patterns (e.g., English blog posts)
- Processes URLs in batch

To customize sitemap processing, edit the filtering logic in `sitemap-indexer.js`:

```javascript
// Change this line to filter different URL patterns
const englishBlogUrls = allUrls.filter(url => url.includes('/en/blog/'));
```

## Screenshots

The script automatically takes screenshots at key points:
- `01-initial-page.png` - Initial Search Console page
- `02-url-input-failed.png` - If URL input fails
- `03-after-url-input.png` - After entering the URL
- `04-indexing-failed.png` - If indexing request fails
- `05-final-success.png` - Final success state
- `error-screenshot.png` - If any unexpected error occurs

## Configuration

You can modify the script to work with different properties by updating these values:

**In `index.js`:**
```javascript
const domain = 'yourdomain.com'; // Change to your domain
const urlsToIndex = [
  'https://yourdomain.com/your-page-url',
  // Add more URLs here
];
```

**In `sitemap-indexer.js`:**
```javascript
const domain = 'yourdomain.com'; // Change to your domain
const sitemapUrl = 'https://yourdomain.com/sitemap.xml'; // Your sitemap URL
```

## API Usage

You can use this as a module in other Node.js applications:

```javascript
const { GoogleSearchConsoleIndexer } = require('./google-search-indexer.js');
const { SitemapIndexer } = require('./sitemap-indexer.js');

// Individual URL indexing
async function requestIndexing() {
  const automation = new GoogleSearchConsoleIndexer('yourdomain.com');
  const success = await automation.run('https://yourdomain.com/your-page');
  
  if (success) {
    console.log('Indexing requested successfully!');
  } else {
    console.log('Failed to request indexing');
  }
}

// Sitemap-based indexing
async function indexFromSitemap() {
  const sitemapIndexer = new SitemapIndexer('yourdomain.com', 'https://yourdomain.com/sitemap.xml');
  const results = await sitemapIndexer.indexAllEnglishBlogs();
  console.log(`Processed ${results.length} URLs`);
}
```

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

3. Verify you have access to the target property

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
4. Consider adding delays between requests in batch processing

### Sitemap Issues

**Error: Failed to fetch sitemap**

1. Verify your sitemap URL is correct and accessible
2. Check if your sitemap requires authentication
3. Ensure the sitemap is in valid XML format
4. Verify the domain matches your Search Console property

## Limitations

1. **Manual Login Required**: You need to be logged in to Google Search Console in the Chrome browser
2. **Rate Limits**: Google Search Console has limits on how many indexing requests you can make
3. **UI Dependencies**: The script depends on Google's current UI structure, which may change
4. **Domain Specific**: Currently configured for specific domains (easily customizable)
5. **Sitemap Format**: Sitemap integration expects standard XML sitemap format

## Security Notes

- The script connects to your existing Chrome browser, so it uses your existing authentication
- No credentials are stored or transmitted
- Make sure to close the debugging Chrome instance when done for security
- Sitemap URLs are fetched over HTTPS for security

## Support

If you encounter issues:

1. Check the console output for error messages
2. Review the screenshots in the project directory
3. Ensure you're logged in to Google Search Console
4. Verify the URLs you're trying to index are valid and belong to your property
5. Check that your sitemap is accessible and properly formatted

## License

MIT License - Feel free to modify and use as needed.
