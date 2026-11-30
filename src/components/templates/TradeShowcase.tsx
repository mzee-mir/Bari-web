import { useEffect, useRef, type KeyboardEvent } from "react"
import { Link } from "react-router"
import { ArrowUpRight } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { fmt, own, ownList, useI18n } from "@/i18n"
import { useSiteContent } from "@/content/SiteContent"
import type { SampleSite } from "@/content/types"
import { sizedImage } from "@/lib/images"
import { Button } from "@/components/ui/button"
import { Ph, Ticks } from "@/components/shared/bits"
import { cn } from "@/lib/utils"
import { TRADE_KEYS, type TradeKey } from "./trades"

/**
 * Trade tabs on the Templates page. Each tab shows the sample site for that trade on a laptop,
 * tablet and phone, what the template includes, a link to the live sample and a start button.
 */
export function TradeShowcase({ trade, onTrade }: { trade: TradeKey; onTrade: (k: TradeKey) => void }) {
  const { t, lang } = useI18n()
  const { samples } = useSiteContent()
  const T = t.templates.trades
  const reduce = useReducedMotion()
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const list = useRef<HTMLDivElement>(null)
  // Sample from Sanity ("Template samples") where filled in, otherwise the built-in sample and text
  const sample = samples[trade]
  const builtIn = T.items[trade]
  const it = {
    name: sample?.name || builtIn.name,
    title: own(sample?.title, lang, builtIn.title),
    text: own(sample?.text, lang, builtIn.text),
    features: ownList(sample?.features, lang, builtIn.features),
  }
  const url = sample?.url ?? null
  const shots = sample?.shots.desktop ? sample.shots : null

  // On phones the tab row scrolls sideways: keep the chosen tab fully in view (sideways only, never the page)
  useEffect(() => {
    const el = tabs.current[TRADE_KEYS.indexOf(trade)]
    const row = list.current
    if (!el || !row) return
    if (el.offsetLeft < row.scrollLeft || el.offsetLeft + el.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollLeft = el.offsetLeft - 8
    }
  }, [trade])

  // Arrow keys move between tabs, as screen-reader users expect from a tab list
  function onKey(e: KeyboardEvent, i: number) {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
    if (!d) return
    e.preventDefault()
    const next = (i + d + TRADE_KEYS.length) % TRADE_KEYS.length
    onTrade(TRADE_KEYS[next])
    tabs.current[next]?.focus()
  }

  return (
    <div className="grid gap-8">
      <div ref={list} role="tablist" aria-label={T.tabsLabel} className="relative -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {TRADE_KEYS.map((k, i) => (
          <button
            key={k}
            ref={(el) => { tabs.current[i] = el }}
            id={`tab-${k}`}
            role="tab"
            type="button"
            aria-selected={trade === k}
            aria-controls="trade-panel"
            tabIndex={trade === k ? 0 : -1}
            onClick={() => onTrade(k)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              "min-h-11 shrink-0 rounded-full border px-5 font-display text-[.98rem] font-bold whitespace-nowrap transition-colors",
              trade === k ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-foreground/40",
            )}
          >
            {T.items[k].tab}
          </button>
        ))}
      </div>

      <div id="trade-panel" role="tabpanel" aria-labelledby={`tab-${trade}`}>
      {/* Switching tabs: the old trade fades out, the new one fades and rises in */}
      <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={trade}
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduce ? undefined : { opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="grid items-center gap-8 min-[881px]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] min-[881px]:gap-12"
      >
        {shots ? <Devices shots={shots} name={it.name} /> : <NoSample />}

        <div className="grid content-start gap-4">
          <span className="eyebrow">{url || shots ? `${T.sampleTag} · ${it.name}` : T.noSample}</span>
          <h3 className="text-[clamp(1.5rem,2.8vw,2.1rem)] font-bold">{it.title}</h3>
          <p className="text-muted-foreground">{it.text}</p>
          <Ticks items={it.features} reveal />
          <div className="flex flex-wrap gap-3 pt-1">
            {url ? (
              <Button asChild size="xl" variant="line">
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {T.visit}<ArrowUpRight className="size-4" aria-hidden /><span className="sr-only"> ({T.visitNote})</span>
                </a>
              </Button>
            ) : null}
            <Button asChild size="xl"><Link to={`/contact?template=${trade}`}>{T.start}</Link></Button>
          </div>
          <p className="text-[.85rem] text-muted-foreground">{url || shots ? T.sampleNote : T.noSampleText}</p>
        </div>
      </motion.div>
      </AnimatePresence>
      </div>
    </div>
  )
}

/** Laptop, tablet and phone frames holding the sample site's screenshots. */
function Devices({ shots, name }: { shots: SampleSite["shots"]; name: string }) {
  const { t } = useI18n()
  const T = t.templates.trades
  const alt = (d: keyof typeof T.devices) => fmt(T.picAlt, { name, device: T.devices[d] })
  // Built-in screenshots, or Sanity ones resized for their frame (tablet and phone fall back to the laptop shot)
  const src = (d: "desktop" | "tablet" | "phone") => sizedImage(shots[d] ?? shots.desktop, d === "desktop" ? 1200 : d === "tablet" ? 600 : 780)
  // Laptop, then tablet, then phone rise into place the first time the showcase scrolls into view
  const reduce = useReducedMotion()
  const enter = (delay: number) => reduce ? {} : {
    initial: { opacity: 0, y: 26 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: 0.6, delay, ease: [0.2, 0.7, 0.2, 1] as const },
  }
  return (
    <figure className="relative m-0 pb-[6%] pr-[4%]">
      {/* Laptop */}
      <motion.div {...enter(0)} className="w-[86%] rounded-t-[14px] border-[7px] border-b-0 border-[#1d2830] bg-[#1d2830] shadow-[0_30px_60px_-30px_rgba(13,34,51,.55)]">
        <img src={src("desktop")} alt={alt("desktop")} width={1200} height={750} decoding="async" className="block aspect-[16/10] w-full rounded-t-[7px] bg-[#e9eef1] object-cover object-top" />
      </motion.div>
      <motion.div {...enter(0)} className="h-3 w-[92%] -translate-x-[3.5%] rounded-b-[10px] bg-gradient-to-b from-[#b8c2c9] to-[#8d99a2]" aria-hidden />
      {/* Tablet */}
      <motion.div {...enter(0.14)} className="absolute right-[13%] bottom-0 w-[27%] rounded-[12px] border-[5px] border-[#1d2830] bg-[#1d2830] shadow-[0_20px_40px_-18px_rgba(13,34,51,.6)]">
        <img src={src("tablet")} alt={alt("tablet")} width={600} height={863} decoding="async" className="block aspect-[600/863] w-full rounded-[7px] bg-[#e9eef1] object-cover object-top" />
      </motion.div>
      {/* Phone */}
      <motion.div {...enter(0.26)} className="absolute right-0 bottom-[2%] w-[15%] rounded-[14px] border-[4px] border-[#1d2830] bg-[#1d2830] shadow-[0_18px_36px_-16px_rgba(13,34,51,.6)]">
        <img src={src("phone")} alt={alt("phone")} width={390} height={844} decoding="async" className="block aspect-[390/844] w-full rounded-[10px] bg-[#e9eef1] object-cover object-top" />
      </motion.div>
    </figure>
  )
}

function NoSample() {
  const { t } = useI18n()
  return (
    <div className="grid aspect-[16/10] place-items-center rounded-[var(--radius)] border-2 border-dashed bg-card p-6 text-center">
      <Ph>[PLACEHOLDER: {t.templates.trades.noSample}]</Ph>
    </div>
  )
}
