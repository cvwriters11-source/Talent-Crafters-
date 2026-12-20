import Link from "next/link";
import { DashIcon } from "@/components/DashIcon";
import { Logo } from "@/components/Logo";
import { logoutAction } from "@/lib/actions";
import { pendingJobCount, unreadCount } from "@/lib/repo";

type NavItem = { href: string; label: string; icon: string };
type NavSection = { title?: string; items: NavItem[] };

const sections: Record<string, NavSection[]> = {
  candidate: [
    {
      items: [
        { href: "/candidate", label: "Overview", icon: "overview" },
        { href: "/candidate/jobs", label: "Available jobs", icon: "jobs" },
        { href: "/candidate/saved", label: "Saved jobs", icon: "saved" },
      ],
    },
    {
      title: "My applications",
      items: [
        { href: "/candidate/applications", label: "Applications", icon: "applications" },
        { href: "/candidate/interviews", label: "Interviews", icon: "interviews" },
      ],
    },
    {
      title: "Account",
      items: [
        { href: "/candidate/profile", label: "Profile", icon: "profile" },
        { href: "/candidate/cv", label: "CV", icon: "cv" },
        { href: "/candidate/notifications", label: "Notifications", icon: "notifications" },
        { href: "/candidate/settings", label: "Settings", icon: "settings" },
      ],
    },
  ],
  recruiter: [
    {
      items: [
        { href: "/recruiter", label: "Overview", icon: "overview" },
        { href: "/recruiter/jobs", label: "Vacancies", icon: "jobs" },
        { href: "/recruiter/jobs/new", label: "Post a vacancy", icon: "add" },
        { href: "/recruiter/applicants", label: "Applicants", icon: "applications" },
      ],
    },
    {
      title: "Account",
      items: [
        { href: "/recruiter/profile", label: "Company profile", icon: "companies" },
        { href: "/recruiter/notifications", label: "Notifications", icon: "notifications" },
        { href: "/recruiter/settings", label: "Settings", icon: "settings" },
      ],
    },
  ],
  admin: [
    {
      items: [
        { href: "/admin", label: "Overview", icon: "overview" },
        { href: "/admin/approvals", label: "Approvals", icon: "approve" },
        { href: "/admin/discovery", label: "AI Job Discovery", icon: "discovery" },
      ],
    },
    {
      title: "Recruitment",
      items: [
        { href: "/admin/jobs", label: "All vacancies", icon: "jobs" },
        { href: "/admin/applications", label: "Applications", icon: "applications" },
        { href: "/admin/candidates", label: "Candidates", icon: "candidates" },
        { href: "/admin/coaching", label: "Interview coaching", icon: "interviews" },
        { href: "/admin/recruiters", label: "Recruiters", icon: "recruiters" },
        { href: "/admin/companies", label: "Companies", icon: "companies" },
      ],
    },
    {
      title: "Website",
      items: [
        { href: "/admin/content", label: "Website content", icon: "content" },
        { href: "/admin/industries", label: "Industries", icon: "industries" },
      ],
    },
    {
      title: "System",
      items: [
        { href: "/admin/notifications", label: "Notifications", icon: "notifications" },
        { href: "/admin/messages", label: "Messages", icon: "messages" },
        { href: "/admin/settings", label: "Settings", icon: "settings" },
        { href: "/admin/audit", label: "Audit log", icon: "audit" },
      ],
    },
  ],
};

const roleLabels: Record<string, string> = {
  super_admin: "Super administrator",
  admin: "Administrator",
  candidate: "Candidate",
  recruiter: "Recruiter",
  employer: "Employer",
};

function initials(name: string) {
  const parts = name.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 2)).toUpperCase();
}

export function Dash({
  role,
  name,
  userId,
  title,
  path,
  children,
}: {
  role: string;
  name: string;
  userId: string;
  title: string;
  path: string;
  children: React.ReactNode;
}) {
  const group = role === "candidate" ? "candidate" : role === "admin" || role === "super_admin" ? "admin" : "recruiter";
  const unread = unreadCount(userId);
  const pending = group === "admin" ? pendingJobCount() : 0;
  return (
    <div className="dash">
      <aside className="side">
        <div className="side-head">
          <Link href="/" className="brand" aria-label="Talent Crafters home">
            <Logo tagline={false} />
          </Link>
          <input key={path} id="side-toggle" className="side-toggle" type="checkbox" />
          <label className="side-button" htmlFor="side-toggle">Menu</label>
          <div className="side-body">
            <nav className="side-nav" aria-label="Dashboard">
              {sections[group].map((section, index) => (
                <div className="side-section" key={section.title ?? index}>
                  {section.title ? <p className="side-title">{section.title}</p> : null}
                  {section.items.map((item) => (
                    <Link key={item.href} href={item.href} className={path === item.href ? "active" : ""} aria-current={path === item.href ? "page" : undefined}>
                      <DashIcon name={item.icon} />
                      <span>{item.label}</span>
                      {item.label === "Notifications" && unread > 0 ? <em className="side-count">{unread}</em> : null}
                      {item.href === "/admin/approvals" && pending > 0 ? <em className="side-count warn">{pending}</em> : null}
                    </Link>
                  ))}
                </div>
              ))}
            </nav>
            <div className="side-user">
              <span className="avatar" aria-hidden="true">{initials(name)}</span>
              <span className="side-user-text">
                <strong>{name}</strong>
                <small>{roleLabels[role] ?? role}</small>
              </span>
              <form action={logoutAction}>
                <button className="side-logout" aria-label="Sign out" title="Sign out">
                  <DashIcon name="logout" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </aside>
      <section className="dash-main">
        <div className="dash-top">
          <div>
            <p className="kicker">{group === "admin" ? "Administration" : group === "candidate" ? "Candidate" : "Employer desk"}</p>
            <h1>{title}</h1>
          </div>
          <Link href={`/${group}/notifications`} className="dash-bell" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
            <DashIcon name="notifications" size={20} />
            {unread > 0 ? <em>{unread}</em> : null}
          </Link>
        </div>
        {children}
      </section>
    </div>
  );
}
