import "server-only";

import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { getJSON, setJSONIfAbsent } from "./store";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

// ---------------------------------------------------------------------------
// TEAM ACCOUNTS
// Only the people listed in TEAM_EDITORS can sign in — there is no sign-up.
// Format (Vercel → Settings → Environment Variables):
//   TEAM_EDITORS="Marc <marc@example.com>, Magnus <magnus@example.com>, Naim <naim@example.com>"
// The first time each person signs in they choose their password; after
// that it's fixed and required on every sign-in.
// ---------------------------------------------------------------------------

export interface Editor {
  name: string;
  email: string;
}

export function getEditors(): Editor[] {
  return (process.env.TEAM_EDITORS ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const match = entry.match(/^(.*?)\s*<\s*([^>]+?)\s*>$/);
      const email = (match ? match[2] : entry).toLowerCase();
      const name = match?.[1]?.trim() || email.split("@")[0];
      return { name, email };
    });
}

export function findEditor(email: string): Editor | undefined {
  const normalized = email.trim().toLowerCase();
  return getEditors().find((e) => e.email === normalized);
}

interface Account {
  email: string;
  passwordHash: string;
  createdAt: string;
}

const accountKey = (email: string) => `team:account:${email}`;

export async function getAccount(email: string) {
  return getJSON<Account>(accountKey(email));
}

async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [scheme, saltHex, hashHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scrypt(password, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(expected, actual);
}

/** Creates the account's password. Returns false if one was already set. */
export async function createAccount(email: string, password: string) {
  return setJSONIfAbsent(accountKey(email), {
    email,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  } satisfies Account);
}

// ---------------------------------------------------------------------------
// SESSIONS — a signed, httpOnly cookie: base64url(email).expiry.signature
// ---------------------------------------------------------------------------

export const SESSION_COOKIE = "mavorra_team";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export class SessionSecretMissingError extends Error {
  constructor() {
    super("TEAM_SESSION_SECRET is not set (use a random string of at least 32 characters).");
  }
}

function sessionSecret() {
  const secret = process.env.TEAM_SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV !== "production" || process.env.TEAM_STORE === "memory") {
    return "mavorra-local-development-only-session-secret";
  }
  throw new SessionSecretMissingError();
}

function sign(payload: string) {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

export function createSessionToken(email: string) {
  const expires = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE;
  const payload = `${Buffer.from(email).toString("base64url")}.${expires}`;
  return `${payload}.${sign(payload)}`;
}

function readSessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const [emailPart, expiresPart, signature] = token.split(".");
  if (!emailPart || !expiresPart || !signature) return null;
  const expected = Buffer.from(sign(`${emailPart}.${expiresPart}`));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  if (Number(expiresPart) < Date.now() / 1000) return null;
  return Buffer.from(emailPart, "base64url").toString();
}

/** The signed-in editor, or null. Removing someone from TEAM_EDITORS signs them out. */
export function getSession(): Editor | null {
  try {
    const email = readSessionToken(cookies().get(SESSION_COOKIE)?.value);
    return email ? findEditor(email) ?? null : null;
  } catch (error) {
    if (error instanceof SessionSecretMissingError) return null;
    throw error;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};
