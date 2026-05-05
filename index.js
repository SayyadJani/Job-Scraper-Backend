// index.js
require('dotenv').config();
const express = require('express');
const { runScrapingAndSave } = require('./src/utils/runScrapingAndSave');
const routes = require('./src/api/routes');

const path = require('path');

const app = express();
app.use(express.json());

// Serve static UI files
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api', routes);

async function main() {
  const port = process.env.PORT || 3000;

  app.listen(port, () => {
    console.log('Server running on port', port);
  });

  runScrapingAndSave().catch(err => {
    console.error('Initial scrape failed:', err.message);
  });
}

main();
