/** Trades shown as tabs on the Templates page, in tab order. Texts live in templates.trades.items. */
export const TRADE_KEYS = ["trading", "hotel", "shop", "clinic", "school"] as const
export type TradeKey = (typeof TRADE_KEYS)[number]

export const isTradeKey = (v: string | null): v is TradeKey => TRADE_KEYS.includes(v as TradeKey)

/**
 * Live sample sites built by Bari Web, and their screenshots in public/images/samples
 * (`<key>-desktop.jpg` 1200×750, `<key>-tablet.jpg` 600×863, `<key>-phone.jpg` 390×844).
 * Trades without a sample show a placeholder until one is built.
 */
export const SAMPLE_SITES: Partial<Record<TradeKey, string>> = {
  trading: "https://trade-group.vercel.app/",
  hotel: "https://hotel-site-template-five.vercel.app/",
  shop: "https://carwo-site.vercel.app/",
}

/** Contact form "Type of business" option (index into contact.form.types) for each trade. */
export const CONTACT_TYPE_INDEX: Record<TradeKey, number> = { trading: 0, hotel: 1, clinic: 2, school: 3, shop: 8 }
