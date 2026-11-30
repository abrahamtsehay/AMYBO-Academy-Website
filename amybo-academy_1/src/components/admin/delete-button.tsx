"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { deleteItem } from "@/app/admin/actions";

/** Two-step delete: first click asks for confirmation inline, second click deletes. */
export function DeleteButton({ type, id }: { type: string; id: string }) {
  const [armed, setArmed] = useState(false);
  if (!armed)
    return (
      <button type="button" onClick={() => setArmed(true)} className="inline-flex items-center gap-1.5 text-sm text-danger">
        <Trash2 className="size-4" aria-hidden /> Delete
      </button>
    );
  return (
    <form action={deleteItem} className="flex items-center gap-2 text-sm">
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="id" value={id} />
      <span className="text-muted">Delete permanently?</span>
      <button className="rounded-lg bg-danger px-3 py-1.5 font-semibold text-white">Delete</button>
      <button type="button" onClick={() => setArmed(false)} className="px-2 py-1.5 text-muted">
        Cancel
      </button>
    </form>
  );
}
