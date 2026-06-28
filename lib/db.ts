import { promises as fs } from "fs";
import path from "path";
import { Beat, Property, beatsToScenes } from "./types";

const DATA_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
const PROPERTIES_DIR = path.join(DATA_DIR, "properties");

async function ensureDirs() {
  await fs.mkdir(PROPERTIES_DIR, { recursive: true });
}

function propertyFile(id: string) {
  return path.join(PROPERTIES_DIR, `${id}.json`);
}

// Promote legacy fields from older saved properties so the rest of the code
// can assume the new shape. Runs on every read.
function migrateOnRead(p: Property): Property {
  if (!p.activeRenderer) p.activeRenderer = "kenburns";

  if (p.beatSheet && (!p.beatSheets || p.beatSheets.length === 0)) {
    p.beatSheets = [p.beatSheet];
    p.activeBeatSheetId ||= p.beatSheet.id ?? "legacy";
  }

  for (const sheet of p.beatSheets ?? []) {
    const s = sheet as typeof sheet & { beats?: Beat[]; scenes?: unknown };
    if ((!s.scenes || (s.scenes as unknown[]).length === 0) && s.beats?.length) {
      for (const b of s.beats) {
        if (b.clipFilename && !b.kenburnsClipFilename) b.kenburnsClipFilename = b.clipFilename;
      }
      sheet.scenes = beatsToScenes(s.beats);
    }
    if (!sheet.scenes) sheet.scenes = [];
    if (!sheet.id) sheet.id = "legacy";
    if (!sheet.name) sheet.name = "Variation 1";
    if (!sheet.createdAt) sheet.createdAt = p.createdAt;
  }

  if (!p.activeBeatSheetId && p.beatSheets?.[0]) {
    p.activeBeatSheetId = p.beatSheets[0].id;
  }
  return p;
}

export async function saveProperty(property: Property): Promise<void> {
  await ensureDirs();
  property.updatedAt = new Date().toISOString();
  await fs.writeFile(propertyFile(property.id), JSON.stringify(property, null, 2), "utf-8");
}

export async function getProperty(id: string): Promise<Property | null> {
  try {
    const raw = await fs.readFile(propertyFile(id), "utf-8");
    return migrateOnRead(JSON.parse(raw) as Property);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

export async function deleteProperty(id: string): Promise<boolean> {
  try {
    await fs.rm(propertyFile(id));
    return true;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw err;
  }
}

// Offline build is single-user: the ownerId arg is accepted but ignored so
// existing JSONs (which may carry an old owner id) still show up.
export async function listProperties(_ownerId?: string): Promise<Property[]> {
  await ensureDirs();
  const files = await fs.readdir(PROPERTIES_DIR);
  const properties: Property[] = [];
  for (const file of files) {
    if (!file.endsWith(".json")) continue;
    const raw = await fs.readFile(path.join(PROPERTIES_DIR, file), "utf-8");
    properties.push(migrateOnRead(JSON.parse(raw) as Property));
  }
  return properties.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
