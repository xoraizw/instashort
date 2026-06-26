import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { deleteProperty, getProperty } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const property = await getProperty(id);
  if (!property) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ property });
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const property = await getProperty(id);
  if (!property) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Blow away everything the property owns: photos, clips, audio, final videos.
  const storageDir = path.join(process.cwd(), "storage", "properties", id);
  await fs.rm(storageDir, { recursive: true, force: true }).catch(() => {});

  await deleteProperty(id);
  return NextResponse.json({ ok: true });
}
