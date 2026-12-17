import { useState, useRef, type ReactNode } from "react";
import { Plus, SlidersHorizontal, Upload, Grid2X2 } from "lucide-react";
import { move, type Board, type Item, type Row } from "../board/model";
import type { Dialog } from "./EditorDialog";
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
function Zone({ row, children }: { row: Row; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: row.id });
  return (
    <div
      ref={setNodeRef}
      data-zone={row.id}
      className={"zone " + (isOver ? "over" : "")}
    >
      {children}
    </div>
  );
}

type Props = {
  board: Board;
  change: (board: Board) => void;
  show: (modal: Dialog) => void;
  busy: boolean;
  upload: (files: File[]) => Promise<void>;
};
export function TierBoard({ board, change, show, busy, upload }: Props) {
  const { rows } = board;
  const pool = rows[rows.length - 1];
  const [drag, setDrag] = useState("");
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 6 },
    }),
  );
  const input = useRef<HTMLInputElement>(null);

  const zone = (row: Row) => (
    <Zone row={row}>
      {row.items.map((item) => (
        <Tile key={item.id} item={item} open={() => show({ item })} />
      ))}
      {!row.items.length && <small>Tarik item ke sini</small>}
    </Zone>
  );

  const floating = drag
    ? rows.flatMap((row) => row.items).find((item) => item.id === drag)
    : undefined;
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={(e) => setDrag(String(e.active.id))}
      onDragCancel={() => setDrag("")}
      onDragEnd={(e) => {
        setDrag("");
        if (!e.over) return;
        const target = rows.find((row) => row.id === e.over?.id);
        if (!target) return;
        const rect = e.active.rect.current.translated;
        let before: string | undefined;
        if (rect) {
          const x = rect.left + rect.width / 2,
            y = rect.top + rect.height / 2;
          for (const el of document.querySelectorAll<HTMLElement>(
            `[data-zone="${CSS.escape(target.id)}"] [data-item]`,
          )) {
            if (el.dataset.item === drag) continue;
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
        change(move(board, String(e.active.id), target.id, before));
      }}
    >
      <div className="board">
        {rows.slice(0, -1).map((row) => (
          <div className="line" key={row.id}>
            <button
              className={"label " + (row.name.length > 2 ? "long" : "")}
              style={{ background: row.color }}
              onClick={() => show({ tier: row })}
            >
              {row.name}
            </button>
            {zone(row)}
            <button
              title={"Atur tier " + row.name}
              onClick={() => show({ tier: row })}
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
  );
}
