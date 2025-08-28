const { GoogleSearchConsoleIndexer } = require('./google-search-indexer.js');
const https = require('https');
const xml2js = require('xml2js');

class SitemapIndexer {
  constructor(domain, sitemapUrl) {
    this.domain = domain;
    this.sitemapUrl = sitemapUrl;
    this.indexer = new GoogleSearchConsoleIndexer(domain);
  }

  async fetchSitemap() {
    return new Promise((resolve, reject) => {
      https.get(this.sitemapUrl, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(data));
      }).on('error', reject);
    });
  }

  async getRecentlyUpdatedUrls() {
    console.log('📥 Fetching sitemap...');
    const sitemapXml = await this.fetchSitemap();
    
    console.log('🔍 Parsing sitemap XML...');
    const parser = new xml2js.Parser();
    const result = await parser.parseStringPromise(sitemapXml);
    
    // Get today and yesterday's dates
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    // Format dates as YYYY-MM-DD for comparison
    const todayStr = today.toISOString().split('T')[0];
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    console.log(`📅 Looking for pages updated on ${yesterdayStr} or ${todayStr}`);
    
    const allEntries = result.urlset.url;
    const recentlyUpdatedUrls = [];
    
    allEntries.forEach(entry => {
      const url = entry.loc[0];
      let lastmod = null;
      
      // Check if lastmod exists and extract the date part
      if (entry.lastmod && entry.lastmod[0]) {
        lastmod = entry.lastmod[0].split('T')[0]; // Get just the date part (YYYY-MM-DD)
      }
      
      // Include URLs updated today or yesterday
      if (lastmod === todayStr || lastmod === yesterdayStr) {
        recentlyUpdatedUrls.push(url);
      }
    });
    
    console.log(`📊 Found ${allEntries.length} total URLs, ${recentlyUpdatedUrls.length} recently updated URLs`);
    return recentlyUpdatedUrls;
  }

  async indexRecentlyUpdatedPages() {
    try {
      const urls = await this.getRecentlyUpdatedUrls();
      
      console.log(`🎯 Starting indexing automation for ${urls.length} recently updated URLs`);
      console.log(`🌐 Domain: ${this.domain}\n`);
      
      await this.indexer.init();
      const results = await this.indexer.processUrls(urls);
      this.indexer.printResults(results);
      
      return results;
    } catch (error) {
      console.error('💥 Fatal error:', error);
      throw error;
    } finally {
      await this.indexer.close();
    }
  }
}

async function runSitemapIndexing() {
  const domain = 'essaytutor.app';
  const sitemapUrl = 'https://essaytutor.app/sitemap.xml';
  
  const sitemapIndexer = new SitemapIndexer(domain, sitemapUrl);
  await sitemapIndexer.indexRecentlyUpdatedPages();
}

if (require.main === module) {
  runSitemapIndexing();
}

module.exports = { SitemapIndexer };