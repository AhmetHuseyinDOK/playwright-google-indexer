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

  async getEnglishBlogUrls() {
    console.log('📥 Fetching sitemap...');
    const sitemapXml = await this.fetchSitemap();
    
    console.log('🔍 Parsing sitemap XML...');
    const parser = new xml2js.Parser();
    const result = await parser.parseStringPromise(sitemapXml);
    
    const allUrls = result.urlset.url.map(entry => entry.loc[0]);
    const englishBlogUrls = allUrls.filter(url => url.includes('/en/blog/'));
    
    console.log(`📊 Found ${allUrls.length} total URLs, ${englishBlogUrls.length} English blog URLs`);
    return englishBlogUrls;
  }

  async indexAllEnglishBlogs() {
    try {
      const urls = await this.getEnglishBlogUrls();
      
      console.log(`🎯 Starting indexing automation for ${urls.length} English blog URLs`);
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
  await sitemapIndexer.indexAllEnglishBlogs();
}

if (require.main === module) {
  runSitemapIndexing();
}

module.exports = { SitemapIndexer };