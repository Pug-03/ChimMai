import { forwardRef, useId, type ReactNode } from "react";

/**
 * In-app confirmation sheet built on the native modal <dialog> (focus,
 * Esc / back gesture and focus return come from the browser). Open it with
 * `ref.current.showModal()`. The safe choice gets focus first.
 */
const ConfirmDialog = forwardRef<
  HTMLDialogElement,
  {
    title: string;
    children?: ReactNode;
    cancelLabel: string;
    confirmLabel: string;
    danger?: boolean;
    onConfirm: () => void;
  }
>(function ConfirmDialog({ title, children, cancelLabel, confirmLabel, danger, onConfirm }, ref) {
  const titleId = useId();
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      {...({ closedby: "any" } as object)}
      className="ds-sheet"
      onClose={(e) => {
        const d = e.currentTarget;
        if (d.returnValue === "confirm") onConfirm();
        d.returnValue = "";
      }}
    >
      <h2 id={titleId} className="text-2xl font-extrabold text-bark-800">
        {title}
      </h2>
      {children && <div className="mt-2 text-lg leading-snug text-bark-700">{children}</div>}
      <form method="dialog" className="mt-5 grid gap-2.5">
        <button
          value="confirm"
          className={`min-h-14 rounded-2xl text-xl font-bold text-white shadow-md ${
            danger ? "bg-red-600 active:bg-red-700" : "bg-leaf-600 active:bg-leaf-700"
          }`}
        >
          {confirmLabel}
        </button>
        <button
          value="cancel"
          autoFocus
          className="min-h-14 rounded-2xl border-3 border-leaf-500 bg-white text-xl font-bold text-leaf-800 active:bg-leaf-50"
        >
          {cancelLabel}
        </button>
      </form>
    </dialog>
  );
});

export default ConfirmDialog;
