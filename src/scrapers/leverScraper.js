// src/scrapers/leverScraper.js
const axios = require('axios');
const { lever } = require('../config/companies');

async function scrapeLever() {
  const jobs = [];

  for (const company of lever) {
    try {
      const url = `https://api.lever.co/v0/postings/${company.slug}?mode=json`;
      const { data } = await axios.get(url, { timeout: 10000 });

      if (!data || !data.length) continue;

      for (const job of data) {
        jobs.push({
          title:    job.text,
          company:  company.name,
          location: job.categories?.location || 'Remote',
          link:     job.hostedUrl,
          source:   'lever'
        });
      }

      console.log(`[Lever] ${company.name}: ${data.length} jobs`);
    } catch (err) {
      console.error(`[Lever] Failed: ${company.name}`, err.message);
    }
  }

  console.log(`[Lever] Total: ${jobs.length} jobs`);
  return jobs;
}

module.exports = { scrapeLever };
