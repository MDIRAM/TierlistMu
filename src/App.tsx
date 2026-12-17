import { useState, useEffect } from "react";
import {
  Layers,
  FolderOpen,
  Sun,
  Moon,
  ChevronDown,
  GripVertical,
} from "lucide-react";
import type { Library } from "./storage/library";
import { useEditor } from "./editor/useEditor";
import { useImageUpload } from "./editor/useImageUpload";
import { TierBoard } from "./editor/TierBoard";
import { Toolbar } from "./editor/Toolbar";
import { EditorDialog, type Dialog } from "./editor/EditorDialog";
import { replaceRow } from "./board/model";
export function App({
  initial,
  blocked,
}: {
  initial: Library;
  blocked: boolean;
}) {
  const editor = useEditor(initial, blocked);
  const { board, undo, redo, light, toggleTheme } = editor;
  const [modal, show] = useState<Dialog | null>(null);
  const pool = board.rows[board.rows.length - 1];
  const { busy, upload } = useImageUpload((items) =>
    editor.change(
      replaceRow(board, { ...pool, items: [...pool.items, ...items] }),
    ),
  );
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (modal || busy || !(e.ctrlKey || e.metaKey)) return;
      if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        e.shiftKey ? redo() : undo();
      }
    }
    function paste(e: ClipboardEvent) {
      if (!modal && e.clipboardData?.files.length)
        void upload([...e.clipboardData.files]);
    }
    window.addEventListener("keydown", keys);
    window.addEventListener("paste", paste);
    return () => {
      window.removeEventListener("keydown", keys);
      window.removeEventListener("paste", paste);
    };
  });

  return (
    <div className={light ? "app light" : "app"}>
      <header inert={busy}>
        <nav>
          <strong>
            <Layers />
            Tierlist<span>Mu</span>
          </strong>
          <button onClick={() => show("boards")}>
            <FolderOpen />
            Board saya
            <ChevronDown />
          </button>
          <button title="Ganti tema" onClick={toggleTheme}>
            {light ? <Moon /> : <Sun />}
          </button>
        </nav>
      </header>
      <main inert={busy}>
        <Toolbar editor={editor} rename={() => show("title")} />
        <TierBoard
          board={board}
          change={editor.change}
          busy={busy}
          upload={upload}
          show={show}
        />
        <footer>
          <GripVertical />
          Geser item untuk mengurutkan atau ketuk untuk memindahkan.
        </footer>
      </main>

      {modal && (
        <EditorDialog
          editor={editor}
          modal={modal}
          show={show}
          close={() => show(null)}
        />
      )}
    </div>
  );
}
