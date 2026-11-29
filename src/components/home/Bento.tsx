import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react"
import { Mail, MapPin, Search } from "lucide-react"
import { useI18n, type Lang } from "@/i18n"
import { Band, SectionHead } from "@/components/shared/bits"
import { cn } from "@/lib/utils"
import { Globe, type GlobeHandle } from "./Globe"

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const backOut = (t: number) => { const u = t - 1; return 1 + 2.70158 * u * u * u + 1.70158 * u * u }

/**
 * Scroll progress for a card: 0 when its top enters the bottom of the screen, 1 when its top
 * reaches 38% from the top, so every scene is finished by mid-screen and rewinds on the way up.
 * With reduced motion it is pinned at 1 (the finished state).
 */
function useCardProgress(ref: React.RefObject<HTMLElement | null>) {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.38"] })
  const done = useTransform(scrollYProgress, () => 1)
  return reduce ? done : scrollYProgress
}

const range = (p: MotionValue<number>, a: number, b: number) => useTransform(p, (v) => clamp((v - a) / (b - a)))

function Card({ className, children, cardRef }: { className?: string; children: ReactNode; cardRef?: React.RefObject<HTMLElement | null> }) {
  return <article ref={cardRef as React.RefObject<HTMLElement>} className={cn("bx", className)}>{children}</article>
}

function Copy({ title, children, className, lang }: { title: ReactNode; children: ReactNode; className?: string; lang?: Lang }) {
  return (
    <div className={cn("bx-copy grid min-w-0 gap-2 px-1 pb-1", className)} lang={lang}>
      <h3 className="text-[1.28rem] font-bold">{title}</h3>
      <p className="text-muted-foreground">{children}</p>
    </div>
  )
}

function GoogleCard() {
  const { t } = useI18n()
  const g = t.home.adds.google
  const ref = useRef<HTMLElement>(null)
  const p = useCardProgress(ref)
  const [typed, setTyped] = useState(g.query)
  useMotionValueEvent(p, "change", (v) => setTyped(g.query.slice(0, Math.round(clamp(v / 0.45) * g.query.length))))
  useEffect(() => { setTyped(g.query.slice(0, Math.round(clamp(p.get() / 0.45) * g.query.length))) }, [g.query, p])
  const s0 = range(p, 0.47, 0.57), s1 = range(p, 0.53, 0.63), s2 = range(p, 0.59, 0.69)
  const sugg = [s0, s1, s2]
  const pinK = range(p, 0.68, 0.86)
  const pinY = useTransform(pinK, (k) => -56 * (1 - backOut(k)))
  const pinO = useTransform(pinK, (k) => Math.min(1, k * 3))
  const labO = range(p, 0.86, 0.98)
  const labX = useTransform(labO, (o) => (1 - o) * -8)

  return (
    <Card className="bx-google" cardRef={ref}>
      <div className="scene grid gap-2 p-3.5" aria-hidden>
        <div className="flex min-h-11 items-center gap-2.5 rounded-xl border bg-surface px-3 py-2.5 text-[.9rem] font-medium">
          <Search className="size-4 text-muted-foreground" /><span>{typed}</span><span className="caret" />
        </div>
        <ul className="grid gap-0.5 rounded-xl border bg-surface p-1.5">
          {g.suggestions.map((s, i) => (
            <motion.li key={s} style={{ opacity: sugg[i], y: useTransform(sugg[i], (o) => (1 - o) * -6) }}
              className={cn("flex items-center gap-2.5 rounded-lg px-2 py-[7px] text-[.86rem]", i === 0 && "bg-background")}>
              {i === 2 ? <MapPin className="size-3.5 text-muted-foreground" /> : <Search className="size-3.5 text-muted-foreground" />}{s}
            </motion.li>
          ))}
        </ul>
        <div className="map">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice">
            <rect className="park" x="168" y="122" width="74" height="44" rx="6" />
            <path className="road" d="M-10 52H310M-10 112H310M-10 178H310M64-10V210M150-10V210M252-10V210" />
            <path className="road thin" d="M-10 150 L120 -10M196 210 L310 96M20 84H130M182 34H290M106 140H232" />
          </svg>
          <motion.div className="map-pin" style={{ y: pinY, opacity: pinO }}>
            <svg width="34" height="44" viewBox="0 0 34 44"><path fill="var(--harbour)" d="M17 43C17 43 2 26.5 2 16.5a15 15 0 0 1 30 0C32 26.5 17 43 17 43z" /><circle fill="var(--resin)" cx="17" cy="16.5" r="6" /></svg>
          </motion.div>
          <motion.span style={{ opacity: labO, x: labX }}
            className="pin-label grid gap-0.5 rounded-xl border bg-surface px-[11px] py-[7px] text-[.78rem] font-semibold whitespace-nowrap shadow-[0_6px_16px_-8px_rgba(8,18,28,.35)]">
            <b>{g.pinTitle}</b>
            <span className="flex items-center gap-1.5 text-[.72rem] font-medium text-muted-foreground"><i className="size-[7px] rounded-full bg-wa" />{g.pinOpen}</span>
          </motion.span>
        </div>
      </div>
      <Copy title={g.title}>{g.text}</Copy>
    </Card>
  )
}

