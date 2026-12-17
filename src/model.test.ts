import { expect, test } from "vitest";
import { board, move } from "./model";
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
