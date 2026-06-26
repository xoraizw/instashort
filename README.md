# property — offline build

Local-filesystem twin of the `pic-to-video` (online) build. Same app, same
features; data lives in `data/` JSON files and media lives in `storage/` on
disk instead of in Supabase Postgres + Storage.

## Why two folders

- **`pic-to-video/` (online)** — Supabase-backed. The one you push to GitHub and
  deploy. Multi-user safe, files in cloud storage, can run on Render.
- **`pic-to-video-offline/` (this one)** — Filesystem-backed. Faster local
  iteration, no network calls for data/files, no Supabase needed. Good for dev,
  demos without internet, or working on rendering tweaks where Supabase round
  trips just slow you down.

## Switching

The folders are separate and independent — no symlinks, no shared state. You
literally `cd` into one or the other and run `npm run dev`.

| | Port | Reads/writes |
|---|---|---|
| `pic-to-video/` | **3030** | Supabase project (`cifpncnoibjnxtvixgig.supabase.co`) |
| `pic-to-video-offline/` | **3031** | Local `./data/` JSON + `./storage/` files |

Different ports means you can run **both at once** if you want (one for online
testing, one for offline tinkering).

## Setup

1. `cd pic-to-video-offline`
2. `npm install` (already done)
3. `npm run dev` → http://localhost:3031

That's it — no Supabase, no schema, no bucket. The `data/` and `storage/`
folders carry the Test property and the brand outro voice cache from the
migration, so it works out of the box.

## What's NOT in this build

- `lib/supabase.ts`
- `supabase/` (schema + setup docs)
- `scripts/migrate-to-supabase.mjs`
- `render.yaml` (this build isn't meant to deploy)
- `@supabase/supabase-js` dependency

## Maintenance reality check

Two parallel codebases will drift. Any feature you add to one needs to be ported
to the other, or merged via a `STORAGE_BACKEND=local|supabase` env switch in a
single codebase later.
