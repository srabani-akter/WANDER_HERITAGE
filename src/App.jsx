// =========================================================
// App — layout + route table.
// Add a page: import it, then add a line to ROUTES.
// =========================================================
import React, { useState } from 'react';
import { useRoute, matchPath } from './router.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import Navbar from './components/layout/Navbar.jsx';
import Footer from './components/layout/Footer.jsx';
import TourismChatbot from './components/chat/TourismChatbot.jsx';
import SupportChatModal from './components/support/SupportChatModal.jsx';

import Home from './pages/Home.jsx';
import Sites from './pages/Sites.jsx';
import PlaceDetails from './pages/PlaceDetails.jsx';
import Planner from './pages/Planner.jsx';
import Guides, { GuideDetails } from './pages/Guides.jsx';
import Hotels, { HotelDetails } from './pages/Hotels.jsx';
import Booking from './pages/Booking.jsx';
import Calculator from './pages/Calculator.jsx';
import AiSuggestion from './pages/AiSuggestion.jsx';
import MapPage from './pages/MapPage.jsx';
import TripPlanner from './pages/TripPlanner.jsx';
import Community from './pages/Community.jsx';
import About, { Legal } from './pages/About.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Admin from './pages/Admin.jsx';
import NotFound from './pages/NotFound.jsx';

// [pattern, render(params, query)]
const ROUTES = [
  ['/', () => <Home />],
  ['/sites', (p, q) => <Sites query={q} />],
  ['/sites/:id', (p) => <PlaceDetails id={p.id} />],
  ['/planner', (p, q) => <Planner query={q} />],
  ['/guides', () => <Guides />],
  ['/guides/:id', (p) => <GuideDetails id={p.id} />],
  ['/hotels', () => <Hotels />],
  ['/hotels/:id', (p) => <HotelDetails id={p.id} />],
  ['/booking', (p, q) => <Booking query={q} />],
  ['/calculator', () => <Calculator />],
  ['/ai', () => <AiSuggestion />],
  ['/map', () => <MapPage />],
  ['/trip', () => <TripPlanner />],
  ['/community', () => <Community />],
  ['/about', () => <About />],
  ['/legal/:page', (p) => (['privacy', 'terms', 'guidelines'].includes(p.page) ? <Legal page={p.page} /> : <NotFound />)],
  ['/login', (p, q) => <Auth query={q} />],
  ['/dashboard', () => <Dashboard />],
  ['/admin', () => <Admin />],
];

function Router() {
  const { path, query } = useRoute();
  const [supportOpen, setSupportOpen] = useState(false);
  let page = <NotFound />;
  for (const [pattern, render] of ROUTES) {
    const params = matchPath(pattern, path);
    if (params) { page = render(params, query); break; }
  }
  return (
    <>
      <a href="#main" className="sr-only">Skip to content</a>
      <Navbar path={path} />
      {/* key resets page state when the path changes */}
      <main id="main" key={path}>{page}</main>
      <Footer />
      <TourismChatbot onOpenSupport={() => setSupportOpen(true)} />
      <SupportChatModal open={supportOpen} onClose={() => setSupportOpen(false)} />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <LanguageProvider>
          <Router />
        </LanguageProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
