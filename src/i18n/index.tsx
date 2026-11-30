import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import en from "./en.json"
import so from "./so.json"

export type Lang = "en" | "so"
export type Dict = typeof en
export const LANGS: Lang[] = ["en", "so"]

// Somali values that are still empty fall back to English, so the site never shows blanks
// while translation is in progress. Run `npm run i18n:check` to see what is left.
function merge<T>(base: T, over: unknown): T {
  if (typeof base === "string") return (typeof over === "string" && over.trim() !== "" ? over : base) as T
  if (Array.isArray(base)) {
    const o = Array.isArray(over) ? over : []
    return base.map((v, i) => merge(v, o[i])) as T
  }
  if (base && typeof base === "object") {
    const o = over && typeof over === "object" ? (over as Record<string, unknown>) : {}
    const out: Record<string, unknown> = {}
    for (const k of Object.keys(base)) out[k] = merge((base as Record<string, unknown>)[k], o[k])
    return out as T
  }
  return base
}

const DICTS: Record<Lang, Dict> = { en, so: merge(en, so) }

/** Replaces {name} placeholders: fmt("Choose {name}", { name: "Starter" }) */
export function fmt(s: string, vars: Record<string, string | number>) {
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m))
}

const STORAGE_KEY = "bari-lang"

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === "en" || saved === "so") return saved
  } catch { /* storage blocked: use the default */ }
  return "en"
}

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: Dict; dict: (l: Lang) => Dict }
const I18nContext = createContext<Ctx | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)
  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    try { localStorage.setItem(STORAGE_KEY, l) } catch { /* not saved, still switches */ }
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = DICTS[lang].meta.title
  }, [lang])
  const value = useMemo<Ctx>(() => ({ lang, setLang, t: DICTS[lang], dict: (l) => DICTS[l] }), [lang, setLang])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error("useI18n must be used inside <LanguageProvider>")
  return ctx
}

/** Picks the right language from a CMS field like { en: "...", so: "..." }, falling back to English. */
export type Localized = { en?: string; so?: string } | undefined | null
export function pick(value: Localized, lang: Lang): string {
  if (!value) return ""
  const v = value[lang]
  return v && v.trim() !== "" ? v : value.en ?? ""
}

/** Text the owner wrote in Sanity, in the visitor's language (English if not translated), or the built-in text. */
export function own(value: Localized, lang: Lang, builtIn: string): string {
  return pick(value, lang) || builtIn
}

/** A list the owner wrote in Sanity (one line per item), or the built-in list when Sanity has none. */
export function ownList(values: Localized[] | undefined, lang: Lang, builtIn: string[]): string[] {
  const mine = (values ?? []).map((v) => pick(v, lang)).filter(Boolean)
  return mine.length ? mine : builtIn
}
