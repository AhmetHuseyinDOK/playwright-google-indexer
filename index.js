const { GoogleSearchConsoleIndexer } = require('./google-search-indexer.js');

async function runExample() {
  const domain = 'essaytutor.app';
  
  const urlsToIndex = [
    'https://essaytutor.app/en/blog/toefl-writing-timed-practice',
    'https://essaytutor.app/kr/blog/jakga-deumja-gyug',
  ];

  const indexer = new GoogleSearchConsoleIndexer(domain);
  
  try {
    console.log(`🎯 Starting indexing automation for ${urlsToIndex.length} URLs`);
    console.log(`🌐 Domain: ${domain}\n`);
    
    await indexer.init();
    const results = await indexer.processUrls(urlsToIndex);
    indexer.printResults(results);
    
  } catch (error) {
    console.error('💥 Fatal error:', error);
  } finally {
    await indexer.close();
  }
}

runExample();