import type { Board } from "./model";
export type History = { past: Board[]; present: Board; future: Board[] };
type Action =
  { type: "select" | "edit"; board: Board } | { type: "undo" | "redo" };
const LIMIT = 30;
export function startHistory(present: Board): History {
  return { past: [], present, future: [] };
}
export function historyReducer(state: History, action: Action): History {
  const { past, present, future } = state;
  switch (action.type) {
    case "select":
      return startHistory(action.board);
    case "edit":
      if (action.board === present || action.board.id !== present.id)
        return state;
      return {
        past: [...past, present].slice(-LIMIT),
        present: action.board,
        future: [],
      };
    case "undo":
      return past.length
        ? {
            past: past.slice(0, -1),
            present: past[past.length - 1],
            future: [present, ...future],
          }
        : state;
    case "redo":
      return future.length
        ? {
            past: [...past, present],
            present: future[0],
            future: future.slice(1),
          }
        : state;
  }
}
