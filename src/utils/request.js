const axios = require('axios');

const DEFAULT_HEADERS = {
  Accept: 'application/json, text/plain, */*',
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
};

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function requestWithRetry(url, options = {}) {
  const {
    retries = 2,
    timeout = 15000,
    responseType = 'json',
    headers = {},
    validateStatus = status => status >= 200 && status < 500,
  } = options;

  let lastError = null;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await axios.get(url, {
        headers: { ...DEFAULT_HEADERS, ...headers },
        timeout,
        responseType,
        validateStatus,
      });

      if (response.status === 404 || response.status === 410) {
        return null;
      }

      if (response.status >= 400) {
        throw new Error(`HTTP ${response.status}`);
      }

      return response;
    } catch (error) {
      lastError = error;

      const status = error?.response?.status;
      if (status === 404 || status === 410) {
        return null;
      }

      if (attempt === retries) {
        break;
      }

      await delay(300 * Math.pow(2, attempt));
    }
  }

  throw lastError;
}

async function requestJson(url, options = {}) {
  const response = await requestWithRetry(url, { ...options, responseType: 'json' });
  return response ? response.data : null;
}

async function requestText(url, options = {}) {
  const response = await requestWithRetry(url, { ...options, responseType: 'text' });
  return response ? response.data : null;
}

module.exports = {
  delay,
  requestJson,
  requestText,
  requestWithRetry,
};