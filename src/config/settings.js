// src/config/settings.js
module.exports = {
  google: {
    queries: [
      'site:boards.greenhouse.io software engineer United States',
      'site:jobs.lever.co backend engineer United Kingdom',
      'site:myworkdayjobs.com frontend engineer Europe',
      'site:boards.greenhouse.io full stack developer Australia',
    ],
    maxResultsPerQuery: 20,
    delayMs: 2000,
  },
  scraper: {
    headless: true,
    timeout: 30000,
    concurrency: 4,
    retries: 2,
    maxAgeDays: 30,
  },
  filtering: {
    allowedCountries: ['US', 'UK', 'EU', 'AU', 'NZ'],
  }
};
