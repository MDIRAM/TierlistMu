import { board, uid, type Board } from "./model";
const sprites = [
  [
    "Pedang",
    ".........34/........342/.......342./......342../.....342.../..5.342..../..5532...../...55....../..6.55...../.6........./5..........",
  ],
  [
    "Kristal",
    "...33333.../..3444332../.343332222./34433322221/23322222111/.232222111./..2322111../...22211.../....221..../.....1.....",
  ],
  [
    "Ramuan",
    "....555..../...44444.../....343..../....342..../..3444332../.343333332./.442222222./.432322221./.322222211./..2111111..",
  ],
  [
    "Mahkota",
    ".....5...../5...535...5/35..333..53/33353335332/34333333322/23333233222/.555555555./.536555635./.222222222.",
  ],
  [
    "Perisai",
    ".....5...../...55355.../.553443355./.533433325./.534553325./.533553225./..5322225../..5322115../...52215.../....515..../.....5.....",
  ],
  [
    "Jamur",
    "...33333.../..3333442../.344333442./.344333332./33333443222/23233442221/12222222111/...44445.../...46465.../...55555...",
  ],
  [
    "Hati",
    ".333...333./34433.33332/34333333332/33333333322/33333333221/.333333221./..3333221../...33221.../....221..../.....1.....",
  ],
  [
    "Peti",
    "..5555555../.533553335./53335533325/53335533225/55555555555/22225552222/53335653325/53335553225/52222222215/55555555555",
  ],
  [
    "Bintang",
    ".....3...../....343..../....333..../33334433333/.343333332./..3333332../..3333322../..3322232../.3322.2222./.32.....22.",
  ],
  [
    "Cincin",
    "....333..../...34432.../...23321.../..5555555../.55.....55./.5.......5./.5.......5./.55.....55./..55...55../...55555...",
  ],
];
export function demo() {
  const b = board("Loot RPG Favorit");
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  const ctx = canvas.getContext("2d")!;
  [0, 3, 1, 4, 2, 8, 7, 6, 9, 5, 0, 1, 2, 4, 5, 6, 9, 8, 7, 3].forEach(
    (s, i) => {
      const [name, map] = sprites[s],
        h = [
          185, 42, 275, 213, 347, 50, 25, 348, 165, 12, 276, 154, 195, 320, 260,
          180, 355, 25, 216, 280,
        ][i];
      const palette = [
        "",
        ...[26, 46, 66, 90].map((l) => "hsl(" + h + " 92% " + l + "%)"),
        "#ffcf59",
        "#482843",
      ];
      const grad = ctx.createLinearGradient(0, 0, 192, 192);
      grad.addColorStop(0, "hsl(" + h + " 46% 30%)");
      grad.addColorStop(1, "hsl(" + h + " 48% 12%)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 192, 192);
      for (let j = 0; j < 8; j++) {
        ctx.fillStyle = "#ffffff50";
        ctx.fillRect((j * 71 + 12) % 190, (j * 49 + 23) % 190, 5, 5);
      }
      for (const outline of [true, false])
        map.split("/").forEach((line, y) =>
          [...line].forEach((p, x) => {
            if (p === ".") return;
            ctx.fillStyle = outline ? "#111326" : palette[+p];
            const pad = outline ? 5 : 0;
            ctx.fillRect(
              30 + x * 12 - pad,
              30 + y * 12 - pad,
              12 + 2 * pad,
              12 + 2 * pad,
            );
          }),
        );
      b.rows[[0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 4, 5][i] ?? 6].items.push({
        id: uid(),
        name,
        url: canvas.toDataURL(),
      });
    },
  );
  return b;
}
export async function thumbnail(file: File) {
  const img = await createImageBitmap(file);
  const c = document.createElement("canvas");
  c.width = c.height = 384;
  const size = Math.min(img.width, img.height);
  c.getContext("2d")!.drawImage(
    img,
    (img.width - size) / 2,
    (img.height - size) / 2,
    size,
    size,
    0,
    0,
    384,
    384,
  );
  img.close();
  return { id: uid(), name: file.name, url: c.toDataURL("image/webp", 0.9) };
}
export async function download(b: Board) {
  const rows = b.rows.slice(0, -1),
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
  ctx.fillText(b.title, 32, 80, 1090);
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
  link.download = b.title + ".png";
  link.href = c.toDataURL();
  link.click();
}
