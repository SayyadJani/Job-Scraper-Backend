// src/api/routes.js
const express = require('express');
const fs = require('fs');
const Job = require('../models/Job');
const router = express.Router();

// GET /api/jobs
// Query params: source, location, page, limit
router.get('/jobs', async (req, res) => {
  try {
    const { source, location, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (source)   filter.source = source;
    if (location) filter.location = new RegExp(location, 'i');

    if (process.env.USE_MONGODB === 'true') {
      const jobs = await Job.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit));
      const total = await Job.countDocuments(filter);
      return res.json({ success: true, total, page: Number(page), jobs });
    }

    // JSON file fallback
    const outputPath = process.env.OUTPUT_PATH || './output/jobs.json';
    if (!fs.existsSync(outputPath)) return res.json({ success: true, jobs: [] });
    const allJobs = JSON.parse(fs.readFileSync(outputPath, 'utf-8'));
    return res.json({ success: true, total: allJobs.length, jobs: allJobs });

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/jobs/download — Download jobs.json directly
router.get('/jobs/download', (req, res) => {
  const outputPath = process.env.OUTPUT_PATH || './output/jobs.json';
  if (!fs.existsSync(outputPath)) return res.status(404).json({ error: 'Not found' });
  res.download(outputPath, 'jobs.json');
});

// GET /api/health — Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = router;
