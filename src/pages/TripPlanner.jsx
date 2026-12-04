// =========================================================
// Trip Planner — build a day-by-day itinerary from heritage
// sites, see them on a map, save to the browser.
// =========================================================
import React, { useMemo, useState } from 'react';
import { Link } from '../router.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { listAllPlaces } from '../services/placesService.js';
import { listTrips, saveTrip, deleteTrip, getDraft, setDraft } from '../services/tripService.js';
import { PageHeader } from '../components/ui/Bits.jsx';
import { LoadingBlock, ErrorState, EmptyState } from '../components/ui/States.jsx';
import LeafletMap from '../components/map/LeafletMap.jsx';
import Icon from '../components/ui/Icon.jsx';
import { formatDate } from '../utils/format.js';

export function TripTool() {
  const places = useAsync(() => listAllPlaces(), []);
  const saved = useAsync(() => listTrips(), []);
  const [draft, setDraftState] = useState(getDraft);
  const [pick, setPick] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const update = (d) => { setDraftState(d); setDraft(d); setMsg(''); };
  const byId = useMemo(() => Object.fromEntries((places.data || []).map((p) => [p.id, p])), [places.data]);

  const addPlace = (dayIdx) => {
    if (!pick) { setError('Choose a site to add'); return; }
    if (draft.days.flat().includes(pick)) { setError('That site is already in your trip'); return; }
    setError('');
    const days = draft.days.map((d, i) => (i === dayIdx ? [...d, pick] : d));
    update({ ...draft, days });
    setPick('');
  };
  const removePlace = (dayIdx, pid) => update({ ...draft, days: draft.days.map((d, i) => (i === dayIdx ? d.filter((x) => x !== pid) : d)) });
  const addDay = () => draft.days.length < 14 && update({ ...draft, days: [...draft.days, []] });
  const removeDay = (i) => draft.days.length > 1 && update({ ...draft, days: draft.days.filter((_, j) => j !== i) });

  const onSave = async () => {
    if (!draft.name.trim()) { setError('Give your trip a name'); return; }
    if (draft.days.flat().length === 0) { setError('Add at least one site before saving'); return; }
    setError('');
    try { const r = await saveTrip(draft); update({ ...draft, id: r.data.id }); setMsg('Trip saved in this browser.'); saved.retry(); }
    catch (e) { setError(e.message); }
  };

  const markers = useMemo(() => draft.days.flatMap((d, di) => d.map((pid) => byId[pid]).filter(Boolean).map((p) => ({
    id: p.id, lat: p.lat, lng: p.lng, kind: 'place', title: p.name, html: `<strong>Day ${di + 1}: ${p.name}</strong>`,
  }))), [draft, byId]);

  if (places.loading) return <LoadingBlock label="Loading sites…" />;
  if (places.error) return <ErrorState message={places.error} onRetry={places.retry} />;

  return (
    <div className="layout-detail">
      <div className="stack">
        <div className="card card-pad stack">
          <div className="field">
            <label htmlFor="trip-name">Trip name</label>
            <input id="trip-name" className="input" value={draft.name} onChange={(e) => update({ ...draft, name: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="trip-pick">Add a heritage site</label>
            <select id="trip-pick" className={`input ${error && !pick ? 'invalid' : ''}`} value={pick} onChange={(e) => { setPick(e.target.value); setError(''); }}>
              <option value="">Choose a site…</option>
              {places.data.map((p) => <option key={p.id} value={p.id} disabled={draft.days.flat().includes(p.id)}>{p.name} — {p.district}</option>)}
            </select>
            {error && <span className="field-error" role="alert">{error}</span>}
          </div>
        </div>

        {draft.days.map((day, i) => (
          <section key={i} className="card card-pad">
            <div className="row between">
              <h3 style={{ margin: 0 }}>Day {i + 1}</h3>
              <div className="row" style={{ gap: 8 }}>
                <button className="btn btn-outline btn-sm" onClick={() => addPlace(i)}><Icon name="plus" size={16} />Add selected site</button>
                {draft.days.length > 1 && <button className="btn btn-ghost btn-sm" onClick={() => removeDay(i)} aria-label={`Remove day ${i + 1}`}>Remove day</button>}
              </div>
            </div>
            {day.length === 0 ? <p className="muted small" style={{ margin: '12px 0 0' }}>No sites yet. Pick one above and add it here.</p> : (
              <ol style={{ margin: '12px 0 0', paddingLeft: 20 }}>
                {day.map((pid) => (
                  <li key={pid} style={{ padding: '6px 0' }}>
                    <div className="row between">
                      <span><Link to={`/sites/${pid}`}>{byId[pid]?.name || pid}</Link> <span className="muted small">· {byId[pid]?.district}</span></span>
                      <button className="btn btn-ghost btn-sm" onClick={() => removePlace(i, pid)} aria-label={`Remove ${byId[pid]?.name}`}><Icon name="trash" size={16} /></button>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))}
        <div className="row">
          <button className="btn btn-ghost" onClick={addDay}><Icon name="plus" size={18} />Add day</button>
          <button className="btn btn-primary" onClick={onSave}>Save trip</button>
          <Link to={`/calculator`} className="btn btn-outline">Estimate cost</Link>
        </div>
        {msg && <div className="alert success" role="status">{msg}</div>}
        <p className="small muted" style={{ margin: 0 }}>Travel times between sites are not calculated. Check local guidance for routes.</p>
      </div>

      <aside className="stack sticky-side">
        <div className="card" style={{ padding: 8, height: 320 }}>
          <LeafletMap markers={markers} fitToMarkers label="Map of sites in your trip" />
        </div>
        <section className="card card-pad">
          <h3>Saved trips</h3>
          {saved.loading ? <p className="muted">Loading…</p>
            : saved.error ? <ErrorState message={saved.error} onRetry={saved.retry} />
            : saved.data.length === 0 ? <p className="muted small" style={{ margin: 0 }}>No saved trips yet.</p>
            : (
              <div className="stack">
                {saved.data.map((t) => (
                  <div key={t.id} className="row between">
                    <button className="btn btn-ghost btn-sm" onClick={() => update(t)}>{t.name}</button>
                    <span className="small muted">{t.days.length} day{t.days.length > 1 ? 's' : ''} · {formatDate(t.savedAt)}</span>
                    <button className="btn btn-ghost btn-sm" aria-label={`Delete ${t.name}`} onClick={async () => { await deleteTrip(t.id); saved.retry(); }}><Icon name="trash" size={16} /></button>
                  </div>
                ))}
              </div>
            )}
        </section>
      </aside>
    </div>
  );
}

export default function TripPlanner() {
  return (
    <>
      <PageHeader eyebrow="Tour Planner" title="Trip Planner" crumbs={[{ label: 'Tour Planner', to: '/planner' }, { label: 'Trip Planner' }]}>
        Arrange heritage sites day by day. Your draft is kept in this browser.
      </PageHeader>
      <div className="container"><TripTool /></div>
    </>
  );
}
