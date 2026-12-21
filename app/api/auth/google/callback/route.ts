import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSession, homeForRole } from "@/lib/auth";
import { googleAuthReady, googleProfileFromCode, publicOrigin, signInWithGoogle } from "@/lib/google-auth";
import { audit, getCandidate } from "@/lib/repo";

export const dynamic = "force-dynamic";

function safeNext(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "";
  return value;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = publicOrigin(request);
  const jar = await cookies();
  const next = safeNext(jar.get("tc_oauth_next")?.value || "");
  const fail = (error: string) => {
    const login = new URL("/login", origin);
    login.searchParams.set("error", error);
    if (next) login.searchParams.set("next", next);
    return NextResponse.redirect(login);
  };
  if (!googleAuthReady()) return fail("google");
  const state = url.searchParams.get("state") || "";
  const code = url.searchParams.get("code") || "";
  if (!code || !state || state !== jar.get("tc_oauth_state")?.value) return fail("google");
  jar.delete("tc_oauth_state");
  jar.delete("tc_oauth_next");
  try {
    const profile = await googleProfileFromCode(origin, code);
    const result = signInWithGoogle(profile);
    if ("error" in result && result.error) return fail(result.error);
    await createSession(result.user.id);
    audit(result.user.id, result.created ? "register" : "login", "user", result.user.id, "google");
    if (result.user.role === "candidate" && !getCandidate(result.user.id)?.phone) {
      const profileUrl = new URL("/candidate/profile", origin);
      if (next) profileUrl.searchParams.set("next", next);
      return NextResponse.redirect(profileUrl);
    }
    return NextResponse.redirect(new URL(next || homeForRole(result.user.role), origin));
  } catch (error) {
    console.error("Google sign-in failed", error);
    return fail("google");
  }
}
