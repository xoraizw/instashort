import Link from "next/link";
import { listProperties } from "@/lib/db";
import { formatUsd } from "@/lib/cost";
import { finalVideoUrl } from "@/lib/storage";
import { FinalVideo, Property } from "@/lib/types";

export const dynamic = "force-dynamic";

interface VideoRow {
  property: Property;
  video: FinalVideo;
}

export default async function DashboardPage() {
  const properties = await listProperties();

  const rows: VideoRow[] = properties.flatMap((p) =>
    (p.finalVideos ?? []).map((v) => ({ property: p, video: v }))
  );
  rows.sort((a, b) => b.video.generatedAt.localeCompare(a.video.generatedAt));

  const totalCost = rows.reduce((s, r) => s + (r.video.costUsd ?? 0), 0);
  const aiVideos = rows.filter((r) => r.video.renderer === "ai");
  const kbVideos = rows.filter((r) => r.video.renderer !== "ai");
  const aiCost = aiVideos.reduce((s, r) => s + (r.video.costUsd ?? 0), 0);

  const byDay = new Map<string, number>();
  for (const r of rows) {
    const day = r.video.generatedAt.slice(0, 10);
    byDay.set(day, (byDay.get(day) ?? 0) + (r.video.costUsd ?? 0));
  }
  const dailySpend = [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14);
  const maxDaily = Math.max(0.01, ...dailySpend.map(([, v]) => v));

  return (
    <div className="min-h-screen text-ink">
      {/* TOP BAR (kept consistent with home) */}
      <header className="border-b border-rule bg-canvas/85 backdrop-blur-sm sticky top-0 z-40">
        <div className="mx-auto max-w-6xl px-6 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-baseline gap-3">
            <span className="font-[family-name:var(--font-bs-display)] font-black text-2xl tracking-tight">
              quickshort<span className="text-accent">.</span>
            </span>
            <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
              dashboard ⁄ ledger
            </span>
          </Link>
          <Link
            href="/"
            className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-dim hover:text-accent transition-colors"
          >
            ← back to bay
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        {/* HERO */}
        <section className="pt-16 pb-10 stagger">
          <p className="eyebrow">Section 00 ⁄ Ledger</p>
          <h1 className="font-[family-name:var(--font-bs-display)] font-black tracking-tight text-[clamp(3rem,9vw,7rem)] leading-[0.85] mt-4">
            <span className="block">PRODUCTION</span>
            <span className="block text-accent">LEDGER<span className="text-accent">.</span></span>
          </h1>
          <p className="mt-6 max-w-xl text-sm text-ink-dim">
            Every cut you've rendered, in chronological order, with an
            estimated cost. Local rig — no billing, but the math still runs.
          </p>
        </section>

        {/* METRICS */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-rule border border-rule mb-12">
          <Metric label="Total spent" value={formatUsd(totalCost)} accent />
          <Metric label="Total cuts" value={rows.length.toString().padStart(2, "0")} />
          <Metric
            label="AI cuts"
            value={`${aiVideos.length.toString().padStart(2, "0")} · ${formatUsd(aiCost)}`}
            tint="amber"
          />
          <Metric
            label="Ken Burns"
            value={`${kbVideos.length.toString().padStart(2, "0")} · free`}
            tint="ok"
          />
        </section>

        {/* SPARKLINE */}
        {dailySpend.length > 0 ? (
          <section className="border border-rule p-6 mb-12 bg-panel/60">
            <div className="flex items-baseline justify-between mb-6">
              <p className="eyebrow">14-day burn</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
                max ⁄ <span className="text-ink">{formatUsd(maxDaily)}</span> per day
              </p>
            </div>
            <div className="flex items-end gap-2 h-28">
              {dailySpend.map(([day, amt]) => {
                const h = Math.max(3, Math.round((amt / maxDaily) * 100));
                return (
                  <div key={day} className="flex flex-col items-center flex-1 gap-1.5 group">
                    <div className="text-[9px] font-mono text-ink-muted tabular-nums opacity-0 group-hover:opacity-100 transition-opacity">
                      {amt > 0 ? formatUsd(amt) : ""}
                    </div>
                    <div
                      className="w-full bg-accent group-hover:bg-accent-2 transition-colors"
                      style={{ height: `${h}%` }}
                      title={`${day}: ${formatUsd(amt)}`}
                    />
                    <div className="text-[9px] font-mono text-ink-muted tabular-nums">
                      {day.slice(5)}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* TABLE */}
        <section className="border border-rule mb-16">
          <header className="flex items-baseline justify-between px-6 py-4 border-b border-rule">
            <h2 className="font-[family-name:var(--font-bs-display)] font-black text-3xl tracking-tight">
              ALL CUTS
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
              n = <span className="text-ink tabular-nums">{rows.length}</span>
            </p>
          </header>
          {rows.length === 0 ? (
            <p className="px-6 py-12 text-center font-mono text-xs uppercase tracking-[0.22em] text-ink-muted">
              [ no cuts rendered yet · go produce something ]
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-panel/50 text-ink-muted text-[10px] uppercase tracking-[0.22em] font-mono">
                  <tr>
                    <Th className="text-left pl-6">Production</Th>
                    <Th className="text-left">Variation</Th>
                    <Th className="text-left">Renderer</Th>
                    <Th className="text-right">Cost</Th>
                    <Th className="text-left">Rolled</Th>
                    <Th className="pr-6"></Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ property, video }) => (
                    <tr
                      key={video.id}
                      className="border-t border-rule hover:bg-panel/40 transition-colors"
                    >
                      <td className="pl-6 py-3.5">
                        <Link
                          href={`/property/${property.id}`}
                          className="font-[family-name:var(--font-bs-display)] font-black text-xl uppercase tracking-tight hover:text-accent transition-colors"
                        >
                          {property.name}
                        </Link>
                      </td>
                      <td className="py-3.5 text-ink-dim">
                        {video.beatSheetName ?? "—"}
                      </td>
                      <td className="py-3.5">
                        <RendererBadge renderer={video.renderer} />
                      </td>
                      <td className="py-3.5 text-right font-mono tabular-nums text-ink">
                        {formatUsd(video.costUsd ?? 0)}
                      </td>
                      <td className="py-3.5 font-mono text-xs text-ink-muted tabular-nums">
                        {new Date(video.generatedAt).toLocaleString()}
                      </td>
                      <td className="pr-6 py-3.5 text-right">
                        <a
                          href={finalVideoUrl(property.id, video.filename)}
                          className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-dim hover:text-accent transition-colors"
                          target="_blank"
                          rel="noreferrer"
                        >
                          open ↗
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-rule-strong bg-panel/70 font-mono uppercase tracking-[0.18em] text-[11px]">
                    <td className="pl-6 py-3 text-ink-muted" colSpan={3}>
                      Total
                    </td>
                    <td className="py-3 text-right text-ink tabular-nums">
                      {formatUsd(totalCost)}
                    </td>
                    <td colSpan={2} />
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>

        <p className="text-xs text-ink-muted mb-16 max-w-2xl">
          Costs are estimates based on LTX-Video-13B-distilled fal.ai pricing
          (~$0.10 per single clip, ~$0.15 per start/end keyframe clip).
          Actual billing may differ slightly.
        </p>
      </main>
    </div>
  );
}

function Metric({
  label,
  value,
  accent,
  tint,
}: {
  label: string;
  value: string;
  accent?: boolean;
  tint?: "amber" | "ok";
}) {
  const valueClass = accent
    ? "text-accent"
    : tint === "amber"
      ? "text-accent-2"
      : tint === "ok"
        ? "text-ok"
        : "text-ink";
  return (
    <div className="bg-canvas p-6 relative">
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
        {label}
      </p>
      <p
        className={`mt-2 font-[family-name:var(--font-bs-display)] font-black text-3xl sm:text-4xl tracking-tight tabular-nums ${valueClass}`}
      >
        {value}
      </p>
    </div>
  );
}

function Th({
  children,
  className = "",
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return <th className={`py-3 font-normal ${className}`}>{children}</th>;
}

function RendererBadge({ renderer }: { renderer?: string }) {
  if (renderer === "ai") {
    return (
      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent-2 border border-accent-2/40 px-2 py-0.5">
        ai · fal
      </span>
    );
  }
  return (
    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ok border border-ok/40 px-2 py-0.5">
      ken burns
    </span>
  );
}
