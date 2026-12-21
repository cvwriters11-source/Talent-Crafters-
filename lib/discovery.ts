import { execFile } from "child_process";
import { promisify } from "util";
import { ADZUNA_COUNTRY_CODES, AFRICAN_COUNTRIES, HIRING_COUNTRIES, USER_AGENT } from "./constants";
import {
  classifyEmail,
  domainsMatch,
  extractCompanyWebsite,
  extractDeadline,
  extractEmails,
  extractLinkedIn,
  extractPhones,
  extractReference,
  extractYears,
  hostOf,
  htmlToText,
  inferCity,
  inferCountry,
  inferEmployment,
  inferIndustry,
  inferLevel,
  looksLikeInternship,
  isJobBoardHost,
  parseSalary,
  robotsAllows,
  sectionAfter,
} from "./extract";
import {
  adminIds,
  createCompany,
  createJob,
  discoverySettings,
  duplicateJob,
  findCompanyByName,
  finishRun,
  listCategories,
  listIndustries,
  markStaleRuns,
  runningDiscovery,
  saveDiscoverySettings,
  startRun,
  updateCompany,
} from "./repo";
import { notify } from "./notify";

export type RawVacancy = {
  sourceName: string;
  company: string;
  title: string;
  descriptionHtml: string;
  location: string;
  url: string;
  salaryText: string;
  employment: string;
  category: string;
  industryHint?: string;
  level: string;
  deadline?: string;
  postedAt?: string;
  internship?: boolean;
};

const CAREERS24_LIST = "https://www.careers24.com/jobs/se-it/rmt-incl/?sort=dateposted&ref=sbj";
const BROWSER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const execFileAsync = promisify(execFile);
const MONTHS: Record<string, string> = {
  jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
  jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
};

function decodeHtml(value: string) {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function careersDate(value: string) {
  const dayFirst = value.match(/(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})/);
  const monthFirst = value.match(/([A-Za-z]{3,9})\s+(\d{1,2})\s+(\d{4})/);
  const day = dayFirst?.[1] || monthFirst?.[2];
  const monthName = (dayFirst?.[2] || monthFirst?.[1] || "").slice(0, 3).toLowerCase();
  const year = dayFirst?.[3] || monthFirst?.[3];
  const month = MONTHS[monthName];
  if (!day || !month || !year) return "";
  return `${year}-${month}-${day.padStart(2, "0")}`;
}

async function fetchCareersHtmlOnce(url: string) {
  if (!url.startsWith("https://www.careers24.com/")) throw new Error("Unexpected Careers24 address");
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": BROWSER_AGENT, Accept: "text/html" },
      signal: AbortSignal.timeout(15000),
      redirect: "follow",
    });
    if (response.ok) return await response.text();
    if (response.status !== 403) throw new Error(`${response.status} from Careers24`);
  } catch (error) {
    if (error instanceof Error && !/403|fetch failed|blocked|aborted|timeout/i.test(error.message)) throw error;
  }
  const curl = process.platform === "win32" ? "curl.exe" : "curl";
  const { stdout } = await execFileAsync(curl, ["-sL", "--max-time", "20", "-A", BROWSER_AGENT, "-H", "Accept: text/html", url], {
    maxBuffer: 2_000_000,
    timeout: 25000,
  });
  if (!stdout || /you have been blocked/i.test(stdout)) throw new Error("Careers24 blocked the request");
  return stdout;
}

async function fetchCareersHtml(url: string) {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await fetchCareersHtmlOnce(url);
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 900));
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Careers24 request failed");
}

