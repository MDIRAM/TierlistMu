import { expect, test } from "vitest";
import { board, move, shiftTier, removeTier } from "./model";
test("move and reorder without mutating undo snapshot", () => {
  const b = board(),
    [s, a] = b.rows;
  s.items = ["a", "b", "c"].map((id) => ({ id, name: id, url: "" }));
  const next = move(b, "c", s.id, "a");
  expect(next.rows[0].items.map((i) => i.id)).toEqual(["c", "a", "b"]);
  const result = move(next, "a", a.id);
  expect(result.rows[0].items.map((i) => i.id)).toEqual(["c", "b"]);
  expect(result.rows[1].items[0].id).toBe("a");
  expect(s.items.map((i) => i.id)).toEqual(["a", "b", "c"]);
});
test("invalid drops preserve board", () => {
  const b = board();
  expect(move(b, "missing", b.rows[0].id)).toBe(b);
});
test("removing a tier restores its items and preserves the original board", () => {
  const original = board(),
    item = { id: "one", name: "One", url: "" };
  original.rows[0].items.push(item);
  const next = removeTier(original, 0);
  expect(next.rows.at(-1)?.items).toEqual([item]);
  expect(original.rows.at(-1)?.items).toEqual([]);
  expect(original.rows[0].items).toEqual([item]);
});
test("the pool stays last and at least one tier remains", () => {
  const original = board();
  const last = original.rows.length - 1;
  expect(shiftTier(original, last - 1, 1)).toBe(original);
  expect(shiftTier(original, last, -1)).toBe(original);
  expect(removeTier(original, last)).toBe(original);
  const minimal = { ...original, rows: original.rows.slice(-2) };
  expect(removeTier(minimal, 0)).toBe(minimal);
});
test("dropping into the same slot does not create an undo step", () => {
  const original = board();
  const first = original.rows[0];
  first.items.push({ id: "one", name: "One", url: "" });
  expect(move(original, "one", first.id)).toBe(original);
});
