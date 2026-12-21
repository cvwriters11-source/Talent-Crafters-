import { HIRING_COUNTRIES } from "./constants";
import { notify, sendPlainEmail } from "./notify";
import { whatsappJobsTemplate } from "./whatsapp";
import {
  candidatesForAnnouncement,
  createApplication,
  getCompany,
  getJob,
  outreachFor,
  registeredCandidates,
  saveOutreach,
} from "./repo";

export function isHiringCountry(country: string | null | undefined) {
  return HIRING_COUNTRIES.includes((country || "") as (typeof HIRING_COUNTRIES)[number]);
}

export function companyEmail(company: { hr_email: string | null; recruitment_email: string | null; general_email: string | null; email_status: string }) {
  if (company.email_status === "unavailable") return "";
  return company.hr_email || company.recruitment_email || company.general_email || "";
}

export async function proposeToCompany(companyId: string, roleTitle: string) {
  const company = getCompany(companyId);
  if (!company || !isHiringCountry(company.country)) return;
  const email = companyEmail(company);
  if (!email || outreachFor(companyId)) return;
  const status = await sendPlainEmail(
    email,
    `Recruitment proposal for ${company.name}`,
    [
      `Hello,`,
      ``,
      `Talent Crafters Recruitment works with employers hiring in South Africa, Botswana, Zimbabwe, Eswatini, and Lesotho.`,
      `We noticed ${company.name} is hiring${roleTitle ? ` for ${roleTitle}` : ""}.`,
      `We can introduce registered candidates and manage their applications from our desk.`,
      ``,
      `Reply to this email if you would like Talent Crafters to recruit for this role.`,
      ``,
      `Talent Crafters Recruitment`,
    ].join("\n"),
  );
  saveOutreach(companyId, email, status);
}

export async function applyRegisteredCandidates(jobId: string) {
  const job = getJob(jobId);
  if (!job || !isHiringCountry(job.country)) return 0;
  let applied = 0;
  for (const candidate of registeredCandidates()) {
    try {
      const id = createApplication({
        jobId,
        userId: candidate.id,
        cvPath: candidate.cv_path,
        cvName: candidate.cv_original_name,
        note: "Applied by Talent Crafters for this registered candidate.",
      });
      applied += 1;
      await notify({
        userId: candidate.id,
        title: "We applied for you",
        body: `${job.title} at ${job.company_name} is in your hiring region. Your application is on file.`,
        href: `/candidate/applications/${id}`,
        email: false,
      });
    } catch {
      // Already applied, or the vacancy was removed.
    }
  }
  return applied;
}

export const NEW_JOBS_TITLE = "New jobs on Talent Crafters";
const NEW_JOBS_DAILY_LIMIT = 5;

function startOfSouthAfricanDay() {
  const offset = 2 * 60 * 60 * 1000;
  const local = new Date(Date.now() + offset);
  local.setUTCHours(0, 0, 0, 0);
  return new Date(local.getTime() - offset).toISOString().slice(0, 19).replace("T", " ");
}

export async function announceNewJobs(count: number) {
  if (count <= 0) return 0;
  const recipients = candidatesForAnnouncement(NEW_JOBS_TITLE, startOfSouthAfricanDay(), NEW_JOBS_DAILY_LIMIT);
  const body =
    count === 1
      ? "A new vacancy has just been published on Talent Crafters. Sign in to see it and apply."
      : `${count} new vacancies have just been published on Talent Crafters. Sign in to see them and apply.`;
  for (const candidate of recipients) {
    const firstName = candidate.first_name || candidate.full_name.split(" ")[0] || "there";
    await notify({
      userId: candidate.id,
      title: NEW_JOBS_TITLE,
      body: `${body}\n\n${siteUrl()}/jobs`,
      href: "/jobs",
      whatsapp: true,
      whatsappTemplate: { name: whatsappJobsTemplate(), body: [firstName, body] },
    });
  }
  return recipients.length;
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://talentcrafters.co.za").replace(/\/$/, "");
}
