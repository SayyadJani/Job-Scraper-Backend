const { scrapeGoogle } = require('./googleScraper');
const { scrapeGreenhouse } = require('./greenhouseScraper');
const { scrapeLever } = require('./leverScraper');
const { scrapeWorkday } = require('./workdayScraper');

async function runAllScrapers() {
  console.log('\n===== Starting Scrape Run =====');

  const scrapers = [
    { name: 'google', run: scrapeGoogle },
    { name: 'greenhouse', run: scrapeGreenhouse },
    { name: 'lever', run: scrapeLever },
    { name: 'workday', run: scrapeWorkday },
  ];

  const results = await Promise.all(
    scrapers.map(async ({ name, run }) => {
      try {
        const jobs = await run();
        const safeJobs = Array.isArray(jobs) ? jobs : [];
        console.log(`[${name}] completed with ${safeJobs.length} jobs`);
        return { name, jobs: safeJobs, failed: false };
      } catch (error) {
        console.error(`[${name}] scraper failed:`, error.message);
        return { name, jobs: [], failed: true, error: error.message };
      }
    })
  );

  const failedSources = results.filter(result => result.failed).map(result => result.name);
  const allJobs = results.flatMap(result => result.jobs);

  if (failedSources.length) {
    console.log(`Failed sources: ${failedSources.join(', ')}`);
  }

  console.log(`\nTotal jobs found: ${allJobs.length}`);
  console.log('===== Scrape Complete =====\n');
  return allJobs;
}

module.exports = { runAllScrapers };
