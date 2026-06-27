import Link from "next/link";
import { listProperties } from "@/lib/db";
import { Property } from "@/lib/types";
import { READ_ONLY } from "@/lib/mode";
import { UploadForm } from "./upload-form";
import { DeletePropertyButton } from "./property-actions";

export const dynamic = "force-dynamic";

export default async function Home() {
  const properties = await listProperties();
  return (
    <div className="min-h-screen text-ink">
      <TopBar count={properties.length} />

      <main className="mx-auto max-w-6xl px-6">
        {/* ─── HERO ─────────────────────────────────────────────────── */}
        <section className="pt-20 pb-16 stagger">
          <p className="eyebrow flex items-center gap-3">
            <span className="text-accent">◢</span> real estate ⁄ vertical shorts ⁄ local rig
          </p>

          <h1 className="font-[family-name:var(--font-bs-display)] mt-6 leading-[0.85] tracking-tight">
            <span className="block text-[clamp(3.5rem,11vw,9rem)] font-black">
              TURN STILLS
            </span>
            <span className="block text-[clamp(3.5rem,11vw,9rem)] font-black">
              INTO <span className="text-accent">SHORTS</span>
              <span className="text-accent">.</span>
            </span>
          </h1>

          <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-3 font-mono text-xs uppercase tracking-[0.18em] text-ink-dim">
            <span>
              <span className="text-ink-muted">v</span>0.1
              <span className="mx-2 text-rule-strong">⁄</span>
              <span className="text-ok">running offline</span>
            </span>
            <span>
              <span className="text-ink-muted">format</span>{" "}
              <span className="text-ink">1080×1920</span>{" "}
              <span className="mx-1 text-rule-strong">·</span>{" "}
              <span className="text-ink">30 fps</span>
            </span>
            <span>
              <span className="text-ink-muted">cost gate</span>{" "}
              <span className="text-ok">off</span>
            </span>
            <Link
              href="/dashboard"
              className="ml-auto text-ink hover:text-accent transition-colors flex items-center gap-2"
            >
              dashboard <span className="text-accent">→</span>
            </Link>
          </div>
        </section>

        <Rule />

        {/* ─── 01 — NEW SHOOT (hidden in read-only demo) ────────────── */}
        {READ_ONLY ? (
          <section className="py-12 grid grid-cols-12 gap-8 items-center">
            <aside className="col-span-12 lg:col-span-5 space-y-4">
              <p className="eyebrow">Demo ⁄ Read-only</p>
              <h2 className="font-[family-name:var(--font-bs-display)] font-black tracking-tight text-[clamp(2.5rem,4.5vw,4rem)] leading-[0.85]">
                BROWSE <span className="text-accent">ONLY</span>.
              </h2>
            </aside>
            <div className="col-span-12 lg:col-span-7 border border-rule bg-panel/40 p-6">
              <p className="text-sm text-ink-dim leading-relaxed">
                This live URL serves the bundled demo productions for
                viewing. Uploads, scoring, direction and renders are
                disabled — every action would need a writable filesystem,
                which serverless platforms don&apos;t provide.
              </p>
              <p className="mt-3 text-xs font-mono uppercase tracking-[0.2em] text-ink-muted">
                <span className="text-accent">▸</span> clone the repo to run the full rig locally
              </p>
            </div>
          </section>
        ) : (
          <section className="py-16 grid grid-cols-12 gap-8">
            <aside className="col-span-12 lg:col-span-3 space-y-4">
              <p className="eyebrow">Section 01 ⁄ New shoot</p>
              <h2 className="font-[family-name:var(--font-bs-display)] font-black tracking-tight text-[clamp(2.75rem,5vw,4.5rem)] leading-[0.85]">
                ROLL<br />
                <span className="text-accent">FRESH</span><br />
                TAPE.
              </h2>
              <p className="text-sm text-ink-dim max-w-xs">
                Drop your stills, pick a tone, the bay does the rest.
                10–60 photos works best.
              </p>
            </aside>

            <div className="col-span-12 lg:col-span-9">
              <UploadForm />
            </div>
          </section>
        )}

        <Rule />

        {/* ─── 02 — ROSTER ──────────────────────────────────────────── */}
        <section className="py-16">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <p className="eyebrow">Section 02 ⁄ Roster</p>
              <h2 className="font-[family-name:var(--font-bs-display)] font-black tracking-tight text-[clamp(2.75rem,5vw,4.5rem)] leading-[0.85] mt-2">
                ON THE BAY.
              </h2>
            </div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-ink-dim">
              <span className="text-ink-muted">count</span>{" "}
              <span className="text-ink text-2xl font-[family-name:var(--font-bs-display)] align-middle tabular-nums">
                {properties.length.toString().padStart(2, "0")}
              </span>
            </p>
          </div>

          {properties.length === 0 ? (
            <div className="mt-12 border border-dashed border-rule p-12 text-center">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">
                [ no productions on the roster ]
              </p>
              <p className="text-sm text-ink-dim mt-2">
                Roll your first tape above to populate this list.
              </p>
            </div>
          ) : (
            <ul className="mt-8 border-y border-rule">
              {properties.map((p, i) => (
                <RosterRow
                  key={p.id}
                  property={p}
                  index={i}
                  total={properties.length}
                />
              ))}
            </ul>
          )}
        </section>

        <Footer />
      </main>
    </div>
  );
}

