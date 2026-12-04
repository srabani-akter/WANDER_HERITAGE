// =========================================================
// Tour Planner — hub with tabs: Guides, Hotels, AI Suggestion,
// Trip Planner, Cost Calculator. Each tab embeds the same
// component used on its standalone page.
// =========================================================
import React from 'react';
import { navigate, withQuery, Link } from '../router.jsx';
import { PageHeader, Tabs } from '../components/ui/Bits.jsx';
import { GuidesList } from './Guides.jsx';
import { HotelsList } from './Hotels.jsx';
import { AiTool } from './AiSuggestion.jsx';
import { TripTool } from './TripPlanner.jsx';
import { CalculatorTool } from './Calculator.jsx';

const TABS = [
  { id: 'guides', label: 'Guides' },
  { id: 'hotels', label: 'Hotels' },
  { id: 'ai', label: 'AI Suggestion' },
  { id: 'trip', label: 'Trip Planner' },
  { id: 'cost', label: 'Cost Calculator' },
];

export default function Planner({ query }) {
  const tab = TABS.some((t) => t.id === query.tab) ? query.tab : 'guides';
  return (
    <>
      <PageHeader eyebrow="Plan" title="Tour Planner">
        Find a guide, choose a stay, get suggestions, build your itinerary and estimate the cost — all in one place.
      </PageHeader>
      <div className="container">
        <Tabs tabs={TABS} value={tab} onChange={(id) => navigate(withQuery('/planner', { tab: id }))} />
        <div style={{ marginTop: 28 }}>
          {tab === 'guides' && <GuidesList />}
          {tab === 'hotels' && <HotelsList />}
          {tab === 'ai' && <AiTool />}
          {tab === 'trip' && <TripTool />}
          {tab === 'cost' && <CalculatorTool />}
        </div>
        <p className="small muted" style={{ marginTop: 32 }}>
          Prefer full pages? <Link to="/guides">Guides</Link> · <Link to="/hotels">Hotels</Link> · <Link to="/ai">AI Suggestion</Link> · <Link to="/trip">Trip Planner</Link> · <Link to="/calculator">Cost Calculator</Link> · <Link to="/booking">Booking Request</Link>
        </p>
      </div>
    </>
  );
}
