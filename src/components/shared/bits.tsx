import type { ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

/** Gold dashed box for details the owner still has to supply. */
export function Ph({ children }: { children: ReactNode }) {
  return <span className="ph">{children}</span>
}

/** Shows the value, or a [PLACEHOLDER] box when it is missing. */
export function OrPh({ value, label }: { value: string | null | undefined; label: string }) {
  return value ? <>{value}</> : <Ph>[{label}]</Ph>
}

export function SectionHead({ eyebrow, title, lede, as = "h2", className }: { eyebrow?: ReactNode; title: ReactNode; lede?: ReactNode; as?: "h1" | "h2"; className?: string }) {
  const H = as
  return (
    <div className={cn("mb-10 grid max-w-[720px] gap-3.5", className)}>
      {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
      <H className={as === "h1" ? "text-[clamp(2.3rem,6vw,4.1rem)] font-extrabold" : "text-[clamp(1.7rem,3.6vw,2.6rem)] font-bold"}>{title}</H>
      {lede ? <p className="lede">{lede}</p> : null}
    </div>
  )
}

export function Band({ tone = "plain", className, children, id }: { tone?: "plain" | "surface" | "harbour"; className?: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className={cn("band", tone === "surface" && "band-surface", tone === "harbour" && "band-harbour", className)}>
      {children}
    </section>
  )
}

/** Fades and lifts its content into place the first time it scrolls into view. */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion()
  if (reduce) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}

/**
 * Reveals its <StaggerItem> children one after another (fade + 16px rise) when it scrolls into view.
 * Short on purpose so pricing is never held back. Renders plain elements for reduced-motion visitors.
 */
export function Stagger({ children, className, as = "div", gap = 0.09 }: { children: ReactNode; className?: string; as?: "div" | "ul" | "ol"; gap?: number }) {
  const reduce = useReducedMotion()
  const Tag = as
  if (reduce) return <Tag className={className}>{children}</Tag>
  const M = motion[as]
  return (
    <M className={className} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }} variants={{ show: { transition: { staggerChildren: gap } } }}>
      {children}
    </M>
  )
}

const STAGGER_ITEM = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.2, 0.7, 0.2, 1] as const } },
}

export function StaggerItem({ children, className, as = "div" }: { children: ReactNode; className?: string; as?: "div" | "li" }) {
  const reduce = useReducedMotion()
  const Tag = as
  if (reduce) return <Tag className={className}>{children}</Tag>
  const M = motion[as]
  return <M className={className} variants={STAGGER_ITEM}>{children}</M>
}

export function Chips({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((c) => <span key={c} className="chip">{c}</span>)}
    </div>
  )
}

/** Tick list. With `reveal`, the items fade in one by one as the list enters the viewport. */
export function Ticks({ items, reveal = false }: { items: ReactNode[]; reveal?: boolean }) {
  if (!reveal) return <ul className="ticks">{items.map((c, i) => <li key={i}>{c}</li>)}</ul>
  return <Stagger as="ul" className="ticks" gap={0.06}>{items.map((c, i) => <StaggerItem as="li" key={i}>{c}</StaggerItem>)}</Stagger>
}
