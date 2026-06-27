import { NextResponse } from "next/server";

// Read-only demo mode. When true:
//  - the UI hides every control that mutates state (upload, score, direct,
//    produce, framing toggle, variations reorder, delete buttons)
//  - API routes that mutate refuse with 405
// Auto-on when running on Vercel (filesystem is non-writable there); can also
// be forced via READ_ONLY=1 locally for quick visual checks.
export const READ_ONLY: boolean =
  process.env.READ_ONLY === "1" || !!process.env.VERCEL;

// Drop into the top of any route handler that mutates state. Returns a 405
// when read-only is on; returns `null` otherwise so the handler proceeds.
export function readOnlyGate(): NextResponse | null {
  if (!READ_ONLY) return null;
  return NextResponse.json(
    { error: "This deploy is a read-only demo. Run the project locally to make changes." },
    { status: 405 }
  );
}
