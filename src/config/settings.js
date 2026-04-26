// src/config/settings.js
module.exports = {
  google: {
    queries: [
      'site:linkedin.com/jobs/view software engineer India',
      'site:linkedin.com/jobs/view backend developer India',
      'site:linkedin.com/jobs/view frontend developer India',
      'site:linkedin.com/jobs/view full stack developer India',
    ],
    maxResultsPerQuery: 20,
    delayMs: 3000,         // Delay between requests
  },
  scraper: {
    headless: true,        // Run browser in background
    timeout: 30000,
  }
};
