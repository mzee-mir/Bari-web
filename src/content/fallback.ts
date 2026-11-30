import type { SampleSite, SiteContent } from "./types"

function sample(url: string, key: string): SampleSite {
  const shot = (d: string) => `/images/samples/${key}-${d}.jpg`
  return { name: null, url, title: null, text: null, features: [], shots: { desktop: shot("desktop"), tablet: shot("tablet"), phone: shot("phone") } }
}

// Used until Sanity is connected, and for anything Sanity leaves empty.
// Empty values (null / "") show as gold [PLACEHOLDER] boxes on the site.
export const fallbackContent: SiteContent = {
  settings: {
    whatsapp: null,
    email: null,
    address: null,
    hours: null,
    platformDomain: null,
    standardChanges: null,
    socials: [],
  },
  packages: {
    starter: { setupPrice: null, recommended: false, name: null, desc: null, items: [], time: null },
    business: { setupPrice: null, recommended: true, name: null, desc: null, items: [], time: null },
    premium: { setupPrice: null, recommended: false, name: null, desc: null, items: [], time: null },
  },
  carePlans: {
    basic: { monthlyPrice: null, mostChosen: false, name: null, items: [] },
    standard: { monthlyPrice: null, mostChosen: true, name: null, items: [] },
    premium: { monthlyPrice: null, mostChosen: false, name: null, items: [] },
  },
  extras: [null, null, null, null],
  story: null,
  team: [],
  // Sample sites built by Bari Web, with screenshots in public/images/samples. Sanity "Template samples" override these.
  samples: {
    trading: sample("https://trade-group.vercel.app/", "trading"),
    hotel: sample("https://hotel-site-template-five.vercel.app/", "hotel"),
    shop: sample("https://carwo-site.vercel.app/", "shop"),
  },
  faqs: [
    {
      question: { en: "I already have Facebook. Why do I need a website?" },
      answer: { en: "Facebook does not put you on Google or Google Maps, and many diaspora customers, NGOs and foreign partners look for a website before they book, sign or send money." },
    },
    {
      question: { en: "Can customers pay online?" },
      answer: { en: "Card gateways like Stripe do not work in Somalia, so orders go through WhatsApp and mobile money." },
    },
    {
      question: { en: "Can my staff change prices and products?" },
      answer: { en: "Yes. On Business and Premium, your team signs in to a dashboard and updates products, branches and news themselves." },
    },
    {
      question: { en: "Who owns the website?" },
      answer: { en: "You own your content and domain from day one. If you cancel with 30 days’ notice, we hand over your content." },
    },
    {
      question: { en: "How long does it take?" },
      answer: { en: "Starter: hours. Business: 1–3 days. Premium: 1–3 weeks. Collecting your photos and text usually takes the longest." },
    },
    {
      question: { en: "We already have a website. Can you redo it?" },
      answer: { en: "Yes. We can keep your existing domain and point it to your new site." },
    },
  ],
}
