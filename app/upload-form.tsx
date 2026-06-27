"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function UploadForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileCount, setFileCount] = useState(0);
  const [name, setName] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const form = new FormData(e.currentTarget);
      const res = await fetch("/api/properties", { method: "POST", body: form });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || `Upload failed (${res.status})`);
      }
      const { property } = (await res.json()) as { property: { id: string } };
      router.push(`/property/${property.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="relative border border-rule bg-panel/60 backdrop-blur-[1px]"
    >
      {/* SLATE STRIP — header */}
      <div className="flex items-center justify-between border-b border-rule px-5 py-3 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
        <span className="inline-flex items-center gap-2 text-ink-dim">
          <span className="w-1.5 h-1.5 bg-accent rounded-full" />
          slate ready
        </span>
        <span>
          scene <span className="text-ink tabular-nums">01</span>
          <span className="mx-2 text-rule-strong">·</span>
          take <span className="text-ink tabular-nums">01</span>
          <span className="mx-2 text-rule-strong">·</span>
          roll <span className="text-ink tabular-nums">A</span>
        </span>
      </div>

      <div className="perfs opacity-20" />

      {/* THREE SLATE FIELDS */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Property slug */}
        <SlateField label="A ⁄ Slug" hint="property name on slate" wide>
          <input
            name="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value.toUpperCase())}
            placeholder="123 PINE ST"
            autoComplete="off"
            className="w-full bg-transparent font-[family-name:var(--font-bs-display)] font-black text-3xl sm:text-4xl tracking-tight focus:outline-none uppercase placeholder:text-ink-muted/40 caret-accent"
          />
        </SlateField>

        {/* Tone */}
        <SlateField label="B ⁄ Tone" hint="direction note">
          <div className="relative">
            <select
              name="tone"
              defaultValue="luxury"
              className="w-full bg-transparent font-[family-name:var(--font-bs-display)] font-black text-3xl sm:text-4xl tracking-tight uppercase focus:outline-none appearance-none cursor-pointer pr-6"
            >
              <option value="luxury" className="bg-canvas text-ink">LUXURY</option>
              <option value="family" className="bg-canvas text-ink">FAMILY</option>
              <option value="investor" className="bg-canvas text-ink">INVESTOR</option>
            </select>
            <span className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-accent font-[family-name:var(--font-bs-display)] text-2xl">
              ▾
            </span>
          </div>
        </SlateField>

        {/* Photos */}
        <SlateField
          label="C ⁄ Roll"
          hint={fileCount > 0 ? `${fileCount} stills loaded` : "stills · 10–60"}
        >
          <label className="block cursor-pointer">
            <input
              name="photos"
              type="file"
              multiple
              accept="image/*"
              required
              onChange={(e) => setFileCount(e.target.files?.length ?? 0)}
              className="sr-only"
            />
            <span
              className={
                "font-[family-name:var(--font-bs-display)] font-black text-3xl sm:text-4xl tracking-tight uppercase block transition-colors " +
                (fileCount > 0 ? "text-accent" : "text-ink hover:text-accent")
              }
            >
              {fileCount > 0
                ? `${String(fileCount).padStart(2, "0")} STILLS ▸`
                : "▶ LOAD ROLL"}
            </span>
          </label>
        </SlateField>
      </div>

      {error ? (
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent border-t border-rule px-5 py-3">
          ⚠ err · {error}
        </p>
      ) : null}

      {/* ACTION BAR */}
      <div className="flex items-stretch border-t border-rule">
        <p className="flex-1 px-5 py-4 text-[10px] font-mono uppercase tracking-[0.22em] text-ink-muted self-center">
          out · 1080×1920 · 30 fps · h264 · ~30–45s
        </p>
        <button
          type="submit"
          disabled={busy}
          className="group relative px-8 py-4 bg-accent text-canvas font-[family-name:var(--font-bs-display)] font-black text-2xl sm:text-3xl tracking-tight uppercase hover:bg-accent-2 disabled:opacity-50 transition-colors inline-flex items-center gap-3 self-stretch"
        >
          {busy ? "rolling…" : "▶ roll camera"}
        </button>
      </div>
    </form>
  );
}

function SlateField({
  label,
  hint,
  children,
  wide = false,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className={
        "px-5 py-5 border-b border-rule lg:border-b-0 lg:border-r last:border-r-0 " +
        (wide ? "lg:col-span-6" : "lg:col-span-3")
      }
    >
      <div className="flex items-baseline justify-between mb-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
          {label}
        </span>
        {hint ? (
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted/70">
            {hint}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}
