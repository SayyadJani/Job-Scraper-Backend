const settings = require('../config/settings');
const { lever } = require('../config/companies');
const { mapWithConcurrency } = require('../utils/concurrency');
const { requestJson } = require('../utils/request');

async function fetchLeverCompany(company) {
  const url = `https://api.lever.co/v0/postings/${company.slug}?mode=json`;
  const data = await requestJson(url, {
    timeout: settings.scraper.timeout,
    retries: settings.scraper.retries,
  });

  if (!Array.isArray(data) || !data.length) {
    return [];
  }

  return data
    .filter(job => job && (job.text || job.title) && (job.hostedUrl || job.hosted_url))
    .map(job => ({
      title: job.text || job.title,
      company: company.name,
      location: job.categories?.location || job.location || 'Remote',
      job_url: job.hostedUrl || job.hosted_url,
      date_posted: job.createdAt ? new Date(job.createdAt).toISOString() : job.created_at || job.createdAt,
      description: job.descriptionPlain || job.description || '',
      source: 'lever',
      base_url: 'https://jobs.lever.co',
    }));
}

async function scrapeLever() {
  const concurrency = settings.scraper.concurrency || 4;
  const settledJobs = await mapWithConcurrency(lever, concurrency, async company => {
    try {
      const jobs = await fetchLeverCompany(company);
      console.log(`[Lever] ${company.name}: ${jobs.length} jobs`);
      return { name: company.name, jobs };
    } catch (error) {
      console.error(`[Lever] Failed: ${company.name}`, error.message);
      return { name: company.name, jobs: [] };
    }
  });

  const jobs = settledJobs.flatMap(result => result.jobs);
  console.log(`[Lever] Total: ${jobs.length} jobs`);
  return jobs;
}

module.exports = { scrapeLever };
