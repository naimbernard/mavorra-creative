import { NextResponse } from "next/server";
import { Resend } from "resend";
import { siteConfig } from "@/data/site";
import { getSystem } from "@/data/systems";

export const runtime = "nodejs";

interface SystemEnquiryPayload {
  system?: string;
  tier?: string;
  name?: string;
  email?: string;
  businessName?: string;
  phone?: string;
  employees?: string | number;
  message?: string;
  website?: string; // honeypot, real users never fill this in
}

const clip = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: Request) {
  let body: SystemEnquiryPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (body.website) return NextResponse.json({ success: true });

  const system = getSystem(clip(body.system, 80));
  const tier = system?.tiers.find((t) => t.id === clip(body.tier, 40));
  const name = clip(body.name, 120);
  const email = clip(body.email, 200);
  const businessName = clip(body.businessName, 160);
  const phone = clip(body.phone, 40);
  const message = clip(body.message, 4000);
  const employees = Number(String(body.employees ?? "").trim());

  if (!system || !tier) {
    return NextResponse.json({ error: "Please choose a system and plan." }, { status: 400 });
  }
  if (!name || !email || !businessName) {
    return NextResponse.json(
      { error: "Please fill in your name, email and business name." },
      { status: 400 }
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (!Number.isInteger(employees) || employees < 1 || employees > 1_000_000) {
    return NextResponse.json(
      { error: "Please enter your number of employees." },
      { status: 400 }
    );
  }

  const text = [
    `System: ${system.name}`,
    `Plan: ${tier.name} (${tier.employees})`,
    `Number of employees: ${employees}`,
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Business: ${businessName}`,
    `Phone: ${phone || "Not given"}`,
    "",
    "Message:",
    message || "(none)",
  ].join("\n");

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info("[systems] RESEND_API_KEY not set, logging enquiry instead:\n" + text);
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "Something went wrong sending your enquiry. Please email us directly." },
        { status: 502 }
      );
    }
    return NextResponse.json({ success: true });
  }

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: `${siteConfig.name} Website <hello@mavorracreative.com>`,
      to: siteConfig.email,
      replyTo: email,
      subject: `System enquiry: ${system.name}, ${employees} employees (${businessName})`,
      text,
    });
    if (error) throw error;
  } catch (error) {
    console.error("Resend send failed:", error);
    return NextResponse.json(
      { error: "Something went wrong sending your enquiry. Please email us directly." },
      { status: 502 }
    );
  }

  return NextResponse.json({ success: true });
}
