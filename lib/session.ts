// Offline build: no login screen, no per-user split. Every request runs as the
// same hard-coded local user. (The online build reads a cookie set by /api/login.)
export const SESSION_COOKIE = "ptv_uid";
export const OFFLINE_USER_ID = "u_local";

export async function currentUserId(): Promise<string | null> {
  return OFFLINE_USER_ID;
}
