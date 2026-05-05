const { chromium } = require('playwright');
const settings = require('../config/settings');

function inferCompanyFromUrl(jobUrl) {
  try {
    const host = new URL(jobUrl).hostname.replace(/^www\./i, '');
    const parts = host.split('.');
    if (host.includes('greenhouse.io')) {
      return parts[0].replace(/-/g, ' ');
    }

    if (host.includes('lever.co')) {
      const slug = parts[0] === 'jobs' ? parts[1] : parts[0];
      return slug.replace(/-/g, ' ');
    }

    if (host.includes('myworkdayjobs.com')) {
      return parts[0].replace(/-/g, ' ');
    }

    return parts[0].replace(/[-_]/g, ' ');
  } catch (error) {
    return 'unknown';
  }
}

async function scrapeGoogle() {
  const browser = await chromium.launch({ headless: settings.scraper.headless });
  const page = await browser.newPage();
  const jobs = [];

  for (const query of settings.google.queries) {
    try {
      const url = `https://www.google.com/search?q=${encodeURIComponent(query)}&num=${settings.google.maxResultsPerQuery || 20}`;
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(settings.google.delayMs);

      const results = await page.$$eval('a', anchors =>
        anchors
          .map(anchor => ({ href: anchor.href, text: (anchor.innerText || '').trim() }))
          .filter(result => result.href && result.text)
      );

      const allowedHosts = ['greenhouse.io', 'lever.co', 'myworkdayjobs.com'];
      const jobResults = results.filter(result => allowedHosts.some(host => result.href.includes(host)));

      for (const result of jobResults) {
        jobs.push({
          title: result.text,
          company: inferCompanyFromUrl(result.href),
          location: 'Unknown',
          job_url: result.href,
          source: 'google',
          description: result.text,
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
