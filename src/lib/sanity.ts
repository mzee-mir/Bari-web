import { createClient, type SanityClient } from "@sanity/client"

// Read-only client. Set these in .env.local (see .env.example). Without a project ID
// the site runs on the built-in fallback content.
const projectId = import.meta.env.VITE_SANITY_PROJECT_ID as string | undefined
const dataset = (import.meta.env.VITE_SANITY_DATASET as string | undefined) || "production"

export const sanityConfigured = Boolean(projectId)

export const sanity: SanityClient | null = projectId
  ? createClient({ projectId, dataset, apiVersion: "2025-01-01", useCdn: true, perspective: "published" })
  : null

export const SITE_QUERY = `{
  "settings": *[_type == "siteSettings"][0]{
    whatsapp, email, address, hours, platformDomain, standardChanges,
    "socials": coalesce(socials[]{label, url}, [])
  },
  "packages": *[_type == "websitePackage"]{ key, setupPrice, recommended, name, description, features, readyIn },
  "carePlans": *[_type == "carePlan"]{ key, monthlyPrice, mostChosen, name, features },
  "extras": *[_type == "extra"] | order(order asc){ order, price },
  "about": *[_type == "aboutPage"][0]{ story },
  "team": *[_type == "teamMember"] | order(order asc){ name, role, bio, "photo": photo.asset->url, "focus": photo.hotspot{x, y} },
  "samples": *[_type == "sampleSite" && defined(trade)]{
    trade, businessName, liveUrl, title, description, features,
    "desktop": desktop.asset->url, "tablet": tablet.asset->url, "phone": phone.asset->url
  },
  "faqs": *[_type == "faq"] | order(order asc){ question, answer }
}`

