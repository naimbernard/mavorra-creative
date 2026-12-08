import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BoardPage } from "@/components/team/BoardPage";
import { getSession } from "@/lib/team/auth";

export const metadata: Metadata = {
  title: "Project Management",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const session = getSession();
  if (!session) redirect("/team/login");
  return <BoardPage id="projects" session={session} />;
}
