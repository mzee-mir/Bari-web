import { useState } from "react"
import { Link, NavLink } from "react-router"
import { Menu } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { useI18n } from "@/i18n"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { LanguageSwitch } from "./LanguageSwitch"
import { cn } from "@/lib/utils"

export function Logo({ className, logoClassName }: { className?: string; logoClassName?: string }) {
  return (
    <Link to="/" className={cn("flex shrink-0 items-center no-underline", className)}>
      <img src="/brand/bari_web_logo_navy_bg_white.svg" alt="Bari Web" width={4122} height={960} className={cn("block h-12 w-auto", logoClassName)} />
    </Link>
  )
}

export function useNavItems() {
  const { t } = useI18n()
  return [
    { to: "/", label: t.nav.home, end: true },
    { to: "/packages", label: t.nav.packages },
    { to: "/how-it-works", label: t.nav.howItWorks },
    { to: "/templates", label: t.nav.templates },
    { to: "/about", label: t.nav.about },
    { to: "/contact", label: t.nav.contact },
  ]
}

export function Header() {
  const { t } = useI18n()
  const items = useNavItems()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-[env(safe-area-inset-top,0px)] z-50 border-b border-white/8 bg-[#0B3954] text-on-harbour">
      <div className="wrap flex min-h-16 items-center gap-3 min-[881px]:gap-5">
        <Logo logoClassName="h-8 min-[400px]:h-9 min-[881px]:h-12" />
        <nav aria-label={t.nav.mainNav} className="ml-auto hidden gap-1 min-[881px]:flex">
          <NavItems items={items} marker="nav-marker-bar" />
        </nav>
        <LanguageSwitch className="ml-auto shrink-0 min-[881px]:ml-0" />
        <Button asChild size="sm" className="hidden h-10 rounded-xl px-3.5 font-bold min-[881px]:inline-flex">
          <Link to="/contact">{t.nav.getStarted}</Link>
        </Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button type="button" className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-white/25 px-3 py-1.5 text-sm font-semibold min-[881px]:hidden">
              <Menu className="size-4" aria-hidden />{t.nav.menu}
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[min(320px,88vw)] border-l-0 bg-[#0B3954] text-on-harbour">
            <SheetTitle className="px-4 pt-4"><Logo logoClassName="h-11" /></SheetTitle>
            <nav aria-label={t.nav.mainNav} className="grid gap-1 px-2 py-4">
              <NavItems items={items} marker="nav-marker-menu" onPick={() => setOpen(false)} />
            </nav>
            <div className="px-4">
              <Button asChild size="xl" className="w-full"><Link to="/contact" onClick={() => setOpen(false)}>{t.nav.getStarted}</Link></Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}

/** Nav links with an active marker that slides to the current page (instant for reduced-motion visitors). */
function NavItems({ items, marker, onPick }: { items: ReturnType<typeof useNavItems>; marker: string; onPick?: () => void }) {
  const reduce = useReducedMotion()
  return items.map((i) => (
    <NavLink
      key={i.to}
      to={i.to}
      end={i.end}
      onClick={onPick}
      className={({ isActive }) => cn("relative rounded-lg px-3 py-2 text-[.95rem] font-medium no-underline transition-colors", isActive ? "text-on-harbour" : "text-on-harbour-muted hover:text-on-harbour")}
    >
      {({ isActive }) => (
        <>
          {isActive ? (
            <motion.span
              layoutId={reduce ? undefined : marker}
              className="absolute inset-0 rounded-lg bg-white/10"
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
              aria-hidden
            />
          ) : null}
          <span className="relative">{i.label}</span>
        </>
      )}
    </NavLink>
  ))
}
