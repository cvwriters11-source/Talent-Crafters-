import type { Metadata } from "next";
import Link from "next/link";
import { Flash } from "@/components/Flash";
import { PublicShell } from "@/components/SiteChrome";
import { PasswordInput } from "@/components/PasswordInput";
import { SubmitButton } from "@/components/SubmitButton";
import { registerPhoneAction } from "@/lib/actions";

export const metadata: Metadata = { title: "Sign up" };
export const dynamic = "force-dynamic";

export default async function PhoneRegisterPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const query = await searchParams;
  const next = query.next && query.next.startsWith("/") && !query.next.startsWith("//") && !query.next.includes("\\") ? query.next : "";
  const googleHref = `/api/auth/google?${new URLSearchParams({ ...(next ? { next } : {}), intent: "apply" }).toString()}`;
  const signIn = `/login?${new URLSearchParams({ ...(next ? { next } : {}), intent: "apply" }).toString()}`;
  return (
    <PublicShell>
      <section className="wrap" style={{ maxWidth: 720, margin: "0 auto" }}>
        <p className="kicker">Candidates</p>
        <h1 style={{ fontSize: "3.2rem", marginBottom: "1rem" }}>Sign up to apply</h1>
        <p className="muted" style={{ marginBottom: "1rem" }}>Create an account with Google, or with your phone number and password. You can then return to the vacancy.</p>
        <Flash error={query.error} />
        <div className="card" style={{ display: "grid", gap: "0.8rem", marginBottom: "1rem" }}>
          <a className="btn" href={googleHref} style={{ width: "100%" }}>Continue with Google</a>
        </div>
        <form action={registerPhoneAction} className="card" style={{ display: "grid", gap: "0.8rem" }}>
          <input type="hidden" name="next" value={next} />
          <div className="field-row">
            <label>Name<input name="firstName" required autoComplete="given-name" /></label>
            <label>Surname<input name="surname" required autoComplete="family-name" /></label>
          </div>
          <label>Phone number<input name="phone" required autoComplete="tel" /></label>
          <label>Password<PasswordInput name="password" required minLength={8} autoComplete="new-password" /></label>
          <p className="muted">Use at least 8 characters, with a letter and a number.</p>
          <label className="check-grid"><span><input type="checkbox" name="consent" value="yes" required /> I agree to the processing of my profile as described in the <Link href="/privacy">privacy notice</Link>. When a new job is published, Talent Crafters will send a WhatsApp message to this number from 061 128 3930. You can switch WhatsApp alerts off in your profile, or reply STOP.</span></label>
          <SubmitButton>Create account</SubmitButton>
        </form>
        <p style={{ marginTop: "1rem" }}>Already registered? <Link href={signIn}>Sign in</Link></p>
      </section>
    </PublicShell>
  );
}
