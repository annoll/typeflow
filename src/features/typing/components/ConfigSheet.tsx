"use client";

import { useRef } from "react";
import { ConfigBar } from "./ConfigBar";

/** Bottom sheet for phones. `<dialog>` handles focus and Esc. */
export function ConfigSheet() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <div className="flex justify-center sm:hidden">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="min-h-11 rounded-md border border-border-strong px-4 text-small"
      >
        Test settings
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Test settings"
        // A click on the dialog element itself is a click on the backdrop.
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="mx-0 mt-auto mb-0 w-full max-w-none rounded-t-lg border-t border-border bg-surface text-text backdrop:bg-black/50"
      >
        <div className="flex flex-col gap-4 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <ConfigBar />
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="min-h-11 rounded-md bg-accent text-small font-medium text-accent-fg"
          >
            Done
          </button>
        </div>
      </dialog>
    </div>
  );
}
