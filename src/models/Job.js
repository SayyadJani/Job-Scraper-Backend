// src/models/Job.js
const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, default: 'Not specified' },
  country: { type: String, default: '' },
  job_url: { type: String, required: true, unique: true, index: true },
  source: { type: String, enum: ['google', 'greenhouse', 'lever', 'workday'], required: true },
  date_posted: { type: String, required: true },
  scraped_at: { type: String, required: true },
  employment_type: { type: String, default: '' },
  seniority: { type: String, default: 'mid' },
  skills: [{ type: String }],
  description: { type: String, default: '' },
  is_remote: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);
