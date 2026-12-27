import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect, useState } from "react";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Layout from "@/components/Layout";
import LanguageSelector from "@/components/LanguageSelector";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import { applyPendingUpdate } from "./lib/appUpdate";

// Game pages load on demand so the main bundle stays small (PWA precache limit is 2 MiB).
const Index = lazy(() => import("./pages/Index"));
const FlashCards = lazy(() => import("./pages/FlashCards"));
const Pexeso = lazy(() => import("./pages/Pexeso"));
const SentenceBuilder = lazy(() => import("./pages/SentenceBuilder"));
const Kontakt = lazy(() => import("./pages/Kontakt"));
const NemcinaDoPrice = lazy(() => import("./pages/NemcinaDoPrice"));
const Wortpaare = lazy(() => import("./pages/Wortpaare"));
const Scrabble = lazy(() => import("./pages/Scrabble"));
const Challenge = lazy(() => import("./pages/Challenge"));
const ChallengeA1 = lazy(() => import("./pages/ChallengeA1"));
const ProfessionLanding = lazy(() => import("./pages/professions/ProfessionLanding"));
const StoryExercise = lazy(() => import("./pages/beginner/StoryExercise"));
const LlamaJumpPage = lazy(() => import("./pages/beginner/LlamaJumpPage"));
const LlamaLabyrinthPage = lazy(() => import("./pages/beginner/LlamaLabyrinthPage"));
const queryClient = new QueryClient();

/** Old addresses of the beginner games. vercel.json redirects them as well; this covers the installed (offline) app. */
function OldBeginnerRedirect() {
  const { pathname, search } = useLocation();
  const story = pathname.match(/\/sentence-structure\/([^/]+)\/?$/)?.[1];
  let to = "/";
  if (pathname.includes("/llama-labyrint")) to = "/llama-labyrint";
  else if (pathname.includes("/llama-jump")) to = "/llama-jump";
  else if (story && story !== "life-in-germany") to = `/pribehy/${story}`;
  else if (pathname.includes("/sentence-structure")) to = "/pribehy";
  return <Navigate to={to + search} replace />;
}

/** Switches to a downloaded new version when the visitor moves to another page. */
function UpdateOnNavigation() {
  const { pathname } = useLocation();
  useEffect(applyPendingUpdate, [pathname]);
  return null;
}

function AppRoutes() {
  const isNewUser = !localStorage.getItem("gl_onboarding_done") && !localStorage.getItem("gl_lang");
  const [showOnboarding, setShowOnboarding] = useState(isNewUser);

  return (
    <>
      {showOnboarding && (
        <LanguageSelector mode="onboarding" onClose={() => setShowOnboarding(false)} />
      )}
      <BrowserRouter>
        <UpdateOnNavigation />
        <Suspense fallback={<div className="min-h-[100dvh] bg-paper" />}>
        <Routes>
          <Route path="/" element={<Layout><Home /></Layout>} />
          <Route path="/llama-run" element={<Layout><Index /></Layout>} />
          <Route path="/flashcards" element={<Layout><FlashCards /></Layout>} />
          <Route path="/pexeso" element={<Layout><Pexeso /></Layout>} />
          <Route path="/skladani-vet" element={<Layout><SentenceBuilder /></Layout>} />
          <Route path="/nemcina-do-prace" element={<Layout><NemcinaDoPrice /></Layout>} />
          <Route path="/nemcina-do-prace/:slug" element={<Layout><ProfessionLanding /></Layout>} />
          <Route path="/wortpaare" element={<Layout><Wortpaare /></Layout>} />
          <Route path="/scrabble" element={<Layout><Scrabble /></Layout>} />
          <Route path="/challenge" element={<Layout><Challenge /></Layout>} />
          <Route path="/challenge-a1" element={<Layout><ChallengeA1 /></Layout>} />
          <Route path="/pribehy" element={<Layout><StoryExercise /></Layout>} />
          <Route path="/pribehy/:storyId" element={<Layout><StoryExercise /></Layout>} />
          <Route path="/llama-jump" element={<Layout><LlamaJumpPage /></Layout>} />
          <Route path="/llama-labyrint" element={<Layout><LlamaLabyrinthPage /></Layout>} />
          <Route path="/start-from-beginning/*" element={<OldBeginnerRedirect />} />
          <Route path="/kontakt" element={<Layout><Kontakt /></Layout>} />
          <Route path="*" element={<Layout><NotFound /></Layout>} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </>
  );
}

const App = () => (
  <LanguageProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AppRoutes />
      </TooltipProvider>
    </QueryClientProvider>
  </LanguageProvider>
);

export default App;
