const crypto = require('crypto');

const ALLOWED_COUNTRY_CODES = new Set(['US', 'UK', 'EU', 'AU', 'NZ']);

const COUNTRY_PATTERNS = [
  {
    code: 'US',
    patterns: [
      /\bunited states\b/i,
      /\busa\b/i,
      /\bu\.s\.a\.?\b/i,
      /\bamerica\b/i,
      /\bremote\s*[-|/]\s*us\b/i,
      /\b(AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC)\b/i,
      /\balabama\b/i,
      /\balaska\b/i,
      /\barizona\b/i,
      /\barkansas\b/i,
      /\bcalifornia\b/i,
      /\bcolorado\b/i,
      /\bconnecticut\b/i,
      /\bdelaware\b/i,
      /\bflorida\b/i,
      /\bgeorgia\b/i,
      /\bhawaii\b/i,
      /\bidaho\b/i,
      /\billinois\b/i,
      /\bindiana\b/i,
      /\biowa\b/i,
      /\bkanas?as\b/i,
      /\bkentucky\b/i,
      /\blouisiana\b/i,
      /\bmaine\b/i,
      /\bmaryland\b/i,
      /\bmassachusetts\b/i,
      /\bmichigan\b/i,
      /\bminnesota\b/i,
      /\bmississippi\b/i,
      /\bmissouri\b/i,
      /\bmontana\b/i,
      /\bnebraska\b/i,
      /\bnevada\b/i,
      /\bnew hampshire\b/i,
      /\bnew jersey\b/i,
      /\bnew mexico\b/i,
      /\bnew york\b/i,
      /\bnorth carolina\b/i,
      /\bnorth dakota\b/i,
      /\bohio\b/i,
      /\boklahoma\b/i,
      /\boregon\b/i,
      /\bpennsylvania\b/i,
      /\brhode island\b/i,
      /\bsouth carolina\b/i,
      /\bsouth dakota\b/i,
      /\btennessee\b/i,
      /\btexas\b/i,
      /\butah\b/i,
      /\bvermont\b/i,
      /\bvirginia\b/i,
      /\bwashington\b/i,
      /\bwest virginia\b/i,
      /\bwisconsin\b/i,
      /\bwyoming\b/i
    ]
  },
  { code: 'UK', patterns: [/\bunited kingdom\b/i, /\bgreat britain\b/i, /\bbritain\b/i, /\buk\b/i, /\bengland\b/i, /\blondon\b/i, /\bscotland\b/i, /\bwales\b/i, /\bnorthern ireland\b/i] },
  { code: 'AU', patterns: [/\baustralia\b/i, /\bau\b/i, /\bsydney\b/i, /\bmelbourne\b/i, /\bbrisbane\b/i, /\bperth\b/i] },
  { code: 'NZ', patterns: [/\bnew zealand\b/i, /\bnz\b/i, /\bauckland\b/i, /\bwellington\b/i] },
  {
    code: 'EU',
    patterns: [
      /\beurope\b/i,
      /\bemea\b/i,
      /\beu\b/i,
      /\bremote\s*[-|/]\s*eu\b/i,
      /\bgermany\b/i,
      /\bfrance\b/i,
      /\bspain\b/i,
      /\bitaly\b/i,
      /\bnetherlands\b/i,
      /\bbelgium\b/i,
      /\bsweden\b/i,
      /\bnorway\b/i,
      /\bdenmark\b/i,
      /\bfinland\b/i,
      /\bpoland\b/i,
      /\baustria\b/i,
      /\bportugal\b/i,
      /\bczech\b/i,
      /\bireland\b/i,
      /\bgreece\b/i,
      /\bromania\b/i,
      /\bhungary\b/i,
      /\bslovakia\b/i,
      /\bslovenia\b/i,
      /\bcroatia\b/i,
      /\bbulgaria\b/i,
      /\bestonia\b/i,
      /\blatvia\b/i,
      /\blithuania\b/i,
      /\bmalta\b/i,
      /\bcyprus\b/i
    ]
  }
];

