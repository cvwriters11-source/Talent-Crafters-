import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { googleAuthReady, googleAuthUrl, newOAuthState, publicOrigin } from "@/lib/google-auth";

export const dynamic = "force-dynamic";

function safeNext(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "";
  return value;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = publicOrigin(request);
  const next = safeNext(url.searchParams.get("next") || "");
  const intent = url.searchParams.get("intent") === "apply" ? "apply" : "";
  if (!googleAuthReady()) {
    const login = new URL("/login", origin);
    login.searchParams.set("error", "google");
    if (next) login.searchParams.set("next", next);
    if (intent) login.searchParams.set("intent", intent);
    return NextResponse.redirect(login);
  }
  const state = newOAuthState();
  const jar = await cookies();
  const cookie = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: 600 };
  jar.set("tc_oauth_state", state, cookie);
  jar.set("tc_oauth_next", next, cookie);
  return NextResponse.redirect(googleAuthUrl(origin, state));
}
