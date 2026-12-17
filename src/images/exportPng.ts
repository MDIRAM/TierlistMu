import type { Board } from "../board/model";
export async function exportPng(board: Board) {
  const rows = board.rows.slice(0, -1),
    c = document.createElement("canvas"),
    ctx = c.getContext("2d")!;
  c.width = 1440;
  c.height =
    140 +
    rows.reduce(
      (a, r) => a + Math.max(1, Math.ceil(r.items.length / 10)) * 124 + 16,
      0,
    );
  ctx.fillStyle = "#101115";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "white";
  ctx.font = "bold 46px Arial";
  ctx.fillText(board.title, 32, 80, 1090);
  ctx.fillStyle = "#c3fa68";
  ctx.font = "bold 32px Arial";
  ctx.fillText("TierlistMu", 1230, 78);
  let y = 120;
  for (const r of rows) {
    const height = Math.max(1, Math.ceil(r.items.length / 10)) * 124 + 8;
    ctx.fillStyle = "#212228";
    ctx.fillRect(24, y, 1392, height);
    ctx.fillStyle = r.color;
    ctx.fillRect(24, y, 144, height);
    ctx.fillStyle = "#141419";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(r.name, 96, y + height / 2, 130);
    for (const [i, item] of r.items.entries()) {
      const im = new Image();
      im.src = item.url;
      await im.decode();
      ctx.drawImage(
        im,
        180 + (i % 10) * 124,
        y + 8 + Math.floor(i / 10) * 124,
        116,
        116,
      );
    }
    y += height + 8;
  }
  const link = document.createElement("a");
  link.download = board.title + ".png";
  link.href = c.toDataURL();
  link.click();
}
