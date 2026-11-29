# Bari Web

Marketing website for Bari Web: websites for businesses in Bosaso, Qardho and nearby cities.

Stack: React 19, TypeScript, Vite 7, Tailwind CSS 4, shadcn/ui, Motion, React Router, Sanity.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/
npm run preview    # serve dist/ locally
```

## Pages

`/` home · `/packages` · `/how-it-works` · `/templates` · `/about` · `/contact`

The site uses real URLs, so the host must send every path to `index.html`
(a single-page-app rewrite). `vercel.json` does this on Vercel; `.vercelignore` keeps the
Studio and local env files out of the upload. Live at https://bariweb.site.

In Vercel set `VITE_SANITY_PROJECT_ID` and `VITE_SANITY_DATASET` (Production), since
`.env.local` is not uploaded.

## Languages (English and Somali)

All site copy lives in two files:

- `src/i18n/en.json`: English, the source text
- `src/i18n/so.json`: Somali, same keys, every value starts empty

Fill in `so.json` value by value. Any Somali value that is still empty shows the
English text, so the site is never blank while translation is in progress.

```bash
npm run i18n:check             # how many texts are translated, and which are left
npm run i18n:check -- --write  # after adding new English keys: add them to so.json as ""
```

Keep `{name}`-style placeholders (for example `{changes}`, `{platformDomain}`)
exactly as they are in the Somali text. Visitors switch language with EN / SO in the header;
the choice is remembered on their device.

## Content in Sanity

Business details the owner changes often are edited in Sanity, not in code:
WhatsApp number, email, address, hours, platform domain, prices (packages, care plans,
extras), the Standard plan's number of changes, the founder story, team and FAQs.
Every text field there has an English and a Somali version.

Until Sanity is connected the site shows gold `[PLACEHOLDER]` boxes for these.

### Connecting Sanity (once)

1. Create a project at sanity.io/manage (free plan). Note the project ID.
2. Website: copy `.env.example` to `.env.local` and set `VITE_SANITY_PROJECT_ID`.
3. Studio: in `studio/`, copy `.env.example` to `.env` and set the same ID.
4. In sanity.io/manage → API → CORS origins, add `http://localhost:5173` and the live site's address.
5. In `studio/`: `npm install`, `npx sanity login`, `npm run seed` (creates the empty
   packages, care plans, extras, settings and the FAQs), then `npm run dev` to open the Studio.
6. `npm run deploy` in `studio/` publishes the Studio online for the team.

The website only reads published content; never put a Sanity write token in the website's env files.

## Contact form

The form needs no server: it opens WhatsApp with the enquiry written out, addressed to the
WhatsApp number set in Sanity. Until that number is set, it explains that it can't send.

## Images

`public/images/devices` (hero device sets) and `public/images/sectors` ("Who we build for")
are sample designs, labelled as such on the site.

## Note for this Windows machine

Smart App Control blocks Vite 8's bundler binary, so the project uses Vite 7
(Rollup and esbuild), which loads normally here. Don't upgrade Vite past 7 without checking
`npm run build` still works.

For the same reason the Studio is pinned to Sanity 5.31.2 (Sanity 6 builds with Vite 8).
Don't upgrade `sanity` or `@sanity/vision` to 6 without checking `npm run build` in `studio/`.
