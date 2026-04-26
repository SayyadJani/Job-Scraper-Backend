// src/cron/scheduler.js
const cron = require('node-cron');
const { runAllScrapers } = require('../scrapers/index');
const { saveJob } = require('../utils/jobSaver');
const { exportToJson } = require('../utils/exportJson');

async function runScrapeJob() {
  const jobs = await runAllScrapers();
  let saved = 0;

  for (const job of jobs) {
    const wasSaved = await saveJob(job);
    if (wasSaved) saved++;
  }

  console.log(`Saved ${saved} new jobs (${jobs.length - saved} duplicates skipped)`);
  await exportToJson();   // Always update the JSON output
}

function startCron() {
  const schedule = process.env.CRON_SCHEDULE || '0 * * * *';
  console.log(`Cron scheduled: ${schedule}`);

  // Run immediately on startup
  runScrapeJob();

  // Then run on schedule
  cron.schedule(schedule, runScrapeJob);
}

module.exports = { startCron, runScrapeJob };
