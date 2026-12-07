import { useEffect } from "react"
import { useSearchParams } from "react-router"
import { useI18n } from "@/i18n"
import { Band, Reveal, SectionHead } from "@/components/shared/bits"
import { CtaBand } from "@/components/shared/CtaBand"
import { MixAndMatch } from "@/components/templates/MixAndMatch"
import { TradeShowcase } from "@/components/templates/TradeShowcase"
import { TemplatesHero } from "@/components/templates/TemplatesHero"
import { isTradeKey, TRADE_KEYS, type TradeKey } from "@/components/templates/trades"
import SEO from "@/components/SEO"

export default function TemplatesPage() {
  const { t } = useI18n()
  const T = t.templates
  // The chosen trade lives in the address (/templates?trade=hotel) so Home links and shared links open the right tab
  const [params, setParams] = useSearchParams()
  const fromLink = params.get("trade")
  const trade: TradeKey = isTradeKey(fromLink) ? fromLink : TRADE_KEYS[0]
  const pickTrade = (k: TradeKey) => setParams({ trade: k }, { replace: true, preventScrollReset: true })

  // Arriving with a trade (e.g. "See the hotel template" on Home): go straight to the showcase.
  // Only on arrival, not on every tab change. A zero-delay timer runs after Layout's scroll-to-top on page
  // change; on a fresh page load it waits for the load event, when the browser sets its own scroll position.
  useEffect(() => {
    if (!isTradeKey(fromLink)) return
    let timer = 0
    const go = () => { timer = window.setTimeout(() => document.getElementById("trades")?.scrollIntoView({ block: "start" }), 0) }
    if (document.readyState === "complete") go()
    else window.addEventListener("load", go, { once: true })
    return () => { window.clearTimeout(timer); window.removeEventListener("load", go) }
  }, [])

  return (
    <>
      <SEO
        title={t.meta.T.title}
        description={t.meta.T.description}
        path="/templates"
      />
      <TemplatesHero />

      <Band id="trades" className="scroll-mt-16">
        <div className="wrap">
          <Reveal><SectionHead eyebrow={T.trades.eyebrow} title={T.trades.title} lede={T.trades.lede} /></Reveal>
          <Reveal delay={0.08}><TradeShowcase trade={trade} onTrade={pickTrade} /></Reveal>
        </div>
      </Band>

      <Band tone="surface" id="mix">
        <div className="wrap">
          <Reveal><SectionHead eyebrow={T.mix.eyebrow} title={T.mix.title} lede={T.mix.lede} /></Reveal>
          <Reveal delay={0.08}><MixAndMatch trade={trade} /></Reveal>
        </div>
      </Band>

      <Reveal><CtaBand quote={T.cta.quote} button={T.cta.button} to="/contact?package=premium" /></Reveal>
    </>
  )
}
