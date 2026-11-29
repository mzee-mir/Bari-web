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
    defineField({ name: "photo", type: "image", options: { hotspot: true } }),
    defineField({ name: "order", type: "number" }),
  ],
  preview: { select: { title: "name", subtitle: "role.en", media: "photo" } },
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

export const schemaTypes = [localizedString, localizedText, siteSettings, websitePackage, carePlan, extra, aboutPage, teamMember, faq]
export const singletonTypes = new Set(["siteSettings", "aboutPage"])
