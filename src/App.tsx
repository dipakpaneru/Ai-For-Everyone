/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider } from "./lib/AuthContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Layout } from "./Layout";
import { Home } from "./pages/Home";
import { Industries } from "./pages/Industries";
import { IndustryDetail } from "./pages/IndustryDetail";
import { PromptLibrary } from "./pages/PromptLibrary";
import { Marketplace } from "./pages/Marketplace";
import { Media } from "./pages/Media";
import { Community } from "./pages/Community";
import { EducationTools } from "./pages/EducationTools";
import { LearnAI } from "./pages/LearnAI";
import { SpacedRepetition } from "./pages/SpacedRepetition";
import { PRD } from "./pages/PRD";
import { Chat } from "./pages/Chat";
import { EducationSearch } from "./pages/EducationSearch";
import { PrivacyPolicy } from "./pages/PrivacyPolicy";
import { TermsOfUse } from "./pages/TermsOfUse";
import { UserDashboard } from "./pages/UserDashboard";
import { Login } from "./pages/Login";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="dashboard" element={<UserDashboard />} />
              <Route path="login" element={<Login />} />

              {/* Canonical SEO URL Slugs */}
              <Route path="ai-industries" element={<Industries />} />
              <Route path="ai-industries/:id" element={<IndustryDetail />} />
              <Route path="ai-prompts" element={<PromptLibrary />} />
              <Route path="learn-ai" element={<LearnAI />} />
              <Route path="ai-tools" element={<EducationTools />} />
              <Route path="ai-marketplace" element={<Marketplace />} />
              <Route path="ai-news" element={<Media />} />
              <Route path="ai-news/:slug" element={<Media />} />
              <Route path="ai-community" element={<Community />} />
              <Route path="ai-flashcards" element={<SpacedRepetition />} />
              <Route path="product-blueprint" element={<PRD />} />
              <Route path="ai-copilot" element={<Chat />} />
              <Route path="education-search" element={<EducationSearch />} />
              <Route path="privacy-policy" element={<PrivacyPolicy />} />
              <Route path="terms-of-use" element={<TermsOfUse />} />

              {/* Backwards-compatible client redirects from legacy routes */}
              <Route path="industries" element={<Navigate to="/ai-industries" replace />} />
              <Route path="industries/:id" element={<IndustryDetail />} />
              <Route path="prompts" element={<Navigate to="/ai-prompts" replace />} />
              <Route path="learn" element={<Navigate to="/learn-ai" replace />} />
              <Route path="tools" element={<Navigate to="/ai-tools" replace />} />
              <Route path="marketplace" element={<Navigate to="/ai-marketplace" replace />} />
              <Route path="market" element={<Navigate to="/ai-marketplace" replace />} />
              <Route path="media" element={<Navigate to="/ai-news" replace />} />
              <Route path="media/:slug" element={<Media />} />
              <Route path="community" element={<Navigate to="/ai-community" replace />} />
              <Route path="srs" element={<Navigate to="/ai-flashcards" replace />} />
              <Route path="prd" element={<Navigate to="/product-blueprint" replace />} />
              <Route path="about" element={<Navigate to="/product-blueprint" replace />} />
              <Route path="chat" element={<Navigate to="/ai-copilot" replace />} />
              <Route path="search" element={<Navigate to="/education-search" replace />} />
              <Route path="privacy" element={<Navigate to="/privacy-policy" replace />} />
              <Route path="terms" element={<Navigate to="/terms-of-use" replace />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
