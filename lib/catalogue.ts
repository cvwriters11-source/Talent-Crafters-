import { cache } from "react";
import { featuredEmployers, getJob, searchJobs, type JobFilters, type JobRow } from "./repo";

export type PublicEmployer = {
  id: string;
  name: string;
  industry: string | null;
  city: string | null;
  country: string | null;
  vacancy_count: number;
};

export const LIVE_SITE = "https://talentcrafters.co.za";

export function usesLiveCatalogue() {
  return Boolean(process.env.VERCEL);
}

export function publicJob(job: JobRow): JobRow {
  return {
    id: job.id,
    company_id: job.company_id,
    posted_by: null,
    title: job.title,
    description: job.description,
    requirements: job.requirements,
    qualifications: job.qualifications,
    experience: job.experience,
    location: job.location,
    city: job.city,
    country: job.country,
    salary_text: job.salary_text,
    salary_min: job.salary_min,
    salary_max: job.salary_max,
    currency: job.currency,
    employment_type: job.employment_type,
    experience_level: job.experience_level,
    industry: job.industry,
    category: job.category,
    deadline: job.deadline,
    source_url: null,
    reference_code: job.reference_code,
    origin: job.origin,
    source_name: job.source_name,
    status: "published",
    rejection_reason: null,
    created_at: job.created_at,
    updated_at: job.updated_at,
    published_at: job.published_at,
    source_posted_at: job.source_posted_at ?? null,
    expired_at: job.expired_at,
    company_name: job.company_name,
    company_website: job.company_website ?? null,
  };
}

function emptySearch(filters: JobFilters) {
  const page = Math.max(1, filters.page ?? 1);
  return { rows: [] as JobRow[], total: 0, page, pages: 1 };
}

function filtersToQuery(filters: JobFilters) {
  const query = new URLSearchParams();
  const entries: Array<[string, string | number | undefined]> = [
    ["q", filters.q],
    ["company", filters.company],
    ["country", filters.country],
    ["city", filters.city],
    ["industry", filters.industry],
    ["category", filters.category],
    ["salary", filters.salary],
    ["employment", filters.employment],
    ["level", filters.level],
    ["page", filters.page],
    ["pageSize", filters.pageSize],
  ];
  for (const [key, value] of entries) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  return query;
}

export async function catalogueSearch(filters: JobFilters) {
  if (!usesLiveCatalogue()) return searchJobs(filters, true);
  try {
    const response = await fetch(`${LIVE_SITE}/api/jobs?${filtersToQuery(filters)}`, { cache: "no-store" });
    if (!response.ok) return emptySearch(filters);
    const data = await response.json() as { rows?: JobRow[]; total?: number; page?: number; pages?: number };
    return {
      rows: Array.isArray(data.rows) ? data.rows : [],
      total: Number(data.total) || 0,
      page: Number(data.page) || 1,
      pages: Math.max(1, Number(data.pages) || 1),
    };
  } catch {
    return emptySearch(filters);
  }
}

export async function catalogueEmployers(): Promise<PublicEmployer[]> {
  if (!usesLiveCatalogue()) {
    return featuredEmployers().map((company) => ({
      id: company.id,
      name: company.name,
      industry: company.industry,
      city: company.city,
      country: company.country,
      vacancy_count: Number((company as { vacancy_count?: number }).vacancy_count) || 0,
    }));
  }
  try {
    const response = await fetch(`${LIVE_SITE}/api/employers`, { cache: "no-store" });
    if (!response.ok) return [];
    const data = await response.json() as { rows?: PublicEmployer[] };
    return Array.isArray(data.rows) ? data.rows : [];
  } catch {
    return [];
  }
}

export const catalogueJob = cache(async (id: string) => {
  if (!usesLiveCatalogue()) return getJob(id);
  const local = getJob(id);
  if (local && local.status !== "published") return local;
  try {
    const response = await fetch(`${LIVE_SITE}/api/jobs/${encodeURIComponent(id)}`, { cache: "no-store" });
    if (!response.ok) return null;
    return await response.json() as JobRow;
  } catch {
    return null;
  }
});
