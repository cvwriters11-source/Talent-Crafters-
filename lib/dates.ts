export function formatJobDate(value: string | null | undefined) {
  if (!value) return "";
  const parsed = new Date(value.includes("T") || value.includes(" ") ? value.replace(" ", "T") + (value.includes("Z") ? "" : "Z") : `${value.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return value.slice(0, 10);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Johannesburg" }).format(parsed);
}

export function jobPostedDate(job: { source_posted_at?: string | null; published_at?: string | null; created_at?: string | null }) {
  return formatJobDate(job.source_posted_at || job.published_at || job.created_at);
}
