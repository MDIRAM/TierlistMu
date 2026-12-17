import { uid } from "../board/model";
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