/* ─── parts ─────────────────────────────────────────────────────────── */

function TopBar({ count }: { count: number }) {
  return (
    <header className="border-b border-rule bg-canvas/85 backdrop-blur-sm sticky top-0 z-40">
      <div className="mx-auto max-w-6xl px-6 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-baseline gap-3">
          <span className="font-[family-name:var(--font-bs-display)] font-black text-2xl tracking-tight">
            quickshort<span className="text-accent">.</span>
          </span>
          <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
            local production bay
          </span>
        </Link>
        <div className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.18em]">
          <span className="hidden sm:inline text-ink-dim">
            <span className="text-ink-muted">roster </span>
            <span className="text-ink tabular-nums">{count.toString().padStart(2, "0")}</span>
          </span>
          <span className="text-rule-strong hidden sm:inline">|</span>
          <span className="inline-flex items-center gap-2 text-accent">
            <span className="rec-dot" /> rec
          </span>
        </div>
      </div>
    </header>
  );
}

function RosterRow({
  property,
  index,
  total,
}: {
  property: Property;
  index: number;
  total: number;
}) {
  const finals = property.finalVideos?.length ?? 0;
  return (
    <li className="relative group border-b border-rule last:border-b-0">
      <Link
        href={`/property/${property.id}`}
        className="grid grid-cols-12 gap-4 items-center px-2 py-6 transition-colors hover:bg-panel/70"
      >
        <span className="col-span-1 font-mono text-[11px] text-ink-muted tabular-nums">
          {(index + 1).toString().padStart(2, "0")}
          <span className="text-rule-strong">⁄{total.toString().padStart(2, "0")}</span>
        </span>

        <span className="col-span-12 sm:col-span-5">
          <span className="font-[family-name:var(--font-bs-display)] font-black uppercase tracking-tight text-3xl sm:text-4xl block leading-[0.95] transition-colors group-hover:text-accent">
            {property.name}
          </span>
          <span className="block mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
            id {property.id.slice(0, 8)}
          </span>
        </span>

        <span className="col-span-4 sm:col-span-2 font-mono text-[11px] uppercase text-ink-dim">
          <span className="text-ink-muted block">stills</span>
          <span className="text-ink tabular-nums">
            {property.assets.length.toString().padStart(2, "0")}
          </span>
        </span>

        <span className="col-span-4 sm:col-span-1 font-mono text-[11px] uppercase text-ink-dim">
          <span className="text-ink-muted block">tone</span>
          <span className="text-ink">{property.tone}</span>
        </span>

        <span className="col-span-4 sm:col-span-2 font-mono text-[11px] uppercase">
          <span className="text-ink-muted block">status</span>
          <StatusPill status={property.status} />
          {finals > 0 ? (
            <span className="text-ink-dim ml-2">· {finals} cut</span>
          ) : null}
        </span>

        <span className="col-span-12 sm:col-span-1 flex justify-end pr-12 sm:pr-12">
          <span className="font-[family-name:var(--font-bs-display)] text-3xl text-ink-muted transition-all group-hover:text-accent group-hover:translate-x-1">
            →
          </span>
        </span>
      </Link>
      {READ_ONLY ? null : (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <DeletePropertyButton propertyId={property.id} propertyName={property.name} />
        </div>
      )}
    </li>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, { c: string; label: string }> = {
    idle:            { c: "text-ink-dim",  label: "idle"     },
    scoring:         { c: "text-accent-2", label: "scoring"  },
    rendering_clips: { c: "text-accent-2", label: "rendering"},
    rendering:       { c: "text-accent-2", label: "rendering"},
    done:            { c: "text-ok",       label: "done"     },
    failed:          { c: "text-accent",   label: "failed"   },
  };
  const s = map[status] ?? { c: "text-ink-dim", label: status };
  return (
    <span className={`inline-flex items-center gap-1.5 ${s.c}`}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: "currentColor" }} />
      {s.label}
    </span>
  );
}

function Rule() {
  return (
    <div className="relative h-px bg-rule">
      <span className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-px w-2 h-2 bg-accent rotate-45" />
      <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-px w-2 h-2 bg-accent rotate-45" />
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-rule mt-8 py-10 flex items-center justify-between flex-wrap gap-3">
      <span className="font-[family-name:var(--font-bs-display)] font-black text-3xl tracking-tight">
        quickshort<span className="text-accent">.</span>
      </span>
      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
        local rig ⁄ unlimited renders ⁄ no cloud
      </span>
    </footer>
  );
}
