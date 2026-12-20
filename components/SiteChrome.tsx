import Link from "next/link";
import { Logo } from "@/components/Logo";
import { logoutAction } from "@/lib/actions";
import { getCurrentUser, homeForRole } from "@/lib/auth";
import { telHref, whatsappDigits } from "@/lib/phone";
import { content } from "@/lib/repo";

export async function SiteHeader() {
  const user = await getCurrentUser();
  const copy = content();
  const whatsapp = whatsappDigits(copy.whatsapp);
  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label="Talent Crafters home">
        <Logo />
      </Link>
      <input id="nav-toggle" className="nav-toggle" type="checkbox" />
      <div className="header-actions">
        {whatsapp ? (
          <a className="whatsapp-btn" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.24 8.24Zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48a.92.92 0 0 0-.67.31c-.23.25-.87.85-.87 2.08 0 1.22.89 2.4 1.02 2.57.12.16 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z" />
            </svg>
            <span>WhatsApp</span>
          </a>
        ) : null}
        <label className="nav-button" htmlFor="nav-toggle">Menu</label>
      </div>
      <nav className="nav">
        <Link href="/jobs">Jobs</Link>
        <Link href="/interview-coaching">Interview coaching</Link>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/register/employer">Employers</Link>
        {user ? (
          <>
            <Link href={homeForRole(user.role)}>Dashboard</Link>
            <form action={logoutAction}><button className="btn small ghost">Sign out</button></form>
          </>
        ) : (
          <>
            <Link href="/login">Sign in</Link>
            <Link className="btn small" href="/register/candidate">Register</Link>
          </>
        )}
      </nav>
      <span className="sr-only">{copy.email}</span>
    </header>
  );
}

export async function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}

export function SiteFooter() {
  const copy = content();
  const whatsapp = whatsappDigits(copy.whatsapp);
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <h3>Talent Crafters Recruitment</h3>
          <p>A recruitment desk for candidates, employers, and the administrators who approve every public vacancy.</p>
        </div>
        <div>
          <h3>Visit</h3>
          <p>{copy.address}</p>
          <p style={{ marginTop: "0.6rem" }}><a href={`mailto:${copy.email}`}>{copy.email}</a></p>
          <p><a href={`tel:${telHref(copy.phone)}`}>{copy.phone}</a></p>
        </div>
        <div>
          <h3>Explore</h3>
          <p><Link href="/jobs">Open vacancies</Link></p>
          <p><Link href="/interview-coaching">Interview coaching</Link></p>
          <p><Link href="/about">About the practice</Link></p>
          <p><Link href="/privacy">Privacy</Link></p>
          <p><Link href="/terms">Terms</Link></p>
        </div>
        <div>
          <h3>Connect</h3>
          <p><a href={copy.linkedin}>LinkedIn</a></p>
          <p><a href={copy.facebook}>Facebook</a></p>
          <p><a href={copy.instagram}>Instagram</a></p>
          <p><a href={copy.x}>X</a></p>
          <p><a href={`https://wa.me/${whatsapp}`}>WhatsApp</a></p>
        </div>
      </div>
      <div className="legal">
        <span>© {new Date().getFullYear()} Talent Crafters Recruitment</span>
        <span>Vacancies are published only after administrator approval.</span>
      </div>
    </footer>
  );
}
