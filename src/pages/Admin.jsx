// =========================================================
// Admin Dashboard — counts from real data, booking request
// moderation (set status), content overview, dev tools
// (simulate API errors to test error states).
// =========================================================
import React, { useState } from 'react';
import { Link } from '../router.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { listAllBookings, updateBookingStatus, BOOKING_STATUSES } from '../services/bookingService.js';
import { listAllPlaces } from '../services/placesService.js';
import { listHotels } from '../services/hotelsService.js';
import { listGuides } from '../services/guidesService.js';
import { listCommunity } from '../services/userService.js';
import { PageHeader, StatusBadge, VerifiedBadge, Tabs } from '../components/ui/Bits.jsx';
import { LoadingBlock, ErrorState, EmptyState } from '../components/ui/States.jsx';
import { RequireAuth } from './Dashboard.jsx';
import { USE_MOCKS } from '../config.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import AdminSupportPanel from '../components/support/AdminSupportPanel.jsx';

export default function Admin() { return <RequireAuth role="admin"><AdminInner /></RequireAuth>; }

function AdminInner() {
  const { t } = useLanguage();
  const [tab, setTab] = useState('bookings');
  const bookings = useAsync(() => listAllBookings(), []);
  const places = useAsync(() => listAllPlaces(), []);
  const hotels = useAsync(() => listHotels(), []);
  const guides = useAsync(() => listGuides(), []);
  const posts = useAsync(() => listCommunity(), []);
  const [simErr, setSimErr] = useState(() => localStorage.getItem('wh_simulate_error') === '1');

  const setStatus = async (id, status) => { await updateBookingStatus(id, status); bookings.retry(); };
  const count = (s) => (s.loading ? '…' : s.error ? '—' : s.data.length);
  const pending = bookings.data ? bookings.data.filter((b) => b.status === 'Pending').length : '…';

  return (
    <>
      <PageHeader eyebrow="Admin" title="Admin Dashboard">Moderate requests and review content. Data source: {USE_MOCKS ? 'temporary mock data (this browser)' : 'API'}.</PageHeader>
      <div className="container stack">
        <div className="grid-cards cols-4">
          {[['Heritage sites', count(places)], ['Hotels (sample)', count(hotels)], ['Guides (sample)', count(guides)], ['Pending requests', pending]].map(([l, n]) => (
            <div key={l} className="card stat"><div className="small muted">{l}</div><div className="num">{n}</div></div>
          ))}
        </div>

        <Tabs tabs={[{ id: 'bookings', label: 'Booking requests' }, { id: 'support', label: t('support.adminTab') }, { id: 'places', label: 'Sites' }, { id: 'community', label: 'Community' }, { id: 'dev', label: 'Developer tools' }]} value={tab} onChange={setTab} />

        {tab === 'support' && <AdminSupportPanel />}

        {tab === 'bookings' && (
          <section className="card card-pad">
            {bookings.loading ? <LoadingBlock /> : bookings.error ? <ErrorState message={bookings.error} onRetry={bookings.retry} />
              : bookings.data.length === 0 ? <EmptyState title="No booking requests" message="Requests sent from this browser will appear here." />
              : (
                <div className="table-wrap"><table className="table">
                  <thead><tr><th>Requester</th><th>For</th><th>Dates</th><th>Visitors</th><th>Status</th><th>Set status</th></tr></thead>
                  <tbody>{bookings.data.map((b) => (
                    <tr key={b.id}>
                      <td><strong>{b.name}</strong><div className="small muted">{b.userEmail}</div></td>
                      <td>{b.targetName}<div className="small muted">{b.type === 'hotel' ? `Reservation · ${b.rooms} room(s)` : 'Guide'}</div></td>
                      <td>{b.startDate} → {b.endDate}</td>
                      <td>{b.visitors}</td>
                      <td><StatusBadge status={b.status} /></td>
                      <td>
                        <label className="sr-only" htmlFor={`st-${b.id}`}>Status</label>
                        <select id={`st-${b.id}`} className="input" style={{ width: 'auto' }} value={b.status} onChange={(e) => setStatus(b.id, e.target.value)}>
                          {BOOKING_STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}</tbody>
                </table></div>
              )}
          </section>
        )}

        {tab === 'places' && (
          <section className="card card-pad">
            {places.loading ? <LoadingBlock /> : places.error ? <ErrorState message={places.error} onRetry={places.retry} /> : (
              <div className="table-wrap"><table className="table">
                <thead><tr><th>Site</th><th>District</th><th>Hours</th><th>Fee</th><th>Status</th></tr></thead>
                <tbody>{places.data.map((p) => (
                  <tr key={p.id}>
                    <td><Link to={`/sites/${p.id}`}>{p.name}</Link></td>
                    <td>{p.district}</td>
                    <td className="small muted">{p.hours || 'Missing'}</td>
                    <td className="small muted">{p.entryFee || 'Missing'}</td>
                    <td><VerifiedBadge verified={p.verified} /></td>
                  </tr>
                ))}</tbody>
              </table></div>
            )}
          </section>
        )}

        {tab === 'community' && (
          <section className="card card-pad">
            {posts.loading ? <LoadingBlock /> : posts.error ? <ErrorState message={posts.error} onRetry={posts.retry} />
              : posts.data.length === 0 ? <EmptyState title="No posts" /> : (
                <div className="table-wrap"><table className="table">
                  <thead><tr><th>Title</th><th>Type</th><th>Author</th><th>Status</th></tr></thead>
                  <tbody>{posts.data.map((p) => (
                    <tr key={p.id}><td>{p.title}</td><td>{p.type}</td><td>{p.author}</td><td>{p.status || (p.sample ? 'Sample' : 'Published')}</td></tr>
                  ))}</tbody>
                </table></div>
              )}
            <p className="small muted" style={{ marginBottom: 0 }}>Approve / reject actions will connect to the API.</p>
          </section>
        )}

        {tab === 'dev' && (
          <section className="card card-pad stack">
            <label className="toggle">
              <input type="checkbox" checked={simErr} onChange={(e) => { setSimErr(e.target.checked); localStorage.setItem('wh_simulate_error', e.target.checked ? '1' : '0'); }} />
              Simulate API errors (mock mode) — every list will show its error state
            </label>
            <button className="btn btn-danger" style={{ width: 'fit-content' }} onClick={() => {
              ['wh_bookings', 'wh_reviews', 'wh_community', 'wh_trips', 'wh_trip_draft'].forEach((k) => localStorage.removeItem(k));
              bookings.retry(); posts.retry();
            }}>Clear local demo data</button>
          </section>
        )}
      </div>
    </>
  );
}
