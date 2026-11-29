import { useState, type ReactNode } from "react"
import { motion, useReducedMotion, type Variants } from "motion/react"
import { ImageIcon, Play } from "lucide-react"
import { fmt, useI18n } from "@/i18n"
import { cn } from "@/lib/utils"
import type { TradeKey } from "./trades"

/** Sample-site accent colours offered in the "Colour" row (names live in templates.mix.colours). */
const COLOURS = ["#0B3954", "#1F7A4D", "#A8442A", "#4B3B8F"]

type Choice = { hero: number; cards: number; stats: number; colour: number; motion: number }
type MotionKey = "calm" | "lively" | "bold" | "none"

const ITEM: Record<Exclude<MotionKey, "none">, Variants> = {
  calm: { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.7, ease: "easeOut" } } },
  lively: { hidden: { opacity: 0, x: -18 }, show: { opacity: 1, x: 0, transition: { duration: 0.45, ease: [0.3, 0.7, 0.3, 1] } } },
  bold: { hidden: { opacity: 0, y: 30, scale: 0.9 }, show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 260, damping: 17 } } },
}
const STAGGER: Record<Exclude<MotionKey, "none">, number> = { calm: 0.14, lively: 0.08, bold: 0.1 }

/**
 * Templates page: visitors pick a version of each section, a colour and a motion style,
 * and a sample site for the chosen trade rebuilds to match. Version names come from the language files.
 */
export function MixAndMatch({ trade }: { trade: TradeKey }) {
  const { t } = useI18n()
  const M = t.templates.mix
  const reduce = useReducedMotion()
  const [c, setC] = useState<Choice>({ hero: 0, cards: 0, stats: 0, colour: 0, motion: 1 })
  const set = (k: keyof Choice, i: number) => setC((s) => ({ ...s, [k]: i }))

  const motionKey = M.motion[c.motion].key as MotionKey
  const animate = !reduce && motionKey !== "none"
  const accent = COLOURS[c.colour]
  const total = M.options.hero.length * M.options.cards.length * M.options.stats.length * COLOURS.length * M.motion.length

  return (
    <div className="flex flex-col gap-6 min-[881px]:grid min-[881px]:grid-cols-[minmax(0,360px)_minmax(0,1fr)] min-[881px]:items-start min-[881px]:gap-10">
      {/* Preview: first on phones and pinned under the header while the options scroll */}
      <div className="sticky top-[72px] z-10 -mx-1 bg-[var(--surface)] px-1 pb-2 min-[881px]:order-2 min-[881px]:top-24 min-[881px]:bg-transparent min-[881px]:pb-0">
        <figure aria-label={fmt(M.sampleLabel, { trade: t.templates.trades.items[trade].title })} className="m-0 overflow-hidden rounded-2xl border bg-white shadow-[0_18px_40px_-24px_rgba(13,34,51,.45)]">
          <div className="flex items-center gap-1.5 border-b border-[#e3e8eb] bg-[#eef2f4] px-3 py-2" aria-hidden>
            <i className="size-2 rounded-full bg-[#c9d2d8]" /><i className="size-2 rounded-full bg-[#c9d2d8]" /><i className="size-2 rounded-full bg-[#c9d2d8]" />
            <span className="ml-auto font-mono text-[10px] tracking-wide text-[#7a8a94] uppercase">{M.sampleTag}</span>
          </div>
          <Preview key={`${trade}-${c.hero}-${c.cards}-${c.stats}-${c.motion}`} trade={trade} c={c} accent={accent} motionKey={motionKey} animate={animate} />
        </figure>
        <p className="mt-2 hidden text-[.85rem] text-muted-foreground min-[881px]:block">{fmt(M.count, { count: total })} {M.followNote}</p>
      </div>

      <div className="grid gap-5 min-[881px]:order-1">
        <Group label={M.groups.hero} options={M.options.hero} value={c.hero} onPick={(i) => set("hero", i)} />
        <Group label={M.groups.cards} options={M.options.cards} value={c.cards} onPick={(i) => set("cards", i)} />
        <Group label={M.groups.stats} options={M.options.stats} value={c.stats} onPick={(i) => set("stats", i)} />

        <fieldset className="m-0 grid gap-2 border-0 p-0">
          <legend className="mb-2 p-0 font-display font-bold">{M.groups.colour}</legend>
          <div className="flex gap-3">
            {COLOURS.map((hex, i) => (
              <button
                key={hex}
                type="button"
                aria-pressed={c.colour === i}
                aria-label={M.colours[i]}
                title={M.colours[i]}
                onClick={() => set("colour", i)}
                className={cn("size-10 rounded-full border-2 border-transparent outline-offset-2 transition-shadow", c.colour === i && "shadow-[0_0_0_2px_var(--surface),0_0_0_4px_var(--ink)]")}
                style={{ background: hex }}
              />
            ))}
          </div>
        </fieldset>

        <Group label={M.groups.motion} options={M.motion.map((m) => m.title)} value={c.motion} onPick={(i) => set("motion", i)}>
          <p className="mt-2 text-[.9rem] text-muted-foreground">{reduce ? M.reducedNote : M.motion[c.motion].text}</p>
        </Group>

        <p className="text-[.85rem] text-muted-foreground">{M.motionNote}</p>
        <p className="text-[.85rem] text-muted-foreground min-[881px]:hidden">{fmt(M.count, { count: total })} {M.followNote}</p>

        <div className="grid gap-1.5 border-t pt-4 text-[.9rem]">
          <span className="eyebrow">{M.also}</span>
          {M.more.map((m) => (
            <p key={m.name}><b className="font-display">{m.name}:</b> <span className="text-muted-foreground">{m.versions.join(" · ")}</span></p>
          ))}
        </div>
      </div>
    </div>
  )
}

