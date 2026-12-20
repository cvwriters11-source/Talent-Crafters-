import Link from "next/link";
import { redirect } from "next/navigation";
import { Dash } from "@/components/Dash";
import { DashIcon } from "@/components/DashIcon";
import { Flash } from "@/components/Flash";
import { SelectAll } from "@/components/SelectAll";
import { bulkModerateJobsAction, moderateJobAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { COUNTRIES } from "@/lib/constants";
import { listIndustries, searchJobs } from "@/lib/repo";

export const dynamic = "force-dynamic";

type Query = { q?: string; origin?: string; country?: string; industry?: string; page?: string; notice?: string };

function queueUrl(query: Query, page?: number) {
  const params = new URLSearchParams();
  for (const key of ["q", "origin", "country", "industry"] as const) {
    if (query[key]) params.set(key, query[key] as string);
  }
  if (page && page > 1) params.set("page", String(page));
  const search = params.toString();
  return `/admin/approvals${search ? `?${search}` : ""}`;
}

function snippet(text: string, length: number) {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > length ? `${flat.slice(0, length).trimEnd()}…` : flat;
}

export default async function ApprovalsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await requireUser(["admin", "super_admin"]);
  const query = await searchParams;
  const page = Math.max(1, Number(query.page || 1));
  const result = searchJobs({ q: query.q, status: "pending", origin: query.origin, country: query.country, industry: query.industry, page, pageSize: 20 }, false);
  if (result.rows.length === 0 && page > 1) {
    const first = queueUrl(query);
    redirect(query.notice ? `${first}${first.includes("?") ? "&" : "?"}notice=${encodeURIComponent(query.notice)}` : first);
  }
  const industries = listIndustries();
  const here = queueUrl(query, page);
  const today = new Date().toISOString().slice(0, 10);
  const filtered = Boolean(query.q || query.origin || query.country || query.industry);

  return (
    <Dash role={user.role} name={user.display_name || user.email} userId={user.id} title="Approve vacancies" path="/admin/approvals">
      <Flash notice={query.notice} />
      <p className="muted" style={{ marginBottom: "1rem" }}>
        Discovery adds new vacancies here every hour. Nothing appears on the public jobs page until it is published here. Read each vacancy, then publish it or reject it. Tick several to decide them together.
      </p>

      <form className="filters" action="/admin/approvals">
        <label>Search<input name="q" defaultValue={query.q || ""} placeholder="Title, company or keyword" /></label>
        <label>Origin
          <select name="origin" defaultValue={query.origin || ""}>
            <option value="">All sources</option>
            <option value="discovery">AI discovery</option>
            <option value="recruiter">Posted by recruiters</option>
          </select>
        </label>
        <label>Country
          <select name="country" defaultValue={query.country || ""}>
            <option value="">Any country</option>
            {COUNTRIES.map((country) => <option key={country}>{country}</option>)}
          </select>
        </label>
        <label>Industry
          <select name="industry" defaultValue={query.industry || ""}>
            <option value="">Any industry</option>
            {industries.map((item) => <option key={item.id}>{item.name}</option>)}
          </select>
        </label>
        <button className="btn">Filter</button>
      </form>

      <form id="bulk-approve" action={bulkModerateJobsAction} className="bulk-bar">
        <input type="hidden" name="returnTo" value={here} />
        <SelectAll form="bulk-approve" />
        <span className="bulk-count">{result.total} waiting{filtered ? " (filtered)" : ""}</span>
        <div className="bulk-actions">
          <input name="reason" placeholder="Reason for rejecting (optional)" aria-label="Reason for rejecting selected vacancies" />
          <button className="btn small ghost" name="decision" value="reject">Reject selected</button>
          <button className="btn small" name="decision" value="publish">Publish selected</button>
        </div>
      </form>

      {result.rows.length === 0 ? (
        <div className="card empty-state">
          <DashIcon name="jobs" size={28} />
          <h3 style={{ marginTop: "0.5rem" }}>{filtered ? "No pending vacancies match these filters" : "All caught up"}</h3>
          <p>{filtered ? <Link href="/admin/approvals">Clear the filters</Link> : "New vacancies from discovery and recruiters will appear here."}</p>
        </div>
      ) : (
        <div className="review-list">
          {result.rows.map((job) => {
            const closed = Boolean(job.deadline && job.deadline < today);
            const place = [job.city, job.country].filter(Boolean).join(", ") || job.location || "Location not given";
            return (
              <article key={job.id} className="review-card">
                <input className="review-check" type="checkbox" name="jobIds" value={job.id} form="bulk-approve" aria-label={`Select ${job.title}`} />
                <div className="review-body">
                  <div className="review-head">
                    <div>
                      <h3><Link href={`/admin/jobs/${job.id}?from=approvals`}>{job.title}</Link></h3>
                      <p className="review-company">{job.company_name}</p>
                    </div>
                    <span className={`origin-tag ${job.origin}`}>{job.origin === "discovery" ? `Discovered · ${job.source_name || "web"}` : "Recruiter"}</span>
                  </div>
                  <ul className="review-facts">
                    <li>{place}</li>
                    {job.employment_type ? <li>{job.employment_type}</li> : null}
                    {job.industry ? <li>{job.industry}</li> : null}
                    <li>{job.salary_text || "Salary not advertised"}</li>
                    <li className={closed ? "late" : ""}>{job.deadline ? `${closed ? "Closed" : "Closes"} ${job.deadline}` : "No closing date"}</li>
                    <li>Posted {(job.source_posted_at || job.created_at).slice(0, 10)}</li>
                  </ul>
                  <p className="review-snippet">{snippet(job.description, 240)}</p>
                  {job.description.length > 240 || job.requirements ? (
                    <details className="review-more">
                      <summary>Read the full vacancy</summary>
                      <div className="review-text">
                        <p>{job.description}</p>
                        {job.requirements ? <><h4>Requirements</h4><p>{job.requirements}</p></> : null}
                        {job.qualifications ? <><h4>Qualifications</h4><p>{job.qualifications}</p></> : null}
                      </div>
                    </details>
                  ) : null}
                  <div className="review-actions">
                    <form action={moderateJobAction}>
                      <input type="hidden" name="jobId" value={job.id} />
                      <input type="hidden" name="returnTo" value={here} />
                      <button className="btn small" name="decision" value="publish">Publish</button>
                    </form>
                    <details className="reject-box">
                      <summary className="btn small ghost">Reject</summary>
                      <form action={moderateJobAction}>
                        <input type="hidden" name="jobId" value={job.id} />
                        <input type="hidden" name="returnTo" value={here} />
                        <input name="reason" placeholder="Reason (optional)" aria-label="Reason for rejecting" />
                        <button className="btn small danger" name="decision" value="reject">Confirm reject</button>
                      </form>
                    </details>
                    <Link className="review-link" href={`/admin/jobs/${job.id}?from=approvals`}>Edit details</Link>
                    {job.source_url ? <a className="review-link" href={job.source_url} target="_blank" rel="noopener noreferrer">Original advert</a> : null}
                    {closed ? <span className="late-note">The closing date has passed. Consider rejecting.</span> : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {result.pages > 1 ? (
        <nav className="pager" aria-label="Pages">
          {page > 1 ? <Link href={queueUrl(query, page - 1)}>Previous</Link> : <span />}
          <span>Page {page} of {result.pages}</span>
          {page < result.pages ? <Link href={queueUrl(query, page + 1)}>Next</Link> : <span />}
        </nav>
      ) : null}
    </Dash>
  );
}
