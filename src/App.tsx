import { lazy, Suspense, type ReactNode } from "react"
import { BrowserRouter, Link, Route, Routes } from "react-router"
import { LanguageProvider, useI18n } from "@/i18n"
import { SiteContentProvider } from "@/content/SiteContent"
import { Layout } from "@/components/layout/Layout"
import { Band, SectionHead } from "@/components/shared/bits"
import { Button } from "@/components/ui/button"
import HomePage from "@/pages/Home"

// Only the home page ships in the first download; the others load when visited.
const PackagesPage = lazy(() => import("@/pages/Packages"))
const HowItWorksPage = lazy(() => import("@/pages/HowItWorks"))
const TemplatesPage = lazy(() => import("@/pages/Templates"))
const AboutPage = lazy(() => import("@/pages/About"))
const ContactPage = lazy(() => import("@/pages/Contact"))

const Page = ({ children }: { children: ReactNode }) => <Suspense fallback={<div className="min-h-[60vh]" />}>{children}</Suspense>

function NotFound() {
  const { t } = useI18n()
  return (
    <Band>
      <div className="wrap">
        <SectionHead as="h1" title={t.notFound.title} lede={t.notFound.text} />
        <Button asChild size="xl"><Link to="/">{t.notFound.home}</Link></Button>
      </div>
    </Band>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <SiteContentProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="packages" element={<Page><PackagesPage /></Page>} />
              <Route path="how-it-works" element={<Page><HowItWorksPage /></Page>} />
              <Route path="templates" element={<Page><TemplatesPage /></Page>} />
              <Route path="about" element={<Page><AboutPage /></Page>} />
              <Route path="contact" element={<Page><ContactPage /></Page>} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </SiteContentProvider>
    </LanguageProvider>
  )
}
