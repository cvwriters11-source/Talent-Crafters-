import Link from "next/link";
import { Dash } from "@/components/Dash";
import { Flash } from "@/components/Flash";
import { requireUser } from "@/lib/auth";
import { applicationsByStatus, companiesWithEmail, countCompaniesWithEmail, jobsByIndustry, platformStats } from "@/lib/repo";
import { HIRING_COUNTRIES, STATUS_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser(["admin", "super_admin"]);
  const query = await searchParams;
  const stats = platformStats();
  const industries = jobsByIndustry();
  const statuses = applicationsByStatus();
  const maxIndustry = Math.max(1, ...industries.map((item) => item.count));
  const recent = companiesWithEmail(HIRING_COUNTRIES);
  const cards = [
    ["Candidates", stats.candidates],
    ["Recruiters", stats.recruiters],
    ["Companies with email", countCompaniesWithEmail(HIRING_COUNTRIES)],
    ["Discovered jobs", stats.discovered],
    ["Published jobs", stats.published],
    ["Applications", stats.applications],
    ["Pending approvals", stats.pendingJobs],
    ["Active vacancies", stats.activeVacancies],
  ];
  return (
    <Dash role={user.role} name={user.display_name || user.email} userId={user.id} title="Platform overview" path="/admin">
      <Flash error={query.error} />
      <div className="stats">
        {cards.map(([label, value]) => <article key={label} className="stat"><b>{value}</b>{label}</article>)}
      </div>
      <p className="muted" style={{ marginTop: "0.6rem" }}>{stats.pendingUsers} accounts are waiting for approval.</p>
      <div className="grid-2" style={{ marginTop: "1.2rem" }}>
        <article className="card">
          <h3>Published jobs by industry</h3>
          {industries.map((item) => (
            <div key={item.industry} style={{ marginTop: "0.55rem" }}>
              <span>{item.industry} · {item.count}</span>
              <div className="bar"><span style={{ width: `${(item.count / maxIndustry) * 100}%` }} /></div>
            </div>
          ))}
          {industries.length === 0 && <p className="muted">Analytics appear after vacancies are published.</p>}
        </article>
        <article className="card">
          <h3>Applications</h3>
          {statuses.map((item) => <p key={item.status}>{STATUS_LABELS[item.status] || item.status}: {item.count}</p>)}
          <p style={{ marginTop: "0.8rem" }}><Link href="/admin/discovery">Open the discovery centre</Link></p>
        </article>
      </div>
      <h2 style={{ margin: "1.2rem 0 0.6rem" }}>Companies with an email address</h2>
      <p className="muted">Hiring search is limited to {HIRING_COUNTRIES.join(", ")}. Each company email receives one recruitment proposal. New jobs in these countries are applied for every registered candidate.</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Company</th><th>Country</th><th>Email for candidates</th><th>Proposal</th></tr></thead>
          <tbody>
            {recent.map((company) => (
              <tr key={company.id}>
                <td><Link href={`/admin/companies/${company.id}`}>{company.name}</Link></td>
                <td>{company.country || "—"}</td>
                <td>{company.contact_email}</td>
                <td>{company.proposal_status === "sent" ? "Emailed" : company.proposal_status === "not_configured" ? "Waiting for email setup" : company.proposal_status || "Not sent yet"}</td>
              </tr>
            ))}
            {recent.length === 0 && <tr><td colSpan={4}>No company in these countries has a published email address yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </Dash>
  );
}
