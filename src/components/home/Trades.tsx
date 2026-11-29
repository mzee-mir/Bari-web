import { useCallback, useEffect, useRef, useState } from "react"
import { Link } from "react-router"
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"
import { useI18n } from "@/i18n"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import { Band, Chips, Reveal, SectionHead } from "@/components/shared/bits"
import { cn } from "@/lib/utils"

type TradeKey = "trading" | "hotel" | "clinic" | "construction" | "restaurant"
const TRADES: { key: TradeKey; img: string; w: number; h: number; tint: string; to: string }[] = [
  { key: "trading", img: "/images/sectors/trade.webp", w: 760, h: 832, tint: "var(--st-trade)", to: "/templates?trade=trading" },
  { key: "hotel", img: "/images/sectors/hotel.webp", w: 760, h: 951, tint: "var(--st-hotel)", to: "/templates?trade=hotel" },
  { key: "clinic", img: "/images/sectors/clinic.webp", w: 760, h: 950, tint: "var(--st-clinic)", to: "/templates?trade=clinic" },
  { key: "construction", img: "/images/sectors/build.webp", w: 760, h: 950, tint: "var(--st-build)", to: "/contact" },
  { key: "restaurant", img: "/images/sectors/bistro.webp", w: 760, h: 950, tint: "var(--st-bistro)", to: "/contact" },
]

function TradeCopy({ k, to }: { k: TradeKey; to: string }) {
  const { t } = useI18n()
  const it = t.home.trades.items[k]
  return (
    <div className="grid min-w-0 content-start gap-4">
      <span className="eyebrow">{it.eyebrow}</span>
      <h3 className="text-[clamp(1.5rem,2.8vw,2.1rem)] font-bold">{it.title}</h3>
      <p className="max-w-[46ch] text-[1.08rem]">{it.why}</p>
      <span className="font-mono text-[.76rem] tracking-[.06em] text-muted-foreground uppercase">{t.home.trades.includes}</span>
      <Chips items={it.chips} />
      <Link to={to} className="w-max max-w-full border-b-2 border-resin pb-0.5 font-bold no-underline">{it.link}</Link>
    </div>
  )
}

/** Phones: each image tilts back coming up, lies flat through the middle, and tips away near the top. */
function TiltImage({ src, w, h, alt }: { src: string; w: number; h: number; alt: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["center end", "center start"] })
  const rotateX = useTransform(scrollYProgress, [0, 0.4, 0.6, 1], [16, 0, 0, -10])
  const scale = useTransform(scrollYProgress, [0, 0.4, 0.6, 1], [0.92, 1, 1, 0.95])
  return (
    <div ref={ref} style={{ perspective: 1000 }} className="grid place-items-center">
      <motion.img src={src} width={w} height={h} alt={alt} loading="lazy" decoding="async"
        style={reduce ? undefined : { rotateX, scale }} />
    </div>
  )
}

function StackedTrades() {
  const { t } = useI18n()
  return (
    <div className="grid gap-[clamp(56px,9vw,112px)]">
      {TRADES.map((tr, i) => (
        <Reveal key={tr.key}>
          <article className="grid items-center gap-[clamp(24px,5vw,72px)]">
            <div className={cn("stage", i % 2 && "min-[881px]:order-2")} style={{ ["--st" as string]: tr.tint }}>
              <span className="sample-tag">{t.common.sampleDesign}</span>
              <TiltImage src={tr.img} w={tr.w} h={tr.h} alt={t.home.trades.items[tr.key].alt} />
            </div>
            <TradeCopy k={tr.key} to={tr.to} />
          </article>
        </Reveal>
      ))}
    </div>
  )
}

/** Desktop: image panel and progress rail stay pinned while each trade's text scrolls past. */
function PinnedTrades() {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const rows = useRef<(HTMLElement | null)[]>([])
  const fill = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(0)

  const update = useCallback(() => {
    const els = rows.current.filter(Boolean) as HTMLElement[]
    if (!els.length) return
    const mid = window.innerHeight / 2
    let best = 0, bestD = Infinity
    els.forEach((el, i) => {
      const r = el.getBoundingClientRect()
      const d = mid >= r.top && mid <= r.bottom ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid))
      if (d < bestD) { bestD = d; best = i }
    })
    setActive(best)
    const first = els[0].getBoundingClientRect().top, last = els[els.length - 1].getBoundingClientRect().bottom
    const p = Math.max(0, Math.min(1, (mid - first) / (last - first || 1)))
    if (fill.current) fill.current.style.transform = `scaleY(${p.toFixed(3)})`
  }, [])

  useEffect(() => {
    let ticking = false
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; update() }) } }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll) }
  }, [update])

  return (
    <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)] items-start gap-14">
      <div className="pin-panel">
        <nav className="rail" aria-label={t.home.trades.railLabel}>
          <span className="rail-track"><span ref={fill} className="rail-fill" /></span>
          {TRADES.map((tr, i) => (
            <button key={tr.key} type="button" aria-current={i === active}
              onClick={() => rows.current[i]?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" })}>
              {t.home.trades.items[tr.key].short}
            </button>
          ))}
        </nav>
        <div className="stage h-full" style={{ ["--st" as string]: TRADES[active].tint }}>
          <span className="sample-tag">{t.common.sampleDesign}</span>
          {TRADES.map((tr, i) => (
            <img key={tr.key} className={cn("pin-img", i === active && "is-active")} src={tr.img} width={tr.w} height={tr.h}
              alt={i === active ? t.home.trades.items[tr.key].alt : ""} aria-hidden={i !== active} decoding="async" />
          ))}
        </div>
      </div>
      <div>
        {TRADES.map((tr, i) => (
          <article key={tr.key} ref={(el) => { rows.current[i] = el }}
            className={cn("flex min-h-[72vh] items-center transition-opacity duration-400", i === active ? "opacity-100" : "opacity-[.32]")}>
            <TradeCopy k={tr.key} to={tr.to} />
          </article>
        ))}
      </div>
    </div>
  )
}

export function Trades() {
  const { t } = useI18n()
  const wide = useMediaQuery("(min-width: 960px)")
  return (
    <Band tone="surface">
      <div className="wrap">
        <SectionHead eyebrow={t.home.trades.eyebrow} title={t.home.trades.title} lede={t.home.trades.lede} />
        {wide ? <PinnedTrades /> : <StackedTrades />}
        <Reveal className="mt-[clamp(56px,8vw,96px)] grid gap-6 border-t pt-8 min-[881px]:grid-cols-[200px_1fr]">
          <span className="eyebrow">{t.home.trades.alsoEyebrow}</span>
          <div className="grid gap-7 min-[561px]:grid-cols-3">
            {t.home.trades.also.map((a) => (
              <div key={a.title}><h4 className="mb-1.5 text-[1.08rem] font-bold">{a.title}</h4><p className="text-muted-foreground">{a.text}</p></div>
            ))}
          </div>
        </Reveal>
      </div>
    </Band>
  )
}
