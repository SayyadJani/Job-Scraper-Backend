// src/utils/deduplicator.js
const Job = require('../models/Job');
const fs = require('fs');

async function isDuplicate(link) {
  if (process.env.USE_MONGODB === 'true') {
    const existing = await Job.findOne({ link });
    return !!existing;
  }

  // JSON fallback deduplication
  const outputPath = process.env.OUTPUT_PATH || './output/jobs.json';
  if (!fs.existsSync(outputPath)) return false;
  const jobs = JSON.parse(fs.readFileSync(outputPath, 'utf-8'));
  return jobs.some(j => j.link === link);
}

module.exports = { isDuplicate };
