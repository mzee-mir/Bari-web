import { useEffect } from "react"
import { Link, Outlet, useLocation } from "react-router"
import { useI18n } from "@/i18n"
import { useSiteContent } from "@/content/SiteContent"
import { waLink } from "@/lib/whatsapp"
import { Header } from "./Header"
import { Footer } from "./Footer"

function WhatsAppFab() {
  const { t } = useI18n()
  const { settings } = useSiteContent()
  const href = waLink(settings.whatsapp, t.contact.form.intro)
  const cls = "fixed right-[calc(16px+env(safe-area-inset-right,0px))] bottom-[calc(16px+env(safe-area-inset-bottom,0px))] wa-pulse z-40 inline-flex h-12 items-center gap-2.5 rounded-full bg-wa px-5 font-bold text-white no-underline shadow-[0_10px_24px_-8px_rgba(0,0,0,.45)] transition-transform motion-safe:hover:-translate-y-0.5"
  const dot = <span className="size-2 rounded-full bg-current" aria-hidden />
  return href
    ? <a href={href} target="_blank" rel="noreferrer" className={cls} aria-label={t.common.chatOnWhatsapp}>{dot}{t.common.whatsapp}</a>
    : <Link to="/contact" className={cls} aria-label={t.common.chatOnWhatsapp}>{dot}{t.common.whatsapp}</Link>
}

export function Layout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <>
      <Header />
      <main><Outlet /></main>
      <Footer />
      <WhatsAppFab />
    </>
  )
}
