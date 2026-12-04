// =========================================================
// Place Details — gallery, history, location + mini map,
// hours/fee/best time, nearby hotels & guides, reviews,
// favourite button, add-to-trip.
// =========================================================
import React, { useEffect, useMemo, useState } from 'react';
import { Link, navigate } from '../router.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { getPlace } from '../services/placesService.js';
import { listHotels } from '../services/hotelsService.js';
import { listGuides } from '../services/guidesService.js';
import { listFavourites, toggleFavourite } from '../services/userService.js';
import { addPlaceToDraft } from '../services/tripService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { AsyncList, LoadingBlock, ErrorState } from '../components/ui/States.jsx';
import { VerifiedBadge, Badge, SectionHead } from '../components/ui/Bits.jsx';
import { HotelCard, GuideCard } from '../components/cards/Cards.jsx';
import ImageBox, { toneFor } from '../components/ui/ImageBox.jsx';
import LeafletMap from '../components/map/LeafletMap.jsx';
import Reviews from '../components/Reviews.jsx';
import Icon from '../components/ui/Icon.jsx';
import { orUnknown, CATEGORY_LABELS, PERIOD_LABELS } from '../utils/format.js';

export default function PlaceDetails({ id }) {
  const q = useAsync(() => getPlace(id), [id]);
  if (q.loading) return <div className="container section"><LoadingBlock label="Loading site…" /></div>;
  if (q.error) return (
    <div className="container section">
      <ErrorState message={q.error} onRetry={q.retry} />
      <p style={{ textAlign: 'center', marginTop: 16 }}><Link to="/sites">Back to all sites</Link></p>
    </div>
  );
  return <PlaceView place={q.data} />;
}

function PlaceView({ place }) {
  const { user } = useAuth();
  const [active, setActive] = useState(0);
  const [fav, setFav] = useState(false);
  const [toast, setToast] = useState('');
  const hotels = useAsync(() => listHotels({ placeId: place.id, limit: 3 }), [place.id]);
  const guides = useAsync(() => listGuides({ placeId: place.id, limit: 3 }), [place.id]);
  const tone = toneFor(place.id);

  useEffect(() => {
    if (!user) return;
    listFavourites(user.email).then((r) => setFav(r.data.includes(place.id))).catch(() => {});
  }, [user, place.id]);

  const onFav = async () => {
    if (!user) { navigate('/login?next=' + encodeURIComponent('/sites/' + place.id)); return; }
    try { const r = await toggleFavourite(user.email, place.id); setFav(r.data.includes(place.id)); }
    catch (e) { setToast(e.message); }
  };
  const onAddTrip = () => { addPlaceToDraft(place.id); setToast('Added to your trip draft.'); };

  const marker = useMemo(() => [{ id: place.id, lat: place.lat, lng: place.lng, kind: 'place', title: place.name }], [place]);

  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/sites">Heritage Sites</Link> / {place.division} / {place.name}</nav>
      <div className="row between" style={{ alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <div className="row" style={{ gap: 8, marginBottom: 10 }}>
            <Badge tone="primary">{CATEGORY_LABELS[place.category]}</Badge>
            <Badge>{PERIOD_LABELS[place.period]}</Badge>
            <VerifiedBadge verified={place.verified} />
          </div>
          <h1 style={{ marginBottom: 4 }}>{place.name}</h1>
          <p className="muted bn" style={{ margin: 0, fontSize: 18 }}>{place.nameBn}</p>
        </div>
        <div className="row">
          <button className={`icon-btn ${fav ? 'on' : ''}`} onClick={onFav} aria-pressed={fav}
            aria-label={fav ? 'Remove from favourites' : 'Add to favourites'} title={fav ? 'Saved' : 'Save'}>
            <Icon name="heart" />
          </button>
          <button className="btn btn-outline" onClick={onAddTrip}><Icon name="plus" size={18} />Add to trip</button>
          <Link to={`/booking?place=${place.id}`} className="btn btn-primary">Request a guide</Link>
        </div>
      </div>
      {toast && <div className="alert success" style={{ marginBottom: 16 }} role="status">{toast} <Link to="/trip">Open Trip Planner</Link></div>}

      <div className="layout-detail">
        <div className="stack">
          {/* Gallery */}
          <div>
            <div className="gallery-main"><ImageBox image={place.images[active]} tone={tone} showCredit /></div>
            {place.images.length > 1 && (
              <div className="gallery-thumbs">
                {place.images.map((img, i) => (
                  <button key={i} className={i === active ? 'active' : ''} onClick={() => setActive(i)} aria-label={`Show image ${i + 1}: ${img.alt}`}>
                    <ImageBox image={img} tone={tone} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* History */}
          <section className="card card-pad">
            <h2>History</h2>
            <p className="muted" style={{ fontWeight: 500 }}>{place.summary}</p>
            <p style={{ marginBottom: 0 }}>{place.history}</p>
          </section>

          <Reviews targetId={place.id} />
        </div>

        {/* Sidebar */}
        <aside className="stack sticky-side">
          <section className="card card-pad">
            <h3>Visitor information</h3>
            <dl className="info-list">
              <div><dt>Opening hours</dt><dd>{orUnknown(place.hours)}</dd></div>
              <div><dt>Entry fee</dt><dd>{orUnknown(place.entryFee)}</dd></div>
              <div><dt>Best time to visit</dt><dd>{orUnknown(place.bestTime)}</dd></div>
              <div><dt>Built</dt><dd>{orUnknown(place.built)}</dd></div>
            </dl>
            <p className="small muted" style={{ margin: '8px 0 0' }}>Hours and fees change. Confirm with the site office before travelling.</p>
          </section>
          <section className="card card-pad">
            <h3>Location</h3>
            <p className="muted" style={{ marginBottom: 12 }}>{place.address}<br />{place.district}, {place.division}</p>
            <div style={{ height: 220 }}><LeafletMap markers={marker} center={[place.lat, place.lng]} zoom={13} label={`Map of ${place.name}`} /></div>
            <a className="btn btn-ghost btn-block" style={{ marginTop: 12 }} target="_blank" rel="noreferrer"
              href={`https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lng}#map=15/${place.lat}/${place.lng}`}>Open in OpenStreetMap</a>
          </section>
        </aside>
      </div>

      <section className="section-tight" style={{ paddingTop: 48 }}>
        <SectionHead title="Nearby hotels" sub="Sample listings in the same area." action={<Link to="/hotels" className="btn btn-outline btn-sm">All hotels</Link>} />
        <AsyncList state={hotels} emptyTitle="No hotels listed near this site yet" emptyMessage="Check local guidance for places to stay."
          render={(rows) => <div className="grid-cards">{rows.map((h) => <HotelCard key={h.id} hotel={h} />)}</div>} />
      </section>
      <section className="section-tight">
        <SectionHead title="Guides for this site" sub="Sample profiles." action={<Link to="/guides" className="btn btn-outline btn-sm">All guides</Link>} />
        <AsyncList state={guides} emptyTitle="No guides listed for this site yet"
          render={(rows) => <div className="grid-cards">{rows.map((g) => <GuideCard key={g.id} guide={g} />)}</div>} />
      </section>
    </div>
  );
}