async function fromCareers24(query: string): Promise<RawVacancy[]> {
  const listing = await fetchCareersHtml(CAREERS24_LIST);
  const cards = [...listing.matchAll(/<div class="job-card"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/g)].map((match) => match[0]);
  if (!cards.length) throw new Error("Careers24 listing had no job cards");
  const needle = query.toLowerCase();
  const vacancies: RawVacancy[] = [];
  for (const card of cards.slice(0, 12)) {
    const href = card.match(/href="(\/jobs\/adverts\/[^"]+)"/)?.[1];
    const title = decodeHtml(card.match(/<h2>([\s\S]*?)<\/h2>/)?.[1] || "");
    if (!href || !title) continue;
    const locationLine = decodeHtml(card.match(/<li>\s*([\s\S]*?)<\/li>/)?.[1] || "");
    const employment = decodeHtml(card.match(/Job Type:\s*([^<]+)/)?.[1] || "");
    const postedAt = careersDate(card.match(/Posted:\s*([^<]+)/)?.[1] || "");
    const daysLeft = card.match(/(\d+)\s+Days left/i);
    if (/closed/i.test(card)) continue;
    const url = new URL(href, "https://www.careers24.com");
    url.search = "";
    await new Promise((resolve) => setTimeout(resolve, 350));
    let detail = "";
    try {
      detail = await fetchCareersHtml(url.toString());
    } catch {
      continue;
    }
    const company = decodeHtml(detail.match(/Employer:[\s\S]*?<strong>([\s\S]*?)<\/strong>/i)?.[1] || "");
    const description = detail.match(/<div class="v-descrip">([\s\S]*?)<\/div>/)?.[1] || "";
    const requirements = detail.match(/Candidate Requirements<\/h1>([\s\S]*?)(?:<h1|Hot Job)/i)?.[1] || "";
    const salary = decodeHtml(detail.match(/Salary:\s*(?:<\/span>)?\s*([^<]+)/i)?.[1] || "");
    const deadline = careersDate(detail.match(/Apply before\s+([^|<]+)/i)?.[1] || "");
    const place = [locationLine.replace(/\bRemote\b/i, "").trim(), "South Africa"].filter(Boolean).join(", ");
    const body = `${description}${requirements ? `\nCandidate Requirements\n${requirements}` : ""}`;
    if (!company || !body.trim()) continue;
    if (needle && !`${title} ${company} ${place} ${decodeHtml(body)}`.toLowerCase().includes(needle)) continue;
    if (deadline && deadline < new Date().toISOString().slice(0, 10)) continue;
    vacancies.push({
      sourceName: "Careers24",
      company,
      title,
      descriptionHtml: body,
      location: place,
      url: url.toString(),
      salaryText: salary,
      employment,
      category: "",
      industryHint: "Information Technology",
      level: "",
      deadline: deadline || (daysLeft ? "" : ""),
      postedAt,
    });
  }
  return vacancies;
}

const running = { current: false, startedAt: 0, token: 0 };
const RUN_LIMIT_MS = 12 * 60_000;

function rememberScheduledRun(failedHard: boolean) {
  const settings = discoverySettings();
  const interval = Math.max(15, settings.intervalMinutes || 60);
  const stamp = failedHard
    ? new Date(Date.now() - Math.max(0, interval - 10) * 60_000).toISOString()
    : new Date().toISOString();
  saveDiscoverySettings({ ...settings, lastScheduledAt: stamp });
}

async function fetchJson(url: string) {
  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(12000),
    redirect: "follow",
  });
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return response.json() as Promise<unknown>;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

async function fromRemotive(query: string): Promise<RawVacancy[]> {
  const url = new URL("https://remotive.com/api/remote-jobs");
  if (query) url.searchParams.set("search", query);
  const payload = asRecord(await fetchJson(url.toString()));
  const jobs = Array.isArray(payload.jobs) ? payload.jobs : [];
  return jobs.slice(0, 30).map((item) => {
    const job = asRecord(item);
    return {
      sourceName: "Remotive",
      company: text(job.company_name),
      title: text(job.title),
      descriptionHtml: text(job.description),
      location: text(job.candidate_required_location),
      url: text(job.url),
      salaryText: text(job.salary),
      employment: text(job.job_type),
      category: text(job.category),
      level: "",
    };
  });
}

const MYJOBMAG_FEEDS: Record<string, string> = {
  "South Africa": "https://www.myjobmag.co.za/jobsxml.xml",
  Kenya: "https://www.myjobmag.co.ke/jobsxml.xml",
  Nigeria: "https://www.myjobmag.com/jobsxml.xml",
};

const MYJOBMAG_INTERNSHIPS: Record<string, string> = {
  "South Africa": "https://www.myjobmag.co.za/cp/internships-south-africa",
  Kenya: "https://www.myjobmag.co.ke/cp/internships-kenya",
  Nigeria: "https://www.myjobmag.com/jobs-by-title/internship",
};

