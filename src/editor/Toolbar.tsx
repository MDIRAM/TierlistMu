import { Pencil, Check, Undo2, Redo2, Download } from "lucide-react";
import type { Editor } from "./useEditor";
import { exportPng } from "../images/exportPng";
export function Toolbar({
  editor,
  rename,
}: {
  editor: Editor;
  rename: () => void;
}) {
  const { board, status, canUndo, canRedo, undo, redo } = editor;
  const pool = board.rows[board.rows.length - 1];
  const total = board.rows.reduce((count, row) => count + row.items.length, 0);
  return (
    <div className="tools">
      <div className="heading">
        <button className="title" onClick={rename}>
          <h1>{board.title}</h1>
          <Pencil />
        </button>
        <small>
          <Check />
          {status} <i /> {total - pool.items.length} dari {total} item diurutkan
        </small>
      </div>
      <div className="actions">
        <button disabled={!canUndo} title="Urungkan" onClick={undo}>
          <Undo2 />
        </button>
        <button disabled={!canRedo} title="Ulangi" onClick={redo}>
          <Redo2 />
        </button>
        <button
          className="primary"
          onClick={() =>
            exportPng(board).catch(() =>
              alert("Ekspor gagal. Coba kurangi jumlah item."),
            )
          }
        >
          <Download />
          Ekspor PNG
        </button>
      </div>
    </div>
  );
}
