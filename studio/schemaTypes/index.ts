import { defineField, defineType } from "sanity"

// Every text a visitor reads has an English and a Somali version. The site shows
// English wherever the Somali one is still empty.
const localizedString = defineType({
  name: "localizedString",
  title: "Text (English and Somali)",
  type: "object",
  fields: [
    defineField({ name: "en", title: "English", type: "string" }),
    defineField({ name: "so", title: "Somali", type: "string" }),
  ],
})

const localizedText = defineType({
  name: "localizedText",
  title: "Paragraph (English and Somali)",
  type: "object",
  fields: [
    defineField({ name: "en", title: "English", type: "text", rows: 4 }),
    defineField({ name: "so", title: "Somali", type: "text", rows: 4 }),
  ],
})

const price = (name: string, title: string, description: string) =>
  defineField({ name, title, type: "string", description })

// Card text fields. Any field left empty shows the text built into the site instead, so a card is never blank.
const KEEP = "Leave empty to keep the text built into the site."
const cardName = defineField({ name: "name", title: "Name on the card", type: "localizedString", description: KEEP })
const features = (description = KEEP) =>
  defineField({ name: "features", title: "Feature list (ticks)", type: "array", of: [{ type: "localizedString" }], description })
const screenshot = (name: string, title: string, size: string) =>
  defineField({ name, title, type: "image", description: `${size}. Show the top of the page; the site crops from the top.` })

const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({
      name: "whatsapp",
      title: "WhatsApp number",
      type: "string",
      description: "International format, e.g. +252 90 123 4567. The contact form and WhatsApp buttons use it.",
      validation: (r) => r.regex(/^\+?[0-9 ]{7,20}$/, { name: "phone number" }).warning("Use digits and spaces only, starting with +252"),
    }),
    defineField({ name: "email", title: "Email", type: "string", validation: (r) => r.email() }),
    defineField({ name: "address", title: "Office address", type: "localizedString" }),
    defineField({ name: "hours", title: "Opening hours", type: "localizedString" }),
    defineField({ name: "platformDomain", title: "Platform domain", type: "string", description: "Used for free subdomains, e.g. bariweb.so" }),
    defineField({ name: "standardChanges", title: "Small changes per month (Standard care plan)", type: "number", validation: (r) => r.min(0).integer() }),
    defineField({
      name: "socials",
      title: "Social links",
      type: "array",
      of: [{ type: "object", fields: [defineField({ name: "label", type: "string" }), defineField({ name: "url", type: "url" })] }],
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
})

const websitePackage = defineType({
  name: "websitePackage",
  title: "Website package",
  type: "document",
  fields: [
    defineField({
      name: "key",
      title: "Package",
      type: "string",
      options: { list: [{ title: "Starter", value: "starter" }, { title: "Business", value: "business" }, { title: "Premium", value: "premium" }], layout: "radio" },
      validation: (r) => r.required(),
    }),
    price("setupPrice", "Setup fee", "As shown on the site, e.g. $250"),
    defineField({ name: "recommended", title: "Show the “Recommended” tag", type: "boolean", initialValue: false }),
    cardName,
    defineField({ name: "description", title: "Short description", type: "localizedString", description: KEEP }),
    features(),
    defineField({ name: "readyIn", title: "Ready in", type: "localizedString", description: `e.g. 1–3 days. ${KEEP}` }),
  ],
  preview: { select: { title: "key", subtitle: "setupPrice" } },
})

const carePlan = defineType({
  name: "carePlan",
  title: "Care plan",
  type: "document",
  fields: [
    defineField({
      name: "key",
      title: "Plan",
      type: "string",
      options: { list: [{ title: "Basic", value: "basic" }, { title: "Standard", value: "standard" }, { title: "Premium", value: "premium" }], layout: "radio" },
      validation: (r) => r.required(),
    }),
    price("monthlyPrice", "Monthly price", "As shown on the site, e.g. $15"),
    defineField({ name: "mostChosen", title: "Show the “Most chosen” tag", type: "boolean", initialValue: false }),
    cardName,
    features(`Write {changes} where the number of small changes a month should appear (set in Site settings). ${KEEP}`),
  ],
  preview: { select: { title: "key", subtitle: "monthlyPrice" } },
})