const MYJOBMAG_INDUSTRIES: Record<string, string> = {
  "Healthcare / Medical": "Healthcare",
  Pharmaceuticals: "Healthcare",
  "Banking / Financial Services": "Finance & Accounting",
  Insurance: "Finance & Accounting",
  "ICT / Telecommunication": "Information Technology",
  "Internet / E-commerce": "Information Technology",
  "Education / Teaching": "Education",
  "Engineering / Technical": "Engineering",
  "Hotels & Restaurants": "Hospitality",
  "Food Services": "Hospitality",
  "Travel and Tourism": "Hospitality",
  "Merchandising, Retail & eCommerce": "Sales & Marketing",
  "Online Sales / Marketing": "Sales & Marketing",
  "Logistics and Transportation": "Logistics & Supply Chain",
  "Aviation / Airline": "Logistics & Supply Chain",
  "Oil and Gas": "Mining & Energy",
  "Power / Energy": "Mining & Energy",
  Mining: "Mining & Energy",
  "Building / Construction": "Construction",
  "Law / Legal": "Legal",
};

function fixDoubleEncoding(value: string) {
  if (!/[\u0080-\u009f]|Ã|â/.test(value) || /[^\u0000-\u00ff]/.test(value)) return value;
  const repaired = Buffer.from(value, "latin1").toString("utf8");
  return repaired.includes("\ufffd") ? value : repaired;
}

