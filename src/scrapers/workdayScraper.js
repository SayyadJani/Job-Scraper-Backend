const { chromium } = require('playwright');
const settings = require('../config/settings');
const { workday } = require('../config/companies');
const { requestJson } = require('../utils/request');

function normalizeJobUrl(apiUrl, posting) {
  const candidates = [
    posting.jobUrl,
    posting.job_url,
    posting.absoluteUrl,
    posting.absolute_url,
    posting.externalPath,
    posting.external_path,
    posting.url,
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      return new URL(candidate).toString();
    } catch (error) {
      try {
        return new URL(candidate, new URL(apiUrl).origin).toString();
      } catch (nestedError) {
        continue;
      }
    }
  }

  return '';
}

async function discoverWorkdayEndpoint(page, careerUrl) {
  const responsePromise = page.waitForResponse(response => /\/wday\/cxs\/[^/]+\/[^/]+\/jobs/i.test(response.url()) && response.status() < 500, {
    timeout: settings.scraper.timeout,
  }).catch(() => null);

  try {
    await page.goto(careerUrl, {
      waitUntil: 'domcontentloaded',
      timeout: settings.scraper.timeout,
    });
  } catch (error) {
    // Some career pages redirect or load slowly; the response watcher is the real signal.
  }

  const response = await responsePromise;
  if (response) {
    return response.url();
  }

  let pageHtml = '';
  try {
    pageHtml = await page.content();
  } catch (error) {
    return '';
  }

  const endpointMatch = pageHtml.match(/https?:\/\/[^"'\s]+\/wday\/cxs\/[^"'\s]+\/jobs[^"'\s]*/i) ||
    pageHtml.match(/\/wday\/cxs\/[^"'\s]+\/jobs[^"'\s]*/i);

  if (!endpointMatch) {
    return '';
  }

  const endpoint = endpointMatch[0];
  if (endpoint.startsWith('http')) {
    return endpoint;
  }

  try {
    return new URL(endpoint, careerUrl).toString();
  } catch (error) {
    return '';
  }
}

async function fetchWorkdayPage(apiUrl, offset) {
  const url = new URL(apiUrl);
  url.searchParams.set('limit', '50');
  url.searchParams.set('offset', String(offset));

  return requestJson(url.toString(), {
    timeout: settings.scraper.timeout,
    retries: settings.scraper.retries,
  });
}

function extractWorkdayPostings(data) {
  if (!data || typeof data !== 'object') return [];

  return data.jobPostings || data.jobs || data.jobListings || data.postings || [];
}

async function fetchWorkdayCompany(page, company) {
  const endpoint = await discoverWorkdayEndpoint(page, company.careerUrl);
  if (!endpoint) {
    console.log(`[Workday] Skipped ${company.name}: no endpoint discovered`);
    return [];
  }

  const jobs = [];
  let offset = 0;

  while (offset < 5000) {
    const data = await fetchWorkdayPage(endpoint, offset);
    const postings = extractWorkdayPostings(data);

    if (!postings.length) {
      break;
    }

    for (const posting of postings) {
      const jobUrl = normalizeJobUrl(endpoint, posting);
      if (!posting || !jobUrl || !(posting.title || posting.jobTitle || posting.externalPath)) {
        continue;
      }

      jobs.push({
        title: posting.title || posting.jobTitle || posting.positionTitle,
        company: company.name,
        location: posting.locationsText || posting.location || posting.locationText || posting.primaryLocation || '',
        job_url: jobUrl,
        date_posted: posting.postedOn || posting.postedDate || posting.createdAt || posting.created_at || posting.startDate || '',
        description: posting.description || posting.summary || posting.jobDescription || '',
        source: 'workday',
        base_url: new URL(endpoint).origin,
      });
    }

    if (postings.length < 50) {
      break;
    }

    offset += 50;
  }

  console.log(`[Workday] ${company.name}: ${jobs.length} jobs`);
  return jobs;
}

async function scrapeWorkday() {
  if (!Array.isArray(workday) || !workday.length) {
    return [];
  }

  const browser = await chromium.launch({ headless: settings.scraper.headless });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });

  const jobs = [];

  try {
    for (const company of workday) {
      try {
        const companyJobs = await fetchWorkdayCompany(page, company);
        jobs.push(...companyJobs);
      } catch (error) {
        console.error(`[Workday] Failed: ${company.name}`, error.message);
      }
    }
  } finally {
    await page.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  console.log(`[Workday] Total: ${jobs.length} jobs`);
  return jobs;
}

module.exports = { scrapeWorkday };