// =========================================================
// Hotels list + Hotel Details. All hotels are SAMPLE data.
// =========================================================
import React, { useMemo, useState } from 'react';
import { Link } from '../router.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { listHotels, getHotel } from '../services/hotelsService.js';
import { placeNameSync } from '../services/placesService.js';
import { AsyncList, LoadingBlock, ErrorState } from '../components/ui/States.jsx';
import { PageHeader, SampleBadge, Badge } from '../components/ui/Bits.jsx';
import { HotelCard } from '../components/cards/Cards.jsx';
import ImageBox, { toneFor } from '../components/ui/ImageBox.jsx';
import LeafletMap from '../components/map/LeafletMap.jsx';
import Reviews from '../components/Reviews.jsx';
import { orUnknown } from '../utils/format.js';

const DIVISIONS = ['Chattogram', 'Dhaka', 'Khulna', 'Rajshahi', 'Rangpur', 'Sylhet'];

export function HotelsList() {
  const [q, setQ] = useState('');
  const [division, setDivision] = useState('');
  const state = useAsync(() => listHotels({ q, division }), [q, division]);
  return (
    <>
      <div className="alert warning" style={{ marginBottom: 20 }}>All hotels below are sample listings. Prices appear only once a hotel confirms them.</div>
      <div className="row" style={{ marginBottom: 20 }}>
        <input className="input" style={{ maxWidth: 280 }} aria-label="Search hotels" placeholder="Search by name or area" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" style={{ width: 'auto' }} aria-label="Division" value={division} onChange={(e) => setDivision(e.target.value)}>
          <option value="">All divisions</option>{DIVISIONS.map((d) => <option key={d}>{d}</option>)}
        </select>
        {!state.loading && !state.error && <span className="muted small">{state.meta.total} hotel{state.meta.total === 1 ? '' : 's'}</span>}
      </div>
      <AsyncList state={state} emptyTitle="No hotels match" emptyMessage="Try another area."
        render={(rows) => <div className="grid-cards">{rows.map((h) => <HotelCard key={h.id} hotel={h} />)}</div>} />
    </>
  );
}

export default function Hotels() {
  return (
    <>
      <PageHeader eyebrow="Tour Planner" title="Hotels near heritage sites" crumbs={[{ label: 'Tour Planner', to: '/planner' }, { label: 'Hotels' }]}>
        Stays close to the sites. Send a reservation request and the hotel replies with availability.
      </PageHeader>
      <div className="container"><HotelsList /></div>
    </>
  );
}

export function HotelDetails({ id }) {
  const q = useAsync(() => getHotel(id), [id]);
  const markers = useMemo(() => q.data ? [{ id: q.data.id, lat: q.data.lat, lng: q.data.lng, kind: 'hotel', title: q.data.name }] : [], [q.data]);
  if (q.loading) return <div className="container section"><LoadingBlock label="Loading hotel…" /></div>;
  if (q.error) return <div className="container section"><ErrorState message={q.error} onRetry={q.retry} /><p style={{ textAlign: 'center' }}><Link to="/hotels">Back to hotels</Link></p></div>;
  const h = q.data;
  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <nav className="breadcrumb"><Link to="/planner">Tour Planner</Link> / <Link to="/hotels">Hotels</Link> / {h.name}</nav>
      <div className="row" style={{ gap: 8, marginBottom: 8 }}>{h.sample && <SampleBadge />}<Badge>{h.type}</Badge></div>
      <h1>{h.name}</h1>
      <p className="muted">{h.area}, {h.district}, {h.division}</p>
      <div className="layout-detail">
        <div className="stack">
          <div className="gallery-main"><ImageBox image={h.images[0]} tone={toneFor(h.id)} showCredit /></div>
          <section className="card card-pad">
            <h2>About this stay</h2>
            <p>{h.summary}</p>
            <h3>Amenities</h3>
            <div className="chips">{h.amenities.map((a) => <Badge key={a}>{a}</Badge>)}</div>
            <hr className="divider" />
            <h3>Heritage sites in the area</h3>
            <div className="chips">{h.nearPlaces.map((p) => <Link key={p} to={`/sites/${p}`} className="chip">{placeNameSync(p)}</Link>)}</div>
          </section>
          <Reviews targetId={h.id} />
        </div>
        <aside className="stack sticky-side">
          <section className="card card-pad">
            <dl className="info-list">
              <div><dt>Price per night</dt><dd>{orUnknown(h.priceHint)}</dd></div>
              <div><dt>Check-in / out</dt><dd>{orUnknown(null)}</dd></div>
            </dl>
            <Link to={`/booking?hotel=${h.id}`} className="btn btn-primary btn-block" style={{ marginTop: 16 }}>Request Reservation</Link>
            <p className="small muted" style={{ margin: '10px 0 0' }}>No payment is taken. The hotel replies to confirm or decline.</p>
          </section>
          <section className="card" style={{ padding: 8, height: 240 }}>
            <LeafletMap markers={markers} center={[h.lat, h.lng]} zoom={13} label={`Map of ${h.name}`} />
          </section>
        </aside>
      </div>
    </div>
  );
}
