// Client-safe URL helpers for asset paths. Pulled out of lib/storage.ts because
// that file imports `fs` (Node-only) for the read/write helpers and can't be
// bundled into client components. These three string-builders can be imported
// from anywhere — server components, client components, route handlers.

export function rawAssetUrl(propertyId: string, filename: string) {
  return `/storage/properties/${propertyId}/raw/${encodeURIComponent(filename)}`;
}

export function clipUrl(propertyId: string, filename: string) {
  return `/storage/properties/${propertyId}/clips/${encodeURIComponent(filename)}`;
}

export function finalVideoUrl(propertyId: string, filename: string) {
  return `/storage/properties/${propertyId}/final/${encodeURIComponent(filename)}`;
}
