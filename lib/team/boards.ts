// ---------------------------------------------------------------------------
// BOARDS
// Two boards live in the team area:
//  - "projects": private project management board, only for signed-in editors
//  - "studio":   the Mavorra board — anyone can view it, only editors can edit
// Shared by the server (validation, defaults) and the browser (types).
// ---------------------------------------------------------------------------

export type BoardId = "projects" | "studio";
export type Priority = "low" | "medium" | "high";

export interface Card {
  id: string;
  title: string;
  description: string;
  owner: string; // editor name, or "" for unassigned
  due: string; // YYYY-MM-DD or ""
  priority: Priority;
  tag: string;
}

export interface Column {
  id: string;
  title: string;
  cards: Card[];
}

export interface Board {
  version: number;
  columns: Column[];
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface BoardMeta {
  id: BoardId;
  title: string;
  eyebrow: string;
  description: string;
  visibility: "private" | "public";
  path: string;
}

export const BOARDS: Record<BoardId, BoardMeta> = {
  projects: {
    id: "projects",
    title: "Project Management",
    eyebrow: "Team · Private",
    description: "Client work, owners and deadlines — visible to the Mavorra team only.",
    visibility: "private",
    path: "/team",
  },
  studio: {
    id: "studio",
    title: "The Mavorra Board",
    eyebrow: "Studio · View only",
    description: "What the studio is focused on right now. Anyone can view; only the team can edit.",
    visibility: "public",
    path: "/board",
  },
};

export function isBoardId(id: string): id is BoardId {
  return id === "projects" || id === "studio";
}

const column = (id: string, title: string, cards: Card[] = []): Column => ({ id, title, cards });

export function defaultColumns(id: BoardId): Column[] {
  if (id === "projects") {
    return [
      column("backlog", "Backlog", [
        {
          id: "welcome",
          title: "Welcome to the board",
          description:
            "Add a card for each piece of client work. Drag cards between columns as they progress — or open a card and use “Move to” on a phone. Delete this card when you're ready.",
          owner: "",
          due: "",
          priority: "medium",
          tag: "Getting started",
        },
      ]),
      column("in-progress", "In progress"),
      column("review", "Client review"),
      column("done", "Done"),
    ];
  }
  return [
    column("focus", "Focus"),
    column("in-motion", "In motion"),
    column("up-next", "Up next"),
    column("shipped", "Shipped"),
  ];
}

// --- Validation of client-submitted boards ---------------------------------

export const LIMITS = { columns: 12, cardsPerColumn: 200, title: 140, description: 4000, tag: 40 };

const PRIORITIES: Priority[] = ["low", "medium", "high"];

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function safeId(value: unknown) {
  const id = text(value, 64);
  return /^[A-Za-z0-9_-]+$/.test(id) ? id : null;
}

/** Returns a cleaned copy of submitted columns, or an error message. */
export function sanitizeColumns(input: unknown, editorNames: string[]): Column[] | string {
  if (!Array.isArray(input) || input.length === 0) return "A board needs at least one column.";
  if (input.length > LIMITS.columns) return `A board can have at most ${LIMITS.columns} columns.`;

  const seen = new Set<string>();
  const columns: Column[] = [];

  for (const rawColumn of input) {
    const c = rawColumn as Partial<Column>;
    const id = safeId(c?.id);
    if (!id || seen.has(id)) return "Invalid column.";
    seen.add(id);
    const title = text(c.title, 60) || "Untitled";
    if (!Array.isArray(c.cards)) return "Invalid column.";
    if (c.cards.length > LIMITS.cardsPerColumn) return "Too many cards in one column.";

    const cards: Card[] = [];
    for (const rawCard of c.cards) {
      const k = rawCard as Partial<Card>;
      const cardId = safeId(k?.id);
      if (!cardId || seen.has(cardId)) return "Invalid card.";
      seen.add(cardId);
      const cardTitle = text(k.title, LIMITS.title);
      if (!cardTitle) return "Every card needs a title.";
      const owner = text(k.owner, 60);
      const due = text(k.due, 10);
      cards.push({
        id: cardId,
        title: cardTitle,
        description: text(k.description, LIMITS.description),
        owner: editorNames.includes(owner) ? owner : "",
        due: /^\d{4}-\d{2}-\d{2}$/.test(due) ? due : "",
        priority: PRIORITIES.includes(k.priority as Priority) ? (k.priority as Priority) : "medium",
        tag: text(k.tag, LIMITS.tag),
      });
    }
    columns.push({ id, title, cards });
  }
  return columns;
}
