import { BrowserRouter, Route, Routes } from "react-router-dom"

import { ScrollToTop } from "@/components/scroll-to-top"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { ComponentPage } from "@/pages/component"
import { ComponentsPage } from "@/pages/components"
import { EntryPage } from "@/pages/entry"
import { HomePage } from "@/pages/home"
import { NotFoundPage } from "@/pages/not-found"
import { ReferencesPage } from "@/pages/references"
import { TokensPage } from "@/pages/tokens"

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <a
        href="#content"
        className="bg-background focus:ring-ring sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:border focus:px-4 focus:py-2 focus:text-sm focus:shadow-md focus:ring-2"
      >
        跳到主要内容
      </a>
      <div className="flex min-h-svh flex-col">
        <SiteHeader />
        <div id="content" className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/entries/:slug/" element={<EntryPage />} />
            <Route path="/entries/:slug" element={<EntryPage />} />
            <Route path="/components/" element={<ComponentsPage />} />
            <Route path="/components" element={<ComponentsPage />} />
            <Route path="/components/:slug/" element={<ComponentPage />} />
            <Route path="/components/:slug" element={<ComponentPage />} />
            <Route path="/references/" element={<ReferencesPage />} />
            <Route path="/references" element={<ReferencesPage />} />
            <Route path="/tokens/" element={<TokensPage />} />
            <Route path="/tokens" element={<TokensPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
        <SiteFooter />
      </div>
    </BrowserRouter>
  )
}
