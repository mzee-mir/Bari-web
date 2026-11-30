/** Trades shown as tabs on the Templates page, in tab order. Texts live in templates.trades.items. */
export const TRADE_KEYS = ["trading", "hotel", "shop", "clinic", "school"] as const
export type TradeKey = (typeof TRADE_KEYS)[number]

export const isTradeKey = (v: string | null): v is TradeKey => TRADE_KEYS.includes(v as TradeKey)

// Sample sites (links and screenshots) per trade: built-in ones in src/content/fallback.ts,
// overridden by "Template samples" in Sanity.

/** Contact form "Type of business" option (index into contact.form.types) for each trade. */
export const CONTACT_TYPE_INDEX: Record<TradeKey, number> = { trading: 0, hotel: 1, clinic: 2, school: 3, shop: 8 }
