// src/scrapers/googleScraper.js
const { chromium } = require('playwright');
const settings = require('../config/settings');

async function scrapeGoogle() {
  const browser = await chromium.launch({ headless: settings.scraper.headless });
  const page = await browser.newPage();
  const jobs = [];

  for (const query of settings.google.queries) {
    try {
      const url = `https://www.google.com/search?q=${encodeURIComponent(query)}&num=20`;
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(settings.google.delayMs);

      // Extract all links from the page
      const links = await page.$$eval('a', anchors =>
        anchors.map(a => a.href)
      );

      // Filter only LinkedIn job view URLs
      const jobLinks = links.filter(link =>
        link.includes('linkedin.com/jobs/view/')
      );

      for (const link of jobLinks) {
        // Extract job ID from URL
        const match = link.match(/jobs\/view\/(\d+)/);
        if (!match) continue;
        jobs.push({
          title:    'LinkedIn Job',
          company:  'Unknown',
          location: 'India',
          link:     `https://www.linkedin.com/jobs/view/${match[1]}`,
          source:   'google'
        });
      }

    } catch (err) {
      console.error(`Google scrape failed for query: ${query}`, err.message);
    }
  }

  await browser.close();
  console.log(`[Google] Found ${jobs.length} jobs`);
  return jobs;
}

module.exports = { scrapeGoogle };
