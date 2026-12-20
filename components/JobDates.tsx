import { formatJobDate, jobPostedDate } from "@/lib/dates";

export function JobDates({
  job,
}: {
  job: { source_posted_at?: string | null; published_at?: string | null; created_at?: string | null; deadline?: string | null };
}) {
  const posted = jobPostedDate(job);
  const closes = formatJobDate(job.deadline);
  return (
    <p className="muted job-dates">
      {posted ? `Posted ${posted}` : "Posted date not advertised"}
      {" · "}
      {closes ? `Closes ${closes}` : "Closing date not advertised"}
    </p>
  );
}
