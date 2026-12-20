import { NextResponse } from "next/server";
import {
  SAM_NUDGE,
  SAM_WARMUP,
  coachingScript,
  isCoachingLevel,
  isWarmupKey,
  samTurnReply,
  sessionQuestions,
  warmupReplyText,
} from "@/lib/coaching";
import { getCoachingSession } from "@/lib/repo";

export const dynamic = "force-dynamic";

const VOICE = process.env.AZURE_SPEECH_VOICE || "en-ZA-LukeNeural";

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (char) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[char] ?? char);
}

async function speak(text: string) {
  const key = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;
  if (!key || !region) return NextResponse.json({ error: "Cloud voice is not configured" }, { status: 404 });
  const lang = VOICE.split("-").slice(0, 2).join("-");
  const ssml = `<speak version="1.0" xml:lang="${lang}"><voice name="${VOICE}"><prosody rate="-12%">${escapeXml(text)}</prosody></voice></speak>`;
  const response = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": key,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
      "User-Agent": "TalentCrafters",
    },
    body: ssml,
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) return NextResponse.json({ error: "Voice service failed" }, { status: 502 });
  return new NextResponse(await response.arrayBuffer(), {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "private, max-age=3600" },
  });
}

function sessionFor(id: string) {
  const session = getCoachingSession(id.slice(0, 80));
  if (!session || !isCoachingLevel(session.level)) return null;
  return session;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const session = sessionFor(url.searchParams.get("session") || "");
  if (!session || !isCoachingLevel(session.level)) return NextResponse.json({ error: "Unknown session" }, { status: 404 });
  const reply = url.searchParams.get("reply");
  let text: string;
  const warmup = url.searchParams.get("warmup");
  if (reply === "nudge") {
    text = SAM_NUDGE.replace("{name}", session.first_name);
  } else if (warmup === "ask") {
    text = SAM_WARMUP;
  } else if (warmup) {
    if (!isWarmupKey(warmup)) return NextResponse.json({ error: "Unknown reply" }, { status: 400 });
    text = warmupReplyText(warmup);
  } else {
    const script = coachingScript(session.level, session.first_name, sessionQuestions(session.level, session.questions), session.position);
    const line = Number(url.searchParams.get("line"));
    if (!Number.isInteger(line) || line < 0 || line >= script.length) return NextResponse.json({ error: "Unknown line" }, { status: 400 });
    text = script[line];
  }
  return speak(text);
}

export async function POST(request: Request) {
  let body: { session?: string; turn?: number; answer?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid reply" }, { status: 400 });
  }
  const session = sessionFor(String(body.session || ""));
  if (!session || !isCoachingLevel(session.level)) return NextResponse.json({ error: "Unknown session" }, { status: 404 });
  const questions = sessionQuestions(session.level, session.questions);
  const turn = Number(body.turn);
  const answer = String(body.answer || "").replace(/\r/g, "").trim().slice(0, 4000);
  if (!Number.isInteger(turn) || turn < -1 || turn >= questions.length) return NextResponse.json({ error: "Unknown turn" }, { status: 400 });
  const warmup = turn === -1;
  const reply = samTurnReply(answer, session.first_name, warmup ? null : questions[turn], session.position, warmup);
  return speak(reply.text);
}
