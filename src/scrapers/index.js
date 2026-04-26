// src/scrapers/index.js
const { scrapeGoogle }      = require('./googleScraper');
const { scrapeGreenhouse }  = require('./greenhouseScraper');
const { scrapeLever }       = require('./leverScraper');

async function runAllScrapers() {
  console.log('\n===== Starting Scrape Run =====');

  const [googleJobs, greenhouseJobs, leverJobs] = await Promise.allSettled([
    scrapeGoogle(),
    scrapeGreenhouse(),
    scrapeLever(),
  ]);

  const allJobs = [
    ...(googleJobs.status === 'fulfilled'     ? googleJobs.value     : []),
    ...(greenhouseJobs.status === 'fulfilled' ? greenhouseJobs.value : []),
    ...(leverJobs.status === 'fulfilled'      ? leverJobs.value      : []),
  ];

  console.log(`\nTotal jobs found: ${allJobs.length}`);
  console.log('===== Scrape Complete =====\n');
  return allJobs;
}

module.exports = { runAllScrapers };
