import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useI18n } from "@/i18n"
import { SectionHead } from "@/components/shared/bits"

/** Sample designs shown in the Templates hero, in order (texts in templates.hero.slides). */
const SLIDES = [
  { src: "/images/templates/bistro.webp", w: 1122, h: 1402 },
  { src: "/images/templates/trade.webp", w: 1199, h: 1312 },
  { src: "/images/templates/hotel.webp", w: 921, h: 1152 },
  { src: "/images/templates/clinic.webp", w: 1122, h: 1402 },
]
const EVERY_MS = 3000

/**
 * Templates hero, split: text on the left, sample designs on the right that cross-fade every 3 seconds.
 * Only the current design and the next one are loaded. Reduced-motion visitors see the first design, still.
 */
export function TemplatesHero() {
  const { t } = useI18n()
  const H = t.templates.hero
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)

  useEffect(() => {
    if (reduce) return
    const id = window.setInterval(() => { if (!document.hidden) setI((n) => (n + 1) % SLIDES.length) }, EVERY_MS)
    return () => window.clearInterval(id)
  }, [reduce])

  // Warm the cache for the next design so the fade never waits on a download
  useEffect(() => { if (!reduce) new Image().src = SLIDES[(i + 1) % SLIDES.length].src }, [i, reduce])

  const s = SLIDES[i]
  const slide = H.slides[i]
  const rise = (delay: number) => reduce ? {} : {
    initial: { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] as const },
  }

  return (
    <section className="band band-harbour overflow-hidden">
      <div className="wrap grid items-center gap-8 min-[881px]:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] min-[881px]:gap-12">
        <motion.div {...rise(0)}>
          <SectionHead as="h1" className="mb-0" eyebrow={H.eyebrow} title={H.title} lede={H.lede} />
        </motion.div>

        <motion.figure {...rise(0.15)} className="relative m-0 mx-auto w-full max-w-[min(520px,calc((100svh-300px)*0.8))] min-w-[260px]">
          <div className="relative aspect-[4/5]">
            <AnimatePresence initial={false}>
              <motion.img
                key={s.src}
                src={s.src}
                alt={slide.alt}
                width={s.w}
                height={s.h}
                fetchPriority={i === 0 ? "high" : "auto"}
                decoding="async"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
                className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,.35)]"
              />
            </AnimatePresence>
          </div>
          <figcaption className="mt-3 flex items-center justify-center gap-3">
            <span className="rounded-full border border-white/25 px-3 py-1 font-mono text-[.72rem] tracking-[.08em] text-on-harbour-muted uppercase">
              {H.sampleTag} · {slide.trade}
            </span>
            <span className="flex gap-1.5" aria-hidden>
              {SLIDES.map((x, n) => <i key={x.src} className={`h-1.5 rounded-full transition-all duration-500 ${n === i ? "w-5 bg-resin" : "w-1.5 bg-white/30"}`} />)}
            </span>
          </figcaption>
        </motion.figure>
      </div>
    </section>
  )
}
