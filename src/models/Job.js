// src/models/Job.js
const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title:     { type: String, required: true },
  company:   { type: String, required: true },
  location:  { type: String, default: 'Not specified' },
  link:      { type: String, required: true, unique: true },
  source:    { type: String, enum: ['google', 'greenhouse', 'lever'] },
  scrapedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);
