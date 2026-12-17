import {
  type Board,
  type Row,
  type Item,
  move,
  replaceRow,
  shiftTier,
  removeTier,
  removeItem,
  board,
  uid,
  row,
} from "../board/model";
import { Check, Copy, Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import type { Editor } from "./useEditor";
import { Popup } from "./Popup";
export type Dialog =
  "boards" | "add" | "new" | "title" | { item: Item } | { tier: Row };
type Props = {
  editor: Editor;
  modal: Dialog;
  show: (modal: Dialog) => void;
  close: () => void;
};
export function EditorDialog({ editor, modal, show, close }: Props) {
  const { board: activeBoard, boards } = editor;
  function select(next: Board, list = boards) {
    editor.select(next, list);
    close();
  }
  function change(next: Board) {
    editor.change(next);
    close();
  }
  const { rows } = activeBoard;
  const current =
    typeof modal === "object" && "tier" in modal ? modal.tier : undefined;
  const item =
    typeof modal === "object" && "item" in modal ? modal.item : undefined;
  const index = current ? rows.indexOf(current) : -1;
  const pool = rows[rows.length - 1];
  return (
    <Popup close={close}>
      {modal === "boards" ? (
        <>
          <h2>Board saya</h2>
          {boards.map((x) => (
            <div className="entry" key={x.id}>
              <button onClick={() => select(x)}>
                {x.title}
                {x === activeBoard && <Check />}
              </button>
              <button
                title="Duplikat"
                onClick={() => {
                  const copy = {
                    ...x,
                    id: uid(),
                    title: x.title + " (salinan)",
                  };
                  select(copy, [copy, ...boards]);
                }}
              >
                <Copy />
              </button>
              <button
                title="Hapus board"
                disabled={boards.length === 1}
                onClick={() => {
                  if (confirm("Hapus " + x.title + " beserta semua item?")) {
                    const rest = boards.filter((y) => y !== x);
                    select(x === activeBoard ? rest[0] : activeBoard, rest);
                  }
                }}
              >
                <Trash2 />
              </button>
            </div>
          ))}
          <button className="primary" onClick={() => show("new")}>
            <Plus />
            Board baru
          </button>
        </>
      ) : item ? (
        <>
          <h2>Pindahkan item</h2>
          <img className="preview" src={item.url} />
          <p>{item.name}</p>
          <div className="choices">
            {rows.map((r) => (
              <button
                key={r.id}
                disabled={r.items.includes(item)}
                onClick={() => change(move(activeBoard, item.id, r.id))}
              >
                {r.name}
              </button>
            ))}
          </div>
          <button onClick={() => change(removeItem(activeBoard, item.id))}>
            <Trash2 />
            Hapus item
          </button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget),
              name = String(data.get("name")).trim(),
              color = String(data.get("color"));
            if (!name) return;
            if (modal === "title") change({ ...activeBoard, title: name });
            else if (modal === "new") {
              const next = board(name);
              select(next, [next, ...boards]);
            } else if (current)
              change(replaceRow(activeBoard, { ...current, name, color }));
            else
              change({
                ...activeBoard,
                rows: [...rows.slice(0, -1), row(name, color), pool],
              });
          }}
        >
          <h2>
            {current
              ? "Atur tier"
              : modal === "add"
                ? "Tambah tier"
                : modal === "new"
                  ? "Board baru"
                  : "Ubah judul"}
          </h2>
          <input
            autoFocus
            required
            pattern=".*\S.*"
            name="name"
            placeholder="Nama"
            maxLength={current || modal === "add" ? 16 : 70}
            defaultValue={
              current?.name ?? (modal === "title" ? activeBoard.title : "")
            }
          />
          {(current || modal === "add") && (
            <label>
              Warna{" "}
              <input
                type="color"
                name="color"
                defaultValue={current?.color ?? "#bea4ff"}
              />
            </label>
          )}
          {current && (
            <div className="entry">
              <button
                type="button"
                disabled={!index}
                onClick={() => change(shiftTier(activeBoard, index, -1))}
              >
                <ArrowUp />
                Naik
              </button>
              <button
                type="button"
                disabled={index === rows.length - 2}
                onClick={() => change(shiftTier(activeBoard, index, 1))}
              >
                <ArrowDown />
                Turun
              </button>
              <button
                type="button"
                title="Hapus tier"
                disabled={rows.length <= 2}
                onClick={() => change(removeTier(activeBoard, index))}
              >
                <Trash2 />
              </button>
            </div>
          )}
          <button className="primary">Simpan</button>
        </form>
      )}
    </Popup>
  );
}
