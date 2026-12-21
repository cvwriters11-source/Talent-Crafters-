import nodemailer from "nodemailer";
import { isPhoneAccountEmail } from "./phone";
import { adminIds, getCandidate, getUserById, notifyUser } from "./repo";
import { sendWhatsAppMessage, whatsappAdminPhone, whatsappAdminTemplate, whatsappUpdateTemplate, type WhatsAppTemplate } from "./whatsapp";

export async function sendPlainEmail(to: string, subject: string, text: string) {
  const host = process.env.SMTP_HOST;
  if (!host) return "not_configured";
  try {
    const transport = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_PORT === "465",
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
    });
    return "sent";
  } catch (error) {
    console.error("Email notification failed", error);
    return "failed";
  }
}

export async function notify(input: {
  userId: string;
  title: string;
  body: string;
  href?: string;
  email?: boolean;
  whatsapp?: boolean;
  whatsappTemplate?: WhatsAppTemplate;
}) {
  const user = getUserById(input.userId);
  if (!user) return;
  const profile = user.role === "candidate" ? getCandidate(user.id) : undefined;
  const allowEmail = input.email !== false && !isPhoneAccountEmail(user.email) && (profile ? profile.email_opt_in === 1 : true);
  const allowWhatsApp = Boolean(input.whatsapp && profile?.whatsapp_opt_in === 1 && profile.phone);
  const emailStatus = allowEmail ? await sendPlainEmail(user.email, input.title, `${input.body}\n\nTalent Crafters Recruitment`) : "not_sent";
  const firstName = profile?.first_name || profile?.full_name.split(" ")[0] || "there";
  const template = input.whatsappTemplate || (allowWhatsApp && process.env.WHATSAPP_UPDATE_TEMPLATE ? { name: whatsappUpdateTemplate(), body: [firstName, `${input.title}. ${input.body}`] } : undefined);
  const whatsappStatus = allowWhatsApp && profile?.phone ? await sendWhatsAppMessage(profile.phone, `${input.title}. ${input.body}`, template) : "not_sent";
  if ((user.role === "admin" || user.role === "super_admin") && user.id === adminIds()[0]?.id) {
    await sendAdminWhatsApp(input.title, input.body);
  }
  notifyUser({
    userId: input.userId,
    title: input.title,
    body: input.body,
    href: input.href,
    emailStatus,
    whatsappStatus,
  });
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://talentcrafters.co.za").replace(/\/$/, "");
}

async function sendAdminWhatsApp(title: string, body: string) {
  const phone = whatsappAdminPhone();
  if (!phone) return;
  const link = `${siteUrl()}/login?next=/admin`;
  const summary = `${title}. ${body}`.replace(/\s+/g, " ").trim().slice(0, 900);
  const text = `Talent Crafters admin notice: ${summary} Sign in to see the dashboard: ${link}`;
  await sendWhatsAppMessage(phone, text, { name: whatsappAdminTemplate(), body: [summary || title, link] });
}
