import { useState } from "react";
import { thumbnail } from "../images/thumbnail";
import type { Item } from "../board/model";
export function useImageUpload(onUpload: (items: Item[]) => void) {
  const [busy, setBusy] = useState(false);
  async function upload(files: File[]) {
    if (!files.length || busy) return;
    setBusy(true);
    const items: Item[] = [];
    try {
      for (const f of files) {
        try {
          items.push(await thumbnail(f));
        } catch {
          continue;
        }
      }
      if (items.length) onUpload(items);
      if (files.length !== items.length)
        alert("Beberapa file tidak bisa dibaca sebagai gambar.");
    } finally {
      setBusy(false);
    }
  }

  return { busy, upload };
}
