import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/team/LoginForm";
import { getSession } from "@/lib/team/auth";

export const metadata: Metadata = {
  title: "Team sign in",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function TeamLoginPage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  // Only allow redirects back into the team area.
  const next = searchParams.next === "/board" ? "/board" : "/team";
  if (getSession()) redirect(next);

  return (
    <div
      data-header-theme="dark"
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-ink px-5 pb-16 pt-32 text-cream"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(50% 45% at 20% 15%, rgba(182,138,78,0.18), transparent 60%), radial-gradient(45% 40% at 85% 85%, rgba(182,138,78,0.12), transparent 60%)",
        }}
      />
      <div aria-hidden="true" className="grain-overlay" />

      <div className="relative w-full max-w-[440px]">
        <div className="rounded-2xl border border-cream/10 bg-ink/70 p-8 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:p-10">
          <Image
            src="/logo/mavorra-logo-white.png"
            alt="Mavorra Creative"
            width={180}
            height={89}
            className="h-8 w-auto"
            priority
          />
          <p className="mt-10 text-[11px] uppercase font-tracking-wide text-gold">Team area</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight">Sign in</h1>
          <p className="mb-8 mt-3 text-sm leading-relaxed text-cream/55">
            Access is limited to the Mavorra team.
          </p>
          <LoginForm next={next} />
        </div>
        <p className="mt-6 text-center text-xs text-cream/40">
          Looking for the studio board?{" "}
          <Link href="/board" className="text-cream/70 underline-offset-4 hover:text-gold hover:underline">
            View it here
          </Link>
        </p>
      </div>
    </div>
  );
}
