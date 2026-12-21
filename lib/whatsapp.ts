import { whatsappDigits } from "./phone";

const GRAPH_VERSION = "v21.0";

export type WhatsAppTemplate = {
  name: string;
  language?: string;
  body: string[];
};

export function whatsappCloudReady() {
  return Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
}

export function whatsappJobsTemplate() {
  return process.env.WHATSAPP_JOBS_TEMPLATE || "new_jobs";
}

export function whatsappUpdateTemplate() {
  return process.env.WHATSAPP_UPDATE_TEMPLATE || "candidate_update";
}

export function whatsappTemplateLanguage() {
  return process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en";
}

export function whatsappAdminTemplate() {
  return process.env.WHATSAPP_ADMIN_TEMPLATE || "admin_notice";
}

export function whatsappAdminPhone() {
  return (process.env.WHATSAPP_ADMIN_PHONE || "27611283930").replace(/\D/g, "");
}

function templatePayload(to: string, template: WhatsAppTemplate) {
  return {
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: template.name,
      language: { code: template.language || whatsappTemplateLanguage() },
      components: template.body.length
        ? [
            {
              type: "body",
              parameters: template.body.map((text) => ({ type: "text", text: text.slice(0, 1024) || "-" })),
            },
          ]
        : [],
    },
  };
}

async function postCloud(body: unknown) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) return "not_configured";
  try {
    const response = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12000),
    });
    if (response.ok) return "sent";
    const detail = await response.text();
    console.error("WhatsApp Cloud API rejected a message", response.status, detail.slice(0, 400));
    return "failed";
  } catch (error) {
    console.error("WhatsApp Cloud API request failed", error);
    return "failed";
  }
}

async function sendWebhook(phone: string, text: string) {
  const url = process.env.WHATSAPP_WEBHOOK_URL;
  if (!url || !phone) return "not_configured";
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, text }),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok ? "sent" : "failed";
  } catch (error) {
    console.error("WhatsApp webhook failed", error);
    return "failed";
  }
}

export async function sendWhatsAppMessage(phone: string, text: string, template?: WhatsAppTemplate) {
  const to = whatsappDigits(phone);
  if (!to) return "not_configured";
  if (whatsappCloudReady()) {
    if (template) return postCloud(templatePayload(to, template));
    return postCloud({
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { preview_url: false, body: text.slice(0, 4096) },
    });
  }
  return sendWebhook(phone, text);
}