function TrustCard() {
  const { t } = useI18n()
  const tr = t.home.adds.trust
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const p = useCardProgress(ref)
  const { scrollYProgress: pass } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const globe = useRef<GlobeHandle | null>(null)
  const chips = useRef<(HTMLSpanElement | null)[]>([])
  const render = useCallback(() => {
    const pv = p.get()
    const qs = [0, 1, 2, 3].map((i) => clamp((pv - 0.1 - i * 0.12) / 0.45))
    globe.current?.draw(reduce ? 45 : 15 + 65 * pass.get(), qs)
    qs.forEach((q, i) => {
      const c = chips.current[i]
      if (!c) return
      const o = clamp((q - 0.85) / 0.15)
      c.style.opacity = String(o)
      c.style.transform = `translateX(${((1 - o) * 10).toFixed(1)}px)`
    })
  }, [p, pass, reduce])
  useMotionValueEvent(p, "change", render)
  useMotionValueEvent(pass, "change", render)
  const onGlobe = useCallback((h: GlobeHandle) => { globe.current = h; render() }, [render])

  return (
    <Card className="bx-trust" cardRef={ref}>
      <Copy title={tr.title}>{tr.text}</Copy>
      <div className="scene grid grid-cols-[minmax(0,1.25fr)_auto] items-stretch py-2 pr-3.5 pl-1" aria-hidden>
        <Globe handle={onGlobe} />
        <div className="flex flex-col justify-around gap-1.5">
          {tr.who.map((w, i) => (
            <span key={w} ref={(el) => { chips.current[i] = el }}
              className="w-max rounded-full border bg-surface px-2.5 py-[5px] font-mono text-[.72rem] tracking-[.02em] whitespace-nowrap max-[620px]:px-2 max-[620px]:py-1 max-[620px]:text-[.66rem]">
              {w}
            </span>
          ))}
        </div>
      </div>
    </Card>
  )
}

function TenderCard() {
  const { t } = useI18n()
  const te = t.home.adds.tenders
  const ref = useRef<HTMLElement>(null)
  const p = useCardProgress(ref)
  const dom = range(p, 0.25, 0.6)
  const domX = useTransform(dom, (o) => (1 - o) * -10)
  const pill = range(p, 0.6, 0.9)
  const pillS = useTransform(pill, (o) => 0.8 + 0.2 * o)
  return (
    <Card cardRef={ref}>
      <div className="scene flex min-h-[132px] flex-wrap items-center justify-center gap-2.5 p-[18px]" aria-hidden>
        <div className="inline-flex max-w-full items-center gap-2.5 overflow-hidden rounded-full border bg-surface px-4 py-2.5 font-mono text-base">
          <Mail className="size-[18px] text-muted-foreground" />
          <span>info@<motion.span className="inline-block font-semibold text-wa" style={{ opacity: dom, x: domX }}>company.so</motion.span></span>
        </div>
        <motion.span style={{ opacity: pill, scale: pillS }}
          className="rounded-full border border-resin/45 bg-resin-soft px-[11px] py-[5px] text-[.74rem] font-semibold">
          {te.ownDomain}
        </motion.span>
      </div>
      <Copy title={te.title}>{te.textA} <code className="font-mono text-[.88em]">info@company.so</code> {te.textB}</Copy>
    </Card>
  )
}

function LanguageCard() {
  const { lang, dict, t } = useI18n()
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const [shown, setShown] = useState<Lang>(lang)
  const [touched, setTouched] = useState(false)
  const [swapping, setSwapping] = useState(false)
  useEffect(() => { setShown(lang) }, [lang])
  const show = useCallback((l: Lang) => {
    setSwapping(true)
    window.setTimeout(() => { setShown(l); setSwapping(false) }, reduce ? 0 : 180)
  }, [reduce])
  // One demo flip to the other language and back, unless the visitor uses the switch first.
  useEffect(() => {
    if (!inView || reduce || touched) return
    const other: Lang = lang === "en" ? "so" : "en"
    const a = window.setTimeout(() => { if (!touched) show(other) }, 900)
    const b = window.setTimeout(() => { if (!touched) show(lang) }, 3600)
    return () => { window.clearTimeout(a); window.clearTimeout(b) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView])
  const card = dict(shown).home.adds.languages
  return (
    <Card cardRef={ref}>
      <div className="scene flex min-h-[132px] items-center justify-center p-[18px]">
        <div role="group" aria-label={t.home.adds.languages.switchLabel} className="inline-flex gap-1 rounded-full border bg-surface p-1">
          {(["so", "en"] as Lang[]).map((l) => (
            <button key={l} type="button" lang={l} aria-pressed={shown === l}
              onClick={() => { setTouched(true); show(l) }}
              className={cn("rounded-full px-[18px] py-[9px] font-mono text-[.95rem] font-semibold tracking-[.06em] transition-colors",
                shown === l ? "bg-harbour text-on-harbour" : "text-muted-foreground")}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <Copy title={card.title} lang={shown} className={cn("transition-opacity duration-200", swapping && "opacity-0")}>{card.text}</Copy>
    </Card>
  )
}

export function Bento() {
  const { t } = useI18n()
  return (
    <Band>
      <div className="wrap">
        <SectionHead
          eyebrow={<span className="inline-flex w-fit max-w-full items-center gap-2 rounded-full border bg-surface px-3.5 py-1.5 leading-snug">
            <span className="size-2 flex-none rounded-full bg-wa shadow-[0_0_0_4px_color-mix(in_srgb,var(--wa)_18%,transparent)]" />{t.home.adds.eyebrow}
          </span>}
          title={t.home.adds.title}
          className="[&>*]:min-w-0"
        />
        <div className="bento">
          <GoogleCard />
          <TrustCard />
          <TenderCard />
          <LanguageCard />
        </div>
      </div>
    </Band>
  )
}
