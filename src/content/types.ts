import type { Localized } from "@/i18n"
import type { TradeKey } from "@/components/templates/trades"

export type PackageKey = "starter" | "business" | "premium"
export type CareKey = "basic" | "standard" | "premium"

/**
 * Business details the owner edits in Sanity. Page copy (headings, paragraphs) lives in src/i18n.
 * Card texts (names, descriptions, feature lists) are optional in Sanity: empty means the built-in text
 * from src/i18n is shown, so cards are never blank and the Somali translations keep working.
 */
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
  packages: Record<PackageKey, {
    setupPrice: string | null
    recommended: boolean
    name: Localized
    desc: Localized
    /** Empty = built-in feature list */
    items: Localized[]
    time: Localized
  }>
  carePlans: Record<CareKey, {
    monthlyPrice: string | null
    mostChosen: boolean
    name: Localized
    /** Empty = built-in feature list. "{changes}" is replaced with settings.standardChanges */
    items: Localized[]
  }>
  /** Prices for the four extras on the Packages page, in the same order */
  extras: (string | null)[]
  story: Localized
  team: { name: string; role: Localized; photo: string | null; bio: Localized; focus: { x: number; y: number } | null }[]
  /** Template sample per trade tab. A trade with no url and no screenshots shows "Sample site coming soon". */
  samples: Partial<Record<TradeKey, SampleSite>>
  faqs: { question: Localized; answer: Localized }[]
}

export type SampleSite = {
  /** e.g. "Mire Plaza"; null = built-in name */
  name: string | null
  url: string | null
  title: Localized
  text: Localized
  features: Localized[]
  shots: { desktop: string | null; tablet: string | null; phone: string | null }
}
