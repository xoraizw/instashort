"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeletePropertyButton({
  propertyId,
  propertyName,
  variant = "row",
  redirectHome = false,
}: {
  propertyId: string;
  propertyName: string;
  variant?: "row" | "header";
  redirectHome?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (
      !confirm(
        `Delete "${propertyName}"? This removes all photos, clips, audio, and rendered videos for this property.`
      )
    )
      return;
    setBusy(true);
    try {
      const res = await fetch(`/api/properties/${propertyId}`, { method: "DELETE" });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        alert(j.error || `Failed (${res.status})`);
        return;
      }
      if (redirectHome) router.push("/");
      else router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (variant === "header") {
    return (
      <button
        onClick={remove}
        disabled={busy}
        className="border border-rule px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-dim hover:border-accent hover:text-accent disabled:opacity-40 transition-colors"
      >
        {busy ? "purging…" : "× wipe production"}
      </button>
    );
  }
  return (
    <button
      onClick={remove}
      disabled={busy}
      aria-label="Delete property"
      title="Wipe this production"
      className="h-7 w-7 border border-rule text-ink-muted hover:border-accent hover:text-accent disabled:opacity-40 transition-colors font-mono text-sm"
    >
      ×
    </button>
  );
}
