import { fmt, own, ownList, useI18n } from "@/i18n"
import { useSiteContent } from "@/content/SiteContent"
import type { CareKey } from "@/content/types"
import { motion, useReducedMotion } from "motion/react"
import { Band, OrPh, Ph, SectionHead, Stagger, StaggerItem, Ticks } from "@/components/shared/bits"
import { PACKAGE_KEYS, PackageCard } from "@/components/shared/PackageCard"
import { DataTable } from "@/components/shared/DataTable"
import { cn } from "@/lib/utils"
import SEO from "@/components/SEO"

const CARE: CareKey[] = ["basic", "standard", "premium"]

export default function PackagesPage() {
  const { t, lang } = useI18n()
  const { carePlans, extras, settings } = useSiteContent()
  const P = t.packages
  const changes = settings.standardChanges ?? "[X]"
  const domain = settings.platformDomain ?? "[platform-domain]"

  return (
    <>
      <SEO
        title={t.meta.p.title}
        description={t.meta.p.description}
        path="/packages"
      />
      <PackagesHero />

      <Band>
        <div className="wrap">
          <SectionHead {...P.step1} />
          <Stagger className="grid gap-5 min-[561px]:grid-cols-2 min-[881px]:grid-cols-3" gap={0.12}>
            {PACKAGE_KEYS.map((k) => <StaggerItem key={k} className="min-w-0"><PackageCard k={k} /></StaggerItem>)}
          </Stagger>
        </div>
      </Band>

      <Band tone="surface">
        <div className="wrap">
          <SectionHead eyebrow={P.extras.eyebrow} title={P.extras.title} />
          <Stagger className="grid gap-5 min-[561px]:grid-cols-2 min-[881px]:grid-cols-4">
            {P.extras.items.map((x, i) => (
              <StaggerItem key={x.title} className="lift grid h-full content-start gap-2.5 rounded-[var(--radius)] border bg-background p-6">
                <h3 className="text-[1.2rem] font-bold">{x.title}</h3>
                <p className="text-muted-foreground">{x.text}</p>
                <p className="font-display text-base font-extrabold"><OrPh value={extras[i]} label="PRICE" /></p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Band>

      <Band>
        <div className="wrap">
          <SectionHead eyebrow={P.care.eyebrow} title={P.care.title} lede={P.care.lede} />
          <Stagger className="grid gap-5 min-[561px]:grid-cols-2 min-[881px]:grid-cols-3" gap={0.12}>
            {CARE.map((k) => {
              const data = carePlans[k]
              // Card text from Sanity where filled in, otherwise built-in ({changes} works in both)
              const plan = { name: own(data.name, lang, P.care[k].name), items: ownList(data.items, lang, P.care[k].items) }
              return (
                <StaggerItem key={k} className={cn("lift relative grid h-full content-start gap-2.5 rounded-[var(--radius)] border bg-card p-6", data.mostChosen && "glow border-2 border-resin")}>
                  {data.mostChosen ? <span className="absolute -top-3 left-6 rounded-full bg-resin px-2.5 py-1 font-mono text-[.72rem] font-bold tracking-[.06em] text-resin-ink uppercase">{t.common.mostChosen}</span> : null}
                  <h3 className="text-[1.2rem] font-bold">{plan.name}</h3>
                  <p className="flex flex-wrap items-baseline gap-2 font-display text-[1.9rem] font-extrabold">
                    <OrPh value={data.monthlyPrice} label="$" />
                    <small className="font-sans text-[.82rem] font-medium text-muted-foreground">{t.common.perMonth}</small>
                  </p>
                  <Ticks items={plan.items.map((s) => s.includes("{changes}")
                    ? <>{s.split("{changes}")[0]}{settings.standardChanges == null ? <Ph>[X]</Ph> : changes}{s.split("{changes}")[1]}</>
                    : s)} reveal />
                </StaggerItem>
              )
            })}
          </Stagger>
        </div>
      </Band>

      <Band tone="harbour">
        <div className="wrap grid items-start gap-8 min-[881px]:grid-cols-2 min-[881px]:gap-12">
          <div className="grid gap-[18px]">
            <span className="eyebrow">{P.pay.eyebrow}</span>
            <h2 className="text-[clamp(1.7rem,3.6vw,2.6rem)] font-bold">{P.pay.title}</h2>
            <div className="flex flex-wrap gap-2.5">
              {P.pay.methods.map((m) => <span key={m} className="pay-chip rounded-xl bg-harbour-2 px-4 py-2.5 font-bold">{m}</span>)}
            </div>
          </div>
          {/* The three payment steps fade in one after another as the band scrolls into view */}
          <Stagger as="ol" className="steps" gap={0.14}>
            {P.pay.steps.map((s) => <StaggerItem as="li" key={s.title} className="py-4"><div><b className="mb-1 block font-display text-[1.12rem]">{s.title}</b><p>{s.text}</p></div></StaggerItem>)}
          </Stagger>
        </div>
      </Band>

      <Band>
        <div className="wrap">
          <SectionHead {...P.domains} />
          <DataTable head={P.domains.head} rows={P.domains.rows.map((r) => r.map((c) =>
            c.includes("{platformDomain}") ? <code className="font-mono text-[.86rem]">{fmt(c, { platformDomain: domain })}</code>
            : /^[\w.-]+\.(so|com)$/.test(c) ? <code className="font-mono text-[.86rem]">{c}</code> : c))} />
        </div>
      </Band>

      <Band tone="surface">
        <div className="wrap grid items-start gap-8 min-[881px]:grid-cols-2 min-[881px]:gap-12">
          <SectionHead className="mb-0" {...P.late} />
          <DataTable head={P.late.head} rows={P.late.rows} minWidth={0} />
        </div>
      </Band>
    </>
  )
}

/** Hero: text fades and rises in on load, then the image; both in well under a second. */
function PackagesHero() {
  const { t } = useI18n()
  const H = t.packages.hero
  const reduce = useReducedMotion()
  const rise = (delay: number) => reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay, ease: [0.2, 0.7, 0.2, 1] as const } }
  return (
    <Band tone="harbour" className="overflow-hidden">
      <div className="wrap grid items-center gap-8 min-[881px]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] min-[881px]:gap-12">
        <motion.div {...rise(0)}>
          <SectionHead as="h1" className="mb-0" eyebrow={H.eyebrow} title={H.title} lede={H.lede} />
        </motion.div>
        <motion.img
          {...rise(0.15)}
          src="/images/packages-hero.webp"
          alt={H.imageAlt}
          width={1671}
          height={941}
          fetchPriority="high"
          className="block h-auto w-full rounded-[calc(var(--radius)+6px)] shadow-[0_30px_60px_-30px_rgba(0,0,0,.6)]"
        />
      </div>
    </Band>
  )
}
