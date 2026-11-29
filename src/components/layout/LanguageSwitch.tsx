import { useI18n, type Lang } from "@/i18n"
import { cn } from "@/lib/utils"

export function LanguageSwitch({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n()
  const opts: { l: Lang; short: string; name: string }[] = [
    { l: "en", short: "EN", name: t.nav.english },
    { l: "so", short: "SO", name: t.nav.somali },
  ]
  return (
    <div role="group" aria-label={t.nav.language} className={cn("flex overflow-hidden rounded-full border border-white/20 font-mono text-[.78rem]", className)}>
      {opts.map((o) => (
        <button
          key={o.l}
          type="button"
          lang={o.l}
          aria-pressed={lang === o.l}
          aria-label={o.name}
          onClick={() => setLang(o.l)}
          className={cn("px-2.5 py-1.5 transition-colors", lang === o.l ? "bg-on-harbour text-harbour" : "text-on-harbour-muted hover:text-on-harbour")}
        >
          {o.short}
        </button>
      ))}
    </div>
  )
}
