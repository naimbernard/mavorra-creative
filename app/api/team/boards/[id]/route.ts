import { NextResponse } from "next/server";
import { getEditors, getSession } from "@/lib/team/auth";
import { BOARDS, isBoardId, sanitizeColumns } from "@/lib/team/boards";
import { loadBoard, saveBoard } from "@/lib/team/boardStore";
import { StoreNotConfiguredError } from "@/lib/team/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function failure(error: unknown) {
  if (error instanceof StoreNotConfiguredError) {
    console.error("[team board]", error.message);
    return NextResponse.json({ error: "Board storage isn't set up yet." }, { status: 503 });
  }
  console.error("[team board]", error);
  return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
}

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  if (!isBoardId(params.id)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const session = getSession();
  if (BOARDS[params.id].visibility === "private" && !session) {
    return NextResponse.json({ error: "Sign in to view this board." }, { status: 401 });
  }
  try {
    return NextResponse.json({ board: await loadBoard(params.id) });
  } catch (error) {
    return failure(error);
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  if (!isBoardId(params.id)) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Only the team can edit." }, { status: 401 });

  let body: { version?: unknown; columns?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (typeof body.version !== "number") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const columns = sanitizeColumns(
    body.columns,
    getEditors().map((e) => e.name)
  );
  if (typeof columns === "string") return NextResponse.json({ error: columns }, { status: 400 });

  try {
    const { saved, board } = await saveBoard(params.id, body.version, columns, session.name);
    // 409: someone else saved first — the client takes the latest board.
    return NextResponse.json({ board }, { status: saved ? 200 : 409 });
  } catch (error) {
    return failure(error);
  }
}
