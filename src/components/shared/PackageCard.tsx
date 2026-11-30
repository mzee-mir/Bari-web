import { Link } from "react-router"
import { fmt, own, ownList, useI18n } from "@/i18n"
import { useSiteContent } from "@/content/SiteContent"
import type { PackageKey } from "@/content/types"
import { Button } from "@/components/ui/button"
import { OrPh, Ticks } from "./bits"
import { cn } from "@/lib/utils"

export const PACKAGE_KEYS: PackageKey[] = ["starter", "business", "premium"]

export function PackageCard({ k, short = false }: { k: PackageKey; short?: boolean }) {
  const { t, lang } = useI18n()
  const { packages } = useSiteContent()
  const data = packages[k]
  // Card text from Sanity where the owner filled it in, otherwise the built-in text
  const builtIn = t.packages.list[k]
  const p = {
    name: own(data.name, lang, builtIn.name),
    desc: own(data.desc, lang, builtIn.desc),
    items: ownList(data.items, lang, builtIn.items),
    time: own(data.time, lang, builtIn.time),
  }
  return (
    <div className={cn("lift relative grid h-full min-w-0 content-start gap-2.5 rounded-[var(--radius)] border bg-card p-6", data.recommended && "glow border-2 border-resin")}>
      {data.recommended ? (
        <span className="absolute -top-3 left-6 rounded-full bg-resin px-2.5 py-1 font-mono text-[.72rem] font-bold tracking-[.06em] text-resin-ink uppercase">
          {t.common.recommended}
        </span>
      ) : null}
      <h3 className="text-[1.2rem] font-bold">{p.name}</h3>
      <p className="text-muted-foreground">{p.desc}</p>
      <p className="flex flex-wrap items-baseline gap-2 font-display text-[1.9rem] font-extrabold">
        <OrPh value={data.setupPrice} label="$ SETUP FEE" />
        <small className="font-sans text-[.82rem] font-medium text-muted-foreground">{t.common.oneTime}</small>
      </p>
      <Ticks items={short ? p.items.slice(0, 4) : p.items} reveal={!short} />
      <p className="mt-1.5 border-t pt-3 font-mono text-[.8rem] text-muted-foreground">{t.common.readyIn} {p.time}</p>
      {short ? null : (
        <Button asChild variant={data.recommended ? "default" : "outline"} size="xl" className="mt-1.5 justify-center">
          <Link to={`/contact?package=${k}`}>{fmt(t.common.choose, { name: p.name })}</Link>
        </Button>
      )}
    </div>
  )
}
