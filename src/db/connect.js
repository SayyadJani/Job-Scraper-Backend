// src/db/connect.js
const mongoose = require('mongoose');

async function connectDB() {
  if (process.env.USE_MONGODB !== 'true') return;
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB error:', err.message);
    process.exit(1);
  }
}

module.exports = { connectDB };
