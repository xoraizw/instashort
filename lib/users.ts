import { promises as fs } from "fs";
import path from "path";

const USERS_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "users");

// Offline build: no per-user cap on produced videos.
// (The online build keeps this at 1 for the soft launch.)
export const VIDEO_QUOTA = Number.POSITIVE_INFINITY;

export interface AppUser {
  id: string;
  name: string;
  videosGenerated: number;
  createdAt: string;
}

function slug(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "guest"
  );
}

export function userIdFromName(name: string): string {
  return `u_${slug(name)}`;
}

function userFile(id: string): string {
  return path.join(USERS_DIR, `${id}.json`);
}

export async function getUser(id: string): Promise<AppUser | null> {
  try {
    return JSON.parse(await fs.readFile(userFile(id), "utf-8")) as AppUser;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

export async function saveUser(user: AppUser): Promise<void> {
  await fs.mkdir(USERS_DIR, { recursive: true });
  await fs.writeFile(userFile(user.id), JSON.stringify(user, null, 2), "utf-8");
}

export async function getOrCreateUser(name: string): Promise<AppUser> {
  const id = userIdFromName(name);
  const existing = await getUser(id);
  if (existing) return existing;
  const user: AppUser = {
    id,
    name: name.trim().slice(0, 60) || "Guest",
    videosGenerated: 0,
    createdAt: new Date().toISOString(),
  };
  await saveUser(user);
  return user;
}

export function remainingQuota(user: AppUser | null): number {
  // Offline build is uncapped — return Infinity regardless of whether a user
  // record exists. (The online build returns 0 when there's no user.)
  if (!Number.isFinite(VIDEO_QUOTA)) return Number.POSITIVE_INFINITY;
  if (!user) return 0;
  return Math.max(0, VIDEO_QUOTA - user.videosGenerated);
}
