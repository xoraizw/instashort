import { promises as fs } from "fs";
import path from "path";

// Storage lives under /public so it serves directly from Next's static asset
// pipeline (and from Vercel's CDN in the read-only demo deploy). That means we
// never proxy media through an /api/file route — URLs like /storage/.../x.mp4
// resolve straight to the static file.
const STORAGE_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "storage");

export function rawDir(propertyId: string) {
  return path.join(STORAGE_DIR, "properties", propertyId, "raw");
}

export function clipsDir(propertyId: string) {
  return path.join(STORAGE_DIR, "properties", propertyId, "clips");
}

export function audioDir(propertyId: string) {
  return path.join(STORAGE_DIR, "properties", propertyId, "audio");
}

export function finalDir(propertyId: string) {
  return path.join(STORAGE_DIR, "properties", propertyId, "final");
}

export async function ensurePropertyDirs(propertyId: string) {
  await Promise.all([
    fs.mkdir(rawDir(propertyId), { recursive: true }),
    fs.mkdir(clipsDir(propertyId), { recursive: true }),
    fs.mkdir(audioDir(propertyId), { recursive: true }),
    fs.mkdir(finalDir(propertyId), { recursive: true }),
  ]);
}

export async function saveRawAsset(
  propertyId: string,
  filename: string,
  data: Buffer
): Promise<string> {
  await fs.mkdir(rawDir(propertyId), { recursive: true });
  const target = path.join(rawDir(propertyId), filename);
  await fs.writeFile(target, data);
  return target;
}

export async function readRawAsset(propertyId: string, filename: string): Promise<Buffer> {
  return fs.readFile(path.join(rawDir(propertyId), filename));
}

// URL helpers live in lib/asset-urls.ts (client-safe, no `fs` import).
// Re-exported here so existing server-side imports keep working.
export { rawAssetUrl, clipUrl, finalVideoUrl } from "./asset-urls";
