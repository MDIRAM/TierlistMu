import { useState, useMemo, useReducer } from "react";
import type { Board } from "../board/model";
import { startHistory, historyReducer } from "../board/history";
import { useAutoSave, type Library } from "../storage/library";
export function useEditor(initial: Library, blocked: boolean) {
  const [light, setLight] = useState(initial.light);
  const [catalog, setCatalog] = useState(initial.boards);
  const [history, dispatch] = useReducer(
    historyReducer,
    initial.boards.find((board) => board.id === initial.active)!,
    startHistory,
  );
  const board = history.present;
  const library = useMemo(
    () => ({
      light,
      active: board.id,
      boards: catalog.map((entry) => (entry.id === board.id ? board : entry)),
    }),
    [light, catalog, board],
  );
  const status = useAutoSave(library, blocked);
  function select(next: Board, boards = library.boards) {
    setCatalog(boards);
    if (next !== board) dispatch({ type: "select", board: next });
  }
  return {
    board,
    boards: library.boards,
    light,
    status,
    select,
    toggleTheme: () => setLight(!light),
    change: (next: Board) => dispatch({ type: "edit", board: next }),
    undo: () => dispatch({ type: "undo" }),
    redo: () => dispatch({ type: "redo" }),
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
}
export type Editor = ReturnType<typeof useEditor>;
