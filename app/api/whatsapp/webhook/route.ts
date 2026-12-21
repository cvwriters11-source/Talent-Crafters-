import { NextResponse } from "next/server";
import { getUserByPhone, saveCandidate, getCandidate } from "@/lib/repo";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expected = process.env.WHATSAPP_VERIFY_TOKEN;
  if (mode === "subscribe" && expected && token === expected && challenge) {
    return new NextResponse(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return new NextResponse("Not allowed", { status: 403 });
}

function inboundTexts(payload: unknown) {
  const texts: { from: string; body: string }[] = [];
  if (!payload || typeof payload !== "object") return texts;
  const entries = (payload as { entry?: unknown }).entry;
  if (!Array.isArray(entries)) return texts;
  for (const entry of entries) {
    const changes = entry && typeof entry === "object" ? (entry as { changes?: unknown }).changes : null;
    if (!Array.isArray(changes)) continue;
    for (const change of changes) {
      const value = change && typeof change === "object" ? (change as { value?: { messages?: unknown } }).value : null;
      const messages = value?.messages;
      if (!Array.isArray(messages)) continue;
      for (const message of messages) {
        if (!message || typeof message !== "object") continue;
        const from = String((message as { from?: string }).from || "");
        const body = String((message as { text?: { body?: string } }).text?.body || "").trim();
        if (from && body) texts.push({ from, body });
      }
    }
  }
  return texts;
}

export async function POST(request: Request) {
  let payload: unknown = null;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: true });
  }
  for (const message of inboundTexts(payload)) {
    if (!/^(stop|unsubscribe|opt[\s-]?out)$/i.test(message.body)) continue;
    const user = getUserByPhone(message.from);
    const profile = user ? getCandidate(user.id) : undefined;
    if (!profile) continue;
    saveCandidate({ ...profile, whatsapp_opt_in: 0 });
  }
  return NextResponse.json({ ok: true });
}
