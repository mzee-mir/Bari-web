import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import type { Localized } from "@/i18n"
import { fallbackContent } from "./fallback"
import type { CareKey, PackageKey, SiteContent } from "./types"

type Raw = {
  settings?: Partial<SiteContent["settings"]> | null
  packages?: { key?: PackageKey; setupPrice?: string; recommended?: boolean }[]
  carePlans?: { key?: CareKey; monthlyPrice?: string; mostChosen?: boolean }[]
  extras?: { order?: number; price?: string }[]
  about?: { story?: Localized } | null
  team?: { name?: string; role?: Localized; photo?: string | null }[]
  faqs?: { question?: Localized; answer?: Localized }[]
}

const has = (v: unknown) => v !== undefined && v !== null && v !== ""

/** Sanity values win where they are filled in; everything else keeps the fallback. */
function mergeContent(raw: Raw): SiteContent {
  const base = fallbackContent
  const s = raw.settings ?? {}
  const settings = { ...base.settings }
  for (const k of Object.keys(settings) as (keyof SiteContent["settings"])[]) {
    if (has(s[k])) (settings as Record<string, unknown>)[k] = s[k]
  }
  const packages = { ...base.packages }
  for (const p of raw.packages ?? []) {
    if (p.key && p.key in packages) packages[p.key] = { setupPrice: p.setupPrice ?? null, recommended: Boolean(p.recommended) }
  }
  const carePlans = { ...base.carePlans }
  for (const c of raw.carePlans ?? []) {
    if (c.key && c.key in carePlans) carePlans[c.key] = { monthlyPrice: c.monthlyPrice ?? null, mostChosen: Boolean(c.mostChosen) }
  }
  const extras = [...base.extras]
  for (const e of raw.extras ?? []) {
    const i = (e.order ?? 0) - 1
    if (i >= 0 && i < extras.length && has(e.price)) extras[i] = e.price ?? null
  }
  const team = (raw.team ?? []).filter((m) => m.name).map((m) => ({ name: m.name as string, role: m.role ?? null, photo: m.photo ?? null }))
  const faqs = (raw.faqs ?? []).filter((f) => f.question?.en).map((f) => ({ question: f.question ?? null, answer: f.answer ?? null }))
  return {
    settings,
    packages,
    carePlans,
    extras,
    story: raw.about?.story ?? base.story,
    team: team.length ? team : base.team,
    faqs: faqs.length ? faqs : base.faqs,
  }
}

const Ctx = createContext<SiteContent>(fallbackContent)

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(fallbackContent)
  useEffect(() => {
    // The Sanity client is only downloaded when a project is configured.
    if (!import.meta.env.VITE_SANITY_PROJECT_ID) return
    let alive = true
    import("@/lib/sanity")
      .then(({ sanity, SITE_QUERY }) => (sanity ? sanity.fetch<Raw>(SITE_QUERY) : null))
      .then((raw) => { if (alive && raw) setContent(mergeContent(raw)) })
      .catch((err: unknown) => {
        // Keep the fallback content on screen, but make the failure visible to whoever is debugging.
        console.error("Could not load content from Sanity; showing built-in content instead.", err)
      })
    return () => { alive = false }
  }, [])
  return <Ctx.Provider value={content}>{children}</Ctx.Provider>
}

export const useSiteContent = () => useContext(Ctx)
