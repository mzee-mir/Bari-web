import { useRef, type ReactNode } from "react"
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react"
import { useI18n } from "@/i18n"
import { SectionHead } from "@/components/shared/bits"
import { cn } from "@/lib/utils"

/*
 * Scroll-linked motion for the About page. Everything is tied to scroll position (it runs
 * backwards when you scroll up), moves at most ~40px, and is switched off for visitors whose
 * phone asks for less motion.
 */

/**
 * Hero, split in two: text on the left, photo on the right (stacked on phones). Both fade and rise in
 * when the page opens, the photo a beat after the text. While scrolling, the photo drifts slightly inside its frame.
 */
export function AboutHero() {
  const { t } = useI18n()
  const H = t.about.hero
  const reduce = useReducedMotion()
  const frameRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ["start end", "end start"] })
  const photoY = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"])
  const rise = (delay: number) => reduce ? {} : {
    initial: { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] as const },
  }

  return (
    <section className="band band-harbour overflow-hidden">
      <div className="wrap grid items-center gap-8 min-[881px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] min-[881px]:gap-12">
        <motion.div {...rise(0)}>
          <SectionHead as="h1" className="mb-0" eyebrow={H.eyebrow} title={H.title} lede={H.lede} />
        </motion.div>
        <motion.div
          {...rise(0.18)}
          ref={frameRef}
          className="relative aspect-[1659/948] overflow-hidden rounded-[calc(var(--radius)+6px)] shadow-[0_30px_60px_-30px_rgba(0,0,0,.65)]"
        >
          <motion.img
            src="/images/about-hero.webp"
            alt={H.imageAlt}
            width={1659}
            height={948}
            fetchPriority="high"
            style={reduce ? undefined : { y: photoY }}
            className="absolute inset-0 h-full w-full scale-[1.1] object-cover"
          />
        </motion.div>
      </div>
    </section>
  )
}

/** Two columns that slide in from opposite sides, scrubbed by scroll, as the section comes up. */
export function SlideInPair({ left, right, className }: { left: ReactNode; right: ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.45"] })
  const fromLeft = useTransform(scrollYProgress, [0, 1], [-40, 0])
  const fromRight = useTransform(scrollYProgress, [0, 1], [40, 0])
  const fade = useTransform(scrollYProgress, [0, 0.7], [0, 1])
  return (
    <div ref={ref} className={className}>
      <motion.div style={reduce ? undefined : { x: fromLeft, opacity: fade }} className="grid gap-[18px]">{left}</motion.div>
      <motion.div style={reduce ? undefined : { x: fromRight, opacity: fade }}>{right}</motion.div>
    </div>
  )
}

/** A promise list where each tick lights up in turn as you scroll past it. */
export function ScrollTicks({ items }: { items: string[] }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLUListElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.72"] })
  return (
    <ul ref={ref} className="ticks">
      {items.map((s, i) => <ScrollTick key={s} text={s} i={i} n={items.length} progress={scrollYProgress} still={!!reduce} />)}
    </ul>
  )
}

function ScrollTick({ text, i, n, progress, still }: { text: string; i: number; n: number; progress: MotionValue<number>; still: boolean }) {
  const opacity = useTransform(progress, [i / n, (i + 1) / n], [0.3, 1])
  const x = useTransform(progress, [i / n, (i + 1) / n], [10, 0])
  return <motion.li style={still ? undefined : { opacity, x }}>{text}</motion.li>
}

/** Grid whose cards rise into place at slightly different speeds as it scrolls in (a light depth effect). */
export function RisingGrid({ children, className }: { children: ReactNode[]; className?: string }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.35"] })
  return (
    <div ref={ref} className={className}>
      {children.map((c, i) => <RisingCard key={i} i={i} progress={scrollYProgress} still={!!reduce}>{c}</RisingCard>)}
    </div>
  )
}

function RisingCard({ children, i, progress, still }: { children: ReactNode; i: number; progress: MotionValue<number>; still: boolean }) {
  const y = useTransform(progress, [0, 1], [36 + (i % 3) * 18, 0])
  const opacity = useTransform(progress, [0, 0.6], [0, 1])
  return <motion.div style={still ? undefined : { y, opacity }} className={cn("min-w-0")}>{children}</motion.div>
}
