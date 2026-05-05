// src/utils/jobSaver.js
const Job = require('../models/Job');
const fs = require('fs');
const { isDuplicate } = require('./deduplicator');

async function saveJob(jobData) {
  const exists = await isDuplicate(jobData.job_url || jobData.link);
  if (exists) return false;   // Skip duplicate

  if (process.env.USE_MONGODB === 'true') {
    await Job.create(jobData);
    return true;
  }

  // JSON file fallback
  const outputPath = process.env.OUTPUT_PATH || './output/jobs.json';
  let jobs = [];
  if (fs.existsSync(outputPath)) {
    const data = fs.readFileSync(outputPath, 'utf-8');
    jobs = data ? JSON.parse(data) : [];
  }
  jobs.push({ ...jobData, savedAt: new Date().toISOString() });
  fs.writeFileSync(outputPath, JSON.stringify(jobs, null, 2));
  return true;
}

module.exports = { saveJob };
