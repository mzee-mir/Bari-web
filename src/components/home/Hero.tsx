import { useState } from "react"
import { Link } from "react-router"
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react"
import { useI18n } from "@/i18n"
import { useSiteContent } from "@/content/SiteContent"
import { waLink } from "@/lib/whatsapp"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Device = { src: string; w: number; h: number; left: number; top: number; width: number }
type DeviceSet = { key: "clinic" | "trading" | "hotel"; back: Device; left: Device; right: Device; shadows: [number, number, number][] }

// Positions are percentages of the device cluster (left, top, width). Shadows: [left, width, top].
const SETS: DeviceSet[] = [
  {
    key: "clinic",
    back: { src: "/images/devices/monitor.webp", w: 960, h: 741, left: 32.8, top: 0, width: 63.9 },
    left: { src: "/images/devices/laptop.webp", w: 900, h: 613, left: 0, top: 15.3, width: 60.5 },
    right: { src: "/images/devices/phone.webp", w: 340, h: 696, left: 83.2, top: 27.1, width: 16.8 },
    shadows: [[50, 32, 94], [2, 56, 93], [83, 17, 92]],
  },
  {
    key: "trading",
    back: { src: "/images/devices/trade-monitor.webp", w: 960, h: 639, left: 34, top: 0, width: 62 },
    left: { src: "/images/devices/trade-tablet.webp", w: 900, h: 511, left: 0, top: 34, width: 56 },
    right: { src: "/images/devices/trade-phone.webp", w: 340, h: 702, left: 83, top: 36, width: 15 },
    shadows: [[49.5, 31, 79], [4, 48, 93], [83, 14, 93]],
  },
  {
    key: "hotel",
    back: { src: "/images/devices/hotel-laptop.webp", w: 860, h: 889, left: 30, top: 0, width: 46 },
    left: { src: "/images/devices/hotel-tablet.webp", w: 760, h: 686, left: 0, top: 20, width: 44 },
    right: { src: "/images/devices/hotel-phone.webp", w: 360, h: 621, left: 72, top: 29, width: 20 },
    shadows: [[36, 36, 89], [4, 36, 94], [74, 16, 93]],
  },
]

const out = [0.2, 0.8, 0.2, 1] as const
const inn = [0.5, 0, 0.75, 0] as const
// Back device rises and grows; left one swings in; the phone snaps in from the upper right.
const V: Record<"back" | "left" | "right", Variants> = {
  back: {
    hidden: { opacity: 0, y: 40, scale: 0.84 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.9, delay: 0.15, ease: out } },
    exit: { opacity: 0, y: 30, scale: 0.9, transition: { duration: 0.5, delay: 0.15, ease: inn } },
  },
  left: {
    hidden: { opacity: 0, x: "-60%", rotate: 8 },
    show: { opacity: 1, x: 0, rotate: 0, transition: { type: "spring", bounce: 0.18, duration: 1, delay: 0.55 } },
    exit: { opacity: 0, x: "-50%", rotate: 6, transition: { duration: 0.5, delay: 0.08, ease: inn } },
  },
  right: {
    hidden: { opacity: 0, x: "130%", y: "-25%", rotate: -14 },
    show: { opacity: 1, x: 0, y: 0, rotate: 0, transition: { type: "spring", bounce: 0.35, duration: 1, delay: 0.95 } },
    exit: { opacity: 0, x: "110%", y: "-15%", rotate: -10, transition: { duration: 0.45, ease: inn } },
  },
}
const shadowV = (delay: number): Variants => ({
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.5, delay } },
  exit: { opacity: 0, transition: { duration: 0.25 } },
})
const RESTING: Variants = { hidden: {}, show: {}, exit: {} }

function DeviceCluster() {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const set = SETS[i]
  const names = t.home.hero.sets

  const img = (d: Device, role: "back" | "left" | "right", eager = false) => (
    <motion.img
      variants={reduce ? RESTING : V[role]}
      className="dv"
      style={{ left: `${d.left}%`, top: `${d.top}%`, width: `${d.width}%` }}
      src={d.src} width={d.w} height={d.h} alt="" decoding="async"
      fetchPriority={eager ? "high" : undefined}
    />
  )

  return (
    // Hover or keyboard focus pauses the rotation, so nobody has to chase a moving set.
    <div
      className={cn("grid min-w-0 gap-[22px]", paused && "devices-paused")}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
    >
      <div className="devices mt-9 min-[881px]:mt-0" role="img" aria-label={names[set.key].label}>
        <AnimatePresence mode="wait">
          <motion.div key={set.key} className="dset" initial="hidden" animate="show" exit="exit">
            {set.shadows.map(([l, w, tp], k) => (
              <motion.span key={k} className="dv-shadow" variants={reduce ? RESTING : shadowV(0.65 + k * 0.4)} style={{ left: `${l}%`, width: `${w}%`, top: `${tp}%` }} />
            ))}
            {img(set.back, "back", i === 0)}
            {img(set.left, "left")}
            {img(set.right, "right")}
          </motion.div>
        </AnimatePresence>
        <span className="absolute top-[-40px] left-0 rounded-full border border-white/20 px-2.5 py-1 font-mono text-[.7rem] tracking-[.06em] text-on-harbour-muted uppercase min-[881px]:top-0">
          {t.common.sampleDesign}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.home.hero.samplesLabel}>
        {SETS.map((s, k) => (
          <button
            key={s.key} type="button" className="dpill" aria-pressed={k === i}
            onClick={() => setI(k)}
            // The active pill's 10-second progress line is the clock for the rotation.
            onAnimationEnd={(e) => { if (e.animationName === "dprog" && k === i) setI((i + 1) % SETS.length) }}
          >
            {names[s.key].name}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Hero() {
  const { t } = useI18n()
  const { settings } = useSiteContent()
  const wa = waLink(settings.whatsapp, t.contact.form.intro)
  return (
    <section className="band band-harbour overflow-x-clip">
      <div className="wrap grid items-center gap-10 min-[881px]:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
        <div className="grid gap-[22px]">
          <span className="eyebrow">{t.home.hero.eyebrow}</span>
          <h1 className="text-[clamp(2.3rem,4.6vw,3.7rem)] font-extrabold">
            {t.home.hero.titleA} <em className="text-resin not-italic">{t.home.hero.titleB}</em>
          </h1>
          <p className="lede">{t.home.hero.lede}</p>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="wa" size="xl">
              {wa
                ? <a href={wa} target="_blank" rel="noreferrer"><span className="size-2 rounded-full bg-current" aria-hidden />{t.common.talkOnWhatsapp}</a>
                : <Link to="/contact"><span className="size-2 rounded-full bg-current" aria-hidden />{t.common.talkOnWhatsapp}</Link>}
            </Button>
            <Button asChild variant="line" size="xl"><Link to="/packages">{t.common.seePackages}</Link></Button>
          </div>
          <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 font-mono text-[.82rem] text-on-harbour-muted">
            {t.home.hero.cities.map((c) => <span key={c}>{c}</span>)}
          </div>
        </div>
        <DeviceCluster />
      </div>
    </section>
  )
}
