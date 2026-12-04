// =========================================================
// Home — hero search + chips, featured sites, guides, hotels,
// AI preview, calculator preview, map preview, how to contribute.
// =========================================================
import React, { useMemo, useState } from 'react';
import { Link, navigate, withQuery } from '../router.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { listFeaturedPlaces, listAllPlaces } from '../services/placesService.js';
import { listGuides } from '../services/guidesService.js';
import { listHotels } from '../services/hotelsService.js';
import { AsyncList } from '../components/ui/States.jsx';
import { SectionHead, Badge } from '../components/ui/Bits.jsx';
import { PlaceCard, GuideCard, HotelCard } from '../components/cards/Cards.jsx';
import ImageBox from '../components/ui/ImageBox.jsx';
import LeafletMap from '../components/map/LeafletMap.jsx';
import Icon from '../components/ui/Icon.jsx';
import { calculateCost } from '../utils/costCalc.js';
import { formatTaka, CATEGORY_LABELS } from '../utils/format.js';

const CHIPS = Object.entries(CATEGORY_LABELS);

export default function Home() {
  const [q, setQ] = useState('');
  const featured = useAsync(() => listFeaturedPlaces(6), []);
  const guides = useAsync(() => listGuides({ limit: 4 }), []);
  const hotels = useAsync(() => listHotels({ limit: 3 }), []);
  const all = useAsync(() => listAllPlaces(), []);

  const onSearch = (e) => { e.preventDefault(); navigate(withQuery('/sites', { q })); };

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="hero container">
        <div className="hero-card">
          <ImageBox image={{ src: '/images/destinations/sajek.jpg?v=2', alt: 'Sajek Valley, Rangamati Hill Tracts' }} tone={1} lazy={false} />
          <div className="hero-content">
            <div className="eyebrow">Heritage tourism · Bangladesh</div>
            <h1>Walk through a thousand years of Bengal.</h1>
            <p className="muted" style={{ margin: 0 }}>Find mosques, temples, monasteries and palaces, then plan the trip with local guides and stays.</p>
            <form className="search-bar" role="search" onSubmit={onSearch}>
              <label htmlFor="hero-q" className="sr-only">Search heritage sites</label>
              <input id="hero-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a site, district or division…" />
              <button className="btn btn-primary" type="submit"><Icon name="search" size={18} />Search</button>
            </form>
            <div className="chips">
              {CHIPS.map(([id, label]) => <Link key={id} to={withQuery('/sites', { category: id })} className="chip">{label}</Link>)}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Featured sites ---------- */}
      <section className="section container">
        <SectionHead title="Featured heritage sites" sub="A starting point — every listing shows whether its details are verified."
          action={<Link to="/sites" className="btn btn-outline">View all sites</Link>} />
        <AsyncList state={featured} loadingCount={6} emptyTitle="No featured sites yet"
          render={(rows) => <div className="grid-cards">{rows.map((p) => <PlaceCard key={p.id} place={p} />)}</div>} />
      </section>

      {/* ---------- Guides ---------- */}
      <section className="section-tight container">
        <SectionHead title="Popular guides" sub="Sample profiles until verified guides join."
          action={<Link to="/guides" className="btn btn-outline">All guides</Link>} />
        <AsyncList state={guides} loadingCount={4} emptyTitle="No guides yet"
          render={(rows) => <div className="grid-cards cols-4">{rows.map((g) => <GuideCard key={g.id} guide={g} />)}</div>} />
      </section>

      {/* ---------- Hotels ---------- */}
      <section className="section container">
        <SectionHead title="Stay near the sites" sub="Sample listings — prices are not shown until hotels confirm them."
          action={<Link to="/hotels" className="btn btn-outline">All hotels</Link>} />
        <AsyncList state={hotels} emptyTitle="No hotels yet"
          render={(rows) => <div className="grid-cards">{rows.map((h) => <HotelCard key={h.id} hotel={h} />)}</div>} />
      </section>

      {/* ---------- AI + Calculator previews ---------- */}
      <section className="section-tight container">
        <div className="split">
          <AiPreview />
          <CalcPreview />
        </div>
      </section>

      {/* ---------- Map preview ---------- */}
      <section className="section container">
        <SectionHead title="See it on the map" sub="Every site, sample hotel and sample guide, on OpenStreetMap."
          action={<Link to="/map" className="btn btn-outline">Open full map</Link>} />
        <div className="card" style={{ padding: 8, height: 400 }}>
          <HomeMap state={all} />
        </div>
      </section>

      {/* ---------- How to contribute ---------- */}
      <section className="section-tight container">
        <SectionHead title="How to contribute" sub="This guide gets better with local knowledge." />
        <div className="steps">
          {[
            ['Share a tip', 'Post practical advice from your visit — access, dress code, quiet times.'],
            ['Suggest a correction', 'Spotted outdated hours or a wrong detail? Flag it for review.'],
            ['Review a place', 'Signed-in visitors can leave honest reviews. We never add fake ones.'],
          ].map(([t, d], i) => (
            <div key={t} className="card card-pad">
              <div className="step-num">{i + 1}</div>
              <h3>{t}</h3>
              <p className="muted" style={{ margin: 0 }}>{d}</p>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 24 }}><Link to="/community" className="btn btn-primary">Go to Community</Link></div>
      </section>
    </>
  );
}

