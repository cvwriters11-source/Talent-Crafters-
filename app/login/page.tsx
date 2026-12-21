import type { Metadata } from "next";
import Link from "next/link";
import { Flash } from "@/components/Flash";
import { PublicShell } from "@/components/SiteChrome";
import { PasswordInput } from "@/components/PasswordInput";
import { SubmitButton } from "@/components/SubmitButton";
import { loginAction } from "@/lib/actions";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string; intent?: string }> }) {
  const query = await searchParams;
  const next = query.next && query.next.startsWith("/") && !query.next.startsWith("//") && !query.next.includes("\\") ? query.next : "";
  const applying = query.intent === "apply" || next.startsWith("/jobs/");
  const googleHref = `/api/auth/google?${new URLSearchParams({ ...(next ? { next } : {}), ...(applying ? { intent: "apply" } : {}) }).toString()}`;
  const phoneSignup = `/register/phone${next ? `?next=${encodeURIComponent(next)}` : ""}`;
  return (
    <PublicShell>
      <section className="wrap" style={{ maxWidth: 720, margin: "0 auto" }}>
        <p className="kicker">Account</p>
        <h1 style={{ fontSize: "3.2rem", marginBottom: "1rem" }}>{applying ? "Sign in to apply" : "Sign in"}</h1>
        <p className="muted" style={{ marginBottom: "1rem" }}>
          {applying
            ? "Read the vacancy first. To apply, sign in or create an account with Google, or with your phone number and password."
            : "Use Google, or your phone number and password. Existing accounts can also sign in with email."}
        </p>
        <Flash error={query.error} />
        <div className="card" style={{ display: "grid", gap: "0.8rem", marginBottom: "1rem" }}>
          <a className="btn" href={googleHref} style={{ width: "100%" }}>Continue with Google</a>
        </div>
        <form action={loginAction} className="card" style={{ display: "grid", gap: "0.8rem" }}>
          <input type="hidden" name="next" value={next} />
          <input type="hidden" name="intent" value={applying ? "apply" : ""} />
          <label>Phone number or email<input name="login" type="text" required autoComplete="username" /></label>
          <label>Password<PasswordInput name="password" required autoComplete="current-password" /></label>
          <SubmitButton>Sign in</SubmitButton>
        </form>
        <p style={{ marginTop: "1rem" }}>New candidate? <Link href={phoneSignup}>Sign up with a phone number</Link></p>
        <p>Need the full candidate profile? <Link href="/register/candidate">Register with email and CV</Link></p>
        <p>Hiring company? <Link href="/register/employer">Employer registration</Link></p>
      </section>
    </PublicShell>
  );
}