const SKILL_KEYWORDS = [
  'typescript', 'javascript', 'node.js', 'nodejs', 'react', 'next.js', 'nextjs', 'python', 'java', 'go',
  'golang', 'rust', 'ruby', 'php', 'c++', 'c#', '.net', 'sql', 'postgres', 'mysql', 'mongodb', 'redis',
  'graphql', 'rest', 'api', 'aws', 'gcp', 'azure', 'docker', 'kubernetes', 'terraform', 'ansible', 'linux',
  'bash', 'html', 'css', 'sass', 'tailwind', 'devops', 'ci/cd', 'kafka', 'spark', 'snowflake', 'databricks',
  'airflow', 'pandas', 'machine learning', 'ml', 'ai', 'llm', 'data engineering', 'product', 'design', 'figma'
];

const NON_ALLOWED_COUNTRY_PATTERNS = [
  /\bcanada\b/i,
  /\bindia\b/i,
  /\bsingapore\b/i,
  /\bjapan\b/i,
  /\bchina\b/i,
  /\bhong kong\b/i,
  /\bbrazil\b/i,
  /\bmexico\b/i,
  /\bargentina\b/i,
  /\bchile\b/i,
  /\bcolombia\b/i,
  /\bsouth africa\b/i,
  /\buae\b/i,
  /\bunited arab emirates\b/i,
  /\bsaudi arabia\b/i,
  /\bpakistan\b/i,
  /\binside india\b/i,
];

function asText(value) {
  if (value == null) return '';

  if (Array.isArray(value)) {
    return value.map(asText).filter(Boolean).join(', ');
  }

  if (typeof value === 'object') {
    if (typeof value.name === 'string') return value.name.trim();
    if (typeof value.label === 'string') return value.label.trim();
    if (typeof value.title === 'string') return value.title.trim();
    if (typeof value.text === 'string') return value.text.trim();
    return Object.values(value).map(asText).filter(Boolean).join(', ');
  }

  return String(value).trim();
}

function cleanLocation(location) {
  const locationText = asText(location).replace(/\s+/g, ' ').trim();
  return locationText || '';
}

function resolveJobUrl(job) {
  const rawUrl = asText(job.job_url || job.link || job.url || job.absolute_url || job.hostedUrl || job.externalPath);
  if (!rawUrl) return '';

  try {
    return new URL(rawUrl).toString();
  } catch (err) {
    const baseUrl = asText(job.base_url || job.baseUrl || job.company_url || job.companyUrl);
    if (!baseUrl) return '';

    try {
      return new URL(rawUrl, baseUrl).toString();
    } catch (nestedErr) {
      return '';
    }
  }
}

function hashJobUrl(jobUrl) {
  return crypto.createHash('sha1').update(jobUrl).digest('hex').slice(0, 16);
}

function inferCountry(location) {
  const locationText = cleanLocation(location);
  if (!locationText) return '';

  for (const entry of COUNTRY_PATTERNS) {
    if (entry.patterns.some(pattern => pattern.test(locationText))) {
      return entry.code;
    }
  }

  return '';
}

function parseDateValue(value) {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === 'number') {
    const normalized = value < 1e12 ? value * 1000 : value;
    const date = new Date(normalized);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;

    const numeric = Number(trimmed);
    if (!Number.isNaN(numeric) && /^\d+$/.test(trimmed)) {
      const normalized = numeric < 1e12 ? numeric * 1000 : numeric;
      const date = new Date(normalized);
      return Number.isNaN(date.getTime()) ? null : date;
    }

    const date = new Date(trimmed);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  return null;
}

function isWithinLastDays(date, maxAgeDays = 30) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return false;

  const ageMs = Date.now() - date.getTime();
  return ageMs >= 0 && ageMs <= maxAgeDays * 24 * 60 * 60 * 1000;
}

function inferEmploymentType(text) {
  const jobText = asText(text).toLowerCase();

  if (/\b(contract|freelance|temporary|temp|consultant|seasonal|internship)\b/.test(jobText)) {
    return 'contract';
  }

  if (/\bfull[-\s]?time|permanent|regular\b/.test(jobText)) {
    return 'full-time';
  }

  return '';
}

