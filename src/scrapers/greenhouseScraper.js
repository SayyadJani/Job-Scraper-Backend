const settings = require('../config/settings');
const { greenhouse } = require('../config/companies');
const { mapWithConcurrency } = require('../utils/concurrency');
const { requestJson } = require('../utils/request');

async function fetchGreenhouseCompany(company) {
  const url = `https://boards-api.greenhouse.io/v1/boards/${company.slug}/jobs?content=true`;
  const data = await requestJson(url, {
    timeout: settings.scraper.timeout,
    retries: settings.scraper.retries,
  });

  if (!data || !Array.isArray(data.jobs) || !data.jobs.length) {
    return [];
  }

  return data.jobs
    .filter(job => job && job.title && job.absolute_url)
    .map(job => ({
      title: job.title,
      company: company.name,
      location: job.location?.name || job.location?.city || 'Remote',
      job_url: job.absolute_url,
      date_posted: job.updated_at || job.created_at || job.published_at,
      description: job.content || '',
      source: 'greenhouse',
      base_url: 'https://boards-api.greenhouse.io',
    }));
}

async function scrapeGreenhouse() {
  const concurrency = settings.scraper.concurrency || 4;
  const settledJobs = await mapWithConcurrency(greenhouse, concurrency, async company => {
    try {
      const jobs = await fetchGreenhouseCompany(company);
      console.log(`[Greenhouse] ${company.name}: ${jobs.length} jobs`);
      return { name: company.name, jobs };
    } catch (error) {
      console.error(`[Greenhouse] Failed: ${company.name}`, error.message);
      return { name: company.name, jobs: [] };
    }
  });

  const jobs = settledJobs.flatMap(result => result.jobs);
  console.log(`[Greenhouse] Total: ${jobs.length} jobs`);
  return jobs;
}

module.exports = { scrapeGreenhouse };
