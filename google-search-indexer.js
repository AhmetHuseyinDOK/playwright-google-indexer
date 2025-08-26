const { chromium } = require('playwright');

class GoogleSearchConsoleIndexer {
  constructor(domain) {
    this.domain = domain;
    this.baseUrl = `https://search.google.com/search-console?resource_id=sc-domain%3A${domain}`;
    this.page = null;
    this.browser = null;
    this.chromeRemoteDebuggingPort = 9222;
  }

  launchChrome() {
    const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    const { exec, spawn } = require('child_process');
    
    return new Promise((resolve, reject) => {
      exec(`lsof -i :${this.chromeRemoteDebuggingPort}`, (error, stdout) => {
        if (!stdout) {
          console.log('🟢 Launching Chrome with remote debugging...');
          console.log('💡 Please manually log into Google Search Console in the browser that opens');
          
          const chromeProcess = spawn(chromePath, [
            `--remote-debugging-port=${this.chromeRemoteDebuggingPort}`,
            '--no-first-run',
            '--no-default-browser-check',
            '--disable-web-security',
            '--user-data-dir=/tmp/chrome-debug'
          ], {
            detached: true,
            stdio: ['ignore', 'ignore', 'pipe']
          });
          
          chromeProcess.stderr.on('data', (data) => {
            console.log('Chrome stderr:', data.toString());
          });
          
          chromeProcess.unref();
          
          // Wait and verify multiple times
          let attempts = 0;
          const maxAttempts = 10;
          const checkPort = () => {
            attempts++;
            exec(`lsof -i :${this.chromeRemoteDebuggingPort}`, (checkErr, checkStdout) => {
              if (checkStdout) {
                console.log('✅ Chrome debugging port confirmed active');
                resolve();
              } else if (attempts < maxAttempts) {
                console.log(`⏳ Waiting for Chrome to start... (attempt ${attempts}/${maxAttempts})`);
                setTimeout(checkPort, 1000);
              } else {
                reject(new Error(`Chrome failed to start with remote debugging after ${maxAttempts} attempts`));
              }
            });
          };
          
          setTimeout(checkPort, 2000);
        } else {
          console.log('🟢 Chrome with remote debugging already running.');
          resolve();
        }
      });
    });
  }

  async init() {
    console.log('🚀 Launching browser...');
    
    await this.launchChrome();
    
    console.log('🔗 Connecting to Chrome via CDP...');
    this.browser = await chromium.connectOverCDP(`http://localhost:${this.chromeRemoteDebuggingPort}/`);
    
    const contexts = this.browser.contexts();
    if (contexts.length > 0) {
      this.page = await contexts[0].newPage();
    } else {
      this.page = await this.browser.newPage();
    }
    
    console.log('📱 Navigating to Google Search Console...');
    await this.page.goto(this.baseUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    
    console.log('⏳ Waiting for page to load...');
    await this.page.waitForSelector('role=combobox[name*="Inspect any URL"]', { timeout: 30000 });
    
    console.log('✅ Ready to process URLs');
  }

  async inspectAndRequestIndexing(url) {
    try {
      console.log(`🔍 Inspecting URL: ${url}`);
      
      // Use the exact selector from the page structure
      const combobox = this.page.getByRole('combobox', { name: `Inspect any URL in ${this.domain}` });
      await combobox.click();
      await combobox.fill(url);
      await combobox.press('Enter');
      
      console.log('⏳ Waiting for inspection to complete...');
      await this.page.waitForSelector('text=Retrieving data from Google Index', { state: 'visible' });
      await this.page.waitForSelector('text=Retrieving data from Google Index', { state: 'hidden', timeout: 60000 });
      
      // Wait for page to fully update after inspection
      await this.page.waitForTimeout(2000);
      
      console.log('📝 Proceeding to request indexing for URL...');
      
      // Look for Request indexing button with multiple strategies
      let requestButton;
      try {
        requestButton = this.page.getByRole('button', { name: /Request indexing/ });
        await requestButton.waitFor({ timeout: 5000 });
      } catch {
        try {
          requestButton = this.page.locator('button:has-text("Request indexing")');
          await requestButton.waitFor({ timeout: 5000 });
        } catch {
          console.log('ℹ️ No "Request indexing" button found - URL may already be indexed or cannot be indexed');
          return { url, status: 'skipped', message: 'No indexing button available' };
        }
      }
      
      if (await requestButton.isVisible()) {
        console.log('📝 Requesting indexing...');
        await requestButton.click();
        
        console.log('⏳ Waiting for indexing test to start...');
        await this.page.waitForSelector('text=Testing if live URL can be indexed', { state: 'visible', timeout: 10000 });
        
        console.log('⏳ Waiting for indexing confirmation dialog...');
        // Wait for the dialog with "Indexing requested" heading to appear
        try {
          await this.page.waitForSelector('h2:has-text("Indexing requested")', { timeout: 120000 });
        } catch {
          // Fallback: look for the success message in any form
          await this.page.waitForSelector('text=URL was added to a priority crawl queue', { timeout: 10000 });
        }
        
        const dismissButton = this.page.getByRole('button', { name: 'Dismiss' });
        if (await dismissButton.isVisible()) {
          await dismissButton.click();
          await this.page.waitForTimeout(1000);
        }
        
        console.log('✅ Indexing requested successfully');
        return { url, status: 'success', message: 'Indexing requested' };
      } else {
        console.log('ℹ️ Request indexing button not clickable');
        return { url, status: 'skipped', message: 'Button not clickable' };
      }
      
    } catch (error) {
      console.error(`❌ Error processing ${url}:`, error.message);
      return { url, status: 'error', message: error.message };
    }
  }

  async processUrls(urls) {
    const results = [];
    
    for (let i = 0; i < urls.length; i++) {
      const url = urls[i];
      console.log(`\n📍 Processing ${i + 1}/${urls.length}: ${url}`);
      
      const result = await this.inspectAndRequestIndexing(url);
      results.push(result);
      
      if (i < urls.length - 1) {
        console.log('⏱️ Waiting 3 seconds before next URL...');
        await this.page.waitForTimeout(3000);
      }
    }
    
    return results;
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      console.log('🔚 Browser closed');
    }
  }

  printResults(results) {
    console.log('\n📊 SUMMARY REPORT');
    console.log('==================');
    
    const successful = results.filter(r => r.status === 'success');
    const skipped = results.filter(r => r.status === 'skipped');
    const errors = results.filter(r => r.status === 'error');
    
    console.log(`✅ Successfully requested indexing: ${successful.length}`);
    console.log(`⏭️ Skipped (already indexed): ${skipped.length}`);
    console.log(`❌ Errors: ${errors.length}`);
    
    if (errors.length > 0) {
      console.log('\nErrors:');
      errors.forEach(err => console.log(`  - ${err.url}: ${err.message}`));
    }
  }
}

module.exports = { GoogleSearchConsoleIndexer };