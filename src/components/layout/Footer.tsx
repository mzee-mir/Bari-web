import { Link } from "react-router"
import { useI18n } from "@/i18n"
import { useSiteContent } from "@/content/SiteContent"
import { OrPh } from "@/components/shared/bits"
import { Logo, useNavItems } from "./Header"

export function Footer() {
  const { t } = useI18n()
  const { settings } = useSiteContent()
  const items = useNavItems().slice(1, 5)
  return (
    <footer className="bg-[#0B3954] pt-12 pb-8 text-[.92rem] text-on-harbour-muted">
      <div className="wrap">
        <div className="grid grid-cols-2 gap-8 min-[701px]:grid-cols-[1.4fr_1fr_1fr]">
          <div className="col-span-2 grid gap-2.5 min-[701px]:col-span-1">
            <Logo logoClassName="h-20" />
            <p>{t.footer.about}</p>
          </div>
          <div className="grid content-start gap-1">
            <b className="font-display text-on-harbour">{t.footer.site}</b>
            {items.map((i) => <Link key={i.to} to={i.to} className="py-0.5 no-underline hover:text-on-harbour">{i.label}</Link>)}
          </div>
          <div className="grid content-start gap-1">
            <b className="font-display text-on-harbour">{t.footer.contact}</b>
            <Link to="/contact" className="py-0.5 no-underline hover:text-on-harbour">{t.nav.getStarted}</Link>
            <span className="select-all"><OrPh value={settings.whatsapp} label="WHATSAPP" /></span>
            {settings.socials.length
              ? settings.socials.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="py-0.5 no-underline hover:text-on-harbour">{s.label}</a>)
              : <span><OrPh value={null} label="SOCIAL LINKS" /></span>}
          </div>
        </div>
        <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-white/10 pt-5 font-mono text-[.76rem]">
          <span>© {new Date().getFullYear()} {t.footer.rights}</span>
          <span>{t.footer.payments}</span>
        </div>
      </div>
    </footer>
  )
}
