// =========================================================
// Map — Leaflet + OpenStreetMap centred on Bangladesh.
// Coloured markers (places / hotels / guides), popups,
// layer filters, legend, search and "Use my location".
// =========================================================
import React, { useMemo, useState } from 'react';
import { useAsync } from '../hooks/useAsync.js';
import { listAllPlaces } from '../services/placesService.js';
import { listHotels } from '../services/hotelsService.js';
import { listGuides } from '../services/guidesService.js';
import { PageHeader } from '../components/ui/Bits.jsx';
import LeafletMap from '../components/map/LeafletMap.jsx';
import Icon from '../components/ui/Icon.jsx';
import { BD_CENTER, BD_ZOOM } from '../config.js';
import { CATEGORY_LABELS } from '../utils/format.js';

// Escape text before putting it into popup HTML.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export default function MapPage() {
  const places = useAsync(() => listAllPlaces(), []);
  const hotels = useAsync(() => listHotels(), []);
  const guides = useAsync(() => listGuides(), []);

  const [show, setShow] = useState({ place: true, hotel: true, guide: true });
  const [category, setCategory] = useState('');
  const [q, setQ] = useState('');
  const [view, setView] = useState({ center: BD_CENTER, zoom: BD_ZOOM });
  const [me, setMe] = useState(null);
  const [geo, setGeo] = useState({ status: 'idle', msg: '' });
  const [searchMsg, setSearchMsg] = useState('');

  // Build markers from whichever layers are switched on.
  const markers = useMemo(() => {
    const out = [];
    if (show.place) (places.data || []).filter((p) => !category || p.category === category).forEach((p) => out.push({
      id: p.id, lat: p.lat, lng: p.lng, kind: 'place', title: p.name,
      html: `<strong>${esc(p.name)}</strong><br>${esc(CATEGORY_LABELS[p.category])} · ${esc(p.district)}<br><a href="#/sites/${p.id}">View details</a>`,
    }));
    if (show.hotel) (hotels.data || []).forEach((h) => out.push({
      id: h.id, lat: h.lat, lng: h.lng, kind: 'hotel', title: h.name,
      html: `<strong>${esc(h.name)}</strong><br>Hotel · Sample data<br><a href="#/hotels/${h.id}">View details</a>`,
    }));
    if (show.guide) (guides.data || []).forEach((g) => out.push({
      id: g.id, lat: g.lat, lng: g.lng, kind: 'guide', title: g.name,
      html: `<strong>${esc(g.name)}</strong><br>Guide · Sample data<br><a href="#/guides/${g.id}">View profile</a>`,
    }));
    return out;
  }, [places.data, hotels.data, guides.data, show, category]);

  // Search across everything loaded and fly to the first match.
  const onSearch = (e) => {
    e.preventDefault();
    const needle = q.trim().toLowerCase();
    if (!needle) { setSearchMsg('Type a name or district to search.'); return; }
    const all = [...(places.data || []), ...(hotels.data || []), ...(guides.data || [])];
    const hit = all.find((x) => `${x.name} ${x.district}`.toLowerCase().includes(needle));
    if (!hit) { setSearchMsg(`No results for "${q}".`); return; }
    setSearchMsg(`Showing ${hit.name}.`);
    setView({ center: [hit.lat, hit.lng], zoom: 13 });
  };

  // Ask the browser for location. Nothing is stored or sent anywhere.
  const useMyLocation = () => {
    if (!('geolocation' in navigator)) { setGeo({ status: 'error', msg: 'Your browser does not support location.' }); return; }
    setGeo({ status: 'loading', msg: 'Asking for permission…' });
    navigator.geolocation.getCurrentPosition(
      (pos) => { setMe([pos.coords.latitude, pos.coords.longitude]); setGeo({ status: 'ok', msg: 'Showing your approximate location. It is not saved.' }); },
      (err) => setGeo({ status: 'error', msg: err.code === 1 ? 'Location permission was denied. You can still browse the map.' : 'We could not get your location.' }),
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const anyError = places.error || hotels.error || guides.error;
  const loading = places.loading || hotels.loading || guides.loading;

  return (
    <>
      <PageHeader eyebrow="Explore" title="Heritage map">Heritage sites, sample hotels and sample guides across Bangladesh.</PageHeader>
      <div className="container map-page">
        <aside className="card card-pad stack" style={{ overflowY: 'auto' }} aria-label="Map controls">
          <form onSubmit={onSearch} className="field">
            <label htmlFor="map-q">Search the map</label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input id="map-q" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Bagerhat" />
              <button className="icon-btn" aria-label="Search" style={{ flex: 'none' }}><Icon name="search" /></button>
            </div>
            {searchMsg && <span className="field-hint" role="status">{searchMsg}</span>}
          </form>

          <div className="field">
            <span className="label">Show</span>
            {[['place', 'Heritage sites', places], ['hotel', 'Hotels (sample)', hotels], ['guide', 'Guides (sample)', guides]].map(([k, label, st]) => (
              <label key={k} className="toggle">
                <input type="checkbox" checked={show[k]} onChange={(e) => setShow({ ...show, [k]: e.target.checked })} />
                <span className="dot" style={{ background: `var(--marker-${k})` }} />{label}
                <span className="small muted">{st.data ? `(${st.data.length})` : ''}</span>
              </label>
            ))}
          </div>

          <div className="field">
            <label htmlFor="map-cat">Site category</label>
            <select id="map-cat" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">All categories</option>
              {Object.entries(CATEGORY_LABELS).map(([id, l]) => <option key={id} value={id}>{l}</option>)}
            </select>
          </div>

          <div>
            <button className="btn btn-outline btn-block" onClick={useMyLocation} disabled={geo.status === 'loading'}><Icon name="locate" size={18} />Use my location</button>
            {geo.msg && <p className={`small ${geo.status === 'error' ? 'field-error' : 'muted'}`} style={{ margin: '8px 0 0' }} role="status">{geo.msg}</p>}
          </div>
          <button className="btn btn-ghost btn-block" onClick={() => setView({ center: [...BD_CENTER], zoom: BD_ZOOM })}>Reset view</button>

          <div className="legend" aria-label="Legend">
            <span className="label">Legend</span>
            <div className="row" style={{ gap: 8 }}><span className="dot" style={{ background: 'var(--marker-place)' }} />Heritage site</div>
            <div className="row" style={{ gap: 8 }}><span className="dot" style={{ background: 'var(--marker-hotel)' }} />Hotel</div>
            <div className="row" style={{ gap: 8 }}><span className="dot" style={{ background: 'var(--marker-guide)' }} />Guide</div>
            <div className="row" style={{ gap: 8 }}><span className="dot" style={{ background: '#111' }} />You</div>
          </div>
          {loading && <p className="small muted" style={{ margin: 0 }}>Loading markers…</p>}
          {anyError && <div className="alert danger small">Some markers could not load. <button className="btn btn-sm btn-ghost" onClick={() => { places.retry(); hotels.retry(); guides.retry(); }}>Retry</button></div>}
          {!loading && !anyError && markers.length === 0 && <p className="small muted" style={{ margin: 0 }}>No markers match. Turn on a layer or change the category.</p>}
          <p className="small muted" style={{ margin: 0 }}>Map data © OpenStreetMap contributors. Marker positions are approximate.</p>
        </aside>
        <LeafletMap markers={markers} center={view.center} zoom={view.zoom} userLocation={me} label="Interactive map of Bangladesh heritage sites" />
      </div>
    </>
  );
}
