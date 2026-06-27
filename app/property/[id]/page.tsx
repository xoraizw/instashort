import Link from "next/link";
import { notFound } from "next/navigation";
import { getProperty } from "@/lib/db";
import { remainingQuota } from "@/lib/users";
import { rawAssetUrl } from "@/lib/storage";
import { READ_ONLY } from "@/lib/mode";
import { ScoreButton } from "./score-button";
import { DirectButton } from "./direct-button";
import { ProduceButton } from "./produce-button";
import { FramingToggle } from "./framing-toggle";
import { BeatSheetView } from "./beat-sheet-view";
import { FinalVideosList } from "./final-videos";
import { VariationsBar } from "./variations-bar";
import { DeletePropertyButton } from "../../property-actions";
import {
  FinalVideo,
  RendererKind,
  shotClipFor,
  getActiveBeatSheet,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const property = await getProperty(id);
  if (!property) notFound();
  const remaining = remainingQuota(null);

  const totalAssets = property.assets.length;
  const scoredCount = property.assets.filter((a) => a.score).length;
  const activeRenderer: RendererKind = property.activeRenderer ?? "kenburns";
  const sheets = property.beatSheets ?? [];
  const activeSheet = getActiveBeatSheet(property);
  const activeShots = activeSheet?.scenes.flatMap((s) => s.shots) ?? [];
  const totalBeats = activeShots.length;
  const renderedActive = activeShots.filter((s) => shotClipFor(s, activeRenderer)).length;
  const finals = property.finalVideos?.length ?? (property.finalVideoFilename ? 1 : 0);

  return (
    <div className="min-h-screen text-ink">
      {/* TOP BAR */}
      <header className="border-b border-rule bg-canvas/85 backdrop-blur-sm sticky top-0 z-40">
        <div className="mx-auto max-w-6xl px-6 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-baseline gap-3">
            <span className="font-[family-name:var(--font-bs-display)] font-black text-2xl tracking-tight">
              quickshort<span className="text-accent">.</span>
            </span>
            <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
              production · {property.id.slice(0, 8)}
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
        {/* SLATE HEADER */}
        <section className="pt-12 pb-10 stagger">
          <p className="eyebrow">
            Production card ⁄ created{" "}
            <span className="text-ink-dim tabular-nums">
              {new Date(property.createdAt).toLocaleDateString()}
            </span>
          </p>
          <div className="mt-4 flex items-end justify-between gap-6 flex-wrap">
            <h1 className="font-[family-name:var(--font-bs-display)] font-black uppercase tracking-tight leading-[0.85] text-[clamp(3rem,10vw,8rem)] break-words">
              {property.name}
            </h1>
            {READ_ONLY ? (
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted border border-rule px-3 py-1.5">
                read-only demo
              </span>
            ) : (
              <DeletePropertyButton
                propertyId={property.id}
                propertyName={property.name}
                variant="header"
                redirectHome
              />
            )}
          </div>

          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-px bg-rule border border-rule">
            <SlateChip label="Tone" value={property.tone} />
            <SlateChip label="Status" value={property.status} highlight />
            <SlateChip
              label="Renderer"
              value={activeRenderer === "ai" ? "ai · fal" : "ken burns"}
            />
            <SlateChip
              label="Variations"
              value={sheets.length.toString().padStart(2, "0")}
            />
          </div>

          {property.error ? (
            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.18em] text-accent border border-accent/40 px-4 py-3 break-all">
              ⚠ err · {property.error}
            </p>
          ) : null}

          <Stepper
            scored={scoredCount}
            total={totalAssets}
            beats={totalBeats}
            clipsActive={renderedActive}
            activeRenderer={activeRenderer}
            finals={finals}
          />
        </section>

        {/* 01 — STILLS */}
        <SectionShell
          number="01"
          title="STILLS"
          eyebrow={`${totalAssets} loaded · ${scoredCount} scored`}
          action={READ_ONLY ? null : <ScoreButton propertyId={property.id} />}
        >
          {property.assets.length === 0 ? (
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-muted">
              [ no stills on this roll ]
            </p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-2 mt-2">
              {property.assets.map((asset, i) => {
                const url = rawAssetUrl(property.id, asset.filename);
                const s = asset.score;
                return (
                  <div
                    key={asset.id}
                    className="relative aspect-[3/4] overflow-hidden border border-rule group"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt=""
                      className="w-full h-full object-cover grayscale-[15%] group-hover:grayscale-0 transition-all"
                    />
                    <span className="absolute top-1 left-1 font-mono text-[9px] tabular-nums bg-canvas/80 px-1 text-ink">
                      {(i + 1).toString().padStart(2, "0")}
                    </span>
                    {s ? (
                      <span
                        className={
                          "absolute bottom-1 right-1 font-mono text-[10px] tabular-nums px-1 " +
                          (s.quality >= 7
                            ? "bg-ok text-canvas"
                            : s.quality >= 4
                              ? "bg-accent-2 text-canvas"
                              : "bg-accent text-canvas")
                        }
                      >
                        {s.quality.toFixed(0)}
                      </span>
                    ) : (
                      <span className="absolute bottom-1 right-1 font-mono text-[9px] text-ink-muted bg-canvas/80 px-1">
                        —
                      </span>
                    )}
                    {s ? (
                      <span className="absolute bottom-1 left-1 font-mono text-[9px] uppercase text-ink bg-canvas/80 px-1 truncate max-w-[70%]">
                        {s.roomType}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </SectionShell>

        {/* 02 — DIRECTION */}
        <SectionShell
          number="02"
          title="DIRECTION"
          eyebrow={
            activeSheet
              ? `${sheets.length} variation${sheets.length === 1 ? "" : "s"} · viewing "${activeSheet.name}" (${activeSheet.scenes.length} scenes, ${totalBeats} shots)`
              : "Run Direct to write the first script"
          }
          action={
            READ_ONLY ? null : (
              <DirectButton
                propertyId={property.id}
                scoredCount={scoredCount}
                totalCount={totalAssets}
                existingCount={sheets.length}
              />
            )
          }
        >
          {sheets.length > 0 ? (
            <div className="mb-4">
              {READ_ONLY ? (
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
                  variations <span className="text-ink-dim tabular-nums">{sheets.length}</span>
                  <span className="mx-2 text-rule-strong">·</span>
                  showing <span className="text-ink">{activeSheet?.name ?? "—"}</span>
                </p>
              ) : (
                <VariationsBar
                  propertyId={property.id}
                  sheets={sheets}
                  activeId={activeSheet?.id ?? ""}
                />
              )}
            </div>
          ) : null}
          {activeSheet ? (
            <BeatSheetView property={property} />
          ) : (
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-muted">
              [ score stills first · then direct ]
            </p>
          )}
        </SectionShell>

        {/* 03 — PRODUCE */}
        {activeSheet ? (
          <SectionShell
            number="03"
            title="PRODUCE"
            eyebrow={
              (activeRenderer === "ai"
                ? "Render fal.ai clips, voice, composite"
                : "Render Ken Burns clips locally, voice, composite") +
              ` · variation "${activeSheet.name}"`
            }
            action={
              READ_ONLY ? null : (
                <ProduceButton
                  propertyId={property.id}
                  renderer={activeRenderer}
                  totalShots={totalBeats}
                  renderedShots={renderedActive}
                  quotaRemaining={remaining}
                />
              )
            }
          >
            {READ_ONLY ? null : (
              <FramingToggle
                propertyId={property.id}
                value={property.framingMode ?? "blur"}
              />
            )}
          </SectionShell>
        ) : null}

        {/* 04 — OUTPUT */}
        {(() => {
          const list: FinalVideo[] = property.finalVideos ?? [];
          if (list.length === 0 && property.finalVideoFilename) {
            list.push({
              id: "legacy",
              filename: property.finalVideoFilename,
              generatedAt: property.updatedAt,
            });
          }
          if (list.length === 0) return null;
          return (
            <SectionShell number="04" title="OUTPUT" eyebrow={`${list.length} cut${list.length === 1 ? "" : "s"} on the shelf`}>
              <FinalVideosList propertyId={property.id} videos={list} />
            </SectionShell>
          );
        })()}

        <div className="h-16" />
      </main>
    </div>
  );
}

/* ─── parts ─────────────────────────────────────────────────────────── */

function SectionShell({
  number,
  title,
  eyebrow,
  action,
  children,
}: {
  number: string;
  title: string;
  eyebrow?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-rule py-10">
      <div className="grid grid-cols-12 gap-6 mb-6">
        <div className="col-span-12 lg:col-span-3">
          <p className="eyebrow mb-2">Step {number}</p>
          <h2 className="font-[family-name:var(--font-bs-display)] font-black tracking-tight text-5xl leading-[0.9]">
            <span className="text-ink-muted">{number}</span>
            <span className="text-accent">⁄</span>
            <br />
            {title}
          </h2>
          {eyebrow ? (
            <p className="mt-3 text-xs text-ink-dim leading-relaxed max-w-[28ch]">
              {eyebrow}
            </p>
          ) : null}
        </div>
        <div className="col-span-12 lg:col-span-9">
          {action ? <div className="mb-4 flex justify-end">{action}</div> : null}
          {children}
        </div>
      </div>
    </section>
  );
}

function SlateChip({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="bg-canvas px-4 py-3">
      <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-ink-muted">
        {label}
      </p>
      <p
        className={
          "font-[family-name:var(--font-bs-display)] font-black uppercase tracking-tight text-2xl mt-1 " +
          (highlight ? "text-accent" : "text-ink")
        }
      >
        {value}
      </p>
    </div>
  );
}

function Stepper({
  scored,
  total,
  beats,
  clipsActive,
  activeRenderer,
  finals,
}: {
  scored: number;
  total: number;
  beats: number;
  clipsActive: number;
  activeRenderer: RendererKind;
  finals: number;
}) {
  const steps = [
    { label: "Stills",  value: `${total.toString().padStart(2, "0")}`,                       done: total > 0       },
    { label: "Scored",  value: `${scored.toString().padStart(2, "0")}/${total.toString().padStart(2, "0")}`, done: scored > 0      },
    { label: "Shots",   value: `${beats.toString().padStart(2, "0")}`,                       done: beats > 0       },
    { label: `Clips (${activeRenderer === "ai" ? "AI" : "KB"})`, value: `${clipsActive.toString().padStart(2, "0")}/${beats.toString().padStart(2, "0")}`, done: clipsActive > 0 },
    { label: "Cuts",    value: `${finals.toString().padStart(2, "0")}`,                      done: finals > 0      },
  ];
  return (
    <ol className="mt-6 flex items-stretch gap-px overflow-x-auto bg-rule border border-rule">
      {steps.map((s, i) => (
        <li
          key={s.label}
          className={
            "flex-1 min-w-[120px] bg-canvas px-3 py-3 relative " +
            (s.done ? "" : "opacity-60")
          }
        >
          <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-ink-muted">
            <span className="text-ink-dim mr-1">0{i + 1}</span> {s.label}
          </p>
          <p
            className={
              "mt-1 font-[family-name:var(--font-bs-display)] font-black text-2xl tracking-tight tabular-nums " +
              (s.done ? "text-ink" : "text-ink-muted")
            }
          >
            {s.value}
          </p>
          {s.done ? (
            <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-ok" />
          ) : null}
        </li>
      ))}
    </ol>
  );
}
