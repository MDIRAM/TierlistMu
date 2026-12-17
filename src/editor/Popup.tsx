import { useRef, useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
export function Popup({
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
