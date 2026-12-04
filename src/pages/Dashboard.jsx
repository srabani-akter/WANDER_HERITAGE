// =========================================================
// User Dashboard — booking requests with status, favourites,
// saved trips. Users can cancel a Pending request.
// =========================================================
import React, { useMemo } from 'react';
import { Link } from '../router.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { listMyBookings, updateBookingStatus } from '../services/bookingService.js';
import { listFavourites } from '../services/userService.js';
import { listAllPlaces } from '../services/placesService.js';
import { listTrips } from '../services/tripService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { PageHeader, StatusBadge, Avatar } from '../components/ui/Bits.jsx';
import SupportChatModal from '../components/support/SupportChatModal.jsx';
import { LoadingBlock, ErrorState, EmptyState, AsyncList } from '../components/ui/States.jsx';
import { PlaceCard } from '../components/cards/Cards.jsx';
import { formatDate } from '../utils/format.js';

export function RequireAuth({ children, role }) {
  const { user } = useAuth();
  if (!user) return (
    <div className="container section" style={{ maxWidth: 560 }}>
      <EmptyState title="Please sign in" message="You need an account to view this page." action={<Link to="/login" className="btn btn-primary">Sign In</Link>} />
    </div>
  );
  if (role && user.role !== role) return (
    <div className="container section" style={{ maxWidth: 560 }}>
      <EmptyState title="Admins only" message="This page is for administrators." action={<Link to="/dashboard" className="btn btn-primary">Go to my dashboard</Link>} />
    </div>
  );
  return children;
}

export default function Dashboard() {
  return <RequireAuth><DashboardInner /></RequireAuth>;
}

function DashboardInner() {
  const { user, logout } = useAuth();
  const { chatLangPref, setChatLangPref, t } = useLanguage();
  const [langSavedMsg, setLangSavedMsg] = React.useState(false);
  const [supportOpen, setSupportOpen] = React.useState(false);
  const bookings = useAsync(() => listMyBookings(user.email), [user.email]);
  const favs = useAsync(() => listFavourites(user.email), [user.email]);
  const places = useAsync(() => listAllPlaces(), []);
  const trips = useAsync(() => listTrips(), []);

  const favPlaces = useMemo(() => {
    if (!favs.data || !places.data) return null;
    return places.data.filter((p) => favs.data.includes(p.id));
  }, [favs.data, places.data]);

  const cancel = async (id) => { await updateBookingStatus(id, 'Cancelled'); bookings.retry(); };
  const counts = (bookings.data || []).reduce((a, b) => ({ ...a, [b.status]: (a[b.status] || 0) + 1 }), {});

  return (
    <>
      <PageHeader eyebrow="Dashboard" title={`Hello, ${user.name}`} />
      <div className="container stack">
        <div className="card card-pad row between">
          <div className="row"><Avatar /><div><strong>{user.name}</strong><div className="small muted">{user.email}</div></div></div>
          <div className="row">
            {user.role === 'admin' && <Link to="/admin" className="btn btn-outline btn-sm">{t('dashboard.adminDashboard')}</Link>}
            <button className="btn btn-ghost btn-sm" onClick={logout}>{t('dashboard.signOut')}</button>
          </div>
        </div>

        <section className="card card-pad row between">
          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>{t('dashboard.chatSettingsTitle')}</h2>
            <p className="small muted" style={{ margin: '4px 0 0' }}>{t('dashboard.chatSettingsDesc')}</p>
          </div>
          <div className="row">
            <label htmlFor="dash-chat-lang" className="sr-only">{t('chat.langLabel')}</label>
            <select
              id="dash-chat-lang"
              className="input"
              style={{ width: 'auto', minWidth: 140 }}
              value={chatLangPref}
              onChange={(e) => {
                setChatLangPref(e.target.value);
                setLangSavedMsg(true);
                setTimeout(() => setLangSavedMsg(false), 2000);
              }}
            >
              <option value="bn">{t('chat.langOptions.bn')}</option>
              <option value="en">{t('chat.langOptions.en')}</option>
              <option value="auto">{t('chat.langOptions.auto')}</option>
            </select>
            {langSavedMsg && <span className="badge success">{t('dashboard.chatLangSaved')}</span>}
          </div>
        </section>

        <section className="card card-pad row between">
          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>{t('dashboard.supportTitle')}</h2>
            <p className="small muted" style={{ margin: '4px 0 0' }}>{t('dashboard.supportDesc')}</p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setSupportOpen(true)}>
            {t('dashboard.talkToAdmin')}
          </button>
        </section>
        <SupportChatModal open={supportOpen} onClose={() => setSupportOpen(false)} />

        <section className="card card-pad">
          <div className="row between" style={{ marginBottom: 12 }}>
            <h2 style={{ margin: 0 }}>My booking requests</h2>
            <div className="row" style={{ gap: 6 }}>{['Pending', 'Confirmed', 'Rejected', 'Cancelled'].map((s) => counts[s] ? <span key={s} className="small muted"><StatusBadge status={s} /> {counts[s]}</span> : null)}</div>
          </div>
          {bookings.loading ? <LoadingBlock /> : bookings.error ? <ErrorState message={bookings.error} onRetry={bookings.retry} />
            : bookings.data.length === 0 ? <EmptyState title="No requests yet" message="Find a guide or hotel and send a request." action={<Link to="/booking" className="btn btn-primary">Send Booking Request</Link>} />
            : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Request</th><th>Type</th><th>Dates</th><th>Visitors</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
                  <tbody>
                    {bookings.data.map((b) => (
                      <tr key={b.id}>
                        <td><strong>{b.targetName}</strong><div className="small muted mono">{b.id}</div></td>
                        <td>{b.type === 'hotel' ? 'Reservation' : 'Guide'}</td>
                        <td>{b.startDate} → {b.endDate}</td>
                        <td>{b.visitors}</td>
                        <td><StatusBadge status={b.status} /></td>
                        <td>{b.status === 'Pending' && <button className="btn btn-danger btn-sm" onClick={() => cancel(b.id)}>Cancel request</button>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
        </section>

        <section>
          <h2>Favourite sites</h2>
          {favs.loading || places.loading ? <LoadingBlock /> : favs.error || places.error ? <ErrorState message={favs.error || places.error} onRetry={() => { favs.retry(); places.retry(); }} />
            : favPlaces.length === 0 ? <EmptyState title="No favourites yet" message="Tap the heart on any site to save it here." action={<Link to="/sites" className="btn btn-outline">Browse sites</Link>} />
            : <div className="grid-cards">{favPlaces.map((p) => <PlaceCard key={p.id} place={p} />)}</div>}
        </section>

        <section className="card card-pad">
          <h2>Saved trips</h2>
          {trips.loading ? <LoadingBlock /> : trips.error ? <ErrorState message={trips.error} onRetry={trips.retry} />
            : trips.data.length === 0 ? <p className="muted" style={{ margin: 0 }}>No saved trips. <Link to="/trip">Plan one</Link>.</p>
            : <ul style={{ margin: 0, paddingLeft: 20 }}>{trips.data.map((t) => <li key={t.id}><Link to="/trip">{t.name}</Link> <span className="muted small">· {t.days.length} day(s) · saved {formatDate(t.savedAt)}</span></li>)}</ul>}
        </section>
      </div>
    </>
  );
}
