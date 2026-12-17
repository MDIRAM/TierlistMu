export type Item = { id: string; name: string; url: string };
export type Row = { id: string; name: string; color: string; items: Item[] };
export type Board = { id: string; title: string; rows: Row[] };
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
export function move(b: Board, id: string, target: string, before?: string) {
  const item = b.rows.flatMap((r) => r.items).find((i) => i.id === id);
  if (!item || before === id || !b.rows.some((r) => r.id === target)) return b;
  return {
    ...b,
    rows: b.rows.map((r) => {
      const items = r.items.filter((i) => i.id !== id);
      if (r.id === target) {
        const at = items.findIndex((i) => i.id === before);
        items.splice(at < 0 ? items.length : at, 0, item);
      }
      return { ...r, items };
    }),
  };
}
