import { HIRING_COUNTRIES } from "./constants";
import { notify, sendPlainEmail } from "./notify";
import {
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
      });
    } catch {
      // Already applied, or the vacancy was removed.
    }
  }
  return applied;
}
