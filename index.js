// index.js
require('dotenv').config();
const express = require('express');
const { connectDB } = require('./src/db/connect');
const { startCron } = require('./src/cron/scheduler');
const routes = require('./src/api/routes');

const path = require('path');

const app = express();
app.use(express.json());

// Serve static UI files
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api', routes);

async function main() {
  await connectDB();       // Connect to MongoDB
  startCron();             // Start hourly scraper
  app.listen(process.env.PORT || 3000, () => {
    console.log('Server running on port', process.env.PORT || 3000);
  });
}

main();
