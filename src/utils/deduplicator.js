// src/utils/deduplicator.js
const Job = require('../models/Job');
const fs = require('fs');

async function isDuplicate(jobUrl) {
  const normalizedUrl = typeof jobUrl === 'string' ? jobUrl : jobUrl?.job_url || jobUrl?.link || '';
  if (!normalizedUrl) return false;

  if (process.env.USE_MONGODB === 'true') {
    const existing = await Job.findOne({ $or: [{ job_url: normalizedUrl }, { link: normalizedUrl }] });
    return !!existing;
  }

  // JSON fallback deduplication
  const outputPath = process.env.OUTPUT_PATH || './output/jobs.json';
  if (!fs.existsSync(outputPath)) return false;
  const jobs = JSON.parse(fs.readFileSync(outputPath, 'utf-8'));
  return jobs.some(j => j.job_url === normalizedUrl || j.link === normalizedUrl || j.id === normalizedUrl);
}

module.exports = { isDuplicate };
