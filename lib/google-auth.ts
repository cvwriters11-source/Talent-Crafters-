import { randomBytes } from "crypto";
import { hashPassword } from "./db";
import {
  createUser,
  getCandidate,
  getUserByEmail,
  getUserByGoogleSub,
  getUserById,
  saveCandidate,
  setGoogleSub,
} from "./repo";

export function googleAuthReady() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

const PUBLIC_HOSTS = new Set([
  "talentcrafters.co.za",
  "www.talentcrafters.co.za",
  "talent-crafters-red.vercel.app",
]);

function firstHeader(request: Request, name: string) {
  return request.headers.get(name)?.split(",")[0]?.trim() || "";
}

function hostnameOf(host: string) {
  return host.replace(/:\d+$/, "").toLowerCase();
}

function isLocalHost(host: string) {
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host);
}

export function publicOrigin(request: Request) {
  const url = new URL(request.url);
  const candidates = [
    firstHeader(request, "x-forwarded-host"),
    firstHeader(request, "host"),
    url.host,
  ].filter(Boolean);

  for (const host of candidates) {
    const name = hostnameOf(host);
    if (PUBLIC_HOSTS.has(name) || name.endsWith(".vercel.app")) {
      const proto = firstHeader(request, "x-forwarded-proto").toLowerCase() === "http" ? "http" : "https";
      return `${proto}://${name}`;
    }
  }

  const localHost = candidates.find((host) => isLocalHost(host));
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  if (
    localHost &&
    process.env.NODE_ENV === "production" &&
    /^https:\/\/(www\.)?talentcrafters\.co\.za$/i.test(configured)
  ) {
    return configured;
  }
  if (localHost) return `http://${localHost.includes(":") ? localHost : `${hostnameOf(localHost)}:3000`}`;
  if (configured) return configured;
  return url.origin;
}

export function googleRedirectUri(origin: string) {
  return `${origin}/api/auth/google/callback`;
}

export function googleAuthUrl(origin: string, state: string) {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID || "");
  url.searchParams.set("redirect_uri", googleRedirectUri(origin));
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", state);
  url.searchParams.set("prompt", "select_account");
  return url.toString();
}

export function newOAuthState() {
  return randomBytes(16).toString("hex");
}

type GoogleProfile = {
  sub: string;
  email: string;
  email_verified?: boolean;
  given_name?: string;
  family_name?: string;
  name?: string;
};

async function exchangeGoogleCode(body: string) {
  const endpoints = [
    "https://www.googleapis.com/oauth2/v4/token",
    "https://oauth2.googleapis.com/token",
  ];
  let lastError: unknown;
  for (const endpoint of endpoints) {
    try {
      return await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      });
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Google token exchange failed");
}

export async function googleProfileFromCode(origin: string, code: string) {
  const body = new URLSearchParams({
    code,
    client_id: process.env.GOOGLE_CLIENT_ID || "",
    client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
    redirect_uri: googleRedirectUri(origin),
    grant_type: "authorization_code",
  });
  const tokenResponse = await exchangeGoogleCode(body.toString());
  if (!tokenResponse.ok) throw new Error("Google token exchange failed");
  const token = (await tokenResponse.json()) as { access_token?: string };
  if (!token.access_token) throw new Error("Google did not return an access token");
  const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
  if (!profileResponse.ok) throw new Error("Google profile request failed");
  const profile = (await profileResponse.json()) as GoogleProfile;
  if (!profile.sub || !profile.email || profile.email_verified === false) throw new Error("Google account email is not verified");
  return profile;
}

export function signInWithGoogle(profile: GoogleProfile) {
  const email = profile.email.trim().toLowerCase();
  const existing = getUserByGoogleSub(profile.sub) || getUserByEmail(email);
  if (existing) {
    if (existing.status === "suspended") return { error: "suspended" as const };
    if (!existing.google_sub) setGoogleSub(existing.id, profile.sub);
    return { user: getUserById(existing.id)!, created: false };
  }
  const firstName = (profile.given_name || profile.name || "Candidate").trim().slice(0, 60) || "Candidate";
  const surname = (profile.family_name || "Account").trim().slice(0, 60) || "Account";
  const userId = createUser({
    email,
    passwordHash: hashPassword(randomBytes(24).toString("hex")),
    role: "candidate",
    status: "pending",
  });
  setGoogleSub(userId, profile.sub);
  saveCandidate({
    user_id: userId,
    full_name: `${firstName} ${surname}`.trim(),
    first_name: firstName,
    surname,
    phone: "",
    country: "South Africa",
    location: "Not given",
    career_field: "Administration",
    years_experience: 0,
    qualification: "Matric / High school",
    cv_path: null,
    cv_original_name: null,
    cv_updated_at: null,
    bio: null,
    whatsapp_opt_in: 0,
    email_opt_in: 1,
  });
  return { user: getUserById(userId)!, created: true, needsPhone: !getCandidate(userId)?.phone };
}
