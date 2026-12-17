import { get, set } from "idb-keyval";
import { useState, useEffect } from "react";
import { createDemoBoard } from "../board/demo";
import type { Board } from "../board/model";
export type Library = { boards: Board[]; active: string; light: boolean };
const KEY = "tierlistmu-v2";
export async function loadLibrary() {
  let blocked = false;
  try {
    const saved = await get<Library>(KEY);
    if (saved) {
      if (saved.boards.some((board) => board.id === saved.active))
        return { initial: saved, blocked };
      blocked = true;
    }
  } catch {
    blocked = true;
  }
  // Never overwrite existing storage when the initial read fails.
  const demo = createDemoBoard();
  return {
    initial: { boards: [demo], active: demo.id, light: false },
    blocked,
  };
}
export function useAutoSave(library: Library, blocked: boolean) {
  const [status, setStatus] = useState("Menyimpan…");
  useEffect(() => {
    if (blocked) {
      setStatus("Penyimpanan tidak tersedia");
      return;
    }
    let live = true;
    setStatus("Menyimpan…");
    set(KEY, library)
      .then(() => live && setStatus("Tersimpan lokal"))
      .catch(() => live && setStatus("Gagal menyimpan"));
    return () => {
      live = false;
    };
  }, [library, blocked]);

  return status;
}
