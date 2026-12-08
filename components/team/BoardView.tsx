"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import type { Board, BoardMeta, Card, Column, Priority } from "@/lib/team/boards";

type SaveState = "idle" | "saving" | "saved" | "error";

interface Editing {
  columnId: string;
  card: Card;
  isNew: boolean;
}

const PRIORITY_LABEL: Record<Priority, string> = { high: "High", medium: "Medium", low: "Low" };

function newId() {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}${Math.random()}`;
  return random.replace(/[^a-z0-9]/gi, "").slice(0, 14);
}

function todayISO() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function formatDue(due: string) {
  const [y, m, d] = due.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function timeAgo(iso: string | null) {
  if (!iso) return "";
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function BoardView({
  meta,
  initialBoard,
  canEdit,
  viewerName,
  editors,
  nav,
}: {
  meta: BoardMeta;
  initialBoard: Board;
  canEdit: boolean;
  viewerName: string | null;
  editors: string[];
  nav?: ReactNode;
}) {
  const [board, setBoard] = useState<Board>(initialBoard);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [ownerFilter, setOwnerFilter] = useState<string | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [dragCardId, setDragCardId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ columnId: string; index: number } | null>(null);
  const [, forceTick] = useState(0);
  // Dates and "updated 2m ago" depend on the viewer's clock and time zone, so
  // they're only rendered in the browser (avoids server/client mismatches).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const boardRef = useRef(board);
  boardRef.current = board;
  const editSeq = useRef(0);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlight = useRef(false);

  // --- Saving -----------------------------------------------------------------

  const flush = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    const seqAtSend = editSeq.current;
    const { version, columns } = boardRef.current;
    setSaveState("saving");
    try {
      const res = await fetch(`/api/team/boards/${meta.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version, columns }),
      });
      const data = await res.json();
      if (res.status === 409 && data.board) {
        setBoard(data.board);
        setNotice(
          `${data.board.updatedBy ?? "Someone"} just updated the board, so it's been refreshed. Your last change wasn't saved, please redo it.`
        );
        setSaveState("error");
      } else if (res.ok && data.board) {
        if (editSeq.current === seqAtSend) {
          setBoard(data.board);
        } else {
          // More edits happened while saving: keep them, take the new version.
          setBoard((b) => ({ ...b, version: data.board.version }));
          boardRef.current = { ...boardRef.current, version: data.board.version };
          inFlight.current = false;
          void flush();
          return;
        }
        setSaveState("saved");
      } else {
        setNotice(data.error ?? "Couldn't save. Check your connection and try again.");
        setSaveState("error");
      }
    } catch {
      setNotice("Couldn't save. Check your connection and try again.");
      setSaveState("error");
    }
    inFlight.current = false;
  }, [meta.id]);

  const commit = useCallback(
    (update: (columns: Column[]) => Column[]) => {
      if (!canEdit) return;
      setBoard((b) => {
        const next = { ...b, columns: update(b.columns) };
        boardRef.current = next;
        return next;
      });
      editSeq.current += 1;
      setNotice("");
      setSaveState("saving");
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        saveTimer.current = null;
        void flush();
      }, 350);
    },
    [canEdit, flush]
  );

  // --- Live refresh: pick up teammates' changes --------------------------------

  useEffect(() => {
    const interval = setInterval(async () => {
      forceTick((t) => t + 1); // keeps "updated 2m ago" fresh
      if (document.hidden || editing || dragCardId || inFlight.current || saveTimer.current) return;
      try {
        const res = await fetch(`/api/team/boards/${meta.id}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (data.board && data.board.version > boardRef.current.version) setBoard(data.board);
      } catch {
        /* offline — try again next tick */
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [meta.id, editing, dragCardId]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (saveState === "saving") e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [saveState]);

  // --- Derived data -------------------------------------------------------------

  const today = mounted ? todayISO() : "";
  const lastColumnId = board.columns[board.columns.length - 1]?.id;

  const stats = useMemo(() => {
    const open = board.columns.filter((c) => c.id !== lastColumnId).flatMap((c) => c.cards);
    const weekAhead = today ? new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10) : "";
    return {
      total: board.columns.reduce((n, c) => n + c.cards.length, 0),
      open: open.length,
      high: open.filter((c) => c.priority === "high").length,
      overdue: open.filter((c) => c.due && today && c.due < today).length,
      dueSoon: open.filter((c) => c.due && today && c.due >= today && c.due <= weekAhead).length,
    };
  }, [board.columns, lastColumnId, today]);

  const matches = useCallback(
    (card: Card) => {
      if (ownerFilter !== null && card.owner !== ownerFilter) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return [card.title, card.description, card.tag, card.owner].some((v) =>
        v.toLowerCase().includes(q)
      );
    },
    [ownerFilter, query]
  );

  const filtering = ownerFilter !== null || query.trim() !== "";

  // --- Card actions -------------------------------------------------------------

  function openNewCard(columnId: string) {
    setEditing({
      columnId,
      isNew: true,
      card: {
        id: newId(),
        title: "",
        description: "",
        owner: viewerName && editors.includes(viewerName) ? viewerName : "",
        due: "",
        priority: "medium",
        tag: "",
      },
    });
  }

  function saveCard(card: Card, targetColumnId: string) {
    if (!editing) return;
    commit((columns) => {
      const without = columns.map((c) => ({ ...c, cards: c.cards.filter((k) => k.id !== card.id) }));
      return without.map((c) => {
        if (c.id !== targetColumnId) return c;
        // Keep a card's position when edited in place; new or moved cards go on top.
        const original = columns.find((col) => col.id === targetColumnId)?.cards ?? [];
        const index = original.findIndex((k) => k.id === card.id);
        const cards = [...c.cards];
        cards.splice(index >= 0 ? index : 0, 0, card);
        return { ...c, cards };
      });
    });
    setEditing(null);
  }

  function deleteCard(cardId: string) {
    commit((columns) => columns.map((c) => ({ ...c, cards: c.cards.filter((k) => k.id !== cardId) })));
    setEditing(null);
  }

  function moveCard(cardId: string, toColumnId: string, toIndex: number) {
    commit((columns) => {
      let moving: Card | undefined;
      let fromColumnId = "";
      let fromIndex = -1;
      for (const c of columns) {
        const i = c.cards.findIndex((k) => k.id === cardId);
        if (i >= 0) {
          moving = c.cards[i];
          fromColumnId = c.id;
          fromIndex = i;
        }
      }
      if (!moving) return columns;
      const card = moving;
      return columns.map((c) => {
        let cards = c.cards.filter((k) => k.id !== cardId);
        if (c.id === toColumnId) {
          const index = fromColumnId === toColumnId && fromIndex < toIndex ? toIndex - 1 : toIndex;
          cards = [...cards];
          cards.splice(Math.max(0, Math.min(index, cards.length)), 0, card);
        }
        return { ...c, cards };
      });
    });
  }

  // --- Column actions -------------------------------------------------------------

  function renameColumn(columnId: string, title: string) {
    const clean = title.trim().slice(0, 60);
    if (!clean) return;
    commit((columns) => columns.map((c) => (c.id === columnId ? { ...c, title: clean } : c)));
  }

  function addColumn() {
    commit((columns) => [...columns, { id: newId(), title: "New column", cards: [] }]);
  }

  function deleteColumn(columnId: string) {
    commit((columns) => (columns.length > 1 ? columns.filter((c) => c.id !== columnId) : columns));
  }

  // --- Drag and drop (desktop; on touch, use "Move to" in the card) ----------------

  function handleDragOver(e: DragEvent<HTMLDivElement>, columnId: string) {
    if (!dragCardId) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const cards = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-card-id]"));
    let index = cards.length;
    for (let i = 0; i < cards.length; i++) {
      const rect = cards[i].getBoundingClientRect();
      if (e.clientY < rect.top + rect.height / 2) {
        index = Number(cards[i].dataset.cardIndex);
        break;
      }
    }
    if (cards.length && index === cards.length) {
      index = Number(cards[cards.length - 1].dataset.cardIndex) + 1;
    }
    if (dropTarget?.columnId !== columnId || dropTarget.index !== index) {
      setDropTarget({ columnId, index });
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (dragCardId && dropTarget) moveCard(dragCardId, dropTarget.columnId, dropTarget.index);
    setDragCardId(null);
    setDropTarget(null);
  }

  // --- Render -----------------------------------------------------------------------

  return (
    <div className="relative">
      {/* Header */}
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-[11px] uppercase font-tracking-wide text-gold">{meta.eyebrow}</p>
          <h1 className="mt-3 font-serif text-4xl leading-[1.05] text-cream sm:text-5xl lg:text-6xl">
            {meta.title}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-cream/55 sm:text-base">{meta.description}</p>
        </div>
        {nav}
      </div>

      {/* Stats */}
      <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-cream/10 bg-cream/10 sm:grid-cols-4">
        {[
          { label: "Open cards", value: stats.open, sub: `${stats.total} in total` },
          { label: "High priority", value: stats.high, sub: "Still open", accent: stats.high > 0 },
          { label: "Due this week", value: stats.dueSoon, sub: "Next 7 days" },
          { label: "Overdue", value: stats.overdue, sub: "Past due date", warn: stats.overdue > 0 },
        ].map((s) => (
          <div key={s.label} className="bg-ink px-5 py-5 sm:px-6">
            <dt className="text-[11px] uppercase font-tracking-wide text-cream/45">{s.label}</dt>
            <dd
              className={clsx(
                "mt-2 font-serif text-3xl tabular-nums sm:text-4xl",
                s.warn ? "text-[#E9A08A]" : s.accent ? "text-gold-light" : "text-cream"
              )}
            >
              {s.value}
            </dd>
            <dd className="mt-1 text-xs text-cream/35">{s.sub}</dd>
          </div>
        ))}
      </dl>

      {/* Toolbar */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <FilterChip active={ownerFilter === null} onClick={() => setOwnerFilter(null)}>
            Everyone
          </FilterChip>
          {editors.map((name) => (
            <FilterChip
              key={name}
              active={ownerFilter === name}
              onClick={() => setOwnerFilter(ownerFilter === name ? null : name)}
            >
              <Avatar name={name} size="xs" />
              {name}
            </FilterChip>
          ))}
          <FilterChip active={ownerFilter === ""} onClick={() => setOwnerFilter(ownerFilter === "" ? null : "")}>
            Unassigned
          </FilterChip>
        </div>
        <div className="flex items-center gap-3">
          <label className="relative flex-1 lg:w-72 lg:flex-none">
            <span className="sr-only">Search cards</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cream/35"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="9" cy="9" r="6" />
              <path d="m13.5 13.5 3.5 3.5" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cards"
              className="min-h-[42px] w-full rounded-full border border-cream/15 bg-cream/[0.04] pl-10 pr-4 text-sm text-cream placeholder:text-cream/35 focus:border-gold focus:outline-none"
            />
          </label>
          {mounted ? <SaveIndicator state={saveState} board={board} canEdit={canEdit} /> : null}
        </div>
      </div>

      {notice ? (
        <div
          role="status"
          className="mt-5 flex items-start justify-between gap-4 rounded-lg border border-[#E9A08A]/30 bg-[#E9A08A]/10 px-4 py-3 text-sm text-cream/85"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="shrink-0 text-cream/50 hover:text-cream"
            aria-label="Dismiss"
          >
            ✕
          </button>
        </div>
      ) : null}

      {/* Columns */}
      <div
        data-lenis-prevent
        className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-8 sm:-mx-8 sm:px-8 lg:mx-0 lg:snap-none lg:px-0"
      >
        {board.columns.map((column, columnIndex) => {
          const visible = column.cards
            .map((card, index) => ({ card, index }))
            .filter(({ card }) => matches(card));
          const isDropColumn = dropTarget?.columnId === column.id;
          const isLast = column.id === lastColumnId;
          return (
            <section
              key={column.id}
              aria-label={column.title}
              className={clsx(
                "flex w-[84vw] max-w-[360px] shrink-0 snap-start flex-col rounded-xl border bg-cream/[0.025] transition-colors sm:w-[320px] lg:min-w-[260px] lg:max-w-none lg:flex-1 lg:shrink",
                isDropColumn ? "border-gold/50 bg-gold/[0.04]" : "border-cream/10"
              )}
            >
              <header className="flex items-center gap-3 border-b border-cream/10 px-4 py-3.5">
                <span
                  aria-hidden="true"
                  className={clsx(
                    "h-2 w-2 shrink-0 rotate-45",
                    isLast ? "bg-[#7FB08A]" : columnIndex === 0 ? "bg-cream/40" : "bg-gold"
                  )}
                />
                <ColumnTitle
                  title={column.title}
                  canEdit={canEdit}
                  onRename={(title) => renameColumn(column.id, title)}
                />
                <span className="ml-auto rounded-full bg-cream/[0.07] px-2 py-0.5 text-xs tabular-nums text-cream/60">
                  {filtering ? `${visible.length}/${column.cards.length}` : column.cards.length}
                </span>
                {canEdit && column.cards.length === 0 && board.columns.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => deleteColumn(column.id)}
                    className="text-cream/30 transition-colors hover:text-[#E9A08A]"
                    aria-label={`Delete empty column ${column.title}`}
                    title="Delete empty column"
                  >
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
                    </svg>
                  </button>
                ) : null}
              </header>

              <div
                className="flex min-h-[140px] flex-1 flex-col gap-2.5 p-3"
                onDragOver={(e) => handleDragOver(e, column.id)}
                onDrop={handleDrop}
              >
                {visible.map(({ card, index }) => (
                  <div key={card.id}>
                    {isDropColumn && dropTarget.index === index ? <DropLine /> : null}
                    <CardTile
                      card={card}
                      index={index}
                      overdue={!isLast && Boolean(card.due && today) && card.due < today}
                      done={isLast}
                      draggable={canEdit && !filtering}
                      dragging={dragCardId === card.id}
                      onOpen={() => setEditing({ columnId: column.id, card, isNew: false })}
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = "move";
                        e.dataTransfer.setData("text/plain", card.id);
                        setDragCardId(card.id);
                      }}
                      onDragEnd={() => {
                        setDragCardId(null);
                        setDropTarget(null);
                      }}
                    />
                  </div>
                ))}
                {isDropColumn && dropTarget.index >= column.cards.length ? <DropLine /> : null}

                {visible.length === 0 && !isDropColumn ? (
                  <p className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-cream/10 px-4 py-8 text-center text-xs text-cream/30">
                    {filtering ? "No matching cards" : canEdit ? "Drop cards here" : "Nothing here yet"}
                  </p>
                ) : null}

                {canEdit ? (
                  <button
                    type="button"
                    onClick={() => openNewCard(column.id)}
                    className="mt-1 flex min-h-[40px] items-center gap-2 rounded-lg px-3 text-sm text-cream/45 transition-colors hover:bg-cream/[0.05] hover:text-gold"
                  >
                    <span aria-hidden="true" className="text-base leading-none">+</span> Add card
                  </button>
                ) : null}
              </div>
            </section>
          );
        })}

        {canEdit && board.columns.length < 12 ? (
          <button
            type="button"
            onClick={addColumn}
            className="flex min-h-[140px] w-[200px] shrink-0 snap-start flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-cream/15 text-sm text-cream/40 transition-colors hover:border-gold/50 hover:text-gold lg:w-[160px]"
          >
            <span aria-hidden="true" className="text-2xl leading-none">+</span>
            Add column
          </button>
        ) : null}
      </div>

      {editing
        ? createPortal(
            <CardDialog
              editing={editing}
              columns={board.columns}
              editors={editors}
              canEdit={canEdit}
              onClose={() => setEditing(null)}
              onSave={saveCard}
              onDelete={deleteCard}
            />,
            document.body
          )
        : null}
    </div>
  );
}

// ---------------------------------------------------------------------------

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        "inline-flex min-h-[36px] items-center gap-2 rounded-full border px-3.5 text-[13px] transition-colors",
        active
          ? "border-gold bg-gold text-ink"
          : "border-cream/15 text-cream/65 hover:border-cream/35 hover:text-cream"
      )}
    >
      {children}
    </button>
  );
}

function Avatar({ name, size = "sm" }: { name: string; size?: "xs" | "sm" }) {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold-light to-gold-dark font-semibold text-ink",
        size === "xs" ? "h-5 w-5 text-[9px]" : "h-7 w-7 text-[11px]"
      )}
    >
      {initials(name)}
    </span>
  );
}

function SaveIndicator({ state, board, canEdit }: { state: SaveState; board: Board; canEdit: boolean }) {
  const text =
    state === "saving"
      ? "Saving…"
      : state === "error"
        ? "Not saved"
        : board.updatedAt
          ? `Updated ${timeAgo(board.updatedAt)}${board.updatedBy ? ` by ${board.updatedBy}` : ""}`
          : canEdit
            ? "All changes save automatically"
            : "View only";
  return (
    <span className="hidden items-center gap-2 whitespace-nowrap text-xs text-cream/45 sm:inline-flex">
      <span
        aria-hidden="true"
        className={clsx(
          "h-1.5 w-1.5 rounded-full",
          state === "saving" ? "animate-pulse bg-gold" : state === "error" ? "bg-[#E9A08A]" : "bg-[#7FB08A]"
        )}
      />
      <span aria-live="polite">{text}</span>
    </span>
  );
}

function ColumnTitle({
  title,
  canEdit,
  onRename,
}: {
  title: string;
  canEdit: boolean;
  onRename: (title: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(title);

  if (!canEdit) {
    return <h2 className="truncate text-sm font-semibold tracking-wide text-cream">{title}</h2>;
  }
  if (editing) {
    return (
      <input
        autoFocus
        value={value}
        maxLength={60}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() => {
          onRename(value);
          setEditing(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          if (e.key === "Escape") {
            setValue(title);
            setEditing(false);
          }
        }}
        className="min-w-0 flex-1 rounded border border-gold/60 bg-transparent px-1.5 py-0.5 text-sm font-semibold text-cream focus:outline-none"
      />
    );
  }
  return (
    <h2 className="min-w-0">
      <button
        type="button"
        onClick={() => {
          setValue(title);
          setEditing(true);
        }}
        className="max-w-full truncate rounded text-left text-sm font-semibold tracking-wide text-cream transition-colors hover:text-gold"
        title="Rename column"
      >
        {title}
      </button>
    </h2>
  );
}

function DropLine() {
  return <div aria-hidden="true" className="my-1 h-0.5 rounded-full bg-gold shadow-[0_0_12px_rgba(182,138,78,0.8)]" />;
}

function CardTile({
  card,
  index,
  overdue,
  done,
  draggable,
  dragging,
  onOpen,
  onDragStart,
  onDragEnd,
}: {
  card: Card;
  index: number;
  overdue: boolean;
  done: boolean;
  draggable: boolean;
  dragging: boolean;
  onOpen: () => void;
  onDragStart: (e: DragEvent<HTMLButtonElement>) => void;
  onDragEnd: () => void;
}) {
  return (
    <button
      type="button"
      data-card-id={card.id}
      data-card-index={index}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onOpen}
      className={clsx(
        "group relative w-full overflow-hidden rounded-lg border border-cream/[0.08] bg-[#1E1C19] p-4 text-left shadow-[0_1px_0_rgba(255,255,255,0.03)_inset,0_8px_24px_-12px_rgba(0,0,0,0.6)] transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/40 hover:bg-[#221F1B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
        draggable && "cursor-grab active:cursor-grabbing",
        dragging && "opacity-40"
      )}
    >
      <span
        aria-hidden="true"
        className={clsx(
          "absolute inset-y-0 left-0 w-[3px]",
          card.priority === "high" ? "bg-gold" : card.priority === "medium" ? "bg-gold/35" : "bg-transparent"
        )}
      />
      {card.tag ? (
        <span className="mb-2 block text-[10px] uppercase font-tracking-wide text-gold-light/90">{card.tag}</span>
      ) : null}
      <span className={clsx("block text-[15px] font-medium leading-snug text-cream", done && "text-cream/60")}>
        {card.title}
      </span>
      {card.description ? (
        <span className="mt-1.5 line-clamp-2 block text-[13px] leading-relaxed text-cream/45">
          {card.description}
        </span>
      ) : null}
      {card.owner || card.due || card.priority === "high" ? (
        <span className="mt-3.5 flex items-center gap-2">
          {card.owner ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-cream/60">
              <Avatar name={card.owner} size="xs" />
              {card.owner}
            </span>
          ) : null}
          <span className="ml-auto flex items-center gap-1.5">
            {card.priority === "high" ? (
              <span className="rounded-full border border-gold/40 px-2 py-0.5 text-[10px] uppercase tracking-wider text-gold-light">
                High
              </span>
            ) : null}
            {card.due ? (
              <span
                className={clsx(
                  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] tabular-nums",
                  overdue ? "bg-[#E9A08A]/15 text-[#E9A08A]" : "bg-cream/[0.06] text-cream/55"
                )}
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" />
                  <path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" strokeLinecap="round" />
                </svg>
                {formatDue(card.due)}
              </span>
            ) : null}
          </span>
        </span>
      ) : null}
    </button>
  );
}

const input =
  "min-h-[44px] w-full rounded-md border border-cream/15 bg-cream/[0.04] px-3.5 text-[15px] text-cream placeholder:text-cream/30 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold disabled:opacity-70";

function CardDialog({
  editing,
  columns,
  editors,
  canEdit,
  onClose,
  onSave,
  onDelete,
}: {
  editing: Editing;
  columns: Column[];
  editors: string[];
  canEdit: boolean;
  onClose: () => void;
  onSave: (card: Card, columnId: string) => void;
  onDelete: (cardId: string) => void;
}) {
  const [card, setCard] = useState<Card>(editing.card);
  const [columnId, setColumnId] = useState(editing.columnId);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (canEdit) titleRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCloseRef.current();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [canEdit]);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!card.title.trim()) return;
    onSave({ ...card, title: card.title.trim(), tag: card.tag.trim(), description: card.description.trim() }, columnId);
  }

  const set = <K extends keyof Card>(key: K, value: Card[K]) => setCard((c) => ({ ...c, [key]: value }));
  const columnTitle = columns.find((c) => c.id === columnId)?.title ?? "";

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-[60] flex items-end justify-center overflow-y-auto bg-black/70 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label={editing.isNew ? "New card" : card.title}
        onSubmit={submit}
        className="relative w-full max-w-xl rounded-t-2xl border border-cream/10 bg-[#1A1816] p-6 text-cream shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] sm:rounded-2xl sm:p-8"
      >
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="text-[11px] uppercase font-tracking-wide text-gold">
            {editing.isNew ? "New card" : canEdit ? "Edit card" : columnTitle}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 flex h-9 w-9 items-center justify-center rounded-full text-cream/50 transition-colors hover:bg-cream/10 hover:text-cream"
            aria-label="Close"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {canEdit ? (
          <div className="flex flex-col gap-5">
            <input
              ref={titleRef}
              value={card.title}
              onChange={(e) => set("title", e.target.value)}
              maxLength={140}
              required
              placeholder="Card title"
              className="w-full border-0 border-b border-cream/15 bg-transparent pb-3 font-serif text-2xl text-cream placeholder:text-cream/25 focus:border-gold focus:outline-none"
            />
            <textarea
              value={card.description}
              onChange={(e) => set("description", e.target.value)}
              maxLength={4000}
              rows={4}
              placeholder="Notes, links, next steps…"
              className={clsx(input, "min-h-[110px] resize-y py-3 leading-relaxed")}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Owner">
                <select value={card.owner} onChange={(e) => set("owner", e.target.value)} className={input}>
                  <option value="">Unassigned</option>
                  {editors.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Due date">
                <input
                  type="date"
                  value={card.due}
                  onChange={(e) => set("due", e.target.value)}
                  className={clsx(input, "[color-scheme:dark]")}
                />
              </Field>
              <Field label="Column">
                <select value={columnId} onChange={(e) => setColumnId(e.target.value)} className={input}>
                  {columns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Label">
                <input
                  value={card.tag}
                  onChange={(e) => set("tag", e.target.value)}
                  maxLength={40}
                  placeholder="e.g. Client name"
                  className={input}
                />
              </Field>
            </div>
            <Field label="Priority">
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Priority">
                {(["low", "medium", "high"] as Priority[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={card.priority === p}
                    onClick={() => set("priority", p)}
                    className={clsx(
                      "min-h-[42px] rounded-md border text-sm transition-colors",
                      card.priority === p
                        ? "border-gold bg-gold/15 text-gold-light"
                        : "border-cream/15 text-cream/60 hover:border-cream/35"
                    )}
                  >
                    {PRIORITY_LABEL[p]}
                  </button>
                ))}
              </div>
            </Field>

            <div className="mt-2 flex flex-col-reverse gap-3 border-t border-cream/10 pt-6 sm:flex-row sm:items-center">
              {!editing.isNew ? (
                confirmDelete ? (
                  <span className="flex items-center gap-3 text-sm">
                    <span className="text-cream/60">Delete this card?</span>
                    <button type="button" onClick={() => onDelete(card.id)} className="font-semibold text-[#E9A08A] hover:underline">
                      Delete
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(false)} className="text-cream/50 hover:text-cream">
                      Keep
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="text-left text-sm text-cream/45 transition-colors hover:text-[#E9A08A]"
                  >
                    Delete card
                  </button>
                )
              ) : null}
              <div className="flex gap-3 sm:ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[46px] flex-1 rounded-full border border-cream/20 px-6 text-sm text-cream/80 transition-colors hover:border-cream/40 sm:flex-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!card.title.trim()}
                  className="min-h-[46px] flex-1 rounded-full bg-gold px-7 text-sm font-semibold text-ink transition-colors hover:bg-gold-light disabled:opacity-50 sm:flex-none"
                >
                  {editing.isNew ? "Add card" : "Save"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            {card.tag ? (
              <p className="mb-2 text-[11px] uppercase font-tracking-wide text-gold-light">{card.tag}</p>
            ) : null}
            <h2 className="font-serif text-3xl leading-tight">{card.title}</h2>
            {card.description ? (
              <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-cream/70">{card.description}</p>
            ) : null}
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-cream/10 pt-6 text-sm sm:grid-cols-4">
              <ReadOnly label="Status" value={columnTitle} />
              <ReadOnly label="Owner" value={card.owner || "Unassigned"} />
              <ReadOnly label="Due" value={card.due ? formatDue(card.due) : "Not set"} />
              <ReadOnly label="Priority" value={PRIORITY_LABEL[card.priority]} />
            </dl>
          </div>
        )}
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[11px] uppercase font-tracking-wide text-cream/45">{label}</span>
      {children}
    </label>
  );
}

function ReadOnly({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] uppercase font-tracking-wide text-cream/40">{label}</dt>
      <dd className="mt-1.5 text-cream/85">{value}</dd>
    </div>
  );
}
