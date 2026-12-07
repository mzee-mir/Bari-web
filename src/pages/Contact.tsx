import { useState, type FormEvent } from "react"
import { useSearchParams } from "react-router"
import { own, pick, useI18n } from "@/i18n"
import { useSiteContent } from "@/content/SiteContent"
import type { PackageKey } from "@/content/types"
import { waLink } from "@/lib/whatsapp"
import { Band, OrPh, SectionHead } from "@/components/shared/bits"
import { PACKAGE_KEYS } from "@/components/shared/PackageCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { CONTACT_TYPE_INDEX, isTradeKey } from "@/components/templates/trades"
import SEO from "@/components/SEO"

type Status = "idle" | "invalid" | "sent" | "no-number"

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return <div className="grid gap-1.5"><Label htmlFor={id} className="font-semibold">{label}</Label>{children}</div>
}

export default function ContactPage() {
  const { t, lang } = useI18n()
  const { settings, faqs, packages } = useSiteContent()
  const pkgLabel = (k: PackageKey) => own(packages[k].name, lang, t.packages.list[k].name)
  const C = t.contact
  const F = C.form
  const [params] = useSearchParams()
  const fromLink = params.get("package")
  const [pkg, setPkg] = useState<string>(PACKAGE_KEYS.includes(fromLink as PackageKey) ? (fromLink as string) : "unsure")
  // "Start with this template" on the Templates page links here with ?template=<trade>
  const template = params.get("template")
  const tpl = isTradeKey(template) ? template : null
  const [type, setType] = useState<string>(F.types[tpl ? CONTACT_TYPE_INDEX[tpl] : 0])
  const [status, setStatus] = useState<Status>("idle")

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const get = (k: string) => String(data.get(k) ?? "").trim()
    if (!get("name") || !get("business") || !get("whatsapp")) { setStatus("invalid"); return }
    const pkgName = pkg === "unsure" ? F.notSure : pkgLabel(pkg as PackageKey)
    // The enquiry goes out as a WhatsApp message to the business number, in the visitor's language.
    const text = [
      F.intro,
      `${F.name}: ${get("name")}`,
      `${F.business}: ${get("business")}`,
      `${F.type}: ${type}`,
      get("city") && `${F.city}: ${get("city")}`,
      `${F.whatsapp}: ${get("whatsapp")}`,
      `${F.package}: ${pkgName}`,
      tpl && `${F.template}: ${t.templates.trades.items[tpl].title}`,
      get("message") && `${F.message} ${get("message")}`,
    ].filter(Boolean).join("\n")
    const href = waLink(settings.whatsapp, text)
    if (!href) { setStatus("no-number"); return }
    window.open(href, "_blank", "noopener")
    setStatus("sent")
  }

  const lines: [string, React.ReactNode][] = [
    [C.labels.whatsapp, <OrPh value={settings.whatsapp} label="+252 NUMBER" />],
    [C.labels.email, <OrPh value={settings.email} label="EMAIL" />],
    [C.labels.office, <OrPh value={pick(settings.address, lang)} label="ADDRESS, BOSASO" />],
    [C.labels.hours, <OrPh value={pick(settings.hours, lang)} label="OPENING HOURS" />],
  ]

  return (
    <>
      <SEO
        title={t.meta.c.title}
        description={t.meta.c.description}
        path="/contact"
      />
      <Band tone="harbour">
        <div className="wrap grid items-start gap-8 min-[881px]:grid-cols-2 min-[881px]:gap-12">
          <div className="grid gap-[18px]">
            <SectionHead as="h1" className="mb-0" {...C.hero} />
            <div>
              {lines.map(([k, v]) => (
                <div key={k} className="grid min-w-0 grid-cols-[110px_1fr] gap-3 border-b border-white/12 py-3.5">
                  <span className="pt-[3px] font-mono text-[.78rem] tracking-[.06em] text-on-harbour-muted uppercase">{k}</span>
                  <span className="min-w-0 break-words select-all">{v}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[var(--radius)] border bg-card p-6 text-card-foreground">
            <form className="grid gap-4" onSubmit={submit} noValidate>
              {tpl ? <p className="w-max max-w-full rounded-full bg-resin-soft px-3.5 py-1.5 text-[.9rem] font-semibold text-resin-ink">{F.template}: {t.templates.trades.items[tpl].title}</p> : null}
              <Field id="f-name" label={F.name}><Input id="f-name" name="name" required autoComplete="name" className="h-12" /></Field>
              <Field id="f-biz" label={F.business}><Input id="f-biz" name="business" required autoComplete="organization" className="h-12" /></Field>
              <Field id="f-type" label={F.type}>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger id="f-type" className="h-12 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>{F.types.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field id="f-city" label={F.city}><Input id="f-city" name="city" placeholder={F.cityPlaceholder} className="h-12" /></Field>
              <Field id="f-wa" label={F.whatsapp}><Input id="f-wa" name="whatsapp" required inputMode="tel" autoComplete="tel" className="h-12" /></Field>
              <Field id="f-pkg" label={F.package}>
                <Select value={pkg} onValueChange={setPkg}>
                  <SelectTrigger id="f-pkg" className="h-12 w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unsure">{F.notSure}</SelectItem>
                    {PACKAGE_KEYS.map((k) => <SelectItem key={k} value={k}>{pkgLabel(k)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field id="f-msg" label={F.message}><Textarea id="f-msg" name="message" placeholder={F.messagePlaceholder} className="min-h-[110px]" /></Field>
              <Button type="submit" size="xl" className="justify-center">{F.submit}</Button>
              {status !== "idle" ? (
                <p role="status" className="rounded-[10px] bg-resin-soft px-4 py-3.5 text-[.95rem]">
                  {status === "invalid" ? F.required : status === "no-number" ? F.noNumber : F.sentNote}
                </p>
              ) : null}
            </form>
          </div>
        </div>
      </Band>

      <Band>
        <div className="wrap grid items-start gap-8 min-[881px]:grid-cols-2 min-[881px]:gap-12">
          <SectionHead className="mb-0" eyebrow={C.faq.eyebrow} title={C.faq.title} />
          <Accordion type="single" collapsible>
            {faqs.map((f, i) => (
              <AccordionItem key={i} value={`q${i}`}>
                <AccordionTrigger className="text-left font-display text-[1.05rem] font-bold hover:no-underline">{pick(f.question, lang)}</AccordionTrigger>
                <AccordionContent className="text-base text-muted-foreground">{pick(f.answer, lang)}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Band>
    </>
  )
}
