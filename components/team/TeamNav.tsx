"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";

export function TeamNav({
  current,
  viewerName,
}: {
  current: "projects" | "studio";
  viewerName: string | null;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/team/logout", { method: "POST" }).catch(() => {});
    router.replace("/team/login");
    router.refresh();
  }

  const tab = (active: boolean) =>
    clsx(
      "inline-flex min-h-[38px] items-center rounded-full px-4 text-[13px] transition-colors",
      active ? "bg-cream text-ink" : "text-cream/60 hover:text-cream"
    );

  return (
    <div className="flex flex-col items-start gap-4 lg:items-end">
      {viewerName ? (
        <nav aria-label="Team boards" className="inline-flex rounded-full border border-cream/15 p-1">
          <Link href="/team" className={tab(current === "projects")} aria-current={current === "projects" ? "page" : undefined}>
            Projects
          </Link>
          <Link href="/board" className={tab(current === "studio")} aria-current={current === "studio" ? "page" : undefined}>
            Mavorra Board
          </Link>
        </nav>
      ) : null}
      <div className="flex items-center gap-3 text-xs text-cream/50">
        {viewerName ? (
          <>
            <span>
              Signed in as <span className="text-cream/80">{viewerName}</span>
            </span>
            <span aria-hidden="true" className="h-3 w-px bg-cream/20" />
            <button
              type="button"
              onClick={signOut}
              disabled={signingOut}
              className="transition-colors hover:text-gold disabled:opacity-50"
            >
              Sign out
            </button>
          </>
        ) : (
          <Link
            href="/team/login?next=/board"
            className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-cream/20 px-4 text-[13px] text-cream/75 transition-colors hover:border-gold hover:text-gold"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="7" width="10" height="7" rx="1.5" />
              <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
            </svg>
            Team sign in to edit
          </Link>
        )}
      </div>
    </div>
  );
}
