import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Chatbot from "./components/Chatbot";
import InterviewNudge from "./components/InterviewNudge";
import HomePage from "./pages/HomePage";
import UnderConstructionPage from "./pages/UnderConstructionPage";

// Every page but Home is its own chunk, fetched on navigation
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const ProjectsPage = lazy(() => import("./pages/ProjectsPage"));
const CaseStudyInterviewerPage = lazy(() => import("./pages/CaseStudyInterviewerPage"));
const BlogPage = lazy(() => import("./pages/BlogPage"));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

// Keeps the footer below the fold while a page chunk loads
const PageFallback = () => <div className="min-h-[60vh]" aria-busy="true" />;

// While true, every route shows the under-construction page instead of the site.
// Set back to false to restore the full site.
const SITE_UNDER_CONSTRUCTION = false;

// Re-keys the page on navigation so each route gets a short crossfade (see .route-view)
function RouteView({ children }) {
  const { pathname } = useLocation();
  return (
    <div key={pathname} className="route-view flex flex-grow flex-col">
      {children}
    </div>
  );
}

function App() {
  if (SITE_UNDER_CONSTRUCTION) return <UnderConstructionPage />;

  return (
    <BrowserRouter>
      {/* Permanent favicon — Helmet owns these so they are never stripped */}
      <Helmet>
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/favicon.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </Helmet>
      <div className="font-sans antialiased min-h-screen flex flex-col">
        <a
          href="#main"
          className="sr-only z-[60] rounded-md bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Navbar />
        <main id="main" tabIndex={-1} className="flex-grow flex flex-col focus:outline-none">
          <Suspense fallback={<PageFallback />}>
            <RouteView>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/ai-interviewer" element={<CaseStudyInterviewerPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPostPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            </RouteView>
          </Suspense>
        </main>
        <Footer />
        <Chatbot />
        <InterviewNudge />
      </div>
    </BrowserRouter>
  );
}

export default App;
