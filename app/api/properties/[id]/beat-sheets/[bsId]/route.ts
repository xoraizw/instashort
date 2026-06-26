import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { getProperty, saveProperty } from "@/lib/db";
import { audioDir, clipsDir } from "@/lib/storage";

export const runtime = "nodejs";

export async function DELETE(
  _req: NextRequest,
  ctx: { params: Promise<{ id: string; bsId: string }> }
) {
  const { id, bsId } = await ctx.params;
  const property = await getProperty(id);
  if (!property) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const sheets = property.beatSheets ?? [];
  const idx = sheets.findIndex((s) => s.id === bsId);
  if (idx === -1) {
    return NextResponse.json({ error: "Beat sheet not found" }, { status: 404 });
  }

  // Remove this variation's clip + audio files from disk.
  const removed = sheets[idx];
  const filesToRemove: string[] = [];
  for (const scene of removed.scenes ?? []) {
    if (scene.audioFilename)
      filesToRemove.push(path.join(audioDir(property.id), scene.audioFilename));
    for (const shot of scene.shots) {
      if (shot.kenburnsClipFilename)
        filesToRemove.push(path.join(clipsDir(property.id), shot.kenburnsClipFilename));
      if (shot.aiClipFilename)
        filesToRemove.push(path.join(clipsDir(property.id), shot.aiClipFilename));
    }
  }
  await Promise.all(filesToRemove.map((p) => fs.rm(p).catch(() => {})));

  property.beatSheets = sheets.filter((s) => s.id !== bsId);
  // If we deleted the active sheet, fall back to whatever remains.
  if (property.activeBeatSheetId === bsId) {
    property.activeBeatSheetId = property.beatSheets[0]?.id;
  }
  if (property.beatSheet?.id === bsId) {
    property.beatSheet = property.beatSheets[0];
  }

  await saveProperty(property);
  return NextResponse.json({ property });
}

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string; bsId: string }> }
) {
  const { id, bsId } = await ctx.params;
  const property = await getProperty(id);
  if (!property) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as { name?: string };
  const sheet = property.beatSheets?.find((s) => s.id === bsId);
  if (!sheet) return NextResponse.json({ error: "Beat sheet not found" }, { status: 404 });

  if (typeof body.name === "string" && body.name.trim()) {
    sheet.name = body.name.trim().slice(0, 60);
  }
  await saveProperty(property);
  return NextResponse.json({ property });
}
