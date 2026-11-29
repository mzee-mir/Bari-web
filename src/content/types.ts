import type { Localized } from "@/i18n"

export type PackageKey = "starter" | "business" | "premium"
export type CareKey = "basic" | "standard" | "premium"

/** Business details the owner edits in Sanity. Copy (headings, paragraphs) lives in src/i18n. */
export type SiteContent = {
  settings: {
    /** WhatsApp number in international format, e.g. +252 90 000 0000 */
    whatsapp: string | null
    email: string | null
    address: Localized
    hours: Localized
    /** Domain used for free subdomains, e.g. bariweb.so */
    platformDomain: string | null
    /** How many small changes a month the Standard care plan includes */
    standardChanges: number | null
    socials: { label: string; url: string }[]
  }
  packages: Record<PackageKey, { setupPrice: string | null; recommended: boolean }>
  carePlans: Record<CareKey, { monthlyPrice: string | null; mostChosen: boolean }>
  /** Prices for the four extras on the Packages page, in the same order */
  extras: (string | null)[]
  story: Localized
  team: { name: string; role: Localized; photo: string | null }[]
  faqs: { question: Localized; answer: Localized }[]
}
