import { Dash } from "@/components/Dash";
import { Flash } from "@/components/Flash";
import { PasswordInput } from "@/components/PasswordInput";
import { SubmitButton } from "@/components/SubmitButton";
import { passwordAction } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { whatsappCloudReady } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function AdminSettings({ searchParams }: { searchParams: Promise<{ notice?: string; error?: string }> }) {
  const user = await requireUser(["admin", "super_admin"]);
  const query = await searchParams;
  return (
    <Dash role={user.role} name={user.email} userId={user.id} title="Platform settings" path="/admin/settings">
      <Flash notice={query.notice} error={query.error} />
      <div className="grid-2">
        <form action={passwordAction} className="card" style={{ display: "grid", gap: "0.7rem" }}>
          <h3>Your password</h3>
          <label>Current password<PasswordInput name="current" required autoComplete="current-password" /></label>
          <label>New password<PasswordInput name="password" required autoComplete="new-password" /></label>
          <SubmitButton>Update password</SubmitButton>
        </form>
        <article className="card">
          <h3>Integrations</h3>
          <p>Email notifications use SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and SMTP_FROM.</p>
          <p style={{ marginTop: "0.5rem" }}>Optional Adzuna results use ADZUNA_APP_ID and ADZUNA_APP_KEY. Without them, discovery still reads the MyJobMag feeds for South Africa, Kenya and Nigeria, plus remote roles open to Africa from Remotive, Jobicy and Himalayas.</p>
          <p style={{ marginTop: "0.5rem" }}>WhatsApp job alerts go to candidates who registered with a phone number, and to anyone else who opted in. Messages are sent from 061 128 3930 through the Meta WhatsApp Cloud API when WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID are set. The approved templates are WHATSAPP_JOBS_TEMPLATE, WHATSAPP_UPDATE_TEMPLATE and WHATSAPP_ADMIN_TEMPLATE. The webhook is https://talentcrafters.co.za/api/whatsapp/webhook. {whatsappCloudReady() ? "Cloud API sending is configured." : "Cloud API sending is not configured yet."}</p>
          <p style={{ marginTop: "0.5rem" }}>Each new admin notification is also sent on WhatsApp to 061 128 3930, with a link to sign in and open the dashboard.</p>
          <p style={{ marginTop: "0.5rem" }}>Discovery searches every hour while it is started. New vacancies stay in Approvals until an administrator publishes them. The site checks the schedule every minute. If the host stops the app between visits, an external cron can call /api/cron/discovery every hour with the CRON_SECRET bearer token.</p>
          <p style={{ marginTop: "0.7rem" }}><a href="/api/admin/export?kind=report">Export a platform report (CSV)</a></p>
        </article>
      </div>
    </Dash>
  );
}