const extra = defineType({
  name: "extra",
  title: "Extra",
  type: "document",
  description: "The four extras on the Packages page. Their titles and descriptions are in the site's text files.",
  fields: [
    defineField({
      name: "order",
      title: "Which extra",
      type: "number",
      options: { list: [{ title: "1 · Google Maps for every branch", value: 1 }, { title: "2 · Professional email", value: 2 }, { title: "3 · Product photos", value: 3 }, { title: "4 · Staff training", value: 4 }] },
      validation: (r) => r.required(),
    }),
    price("price", "Price", "As shown on the site, e.g. from $30"),
  ],
  preview: { select: { title: "order", subtitle: "price" }, prepare: ({ title, subtitle }) => ({ title: `Extra ${title ?? ""}`, subtitle }) },
})

const aboutPage = defineType({
  name: "aboutPage",
  title: "About page",
  type: "document",
  fields: [defineField({ name: "story", title: "Why we started (your story)", type: "localizedText" })],
  preview: { prepare: () => ({ title: "About page" }) },
})

const teamMember = defineType({
  name: "teamMember",
  title: "Team member",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "role", type: "localizedString" }),
    defineField({ name: "photo", type: "image", options: { hotspot: true }, description: "Square works best. Drag the circle to keep the face in view." }),
    defineField({ name: "bio", title: "Short introduction (optional)", type: "localizedText", description: "One or two sentences shown under the role." }),
    defineField({ name: "order", type: "number", description: "Lower numbers show first." }),
  ],
  preview: { select: { title: "name", subtitle: "role.en", media: "photo" } },
})

const sampleSite = defineType({
  name: "sampleSite",
  title: "Template sample",
  type: "document",
  description: "One trade tab on the Templates page: the live sample site and its laptop, tablet and phone screenshots.",
  fields: [
    defineField({
      name: "trade",
      title: "Trade tab",
      type: "string",
      options: {
        list: [
          { title: "Trading", value: "trading" },
          { title: "Hotel", value: "hotel" },
          { title: "Shop", value: "shop" },
          { title: "Clinic", value: "clinic" },
          { title: "School", value: "school" },
        ],
        layout: "radio",
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "businessName", title: "Sample business name", type: "string", description: "e.g. Mire Plaza. Shown as “Sample site · Mire Plaza”." }),
    defineField({
      name: "liveUrl",
      title: "Live sample link",
      type: "url",
      description: "Opens in a new tab from “Visit the live sample”. Leave empty (and no screenshots) to show “Sample site coming soon”.",
      validation: (r) => r.uri({ scheme: ["https"] }),
    }),
    defineField({ name: "title", title: "Heading", type: "localizedString", description: `e.g. Hotel. ${KEEP}` }),
    defineField({ name: "description", title: "Who it is for", type: "localizedString", description: KEEP }),
    features(),
    screenshot("desktop", "Laptop screenshot", "1440 × 900 or larger, landscape"),
    screenshot("tablet", "Tablet screenshot", "About 820 × 1180, portrait"),
    screenshot("phone", "Phone screenshot", "About 390 × 844, portrait"),
  ],
  preview: {
    select: { trade: "trade", name: "businessName", media: "desktop" },
    prepare: ({ trade, name, media }) => ({ title: trade ? trade[0].toUpperCase() + trade.slice(1) : "Template sample", subtitle: name, media }),
  },
})

const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  fields: [
    defineField({ name: "question", type: "localizedString", validation: (r) => r.required() }),
    defineField({ name: "answer", type: "localizedText" }),
    defineField({ name: "order", type: "number" }),
  ],
  preview: { select: { title: "question.en" } },
})

export const schemaTypes = [localizedString, localizedText, siteSettings, websitePackage, carePlan, extra, aboutPage, teamMember, sampleSite, faq]
export const singletonTypes = new Set(["siteSettings", "aboutPage"])