function Group({ label, options, value, onPick, children }: { label: string; options: string[]; value: number; onPick: (i: number) => void; children?: ReactNode }) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-2 p-0 font-display font-bold">{label}</legend>
      {/* One scrolling row on phones, wrapping chips on wider screens */}
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] min-[561px]:flex-wrap min-[561px]:overflow-visible">
        {options.map((o, i) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === i}
            onClick={() => onPick(i)}
            className={cn(
              "min-h-10 shrink-0 rounded-full border px-3.5 text-[.88rem] font-medium whitespace-nowrap transition-colors",
              value === i ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-foreground/40",
            )}
          >
            {o}
          </button>
        ))}
      </div>
      {children}
    </fieldset>
  )
}

/** One preview block; animates as part of the staggered entrance when a motion style is on. */
function Block({ variants, className, children }: { variants?: Variants; className?: string; children: ReactNode }) {
  return variants ? <motion.div variants={variants} className={className}>{children}</motion.div> : <div className={className}>{children}</div>
}

/** The sample site for the chosen trade. Remounted on every change so the chosen motion style replays. */
function Preview({ trade, c, accent, motionKey, animate }: { trade: TradeKey; c: Choice; accent: string; motionKey: MotionKey; animate: boolean }) {
  const { t } = useI18n()
  const S = t.templates.mix.samples[trade]
  const style = motionKey === "none" ? "calm" : motionKey

  const ctaBtn = <span className="inline-block rounded-md bg-[#1F8F4E] px-2.5 py-1 text-[11px] font-semibold text-white">{S.cta}</span>
  const heroText = (light: boolean) => (
    <div className="grid gap-1">
      <b className={cn("font-display text-[15px] leading-tight", light ? "text-white" : "text-[#0D2233]")}>{S.title}</b>
      <span className={cn("text-[11px]", light ? "text-white/85" : "text-[#4a5d6a]")}>{S.line}</span>
      <div className="mt-1">{ctaBtn}</div>
    </div>
  )
  const photo = (cls: string) => (
    <div className={cn("grid place-items-center rounded-lg transition-colors duration-300", cls)} style={{ background: `color-mix(in srgb, ${accent} 22%, #dfe6ea)` }}>
      <ImageIcon className="size-5 text-[#0D2233]/30" aria-hidden />
    </div>
  )

  const hero = [
    <div className="relative grid h-[100px] min-[881px]:h-[128px] content-end rounded-lg p-3 transition-colors duration-300" style={{ background: accent }}>{heroText(true)}</div>,
    <div className="grid grid-cols-2 items-center gap-3">{heroText(false)}{photo("h-[88px] min-[881px]:h-[112px]")}</div>,
    <div className="grid gap-2 py-2">
      <b className="font-display text-[26px] leading-[1.02] font-extrabold transition-colors duration-300" style={{ color: accent }}>{S.headline}</b>
      <div>{ctaBtn}</div>
    </div>,
    <div className="relative grid h-[100px] min-[881px]:h-[128px] content-end rounded-lg bg-[#22313a] p-3">
      <span className="absolute top-3 right-3 grid size-8 place-items-center rounded-full bg-white/90"><Play className="size-4 text-[#22313a]" aria-hidden /></span>
      {heroText(true)}
    </div>,
    <div className="relative grid h-[100px] min-[881px]:h-[128px] content-end rounded-lg p-3 transition-colors duration-300" style={{ background: accent }}>
      {heroText(true)}
      <div className="absolute right-3 bottom-3 flex gap-1" aria-hidden><i className="h-1 w-4 rounded bg-white" /><i className="h-1 w-1.5 rounded bg-white/50" /><i className="h-1 w-1.5 rounded bg-white/50" /></div>
    </div>,
  ][c.hero]

  const price = <b className="transition-colors duration-300" style={{ color: accent }}>{S.price}</b>
  const cards = [
    <div className="grid grid-cols-3 gap-2">{S.items.map((r) => <div key={r} className="overflow-hidden rounded-md border border-[#e3e8eb]">{photo("h-10 rounded-none")}<div className="p-1.5 text-[10.5px] leading-snug">{r}<br />{price}</div></div>)}</div>,
    <div className="grid gap-1.5">{S.items.map((r) => <div key={r} className="flex items-center gap-2 rounded-md border border-[#e3e8eb] p-1.5 text-[11px]">{photo("h-7 w-11 shrink-0")}<span>{r}</span><span className="ml-auto">{price}</span></div>)}</div>,
    <div>{S.items.map((r) => <div key={r} className="flex justify-between border-b border-[#e3e8eb] py-1.5 text-[11px]"><span>{r}</span>{price}</div>)}</div>,
    <div className="grid grid-cols-[2fr_1fr] gap-2">
      <div className="grid h-[84px] content-end rounded-lg p-2 text-[11px] font-semibold text-white transition-colors duration-300" style={{ background: accent }}>{S.items[2]}</div>
      <div className="grid gap-2">{photo("")}{photo("")}</div>
    </div>,
  ][c.cards]

  const stats = [
    <div className="grid grid-cols-3 gap-2">{S.stats.map((s) => <div key={s.label} className="rounded-md bg-[#eef2f4] p-2 text-[10.5px]"><b className="block font-display text-[15px] transition-colors duration-300" style={{ color: accent }}>{s.value}</b>{s.label}</div>)}</div>,
    <div className="flex justify-around rounded-md px-2 py-2 text-[10.5px] text-white transition-colors duration-300" style={{ background: accent }}>{S.stats.map((s) => <span key={s.label}><b>{s.value}</b> {s.label}</span>)}</div>,
    <div className="flex justify-around text-center text-[10.5px]">{S.stats.map((s) => <span key={s.label}><b className="block font-display text-[19px] transition-colors duration-300" style={{ color: accent }}>{s.value}</b>{s.label}</span>)}</div>,
  ][c.stats]

  const body = (
    <>
      <Block variants={animate ? ITEM[style] : undefined} className="flex items-center justify-between text-[11px]">
        <b className="font-display text-[12px]">{S.name}</b>
        <span className="flex gap-2.5 text-[#7a8a94]">{S.nav.map((n) => <span key={n}>{n}</span>)}</span>
      </Block>
      <Block variants={animate ? ITEM[style] : undefined} className="relative">
        {hero}
        {animate && motionKey === "lively" && (
          <motion.span
            className="absolute -top-2 right-2 rounded-full bg-[var(--resin)] px-2 py-0.5 text-[10px] font-bold text-[var(--resin-ink)]"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            aria-hidden
          >
            {S.badge}
          </motion.span>
        )}
      </Block>
      <Block variants={animate ? ITEM[style] : undefined}>{cards}</Block>
      <Block variants={animate ? ITEM[style] : undefined}>{stats}</Block>
    </>
  )

  const cls = "grid gap-3 p-3.5 text-[#0D2233] min-[881px]:gap-4 min-[881px]:p-5"
  return animate ? (
    <motion.div className={cls} initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: STAGGER[style] } } }}>{body}</motion.div>
  ) : (
    <div className={cls}>{body}</div>
  )
}
