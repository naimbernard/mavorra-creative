import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  SessionSecretMissingError,
  createAccount,
  createSessionToken,
  findEditor,
  getAccount,
  sessionCookieOptions,
  verifyPassword,
} from "@/lib/team/auth";
import { StoreNotConfiguredError, hit } from "@/lib/team/store";

export const runtime = "nodejs";

const MIN_PASSWORD = 10;
const MAX_ATTEMPTS = 8; // per email + IP, per 15 minutes
const INCORRECT = "Email or password is incorrect.";

interface LoginPayload {
  email?: string;
  password?: string;
  confirm?: string;
}

export async function POST(request: Request) {
  let body: LoginPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  if (!email || !password) {
    return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
  }

  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if ((await hit(`team:attempts:${email}:${ip}`, 15 * 60)) > MAX_ATTEMPTS) {
      return NextResponse.json(
        { error: "Too many attempts. Try again in 15 minutes." },
        { status: 429 }
      );
    }

    // Only the three team members exist — anyone else gets the same answer
    // as a wrong password, and there is no way to create an account.
    const editor = findEditor(email);
    if (!editor) return NextResponse.json({ error: INCORRECT }, { status: 401 });

    const account = await getAccount(editor.email);

    if (!account) {
      // First sign-in: the password they choose now is set once, for good.
      if (body.confirm === undefined) {
        return NextResponse.json({ setup: true, name: editor.name });
      }
      if (password.length < MIN_PASSWORD) {
        return NextResponse.json(
          { setup: true, error: `Use at least ${MIN_PASSWORD} characters.` },
          { status: 400 }
        );
      }
      if (password !== body.confirm) {
        return NextResponse.json({ setup: true, error: "The passwords don't match." }, { status: 400 });
      }
      const created = await createAccount(editor.email, password);
      if (!created) {
        // Someone set it a moment ago — fall back to a normal sign-in check.
        const existing = await getAccount(editor.email);
        if (!existing || !(await verifyPassword(password, existing.passwordHash))) {
          return NextResponse.json({ error: INCORRECT }, { status: 401 });
        }
      }
    } else if (!(await verifyPassword(password, account.passwordHash))) {
      return NextResponse.json({ error: INCORRECT }, { status: 401 });
    }

    const response = NextResponse.json({ ok: true, name: editor.name });
    response.cookies.set(SESSION_COOKIE, createSessionToken(editor.email), {
      ...sessionCookieOptions,
      maxAge: SESSION_MAX_AGE,
    });
    return response;
  } catch (error) {
    if (error instanceof StoreNotConfiguredError || error instanceof SessionSecretMissingError) {
      console.error("[team login]", error.message);
      return NextResponse.json(
        { error: "Team sign-in isn't set up on this server yet." },
        { status: 503 }
      );
    }
    console.error("[team login]", error);
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
  }
}