function rssField(item: string, tag: string) {
  const match = item.match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`));
  return match ? fixDoubleEncoding(match[1].trim()) : "";
}

async function fromMyJobMag(query: string, country: string): Promise<RawVacancy[]> {
  const response = await fetch(MYJOBMAG_FEEDS[country], {
    headers: { Accept: "application/rss+xml, application/xml", "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error(`${response.status} from MyJobMag ${country}`);
  // The feeds declare iso-8859-1 but the body is UTF-8 in practice.
  const xml = new TextDecoder("utf-8").decode(await response.arrayBuffer());
  const needle = query.toLowerCase();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
    .map((match): RawVacancy | null => {
      const item = match[1];
      const heading = rssField(item, "title");
      const split = heading.match(/^(.*)\s+at\s+(.+)$/i);
      if (!split) return null;
      const generic = /^(?:latest |current |top |new |recent )?(?:job )?(?:vacancies|jobs|vacant positions|openings|job openings|open roles|positions|opportunities)$/i.test(split[1].trim());
      const industry = rssField(item, "industry");
      const description = rssField(item, "description");
      if (needle && !`${heading} ${industry} ${description}`.toLowerCase().includes(needle)) return null;
      return {
        sourceName: `MyJobMag ${country}`,
        company: split[2].trim(),
        title: generic ? heading : split[1].trim(),
        descriptionHtml: description,
        location: country,
        url: rssField(item, "link"),
        salaryText: "",
        employment: "",
        category: "",
        industryHint: MYJOBMAG_INDUSTRIES[industry] ?? "",
        level: "",
      };
    })
    .filter((item): item is RawVacancy => Boolean(item))
    .slice(0, 60);
}

function myJobMagOrigin(country: string) {
  if (country === "Kenya") return "https://www.myjobmag.co.ke";
  if (country === "Nigeria") return "https://www.myjobmag.com";
  return "https://www.myjobmag.co.za";
}

const myJobMagRobots = new Map<string, string>();

async function myJobMagAllows(origin: string, path: string) {
  try {
    let robots = myJobMagRobots.get(origin);
    if (robots === undefined) {
      const response = await fetch(`${origin}/robots.txt`, {
        headers: { "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) return false;
      robots = await response.text();
      myJobMagRobots.set(origin, robots);
    }
    return robotsAllows(robots, path, USER_AGENT);
  } catch {
    return false;
  }
}

async function fetchMyJobMagHtml(url: string) {
  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
    signal: AbortSignal.timeout(15000),
    redirect: "follow",
  });
  if (!response.ok) throw new Error(`${response.status} from MyJobMag`);
  return response.text();
}

function myJobMagDate(value: string) {
  const match = value.match(/([A-Za-z]{3,9})\s+(\d{1,2}),\s+(\d{4})/);
  if (!match) return "";
  const month = MONTHS[match[1].slice(0, 3).toLowerCase()];
  if (!month) return "";
  return `${match[3]}-${month}-${match[2].padStart(2, "0")}`;
}

async function fromMyJobMagInternships(query: string, country: string): Promise<RawVacancy[]> {
  const listingUrl = MYJOBMAG_INTERNSHIPS[country];
  const origin = myJobMagOrigin(country);
  const listingPath = new URL(listingUrl).pathname;
  if (!(await myJobMagAllows(origin, listingPath))) throw new Error(`MyJobMag robots.txt blocked ${listingPath}`);
  const listing = await fetchMyJobMagHtml(listingUrl);
  const needle = query.toLowerCase();
  const internshipQuery = !needle || looksLikeInternship(needle);
  const cards = [...listing.matchAll(/<h2><a href="(\/job\/[^"]+)">([\s\S]*?)<\/a><\/h2>/g)];
  const vacancies: RawVacancy[] = [];
  for (const card of cards.slice(0, 16)) {
    const path = card[1];
    const heading = decodeHtml(card[2]);
    const split = heading.match(/^(.*)\s+at\s+(.+)$/i);
    if (!split || !(await myJobMagAllows(origin, path))) continue;
    await new Promise((resolve) => setTimeout(resolve, 280));
    let detail = "";
    try {
      detail = await fetchMyJobMagHtml(new URL(path, origin).toString());
    } catch {
      continue;
    }
    const intro = detail.match(/<li id="printable" class="job-description">([\s\S]*?)<ul class="job-key-info">/)?.[1] || "";
    const details = detail.match(/<div class="job-details">([\s\S]*?)<\/div>/)?.[1] || "";
    const description = `${intro}\n${details}`.trim();
    const location = decodeHtml(detail.match(/<span class="jkey-title">Location<\/span>\s*<span class="jkey-info">([\s\S]*?)<\/span>/)?.[1] || "") || country;
    const employment = decodeHtml(detail.match(/<span class="jkey-title">Job Type<\/span>\s*<span class="jkey-info">([\s\S]*?)<\/span>/)?.[1] || "");
    const salary = decodeHtml(detail.match(/<span class="jkey-title">Salary<\/span>\s*<span class="jkey-info">([\s\S]*?)<\/span>/)?.[1] || "");
    const industry = decodeHtml(detail.match(/View Jobs in ([^<]+)/)?.[1] || "");
    const postedAt = myJobMagDate(detail.match(/Posted:<\/b>\s*([^<]+)/)?.[1] || "");
    const deadline = myJobMagDate(detail.match(/Expires:<\/b>\s*([^<]+)/)?.[1] || "");
    const title = split[1].trim();
    const company = split[2].trim();
    const body = htmlToText(description);
    if (!company || !title || !body) continue;
    if (deadline && deadline < new Date().toISOString().slice(0, 10)) continue;
    const hay = `${title} ${company} ${location} ${body}`.toLowerCase();
    if (needle && !internshipQuery && !hay.includes(needle)) continue;
    const internship = looksLikeInternship(`${title} ${employment} ${hay}`);
    vacancies.push({
      sourceName: `MyJobMag ${country} internships`,
      company,
      title,
      descriptionHtml: description,
      location: location.includes(country) ? location : `${location}, ${country}`,
      url: new URL(path, origin).toString(),
      salaryText: salary,
      employment: internship ? "Internship" : employment,
      category: internship ? "Internship" : "",
      industryHint: industry,
      level: internship ? "Internship" : "",
      deadline,
      postedAt,
      internship,
    });
  }
  return vacancies;
}

async function fromJobicy(query: string): Promise<RawVacancy[]> {
  const url = new URL("https://jobicy.com/api/v2/remote-jobs");
  url.searchParams.set("count", "30");
  if (query) url.searchParams.set("tag", query);
  const payload = asRecord(await fetchJson(url.toString()));
  const jobs = Array.isArray(payload.jobs) ? payload.jobs : [];
  return jobs.slice(0, 30).map((item) => {
    const job = asRecord(item);
    const geo = text(job.jobGeo);
    return {
      sourceName: "Jobicy",
      company: text(job.companyName),
      title: text(job.jobTitle),
      descriptionHtml: text(job.jobDescription) || text(job.jobExcerpt),
      location: geo,
      url: text(job.url),
      salaryText: [job.salaryMin, job.salaryMax].filter(Boolean).join(" - ") + (job.salaryCurrency ? ` ${text(job.salaryCurrency)}` : ""),
      employment: Array.isArray(job.jobType) ? job.jobType.map(text).join(", ") : text(job.jobType),
      category: Array.isArray(job.jobIndustry) ? job.jobIndustry.map(text).join(", ") : text(job.jobIndustry),
      level: text(job.jobLevel),
    };
  });
}

async function fromHimalayas(query: string): Promise<RawVacancy[]> {
  const payload = asRecord(await fetchJson("https://himalayas.app/jobs/api?limit=20"));
  const jobs = Array.isArray(payload.jobs) ? payload.jobs : [];
  const needle = query.toLowerCase();
  return jobs
    .filter((item) => {
      const job = asRecord(item);
      if (!needle) return true;
      return `${text(job.title)} ${text(job.companyName)} ${text(job.excerpt)}`.toLowerCase().includes(needle);
    })
    .slice(0, 20)
    .map((item): RawVacancy | null => {
      const job = asRecord(item);
      const restrictions = Array.isArray(job.locationRestrictions) ? job.locationRestrictions.map(text).join(", ") : text(job.locationRestrictions);
      const level = Array.isArray(job.seniority) ? job.seniority.map(text).join(", ") : text(job.seniority);
      const categories = Array.isArray(job.categories) ? job.categories.map(text).join(", ") : "";
      const min = typeof job.minSalary === "number" ? job.minSalary : null;
      const max = typeof job.maxSalary === "number" ? job.maxSalary : null;
      const expiry = typeof job.expiryDate === "number" ? job.expiryDate : null;
      if (expiry && expiry * 1000 < Date.now()) return null;
      return {
        sourceName: "Himalayas",
        company: text(job.companyName),
        title: text(job.title),
        descriptionHtml: text(job.description) || text(job.excerpt),
        location: restrictions || "Remote",
        url: text(job.applicationLink) || text(job.url),
        salaryText: min || max ? `${min ?? ""} - ${max ?? ""} ${text(job.currency)}`.trim() : "",
        employment: text(job.employmentType) || "Remote",
        category: categories,
        level,
        deadline: expiry ? new Date(expiry * 1000).toISOString().slice(0, 10) : "",
      };
    })
    .filter((item): item is RawVacancy => Boolean(item));
}

async function fromAdzuna(query: string, countries: string[]): Promise<RawVacancy[]> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) return [];
  const codes = countries
    .map((country) => ADZUNA_COUNTRY_CODES[country])
    .filter(Boolean)
    .slice(0, 2);
  const collected: RawVacancy[] = [];
  for (const code of codes) {
    const url = new URL(`https://api.adzuna.com/v1/api/jobs/${code}/search/1`);
    url.searchParams.set("app_id", appId);
    url.searchParams.set("app_key", appKey);
    url.searchParams.set("results_per_page", "20");
    if (query) url.searchParams.set("what", query);
    const payload = asRecord(await fetchJson(url.toString()));
    const jobs = Array.isArray(payload.results) ? payload.results : [];
    for (const item of jobs) {
      const job = asRecord(item);
      const company = asRecord(job.company);
      const location = asRecord(job.location);
      const category = asRecord(job.category);
      const min = typeof job.salary_min === "number" ? Math.round(job.salary_min) : null;
      const max = typeof job.salary_max === "number" ? Math.round(job.salary_max) : null;
      collected.push({
        sourceName: "Adzuna",
        company: text(company.display_name),
        title: text(job.title),
        descriptionHtml: text(job.description),
        location: text(location.display_name),
        url: text(job.redirect_url),
        salaryText: min || max ? `${min ?? ""} - ${max ?? ""}` : "",
        employment: text(job.contract_time),
        category: text(category.label),
        level: "",
      });
    }
  }
  return collected;
}

