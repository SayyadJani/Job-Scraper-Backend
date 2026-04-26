// src/scrapers/greenhouseScraper.js
const axios = require('axios');
const { greenhouse } = require('../config/companies');

async function scrapeGreenhouse() {
  const jobs = [];

  for (const company of greenhouse) {
    try {
      const url = `https://boards-api.greenhouse.io/v1/boards/${company.slug}/jobs?content=true`;
      const { data } = await axios.get(url, { timeout: 10000 });

      if (!data.jobs || !data.jobs.length) continue;

      for (const job of data.jobs) {
        jobs.push({
          title:    job.title,
          company:  company.name,
          location: job.location?.name || 'Remote',
          link:     job.absolute_url,
          source:   'greenhouse'
        });
      }

      console.log(`[Greenhouse] ${company.name}: ${data.jobs.length} jobs`);
    } catch (err) {
      console.error(`[Greenhouse] Failed: ${company.name}`, err.message);
    }
  }

  console.log(`[Greenhouse] Total: ${jobs.length} jobs`);
  return jobs;
}

module.exports = { scrapeGreenhouse };
