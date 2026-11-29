/** Builds a wa.me link. Returns null when no number is configured yet. */
export function waLink(number: string | null | undefined, text?: string): string | null {
  const digits = (number ?? "").replace(/\D/g, "")
  if (digits.length < 7) return null
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`
}
