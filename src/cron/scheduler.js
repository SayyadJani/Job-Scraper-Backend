// src/cron/scheduler.js
const cron = require('node-cron');
const { runScrapingAndSave } = require('../utils/runScrapingAndSave');

async function runScrapeJob() {
  return runScrapingAndSave();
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
