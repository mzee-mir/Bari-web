import { useI18n } from "@/i18n"
import { Band, Chips, Reveal, SectionHead } from "@/components/shared/bits"
import { DataTable } from "@/components/shared/DataTable"
import { cn } from "@/lib/utils"
import SEO from "@/components/SEO"

function Switch({ on }: { on: boolean }) {
  return (
    <span className={cn("relative h-5 w-[34px] rounded-full", on ? "bg-wa" : "bg-line")} aria-hidden>
      <span className={cn("absolute top-[3px] size-3.5 rounded-full bg-white", on ? "right-[3px]" : "left-[3px]")} />
    </span>
  )
}

function DashboardMock() {
  const { t } = useI18n()
  const d = t.how.dash
  const rows = [
    { meta: d.rowMeta, label: d.inStock, on: true },
    { meta: `${d.rowMeta} · ${d.onSale}`, label: d.featured, on: true },
    { meta: d.rowMeta, label: d.inStock, on: false },
  ]
  return (
    <div className="grid min-w-0 overflow-hidden rounded-[var(--radius)] border bg-card min-[641px]:grid-cols-[190px_1fr]" aria-label={d.example}>
      <aside className="flex gap-0.5 overflow-x-auto bg-harbour p-2.5 text-[.88rem] text-on-harbour-muted min-[641px]:grid min-[641px]:content-start min-[641px]:px-2.5 min-[641px]:py-4">
        <b className="hidden px-2.5 pt-1 pb-3 font-display text-on-harbour min-[641px]:block">{d.business}</b>
        {d.menu.map((m, i) => <span key={m} className={cn("rounded-lg px-2.5 py-[7px] whitespace-nowrap", i === 0 && "bg-white/10 text-on-harbour")}>{m}</span>)}
      </aside>
      <div className="grid min-w-0 gap-3 p-[18px]">
        <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-[1.2rem] font-bold">{d.products}</h3><span className="chip">EN · SO</span></div>
        {rows.map((r, i) => (
          <div key={i} className="grid min-w-0 grid-cols-[36px_1fr_auto] items-center gap-3 rounded-[10px] border p-2.5 text-[.9rem] min-[641px]:grid-cols-[44px_1fr_auto_auto]">
            <span className="size-9 rounded-lg bg-resin-soft min-[641px]:size-11" />
            <span className="min-w-0"><b>{d.rowName}</b><br /><span className="font-mono text-[.72rem] text-muted-foreground">{r.meta}</span></span>
            <span className="hidden font-mono text-[.72rem] text-muted-foreground min-[641px]:inline">{r.label}</span>
            <Switch on={r.on} />
          </div>
        ))}
        <p className="font-mono text-[.72rem] text-muted-foreground">{d.example}</p>
      </div>
    </div>
  )
}

export default function HowItWorksPage() {
  const { t } = useI18n()
  const H = t.how
  return (
    <>
      <SEO
        title={t.meta.h.title}
        description={t.meta.h.description}
        path="/how-it-works"
      />
      <Band tone="harbour">
        <div className="wrap grid items-start gap-8 min-[881px]:grid-cols-2 min-[881px]:gap-12">
          <SectionHead as="h1" className="mb-0" {...H.hero} />
          <ol className="steps">
            {H.steps.map((s) => <li key={s.title}><div><b className="mb-1 block font-display text-[1.12rem]">{s.title}</b><p>{s.text}</p></div></li>)}
          </ol>
        </div>
      </Band>

      <Band>
        <div className="wrap">
          <SectionHead eyebrow={H.dash.eyebrow} title={H.dash.title} lede={H.dash.lede} />
          <Reveal><DashboardMock /></Reveal>
          <div className="mt-6 grid gap-5 min-[561px]:grid-cols-2 min-[881px]:grid-cols-4">
            {H.dash.features.map((f) => (
              <div key={f.title} className="grid content-start gap-2.5 rounded-[var(--radius)] border bg-card p-6">
                <h3 className="text-[1.2rem] font-bold">{f.title}</h3><p className="text-muted-foreground">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </Band>

      <Band tone="surface">
        <div className="wrap">
          <SectionHead eyebrow={H.roles.eyebrow} title={H.roles.title} />
          <DataTable head={H.roles.head} rows={H.roles.rows} minWidth={0} />
          <p className="lede mt-[18px] text-base">{H.roles.note}</p>
        </div>
      </Band>

      <Band>
        <div className="wrap">
          <SectionHead eyebrow={H.checklist.eyebrow} title={H.checklist.title} />
          <Chips items={H.checklist.items} />
        </div>
      </Band>
    </>
  )
}
