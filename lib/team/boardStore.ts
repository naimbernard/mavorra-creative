import "server-only";

import { getJSON, getVersion, setJSONIfVersion } from "./store";
import { defaultColumns, type Board, type BoardId, type Column } from "./boards";

interface StoredBoard {
  columns: Column[];
  updatedAt: string;
  updatedBy: string;
}

const boardKey = (id: BoardId) => `team:board:${id}`;

export async function loadBoard(id: BoardId): Promise<Board> {
  const [stored, version] = await Promise.all([
    getJSON<StoredBoard>(boardKey(id)),
    getVersion(boardKey(id)),
  ]);
  return {
    version,
    columns: stored?.columns ?? defaultColumns(id),
    updatedAt: stored?.updatedAt ?? null,
    updatedBy: stored?.updatedBy ?? null,
  };
}

/** Saves the board if nobody else saved since `version`. Returns the latest board and whether it saved. */
export async function saveBoard(id: BoardId, version: number, columns: Column[], editorName: string) {
  const saved = await setJSONIfVersion(boardKey(id), version, {
    columns,
    updatedAt: new Date().toISOString(),
    updatedBy: editorName,
  } satisfies StoredBoard);
  return { saved, board: await loadBoard(id) };
}
