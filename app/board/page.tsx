import type { Metadata } from "next";
import { BoardPage } from "@/components/team/BoardPage";
import { getSession } from "@/lib/team/auth";

export const metadata: Metadata = {
  title: "The Mavorra Board",
  description: "What the Mavorra Creative studio is focused on right now.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function StudioBoardPage() {
  return <BoardPage id="studio" session={getSession()} />;
}