function discoveryCountries(chosen: string[]) {
  const african = chosen.filter((country) => (AFRICAN_COUNTRIES as readonly string[]).includes(country));
  return {
    countries: african.length ? african : [...AFRICAN_COUNTRIES],
    remote: chosen.length === 0 || chosen.includes("Remote"),
  };
}

function openToAfrica(location: string) {
  const hay = location.toLowerCase();
  return hay.includes("africa") || AFRICAN_COUNTRIES.some((country) => hay.includes(country.toLowerCase()));
}

function matchesFilters(vacancy: { country: string; industry: string; category: string; location: string }, filters: { countries: string[]; remote: boolean; industries: string[]; categories: string[] }) {
  const local = Boolean(vacancy.country) && filters.countries.includes(vacancy.country);
  const remote = filters.remote && /\bremote\b|\bworldwide\b|\banywhere\b/i.test(vacancy.location) && openToAfrica(vacancy.location);
  if (!local && !remote) return false;
  if (filters.industries.length && !filters.industries.includes(vacancy.industry)) return false;
  if (filters.categories.length && vacancy.category && !filters.categories.some((category) => vacancy.category.toLowerCase().includes(category.toLowerCase()))) {
    return false;
  }
  return true;
}

async function enrichCompany(website: string) {
  const host = hostOf(website);
  if (!host || isJobBoardHost(host)) return null;
  const page = new URL(website.startsWith("http") ? website : `https://${website}`);
  if (!["http:", "https:"].includes(page.protocol)) return null;
  let robots = "";
  try {
    const robotsResponse = await fetch(`${page.origin}/robots.txt`, {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(6000),
    });
    if (robotsResponse.status === 401 || robotsResponse.status === 403) return null;
    if (robotsResponse.ok) robots = await robotsResponse.text();
  } catch {
    return null;
  }
  if (robots && !robotsAllows(robots, page.pathname || "/", USER_AGENT)) return null;
  await new Promise((resolve) => setTimeout(resolve, 700));
  const response = await fetch(page, {
    headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
    signal: AbortSignal.timeout(8000),
    redirect: "follow",
  });
  if (!response.ok) return null;
  const type = response.headers.get("content-type") || "";
  if (!type.includes("html")) return null;
  const html = (await response.text()).slice(0, 400000);
  return {
    emails: extractEmails(html),
    phones: extractPhones(html),
    linkedin: extractLinkedIn(html),
  };
}

