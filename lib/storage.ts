import { promises as fs } from "fs";
import path from "path";

const STORAGE_DIR = path.join(process.cwd(), "storage");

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

export function rawAssetUrl(propertyId: string, filename: string) {
  return `/api/file/${propertyId}/raw/${encodeURIComponent(filename)}`;
}
