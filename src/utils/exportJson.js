// src/utils/exportJson.js
const fs = require('fs');
const path = require('path');
const Job = require('../models/Job');

async function exportToJson() {
  const outputPath = process.env.OUTPUT_PATH || './output/jobs.json';
  const dir = path.dirname(outputPath);

  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  let jobs = [];
  if (process.env.USE_MONGODB === 'true') {
    jobs = await Job.find({}).sort({ createdAt: -1 }).lean();
  }

  fs.writeFileSync(outputPath, JSON.stringify(jobs, null, 2));
  console.log(`Exported ${jobs.length} jobs to ${outputPath}`);
}

module.exports = { exportToJson };