function pickEmails(emails: string[], website: string | null) {
  const ranked = emails.map((email) => ({
    email,
    kind: classifyEmail(email),
    verified: domainsMatch(email, website),
  }));
  ranked.sort((a, b) => Number(b.verified) - Number(a.verified));
  const recruitment = ranked.find((item) => item.kind === "recruitment");
  const hr = ranked.find((item) => item.kind === "hr");
  const general = ranked.find((item) => item.kind === "general");
  const best = ranked[0];
  return {
    recruitment: recruitment?.email ?? null,
    hr: hr?.email ?? null,
    general: !recruitment && !hr ? general?.email ?? null : general && general.email !== recruitment?.email && general.email !== hr?.email ? general.email : null,
    status: !best ? "unavailable" : best.verified ? "verified" : "unverified",
  };
}

export async function runDiscovery(options: {
  trigger: "manual" | "scheduled";
  query?: string;
  countries?: string[];
  industries?: string[];
  categories?: string[];
}) {
  markStaleRuns();
  if (runningDiscovery()) return { skipped: true as const };
  if (running.current && Date.now() - running.startedAt < RUN_LIMIT_MS) return { skipped: true as const };
  const token = running.token + 1;
  running.current = true;
  running.startedAt = Date.now();
  running.token = token;
  const settings = discoverySettings();
  const query = (options.query ?? settings.defaultQuery ?? "").trim();
  const filters = {
    ...discoveryCountries(options.countries ?? settings.countries),
    industries: options.industries ?? settings.industries,
    categories: options.categories ?? settings.categories,
  };
  const runId = startRun(options.trigger, query, JSON.stringify(filters));
  let found = 0;
  let created = 0;
  let duplicates = 0;
  let enriched = 0;
  const errors: string[] = [];
  try {
    const industries = listIndustries().map((item) => item.name);
    const categories = listCategories().map((item) => item.name);
    const sources: [string, () => Promise<RawVacancy[]>][] = [
      ...filters.countries
        .filter((country) => MYJOBMAG_FEEDS[country])
        .map((country): [string, () => Promise<RawVacancy[]>] => [`MyJobMag ${country}`, () => fromMyJobMag(query, country)]),
      ...filters.countries
        .filter((country) => MYJOBMAG_INTERNSHIPS[country])
        .map((country): [string, () => Promise<RawVacancy[]>] => [`MyJobMag ${country} internships`, () => fromMyJobMagInternships(query, country)]),
      ...(filters.countries.includes("South Africa")
        ? ([["Careers24", () => fromCareers24(query)]] as [string, () => Promise<RawVacancy[]>][])
        : []),
      ["Adzuna", () => fromAdzuna(query, filters.countries)],
      ...(filters.remote
        ? ([
            ["Remotive", () => fromRemotive(query)],
            ["Jobicy", () => fromJobicy(query)],
            ["Himalayas", () => fromHimalayas(query)],
            ["Remotive internships", () => fromRemotive(looksLikeInternship(query) || !query ? "internship" : `${query} internship`)],
            ["Jobicy internships", () => fromJobicy("internship")],
          ] as [string, () => Promise<RawVacancy[]>][])
        : []),
    ];
    const settled = await Promise.allSettled(sources.map(([, load]) => load()));
    const vacancies: RawVacancy[] = [];
    settled.forEach((result, index) => {
      if (result.status === "fulfilled") vacancies.push(...result.value);
      else errors.push(`${sources[index][0]}: ${result.reason instanceof Error ? result.reason.message : "request failed"}`);
    });
    found = vacancies.length;
    const companiesToEnrich: { id: string; website: string }[] = [];
    for (const vacancy of vacancies) {
      if (!vacancy.company.trim() || !vacancy.title.trim() || !vacancy.url.trim()) continue;
      const internship = Boolean(vacancy.internship) || looksLikeInternship(vacancy.title);
      if (/internships$/i.test(vacancy.sourceName) && !vacancy.sourceName.startsWith("MyJobMag") && !internship) continue;
      const description = htmlToText(vacancy.descriptionHtml || "");
      const combined = `${vacancy.title}\n${vacancy.location}\n${vacancy.category}\n${description}`;
      const country = inferCountry(vacancy.location) || inferCountry(description.slice(0, 400));
      const headline = inferIndustry(`${vacancy.industryHint ?? ""} ${vacancy.category} ${vacancy.title}`, industries);
      const industry = headline !== "Other" ? headline : inferIndustry(description.slice(0, 500), industries);
      const category = internship
        ? "Internship"
        : categories.find((item) => `${vacancy.category} ${vacancy.title}`.toLowerCase().includes(item.toLowerCase())) || vacancy.category.slice(0, 80) || "Other";
      if (internship) {
        const local = Boolean(country) && filters.countries.includes(country);
        const remote = filters.remote && /\bremote\b|\bworldwide\b|\banywhere\b/i.test(vacancy.location) && openToAfrica(vacancy.location);
        if (!local && !remote) continue;
        if (filters.industries.length && !filters.industries.includes(industry)) continue;
      } else if (!matchesFilters({ country, industry, category, location: vacancy.location }, filters)) continue;
      if (duplicateJob({ sourceUrl: vacancy.url, reference: extractReference(description), companyName: vacancy.company, title: vacancy.title, country })) {
        duplicates += 1;
        continue;
      }
      const emails = extractEmails(vacancy.descriptionHtml || description);
      const phones = extractPhones(vacancy.descriptionHtml || "");
      const linkedin = extractLinkedIn(vacancy.descriptionHtml || "");
      const website = extractCompanyWebsite(vacancy.descriptionHtml || "", vacancy.url);
      const emailPick = pickEmails(emails, website);
      let company = findCompanyByName(vacancy.company);
      if (!company) {
        const id = createCompany({
          name: vacancy.company,
          source: "discovered",
          industry,
          country,
          city: inferCity(vacancy.location, country),
          website,
          careers_page: null,
          hr_email: emailPick.hr,
          recruitment_email: emailPick.recruitment,
          general_email: emailPick.general,
          phone: phones[0] ?? null,
          linkedin_url: linkedin,
          description: null,
          contact_status: emailPick.status === "unavailable" && !phones[0] ? "unavailable" : emailPick.status === "verified" ? "verified" : phones[0] || emails.length ? "unverified" : "unavailable",
          email_status: emailPick.status,
          email_source: emails.length ? "advertisement" : null,
          discovered_at: new Date().toISOString().slice(0, 19).replace("T", " "),
          last_verified_at: emails.length ? new Date().toISOString().slice(0, 19).replace("T", " ") : null,
        });
        company = findCompanyByName(vacancy.company);
        if (website && company && emailPick.status !== "verified" && companiesToEnrich.length < 5) {
          companiesToEnrich.push({ id, website });
        }
      }
      if (!company) continue;
      const salary = parseSalary(vacancy.salaryText);
      const requirements = sectionAfter(description, ["requirements", "what you will need", "what you'll need", "your profile"]);
      const qualifications = sectionAfter(description, ["qualifications", "education"]);
      try {
        createJob({
          company_id: company.id,
          posted_by: null,
          title: vacancy.title.slice(0, 180),
          description: description || "The source listing did not include a description.",
          requirements: requirements || null,
          qualifications: qualifications || null,
          experience: vacancy.level || extractYears(description),
          location: vacancy.location || country || null,
          city: inferCity(vacancy.location, country) || null,
          country: country || null,
          salary_text: vacancy.salaryText.trim() || null,
          salary_min: salary.min,
          salary_max: salary.max,
          currency: salary.currency,
          employment_type: internship ? "Internship" : inferEmployment(`${vacancy.employment} ${vacancy.title} ${vacancy.location}`),
          experience_level: internship ? "Internship" : inferLevel(`${vacancy.level} ${vacancy.title}`),
          industry,
          category,
          deadline: vacancy.deadline || extractDeadline(description),
          source_posted_at: vacancy.postedAt || null,
          source_url: vacancy.url.slice(0, 500),
          reference_code: extractReference(description),
          origin: "discovery",
          source_name: vacancy.sourceName,
          status: "pending",
        });
        created += 1;
      } catch {
        duplicates += 1;
        continue;
      }
      try {
        const { proposeToCompany } = await import("./region");
        if (company.country && HIRING_COUNTRIES.includes(company.country as (typeof HIRING_COUNTRIES)[number])) {
          await proposeToCompany(company.id, vacancy.title);
        }
      } catch (error) {
        errors.push(`Company proposal: ${error instanceof Error ? error.message : "skipped"}`);
      }
    }

    for (const target of companiesToEnrich) {
      try {
        const extra = await enrichCompany(target.website);
        if (!extra) continue;
        const company = (await import("./repo")).getCompany(target.id);
        if (!company) continue;
        const merged = [...new Set([...extractEmails([company.hr_email, company.recruitment_email, company.general_email].filter(Boolean).join(" ")), ...extra.emails])];
        const emailPick = pickEmails(merged, company.website || target.website);
        const phone = company.phone || extra.phones[0] || null;
        const verified = emailPick.status === "verified";
        updateCompany(company.id, {
          hr_email: company.hr_email || emailPick.hr,
          recruitment_email: company.recruitment_email || emailPick.recruitment,
          general_email: company.general_email || emailPick.general,
          phone,
          linkedin_url: company.linkedin_url || extra.linkedin,
          email_status: emailPick.status,
          email_source: extra.emails.length ? "company_website" : company.email_source,
          contact_status: verified ? "verified" : emailPick.status === "unverified" || phone ? "unverified" : "unavailable",
          last_verified_at: new Date().toISOString().slice(0, 19).replace("T", " "),
        });
        enriched += 1;
      } catch (error) {
        errors.push(`Contact lookup: ${error instanceof Error ? error.message : "skipped"}`);
      }
    }

    if (created > 0) {
      try {
        await Promise.all(
          adminIds().map((admin) =>
            notify({
              userId: admin.id,
              title: "New vacancies awaiting review",
              body: `${created} discovered ${created === 1 ? "vacancy is" : "vacancies are"} in the approval queue.`,
              href: "/admin/approvals",
            }),
          ),
        );
      } catch (error) {
        errors.push(`Admin notice: ${error instanceof Error ? error.message : "skipped"}`);
      }
    }
    const status = created === 0 && errors.length && found === 0 ? "failed" : "completed";
    if (options.trigger === "scheduled") rememberScheduledRun(status === "failed");
    finishRun(runId, { status, found, created, duplicates, enriched, error: errors.slice(0, 6).join(" | ") });
    return { skipped: false as const, found, created, duplicates, enriched, errors };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Discovery failed";
    if (options.trigger === "scheduled") rememberScheduledRun(true);
    finishRun(runId, { status: "failed", found, created, duplicates, enriched, error: message });
    return { skipped: false as const, found, created, duplicates, enriched, errors: [message] };
  } finally {
    if (running.token === token) running.current = false;
  }
}

