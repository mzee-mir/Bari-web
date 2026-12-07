import { pick, useI18n } from "@/i18n"
import { useSiteContent } from "@/content/SiteContent"
import { Band, Ph, SectionHead } from "@/components/shared/bits"
import { AboutHero, RisingGrid, ScrollTicks, SlideInPair } from "@/components/about/ScrollMotion"
import SEO from "@/components/SEO"

export default function AboutPage() {
  const { t, lang } = useI18n()
  const { story, team } = useSiteContent()
  const A = t.about
  const storyText = pick(story, lang)
  const people = team.length ? team : [null, null, null]
  return (
    <>
      <SEO
        title={t.meta.A.title}
        description={t.meta.A.description}
        path="/about"
      />

      <AboutHero />

      <Band className="overflow-x-clip">
        <SlideInPair
          className="wrap grid items-start gap-8 min-[881px]:grid-cols-2 min-[881px]:gap-12"
          left={<>
            <span className="eyebrow">{A.story.eyebrow}</span>
            <h2 className="text-[clamp(1.7rem,3.6vw,2.6rem)] font-bold">{A.story.title}</h2>
            <p className="whitespace-pre-line">{storyText || <Ph>[PLACEHOLDER: founder story, in the owner’s own words. Who you are, why you started, when]</Ph>}</p>
            <p>{A.story.library}</p>
          </>}
          right={
            <div className="grid gap-3.5 rounded-[var(--radius)] border bg-card p-6">
              <span className="eyebrow">{A.promise.eyebrow}</span>
              <ScrollTicks items={A.promise.items} />
            </div>
          }
        />
      </Band>

      <Band tone="surface">
        <div className="wrap">
          <SectionHead eyebrow={A.team.eyebrow} title={A.team.title} />
          <RisingGrid className="grid gap-5 min-[561px]:grid-cols-2 min-[881px]:grid-cols-3">
            {people.map((m, i) => (
              <div key={m?.name ?? i} className="lift grid h-full content-start gap-2.5 rounded-[var(--radius)] border bg-background p-6">
                {m?.photo
                  ? <img src={`${m.photo}?w=600&h=600&fit=crop&auto=format${m.focus ? `&crop=focalpoint&fp-x=${m.focus.x.toFixed(3)}&fp-y=${m.focus.y.toFixed(3)}` : ""}`} alt={m.name} width={600} height={600} loading="lazy" className="aspect-square w-full rounded-xl object-cover" />
                  : <div className="aspect-square max-w-full rounded-xl bg-resin-soft" aria-hidden />}
                <h3 className="text-[1.2rem] font-bold">{m ? m.name : <Ph>[NAME]</Ph>}</h3>
                <p className="text-muted-foreground">{m ? pick(m.role, lang) : <Ph>[ROLE]</Ph>}</p>
                {m && pick(m.bio, lang) ? <p className="text-[.95rem]">{pick(m.bio, lang)}</p> : null}
              </div>
            ))}
          </RisingGrid>
        </div>
      </Band>
    </>
  )
}
