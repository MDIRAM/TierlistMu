export type Item = { id: string; name: string; url: string };
export type Row = { id: string; name: string; color: string; items: Item[] };
export type Board = { id: string; title: string; rows: Row[] };
// The final row is the unranked pool in the persisted v2 format.
export function replaceRow(board: Board, next: Row): Board {
  return {
    ...board,
    rows: board.rows.map((row) => (row.id === next.id ? next : row)),
  };
}
export function shiftTier(board: Board, index: number, delta: -1 | 1): Board {
  const rows = [...board.rows],
    target = index + delta;
  if (
    index < 0 ||
    index >= rows.length - 1 ||
    target < 0 ||
    target >= rows.length - 1
  )
    return board;
  [rows[index], rows[target]] = [rows[target], rows[index]];
  return { ...board, rows };
}
export function removeTier(board: Board, index: number): Board {
  const tiers = board.rows.slice(0, -1),
    pool = board.rows[board.rows.length - 1];
  if (tiers.length <= 1 || !tiers[index]) return board;
  const [removed] = tiers.splice(index, 1);
  return {
    ...board,
    rows: [...tiers, { ...pool, items: [...pool.items, ...removed.items] }],
  };
}
export function removeItem(board: Board, id: string): Board {
  return {
    ...board,
    rows: board.rows.map((row) => ({
      ...row,
      items: row.items.filter((item) => item.id !== id),
    })),
  };
}
export const uid = () => crypto.randomUUID();
export function row(name: string, color = "#bea4ff"): Row {
  return { id: uid(), name, color, items: [] };
}
export function board(title = "Tanpa judul"): Board {
  return {
    id: uid(),
    title,
    rows: [..."SABCDF"]
      .map((n, i) =>
        row(
          n,
          ["#ff8189", "#ffb578", "#ffda73", "#97e59d", "#7ecbff", "#b9a1ff"][i],
        ),
      )
      .concat(row("Belum diurutkan")),
  };
}
export function move(
  board: Board,
  itemId: string,
  targetId: string,
  beforeId?: string,
): Board {
  const source = board.rows.find((row) =>
    row.items.some((item) => item.id === itemId),
  );
  const target = board.rows.find((row) => row.id === targetId);
  if (!source || !target || itemId === beforeId) return board;
  const index = source.items.findIndex((item) => item.id === itemId);
  const remaining = source.items.slice();
  const [item] = remaining.splice(index, 1);
  const destination = source === target ? remaining : target.items.slice();
  const before = destination.findIndex((item) => item.id === beforeId);
  const insertion = before < 0 ? destination.length : before;
  if (source === target && insertion === index) return board;
  destination.splice(insertion, 0, item);
  return {
    ...board,
    rows: board.rows.map((row) => {
      if (row === target) return { ...row, items: destination };
      if (row === source) return { ...row, items: remaining };
      return row;
    }),
  };
}