export async function discoveryTick() {
  try {
    const { expireDueJobs, adminIds: admins } = await import("./repo");
    const due = expireDueJobs();
    for (const job of due.expired) {
      const recipients = job.posted_by ? [{ id: job.posted_by }] : admins();
      for (const person of recipients) {
        await notify({
          userId: person.id,
          title: "Vacancy expired",
          body: `${job.title} passed its advertised closing date and was flagged as expired.`,
          href: `/admin/jobs/${job.id}`,
        });
      }
    }
    for (const job of due.expiring) {
      const recipients = job.posted_by ? [{ id: job.posted_by }] : admins();
      for (const person of recipients) {
        await notify({
          userId: person.id,
          title: "Vacancy closing soon",
          body: `${job.title} closes on ${job.deadline}.`,
          href: `/admin/jobs/${job.id}`,
        });
      }
    }
  } catch (error) {
    console.error("Vacancy expiry check", error);
  }
  const settings = discoverySettings();
  if (!settings.running) return;
  const interval = Math.max(15, settings.intervalMinutes || 60);
  if (settings.lastScheduledAt) {
    const dueAt = Date.parse(settings.lastScheduledAt) + interval * 60_000;
    if (Number.isFinite(dueAt) && Date.now() < dueAt) return;
  }
  await runDiscovery({ trigger: "scheduled" });
}
