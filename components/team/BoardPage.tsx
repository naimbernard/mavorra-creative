import { BoardView } from "@/components/team/BoardView";
import { TeamNav } from "@/components/team/TeamNav";
import { getEditors, type Editor } from "@/lib/team/auth";
import { BOARDS, type BoardId } from "@/lib/team/boards";
import { loadBoard } from "@/lib/team/boardStore";
import { StoreNotConfiguredError } from "@/lib/team/store";

/** Server-rendered shell shared by the private project board and the public studio board. */
export async function BoardPage({ id, session }: { id: BoardId; session: Editor | null }) {
  const meta = BOARDS[id];
  let board;
  try {
    board = await loadBoard(id);
  } catch (error) {
    if (!(error instanceof StoreNotConfiguredError)) throw error;
  }

  return (
    <div data-header-theme="dark" className="relative min-h-[100svh] bg-ink pb-24 pt-32 text-cream sm:pt-40">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
        style={{
          backgroundImage:
            "radial-gradient(40% 60% at 15% 0%, rgba(182,138,78,0.16), transparent 70%), radial-gradient(35% 50% at 90% 10%, rgba(182,138,78,0.08), transparent 70%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-8xl px-5 sm:px-8 lg:px-12">
        {board ? (
          <BoardView
            meta={meta}
            initialBoard={board}
            canEdit={Boolean(session)}
            viewerName={session?.name ?? null}
            editors={getEditors().map((e) => e.name)}
            nav={<TeamNav current={id} viewerName={session?.name ?? null} />}
          />
        ) : (
          <div className="mx-auto max-w-lg rounded-2xl border border-cream/10 p-10 text-center">
            <p className="text-[11px] uppercase font-tracking-wide text-gold">{meta.eyebrow}</p>
            <h1 className="mt-3 font-serif text-4xl">{meta.title}</h1>
            <p className="mt-4 text-sm leading-relaxed text-cream/55">
              The board&rsquo;s storage isn&rsquo;t connected yet. Once the Upstash Redis integration is
              added to the Vercel project, this board will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
