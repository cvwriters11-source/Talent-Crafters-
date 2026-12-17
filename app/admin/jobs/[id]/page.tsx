import Link from "next/link";
import { notFound } from "next/navigation";
import { Dash } from "@/components/Dash";
import { Flash } from "@/components/Flash";
import { JobFields } from "@/components/JobFields";
import { SubmitButton } from "@/components/SubmitButton";
import { editJobAction, moderateJobAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { STATUS_LABELS } from "@/lib/constants";
import { getCompany, getJob, listCategories, listIndustries } from "@/lib/repo";

export const dynamic = "force-dynamic";

export default async function AdminJob({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ notice?: string; error?: string; from?: string }> }) {
  const user = await requireUser(["admin", "super_admin"]);
  const job = getJob((await params).id);
  const query = await searchParams;
  if (!job) notFound();
  const company = getCompany(job.company_id);
  const fromQueue = query.from === "approvals";
  const returnTo = fromQueue ? <input type="hidden" name="returnTo" value="/admin/approvals" /> : null;
  const decide = (decision: string, label: string, className: string) => (
    <form action={moderateJobAction}>
      <input type="hidden" name="jobId" value={job.id} />
      {returnTo}
      <button className={className} name="decision" value={decision}>{label}</button>
    </form>
  );
  return (
    <Dash role={user.role} name={user.display_name || user.email} userId={user.id} title="Review vacancy" path={fromQueue ? "/admin/approvals" : "/admin/jobs"}>
      <Flash notice={query.notice} error={query.error} />
      <p style={{ marginBottom: "0.8rem" }}>
        <Link href={fromQueue ? "/admin/approvals" : "/admin/jobs"}>← Back to {fromQueue ? "the approval queue" : "all vacancies"}</Link>
      </p>
      <div className="card review-summary">
        <div>
          <h2 style={{ margin: 0 }}>{job.title}</h2>
          <p className="muted">{job.company_name} · {[job.city, job.country].filter(Boolean).join(", ") || job.location || "Location not given"}</p>
          <p style={{ marginTop: "0.4rem" }}>
            <span className={`pill ${job.status}`}>{STATUS_LABELS[job.status] || job.status}</span>
            {job.source_url ? <> · <a href={job.source_url} target="_blank" rel="noopener noreferrer">Open the original advertisement</a></> : null}
          </p>
          {job.status === "rejected" && job.rejection_reason ? <p className="muted" style={{ marginTop: "0.3rem" }}>Rejected because: {job.rejection_reason}</p> : null}
        </div>
        <div className="review-actions">
          {job.status !== "published" ? decide("publish", "Publish", "btn small") : decide("unpublish", "Unpublish", "btn small ghost")}
          {job.status === "pending" ? decide("approve", "Approve only", "btn small ghost") : null}
          {decide("archive", "Archive", "btn small ghost")}
          {decide("expire", "Mark expired", "btn small ghost")}
          {decide("delete", "Delete duplicate", "btn small danger")}
        </div>
      </div>
      <form action={moderateJobAction} className="card" style={{ margin: "0.8rem 0", display: "flex", gap: "0.5rem", alignItems: "center" }}>
        <input type="hidden" name="jobId" value={job.id} />
        {returnTo}
        <input name="reason" placeholder="Reason if you reject this vacancy (optional)" />
        <button className="btn small danger" name="decision" value="reject">Reject</button>
      </form>
      <form action={editJobAction} className="card" style={{ display: "grid", gap: "0.8rem" }}>
        <input type="hidden" name="jobId" value={job.id} />
        <h3>Edit details</h3>
        {company?.source === "discovered" && (
          <div className="field-row">
            <label>Company<input name="companyName" defaultValue={company.name} /></label>
            <label>Website<input name="website" defaultValue={company.website || ""} /></label>
            <label>Careers page<input name="careers" defaultValue={company.careers_page || ""} /></label>
            <label>Recruitment email<input name="recruitmentEmail" defaultValue={company.recruitment_email || ""} /></label>
            <label>HR email<input name="hrEmail" defaultValue={company.hr_email || ""} /></label>
            <label>General email<input name="generalEmail" defaultValue={company.general_email || ""} /></label>
            <label>Phone<input name="phone" defaultValue={company.phone || ""} /></label>
            <label>LinkedIn<input name="linkedin" defaultValue={company.linkedin_url || ""} /></label>
            <label>Email status
              <select name="emailStatus" defaultValue={company.email_status}>
                <option value="verified">Verified company domain</option>
                <option value="unverified">Unverified</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </label>
            <label>Contact status
              <select name="contactStatus" defaultValue={company.contact_status}>
                <option value="verified">Verified</option>
                <option value="unverified">Unverified</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </label>
          </div>
        )}
        <label>Original URL<input name="sourceUrl" defaultValue={job.source_url || ""} /></label>
        <JobFields job={job} industries={listIndustries()} categories={listCategories()} />
        <SubmitButton>Save edits</SubmitButton>
      </form>
    </Dash>
  );
}
