/**
 * Sanity image CDN URLs can be resized on request; other URLs (built-in images in /public) are returned as they are.
 * Kept apart from lib/sanity.ts so components can use it without loading the Sanity client.
 */
export function sizedImage(url: string | null | undefined, width: number): string | undefined {
  if (!url) return undefined
  return url.includes("cdn.sanity.io") ? `${url}?w=${width}&fm=jpg&q=80&fit=max` : url
}
