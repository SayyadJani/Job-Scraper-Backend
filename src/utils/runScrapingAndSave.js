const fs = require('fs');
const path = require('path');
const { runAllScrapers } = require('../scrapers');
const { dedupeJobs, normalizeJob } = require('./jobTransforms');

async function runScrapingAndSave() {
  console.log('Scraping started...');

  const scrapedJobs = await runAllScrapers();
  const jobs = dedupeJobs(scrapedJobs.map(normalizeJob).filter(Boolean));

  const outputPath = process.env.OUTPUT_PATH || './output/jobs.json';
  const resolvedOutputPath = path.resolve(outputPath);
  const outputDir = path.dirname(resolvedOutputPath);

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(resolvedOutputPath, JSON.stringify(jobs, null, 2));

  console.log('Scraping completed');
  console.log(`Saved ${jobs.length} jobs to ${path.normalize(outputPath).replace(/\\/g, '/')}`);

  return jobs;
}

module.exports = { runScrapingAndSave, normalizeJob };