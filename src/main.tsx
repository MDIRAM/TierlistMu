import { useState, useEffect, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { get, set } from "idb-keyval";
import {
  DndContext,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  pointerWithin,
  DragOverlay,
} from "@dnd-kit/core";
import {
  Layers,
  FolderOpen,
  Sun,
  Moon,
  Download,
  Upload,
  Undo2,
  Redo2,
  Plus,
  SlidersHorizontal,
  Pencil,
  Check,
  X,
  ArrowUp,
  ArrowDown,
  Trash2,
  Copy,
  GripVertical,
  Grid2X2,
  ChevronDown,
} from "lucide-react";
import {
  board,
  row,
  uid,
  move,
  type Board,
  type Item,
  type Row,
} from "./model";
import { demo, download, thumbnail } from "./art";
import "./style.css";
function Tile({ item, open }: { item: Item; open: () => void }) {
  const drag = useDraggable({ id: item.id });
  return (
    <button
      className="tile"
      ref={drag.setNodeRef}
      data-item={item.id}
      {...drag.attributes}
      {...drag.listeners}
      style={{ opacity: drag.isDragging ? 0.25 : 1 }}
      onClick={open}
      title={item.name}
    >
      <img draggable={false} src={item.url} alt={item.name} />
    </button>
  );
}
function Zone({ r, children }: { r: Row; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: r.id });
  return (
    <div ref={setNodeRef} className={"zone " + (isOver ? "over" : "")}>
      {children}
    </div>
  );
}
function Popup({
  children,
  close,
}: {
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <button className="close" aria-label="Tutup" onClick={close}>
          <X />
        </button>
        {children}
      </section>
    </dialog>
  );
}
type Library = { boards: Board[]; active: string; light: boolean };
function App({ initial, blocked }: { initial: Library; blocked: boolean }) {
  const [lib, update] = useState(initial),
    { boards, active, light } = lib;
  const b = boards.find((x) => x.id === active)!,
    rows = b.rows,
    pool = rows[rows.length - 1],
    all = rows.flatMap((r) => r.items);
  const [past, back] = useState<Board[]>([]),
    [future, forward] = useState<Board[]>([]);
  const [modal, show] = useState(""),
    [drag, dragging] = useState(""),
    [status, save] = useState("Menyimpan…"),
    [busy, lock] = useState(false);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 6 },
    }),
  );
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (blocked) {
      save("Penyimpanan tidak tersedia");
      return;
    }
    let live = true;
    save("Menyimpan…");
    set("tierlistmu-v2", lib)
      .then(() => live && save("Tersimpan lokal"))
      .catch(() => live && save("Gagal menyimpan"));
    return () => {
      live = false;
    };
  }, [lib]);
  const close = () => show("");
  function select(next: Board, list = boards) {
    back([]);
    forward([]);
    update({ ...lib, boards: list, active: next.id });
    close();
  }
  function change(next: Board, history = true) {
    if (next === b) return;
    if (history) {
      back([...past.slice(-29), b]);
      forward([]);
    }
    update({ ...lib, boards: boards.map((x) => (x.id === active ? next : x)) });
    close();
  }
  function edit(r: Row) {
    change({ ...b, rows: rows.map((x) => (x.id === r.id ? r : x)) });
  }
  function undo() {
    if (past.length) {
      forward([b, ...future]);
      change(past[past.length - 1], false);
      back(past.slice(0, -1));
    }
  }
  function redo() {
    if (future.length) {
      back([...past, b]);
      change(future[0], false);
      forward(future.slice(1));
    }
  }
  async function upload(files: File[]) {
    if (!files.length || busy) return;
    lock(true);
    const items: Item[] = [];
    try {
      for (const f of files) {
        try {
          items.push(await thumbnail(f));
        } catch {}
      }
      if (items.length) edit({ ...pool, items: [...pool.items, ...items] });
      if (files.length !== items.length)
        alert("Beberapa file tidak bisa dibaca sebagai gambar.");
    } finally {
      lock(false);
    }
  }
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
  const zone = (r: Row) => (
    <Zone r={r}>
      {r.items.map((item) => (
        <Tile key={item.id} item={item} open={() => show(item.id)} />
      ))}
      {!r.items.length && <small>Tarik item ke sini</small>}
    </Zone>
  );
  const index = rows.findIndex((r) => r.id === modal),
    current = rows[index],
    item = all.find((i) => i.id === modal);
  function shift(delta: number) {
    const list = [...rows];
    list.splice(index, 1);
    list.splice(index + delta, 0, current);
    change({ ...b, rows: list });
  }
  const floating = all.find((i) => i.id === drag);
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
          <button
            title="Ganti tema"
            onClick={() => update({ ...lib, light: !light })}
          >
            {light ? <Moon /> : <Sun />}
          </button>
        </nav>
      </header>
      <main inert={busy}>
        <div className="tools">
          <div className="heading">
            <button className="title" onClick={() => show("title")}>
              <h1>{b.title}</h1>
              <Pencil />
            </button>
            <small>
              <Check />
              {status} <i /> {all.length - pool.items.length} dari {all.length}{" "}
              item diurutkan
            </small>
          </div>
          <div className="actions">
            <button disabled={!past.length} title="Urungkan" onClick={undo}>
              <Undo2 />
            </button>
            <button disabled={!future.length} title="Ulangi" onClick={redo}>
              <Redo2 />
            </button>
            <button
              className="primary"
              onClick={() =>
                download(b).catch(() =>
                  alert("Ekspor gagal. Coba kurangi jumlah item."),
                )
              }
            >
              <Download />
              Ekspor PNG
            </button>
          </div>
        </div>
        <DndContext
          sensors={sensors}
          collisionDetection={pointerWithin}
          onDragStart={(e) => dragging(String(e.active.id))}
          onDragCancel={() => dragging("")}
          onDragEnd={(e) => {
            dragging("");
            if (!e.over) return;
            const target = rows.find((r) => r.id === e.over?.id)!;
            const rect = e.active.rect.current.translated;
            let before: string | undefined;
            if (rect) {
              const x = rect.left + rect.width / 2,
                y = rect.top + rect.height / 2;
              for (const el of document.querySelectorAll<HTMLElement>(
                "[data-item]",
              )) {
                if (
                  !target.items.some((i) => i.id === el.dataset.item) ||
                  el.dataset.item === drag
                )
                  continue;
                const box = el.getBoundingClientRect();
                if (
                  y < box.top ||
                  (y <= box.bottom && x < box.left + box.width / 2)
                ) {
                  before = el.dataset.item;
                  break;
                }
              }
            }
            change(move(b, String(e.active.id), target.id, before));
          }}
        >
          <div className="board">
            {rows.slice(0, -1).map((r) => (
              <div className="line" key={r.id}>
                <button
                  className={"label " + (r.name.length > 2 ? "long" : "")}
                  style={{ background: r.color }}
                  onClick={() => show(r.id)}
                >
                  {r.name}
                </button>
                {zone(r)}
                <button
                  title={"Atur tier " + r.name}
                  onClick={() => show(r.id)}
                >
                  <SlidersHorizontal />
                </button>
              </div>
            ))}
            <button className="add" onClick={() => show("add")}>
              <Plus />
              Tambah tier
            </button>
          </div>
          <section
            className="pool"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void upload([...e.dataTransfer.files]);
            }}
          >
            <div className="bar">
              <Grid2X2 />
              <b>Belum diurutkan</b>
              <em>{pool.items.length}</em>
              <button onClick={() => input.current?.click()}>
                <Upload />
                {busy ? "Memuat…" : "Unggah gambar"}
              </button>
            </div>
            <input
              hidden
              type="file"
              multiple
              accept="image/*"
              ref={input}
              onChange={(e) => {
                void upload([...(e.target.files ?? [])]);
                e.target.value = "";
              }}
            />
            {zone(pool)}
          </section>
          <DragOverlay>
            {floating && <img className="floating" src={floating.url} />}
          </DragOverlay>
        </DndContext>
        <footer>
          <GripVertical />
          Geser item untuk mengurutkan atau ketuk untuk memindahkan.
        </footer>
      </main>
      {modal && (
        <Popup close={close}>
          {modal === "boards" ? (
            <>
              <h2>Board saya</h2>
              {boards.map((x) => (
                <div className="entry" key={x.id}>
                  <button onClick={() => select(x)}>
                    {x.title}
                    {x === b && <Check />}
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
                      if (
                        confirm("Hapus " + x.title + " beserta semua item?")
                      ) {
                        const rest = boards.filter((y) => y !== x);
                        select(x === b ? rest[0] : b, rest);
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
                    onClick={() => change(move(b, item.id, r.id))}
                  >
                    {r.name}
                  </button>
                ))}
              </div>
              <button
                onClick={() =>
                  change({
                    ...b,
                    rows: rows.map((r) => ({
                      ...r,
                      items: r.items.filter((i) => i !== item),
                    })),
                  })
                }
              >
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
                if (modal === "title") change({ ...b, title: name });
                else if (modal === "new") {
                  const next = board(name);
                  select(next, [next, ...boards]);
                } else if (current) edit({ ...current, name, color });
                else
                  change({
                    ...b,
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
                  current?.name ?? (modal === "title" ? b.title : "")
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
                    onClick={() => shift(-1)}
                  >
                    <ArrowUp />
                    Naik
                  </button>
                  <button
                    type="button"
                    disabled={index === rows.length - 2}
                    onClick={() => shift(1)}
                  >
                    <ArrowDown />
                    Turun
                  </button>
                  <button
                    type="button"
                    title="Hapus tier"
                    disabled={rows.length <= 2}
                    onClick={() =>
                      change({
                        ...b,
                        rows: [
                          ...rows.slice(0, -1).filter((r) => r !== current),
                          { ...pool, items: [...pool.items, ...current.items] },
                        ],
                      })
                    }
                  >
                    <Trash2 />
                  </button>
                </div>
              )}
              <button className="primary">Simpan</button>
            </form>
          )}
        </Popup>
      )}
    </div>
  );
}
async function start() {
  let lib: Library | undefined,
    blocked = false;
  try {
    lib = await get("tierlistmu-v2");
  } catch {
    blocked = true;
  }
  if (!lib) {
    const b = demo();
    lib = { boards: [b], active: b.id, light: false };
  }
  createRoot(document.getElementById("root")!).render(
    <App initial={lib} blocked={blocked} />,
  );
}
void start();
