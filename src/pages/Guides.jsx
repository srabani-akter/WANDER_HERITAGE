// =========================================================
// Guides list + Guide Details. All guides are SAMPLE data.
// =========================================================
import React, { useState } from 'react';
import { Link } from '../router.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { listGuides, getGuide } from '../services/guidesService.js';
import { placeNameSync } from '../services/placesService.js';
import { AsyncList, LoadingBlock, ErrorState } from '../components/ui/States.jsx';
import { PageHeader, SampleBadge, Avatar, Badge } from '../components/ui/Bits.jsx';
import { GuideCard } from '../components/cards/Cards.jsx';
import Reviews from '../components/Reviews.jsx';
import { orUnknown, formatTaka } from '../utils/format.js';

const DIVISIONS = ['Chattogram', 'Dhaka', 'Khulna', 'Rajshahi', 'Rangpur', 'Sylhet'];

/** Reusable list with filters — used on /guides and in the Tour Planner tab. */
export function GuidesList() {
  const [q, setQ] = useState('');
  const [division, setDivision] = useState('');
  const [language, setLanguage] = useState('');
  const state = useAsync(() => listGuides({ q, division, language }), [q, division, language]);
  return (
    <>
      <div className="alert warning" style={{ marginBottom: 20 }}>All guide profiles below are sample data, shown until verified guides join.</div>
      <div className="row" style={{ marginBottom: 20 }}>
        <input className="input" style={{ maxWidth: 280 }} aria-label="Search guides" placeholder="Search by name or specialty" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" style={{ width: 'auto' }} aria-label="Division" value={division} onChange={(e) => setDivision(e.target.value)}>
          <option value="">All divisions</option>{DIVISIONS.map((d) => <option key={d}>{d}</option>)}
        </select>
        <select className="input" style={{ width: 'auto' }} aria-label="Language" value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="">Any language</option>{['Bangla', 'English', 'Hindi', 'Sylheti'].map((l) => <option key={l}>{l}</option>)}
        </select>
        {!state.loading && !state.error && <span className="muted small">{state.meta.total} guide{state.meta.total === 1 ? '' : 's'}</span>}
      </div>
      <AsyncList state={state} loadingCount={4} emptyTitle="No guides match" emptyMessage="Try another division or language."
        render={(rows) => <div className="grid-cards cols-4">{rows.map((g) => <GuideCard key={g.id} guide={g} />)}</div>} />
    </>
  );
}

export default function Guides() {
  return (
    <>
      <PageHeader eyebrow="Tour Planner" title="Local guides" crumbs={[{ label: 'Tour Planner', to: '/planner' }, { label: 'Guides' }]}>
        Guides who know the stories behind the sites. Send a booking request and the guide replies with availability.
      </PageHeader>
      <div className="container"><GuidesList /></div>
    </>
  );
}

export function GuideDetails({ id }) {
  const q = useAsync(() => getGuide(id), [id]);
  if (q.loading) return <div className="container section"><LoadingBlock label="Loading guide…" /></div>;
  if (q.error) return <div className="container section"><ErrorState message={q.error} onRetry={q.retry} /><p style={{ textAlign: 'center' }}><Link to="/guides">Back to guides</Link></p></div>;
  const g = q.data;
  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <nav className="breadcrumb"><Link to="/planner">Tour Planner</Link> / <Link to="/guides">Guides</Link> / {g.name}</nav>
      <div className="layout-detail">
        <div className="stack">
          <section className="card card-pad">
            <div className="row" style={{ gap: 20, alignItems: 'flex-start' }}>
              <Avatar size="lg" />
              <div style={{ flex: 1, minWidth: 220 }}>
                <div className="row" style={{ gap: 8, marginBottom: 8 }}>{g.sample && <SampleBadge />}<Badge>{g.district}, {g.division}</Badge></div>
                <h1 style={{ fontSize: 32 }}>{g.name}</h1>
                <p style={{ margin: 0 }}>{g.bio}</p>
              </div>
            </div>
          </section>
          <section className="card card-pad">
            <h2>Specialties</h2>
            <div className="chips">{g.specialties.map((s) => <Badge key={s} tone="primary">{s}</Badge>)}</div>
            <hr className="divider" />
            <h3>Sites covered</h3>
            <div className="chips">{g.places.map((p) => <Link key={p} to={`/sites/${p}`} className="chip">{placeNameSync(p)}</Link>)}</div>
          </section>
          <Reviews targetId={g.id} />
        </div>
        <aside className="card card-pad sticky-side">
          <dl className="info-list">
            <div><dt>Languages</dt><dd>{g.languages.join(', ')}</dd></div>
            <div><dt>Fee per day</dt><dd>{g.feePerDay ? formatTaka(g.feePerDay) : orUnknown(null)}</dd></div>
            <div><dt>Base</dt><dd>{g.district}</dd></div>
          </dl>
          <Link to={`/booking?guide=${g.id}`} className="btn btn-primary btn-block" style={{ marginTop: 16 }}>Send Booking Request</Link>
          <p className="small muted" style={{ margin: '10px 0 0' }}>No payment is taken. The guide replies to confirm or decline.</p>
        </aside>
      </div>
    </div>
  );
}