function inferSeniority(text) {
  const jobText = asText(text).toLowerCase();

  if (/\b(intern|internship|junior|entry|graduate|new grad|associate|apprentice)\b/.test(jobText)) {
    return 'junior';
  }

  if (/\b(senior|sr\.?|staff|principal|lead|manager|head|director|vp|vice president|architect)\b/.test(jobText)) {
    return 'senior';
  }

  return 'mid';
}

function inferSkills(text) {
  const normalizedText = asText(text).toLowerCase();
  const skills = [];

  for (const keyword of SKILL_KEYWORDS) {
    if (normalizedText.includes(keyword)) {
      skills.push(keyword);
    }
  }

  return [...new Set(skills)];
}

function ensureAllowedCountry(location, explicitCountry) {
  const country = explicitCountry || inferCountry(location);
  return ALLOWED_COUNTRY_CODES.has(country) ? country : '';
}

function inferFallbackCountry(location, source) {
  const locationText = cleanLocation(location);
  if (!locationText) return '';

  if (NON_ALLOWED_COUNTRY_PATTERNS.some(pattern => pattern.test(locationText))) {
    return '';
  }

  if (/\bremote\b|\bhybrid\b|\bdistributed\b/i.test(locationText)) {
    return source === 'google' ? '' : 'US';
  }

  if (source === 'greenhouse' || source === 'lever' || source === 'workday') {
    return 'US';
  }

  return '';
}

function normalizeJob(job) {
  if (!job || typeof job !== 'object') return null;

  const title = asText(job.title || job.text || job.position || job.role);
  const company = asText(job.company || job.company_name || job.organization || job.employer);
  const location = cleanLocation(job.location || job.locationText || job.locationsText || job.categories?.location || job.cities || job.city);
  const jobUrl = resolveJobUrl(job);
  const source = asText(job.source || '').toLowerCase();
  const description = asText(job.description || job.content || job.descriptionPlain || job.summary || job.jobDescription);
  const datePosted = parseDateValue(job.date_posted || job.postedOn || job.posted_at || job.createdAt || job.created_at || job.updatedAt || job.updated_at);
  const country = ensureAllowedCountry(location, asText(job.country || job.country_code || job.countryCode).toUpperCase()) || inferFallbackCountry(location, source);

  if (!title || !company || !jobUrl || !country || !datePosted || !isWithinLastDays(datePosted, 30)) {
    return null;
  }

  const scrapedAt = new Date().toISOString();
  const fullText = `${title} ${description}`;
  const skills = Array.isArray(job.skills) && job.skills.length ? [...new Set(job.skills.map(asText).filter(Boolean))] : inferSkills(fullText);

  return {
    id: asText(job.id) || hashJobUrl(jobUrl),
    title,
    company,
    location: location || country,
    country,
    job_url: jobUrl,
    source: source || 'unknown',
    date_posted: datePosted.toISOString(),
    scraped_at: asText(job.scraped_at || job.scrapedAt) || scrapedAt,
    employment_type: asText(job.employment_type || job.employmentType) || inferEmploymentType(fullText),
    seniority: asText(job.seniority) || inferSeniority(title),
    skills,
    description,
    is_remote: typeof job.is_remote === 'boolean' ? job.is_remote : /remote|anywhere|work from home/i.test(location),
  };
}

function dedupeJobs(jobs) {
  const seen = new Set();

  return jobs.filter(job => {
    if (!job || !job.job_url) return false;

    const id = job.id || hashJobUrl(job.job_url);
    if (seen.has(id)) return false;

    seen.add(id);
    return true;
  });
}

module.exports = {
  ALLOWED_COUNTRY_CODES,
  asText,
  dedupeJobs,
  hashJobUrl,
  inferCountry,
  inferEmploymentType,
  inferSeniority,
  inferSkills,
  isWithinLastDays,
  normalizeJob,
  parseDateValue,
  resolveJobUrl,
};