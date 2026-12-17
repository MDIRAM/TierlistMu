import { test, expect } from "vitest";
import { board } from "./model";
import { startHistory, historyReducer } from "./history";
test("undo and redo restore snapshots and new edits discard redo", () => {
  const initial = startHistory(board());
  const changed = historyReducer(initial, {
    type: "edit",
    board: { ...initial.present, title: "new" },
  });
  const undone = historyReducer(changed, { type: "undo" });
  expect(undone.present).toBe(initial.present);
  expect(historyReducer(undone, { type: "redo" })).toEqual(changed);
  expect(
    historyReducer(undone, {
      type: "edit",
      board: { ...initial.present, title: "branch" },
    }).future,
  ).toEqual([]);
});
test("switching boards clears history and rejects stale edits", () => {
  const initial = startHistory(board());
  const changed = historyReducer(initial, {
    type: "edit",
    board: { ...initial.present, title: "new" },
  });
  const next = historyReducer(changed, {
    type: "select",
    board: board("Second"),
  });
  expect(historyReducer(next, { type: "undo" })).toBe(next);
  expect(historyReducer(next, { type: "edit", board: initial.present })).toBe(
    next,
  );
});
test("history keeps only the last 30 edits", () => {
  let state = startHistory(board());
  for (let i = 0; i < 35; i++)
    state = historyReducer(state, {
      type: "edit",
      board: { ...state.present, title: String(i) },
    });
  expect(state.past).toHaveLength(30);
  expect(state.past[0].title).toBe("4");
});