function AiPreview() {
  return (
    <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="row"><Badge tone="info">Rule-based</Badge><span className="small muted">AI model connects when the backend is ready</span></div>
      <h2 style={{ margin: 0 }}>Not sure where to start?</h2>
      <p className="muted" style={{ margin: 0 }}>Tell us your starting division, budget, days and interests. We'll suggest three sites and explain why each fits.</p>
      <div className="chips">
        {['From Dhaka', '2 days', 'Architecture', 'Mosques'].map((c) => <span key={c} className="chip" style={{ cursor: 'default' }}>{c}</span>)}
      </div>
      <div style={{ marginTop: 'auto' }}><Link to="/ai" className="btn btn-primary">Get suggestions</Link></div>
    </div>
  );
}

function CalcPreview() {
  const [days, setDays] = useState(3);
  const [visitors, setVisitors] = useState(2);
  // Preview uses user-entered numbers only; all money fields start at 0.
  const [food, setFood] = useState('');
  const r = calculateCost({ days, visitors, rooms: 1, transport: 0, hotel: 0, guideFee: 0, food: food || 0, other: 0 });
  return (
    <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2 style={{ margin: 0 }}>Quick cost estimate</h2>
      <div className="form-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="field"><label htmlFor="cp-d">Days</label><input id="cp-d" className="input" type="number" min="1" value={days} onChange={(e) => setDays(Math.max(1, +e.target.value || 1))} /></div>
        <div className="field"><label htmlFor="cp-v">Visitors</label><input id="cp-v" className="input" type="number" min="1" value={visitors} onChange={(e) => setVisitors(Math.max(1, +e.target.value || 1))} /></div>
        <div className="field"><label htmlFor="cp-f">Food/day (৳)</label><input id="cp-f" className="input" type="number" min="0" placeholder="0" value={food} onChange={(e) => setFood(e.target.value)} /></div>
      </div>
      <div className="row between" style={{ background: 'var(--color-surface-alt)', borderRadius: 16, padding: '14px 18px' }}>
        <span className="muted">Food total · {r.nights} night{r.nights === 1 ? '' : 's'}</span>
        <strong style={{ fontSize: 22 }}>{formatTaka(r.total)}</strong>
      </div>
      <p className="small muted" style={{ margin: 0 }}>Estimates only. Add transport, hotel and guide in the full calculator.</p>
      <div style={{ marginTop: 'auto' }}><Link to="/calculator" className="btn btn-outline">Open Cost Calculator</Link></div>
    </div>
  );
}

function HomeMap({ state }) {
  const markers = useMemo(() => (state.data || []).map((p) => ({
    id: p.id, lat: p.lat, lng: p.lng, kind: 'place', title: p.name,
    html: `<strong>${p.name}</strong><br>${p.district}<br><a href="#/sites/${p.id}">View details</a>`,
  })), [state.data]);
  if (state.error) return <div className="state"><p className="muted">Map data could not load. <button className="btn btn-sm btn-outline" onClick={state.retry}>Retry</button></p></div>;
  return <LeafletMap markers={markers} label="Map preview of heritage sites in Bangladesh" />;
}
