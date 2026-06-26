import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { audioDir, clipsDir, finalDir, rawDir } from "@/lib/storage";

export const runtime = "nodejs";

const KINDS: Record<string, (id: string) => string> = {
  raw: rawDir,
  clips: clipsDir,
  audio: audioDir,
  final: finalDir,
};

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
};

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ propertyId: string; kind: string; filename: string }> }
) {
  const { propertyId, kind, filename } = await ctx.params;
  const dirFn = KINDS[kind];
  if (!dirFn) return NextResponse.json({ error: "Bad kind" }, { status: 400 });
  const safeName = path.basename(decodeURIComponent(filename));
  const fullPath = path.join(dirFn(propertyId), safeName);
  try {
    const data = await fs.readFile(fullPath);
    const ext = path.extname(safeName).toLowerCase();
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": MIME[ext] ?? "application/octet-stream",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
