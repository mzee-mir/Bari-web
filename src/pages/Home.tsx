import { Link } from "react-router"
import { useI18n } from "@/i18n"
import { Hero } from "@/components/home/Hero"
import { Bento } from "@/components/home/Bento"
import { Trades } from "@/components/home/Trades"
import { Band, Ph, Reveal, SectionHead, Ticks } from "@/components/shared/bits"
import { PACKAGE_KEYS, PackageCard } from "@/components/shared/PackageCard"
import { CtaBand } from "@/components/shared/CtaBand"
import { Button } from "@/components/ui/button"
import SEO from "@/components/SEO"

function LocalAdvantage() {
  const { t } = useI18n()
  const l = t.home.local
  return (
    <Band tone="harbour">
      <div className="wrap">
        <SectionHead eyebrow={l.eyebrow} title={l.title} lede={l.lede} />
        <Reveal className="grid gap-px overflow-hidden rounded-[var(--radius)] bg-white/12 min-[521px]:grid-cols-2 min-[981px]:grid-cols-5">
          {l.items.map((it, i) => (
            <div key={it.title} className={"grid min-w-0 content-start gap-2 bg-harbour-2 p-[22px] " + (i === 4 ? "min-[521px]:max-[980px]:col-span-2" : "")}>
              <b className="font-display text-[1.05rem]">{it.title}</b>
              <span className="text-[.93rem] text-on-harbour-muted">{it.text}</span>
            </div>
          ))}
        </Reveal>
      </div>
    </Band>
  )
}

function PackagesTeaser() {
  const { t } = useI18n()
  return (
    <Band>
      <div className="wrap">
        <SectionHead eyebrow={t.home.packages.eyebrow} title={t.home.packages.title} />
        <Reveal className="grid gap-5 min-[561px]:grid-cols-2 min-[881px]:grid-cols-3">
          {PACKAGE_KEYS.map((k) => <PackageCard key={k} k={k} short />)}
        </Reveal>
        <div className="mt-7"><Button asChild variant="line" size="xl"><Link to="/packages">{t.home.packages.compare}</Link></Button></div>
      </div>
    </Band>
  )
}

function FirstProject() {
  const { t } = useI18n()
  const p = t.home.project
  return (
    <Band tone="surface">
      <div className="wrap grid items-start gap-8 min-[881px]:grid-cols-2 min-[881px]:gap-12">
        <Reveal className="grid gap-5">
          <span className="eyebrow">{p.eyebrow}</span>
          <h2 className="text-[clamp(1.7rem,3.6vw,2.6rem)] font-bold">{p.title}</h2>
          <p className="lede">{p.lede}</p>
          <p><Ph>[PLACEHOLDER: client name, screenshots and launch date. Show only after the client approves and the site is live]</Ph></p>
        </Reveal>
        <Reveal delay={0.1} className="grid gap-3.5 rounded-[var(--radius)] border bg-background p-6">
          <span className="eyebrow">{p.addsTitle}</span>
          <Ticks items={p.adds} />
          <p className="mt-1.5 border-t pt-3 font-mono text-[.8rem] text-muted-foreground">{p.note}</p>
        </Reveal>
      </div>
    </Band>
  )
}

export default function HomePage() {
  const { t } = useI18n()
  return (
    <>
      <SEO
        title={t.meta.t.title}
        description={t.meta.t.description}
        path="/"
      />
      <Hero />
      <Bento />
      <Trades />
      <LocalAdvantage />
      <PackagesTeaser />
      <FirstProject />
      <CtaBand quote={t.home.cta.quote} button={t.home.cta.button} to="/contact" />
    </>
  )
}
