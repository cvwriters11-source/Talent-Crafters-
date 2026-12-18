import Link from "next/link";
import { Dash } from "@/components/Dash";
import { DashIcon } from "@/components/DashIcon";
import { Flash } from "@/components/Flash";
import { requireUser } from "@/lib/auth";
import { applicationsByStatus, companiesWithEmail, countCompaniesWithEmail, jobsByIndustry, platformStats } from "@/lib/repo";
import { HIRING_COUNTRIES, STATUS_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

function proposalLabel(status: string | null | undefined) {
  if (status === "sent") return { text: "Emailed", tone: "sent" };
  if (status === "not_configured") return { text: "Waiting for email setup", tone: "waiting" };
  return { text: status || "Not sent yet", tone: "" };
}

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await requireUser(["admin", "super_admin"]);
  const query = await searchParams;
  const stats = platformStats();
  const industries = jobsByIndustry();
  const statuses = applicationsByStatus();
  const maxIndustry = Math.max(1, ...industries.map((item) => item.count));
  const totalApplications = statuses.reduce((sum, item) => sum + item.count, 0);
  const recent = companiesWithEmail(HIRING_COUNTRIES);
  const kpis = [
    { label: "Active vacancies", value: stats.activeVacancies, icon: "jobs", href: "/admin/jobs?status=published" },
    { label: "Pending approvals", value: stats.pendingJobs, icon: "alert", href: "/admin/approvals", warn: stats.pendingJobs > 0 },
    { label: "Applications", value: stats.applications, icon: "applications", href: "/admin/applications" },
    { label: "Candidates", value: stats.candidates, icon: "candidates", href: "/admin/candidates" },
    { label: "Recruiters", value: stats.recruiters, icon: "recruiters", href: "/admin/recruiters" },
    { label: "Companies with email", value: countCompaniesWithEmail(HIRING_COUNTRIES), icon: "companies", href: "/admin/companies" },
    { label: "Discovered jobs", value: stats.discovered, icon: "discovery", href: "/admin/discovery" },
    { label: "Published jobs", value: stats.published, icon: "overview", href: "/admin/jobs?status=published" },
  ];
  return (
    <Dash role={user.role} name={user.display_name || user.email} userId={user.id} title="Platform overview" path="/admin">
      <Flash error={query.error} />
      <div className="kpis">
        {kpis.map((kpi) => (
          <Link key={kpi.label} href={kpi.href} className={`kpi${kpi.warn ? " warn" : ""}`}>
            <span className="kpi-top">
              <span className="kpi-icon"><DashIcon name={kpi.icon} /></span>
              <span className="kpi-hint">View <DashIcon name="arrow" size={14} /></span>
            </span>
            <b>{kpi.value.toLocaleString()}</b>
            <span>{kpi.label}</span>
          </Link>
        ))}
      </div>

      {stats.pendingUsers > 0 ? (
        <div className="attention" role="status">
          <DashIcon name="alert" size={20} />
          <span>{stats.pendingUsers} {stats.pendingUsers === 1 ? "account is" : "accounts are"} waiting for approval.</span>
          <Link href="/admin/candidates">Review accounts</Link>
        </div>
      ) : null}

      <div className="quick">
        <Link className="primary" href="/admin/discovery"><DashIcon name="discovery" /> Run job discovery</Link>
        <Link href="/admin/approvals"><DashIcon name="approve" /> Approve vacancies{stats.pendingJobs ? ` (${stats.pendingJobs})` : ""}</Link>
        <Link href="/admin/applications"><DashIcon name="applications" /> Applications</Link>
        <Link href="/admin/content"><DashIcon name="content" /> Edit website content</Link>
      </div>

      <div className="panel-grid">
        <article className="card">
          <div className="panel-head">
            <h3>Published jobs by industry</h3>
            <Link href="/admin/industries">Industries</Link>
          </div>
          {industries.map((item) => (
            <div key={item.industry} className="meter">
              <span>{item.industry}</span>
              <b>{item.count}</b>
              <div className="bar"><span style={{ width: `${(item.count / maxIndustry) * 100}%` }} /></div>
            </div>
          ))}
          {industries.length === 0 && <p className="empty-state">Analytics appear after vacancies are published.</p>}
        </article>
        <article className="card">
          <div className="panel-head">
            <h3>Applications by status</h3>
            <Link href="/admin/applications">View all</Link>
          </div>
          {statuses.map((item) => (
            <div key={item.status} className="meter">
              <span><span className={`pill ${item.status}`}>{STATUS_LABELS[item.status] || item.status}</span></span>
              <b>{item.count}</b>
              <div className="bar"><span style={{ width: `${(item.count / Math.max(1, totalApplications)) * 100}%` }} /></div>
            </div>
          ))}
          {statuses.length === 0 && <p className="empty-state">No applications yet.</p>}
        </article>
      </div>

      <div className="section-title">
        <h2>Companies with an email address</h2>
        <Link href="/admin/companies">All companies</Link>
      </div>
      <p className="muted" style={{ marginBottom: "0.8rem" }}>Job discovery searches across Africa. Recruitment proposals and automatic applications are limited to {HIRING_COUNTRIES.join(", ")}. Each company email receives one recruitment proposal. When you publish a vacancy in these countries, every registered candidate is applied for it.</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Company</th><th>Country</th><th>Email for candidates</th><th>Proposal</th></tr></thead>
          <tbody>
            {recent.map((company) => {
              const proposal = proposalLabel(company.proposal_status);
              return (
                <tr key={company.id}>
                  <td><Link href={`/admin/companies/${company.id}`}>{company.name}</Link></td>
                  <td>{company.country || "—"}</td>
                  <td>{company.contact_email}</td>
                  <td><span className={`status-dot ${proposal.tone}`} />{proposal.text}</td>
                </tr>
              );
            })}
            {recent.length === 0 && <tr><td colSpan={4} className="empty-state">No company in these countries has a published email address yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </Dash>
  );
}
