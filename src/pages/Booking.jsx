// =========================================================
// Booking Request — guide or hotel. It's a REQUEST only:
// no payment, promo codes or taxes. Status starts "Pending".
// URL: #/booking?guide=ID  or  #/booking?hotel=ID  (or ?place=ID)
// =========================================================
import React, { useEffect, useState } from 'react';
import { Link } from '../router.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { listGuides } from '../services/guidesService.js';
import { listHotels } from '../services/hotelsService.js';
import { createBookingRequest } from '../services/bookingService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { PageHeader, Field, StatusBadge, SampleBadge } from '../components/ui/Bits.jsx';
import { placeNameSync } from '../services/placesService.js';

const today = () => new Date().toISOString().slice(0, 10);

export default function Booking({ query }) {
  const { user } = useAuth();
  const initialType = query.hotel ? 'hotel' : 'guide';
  const [type, setType] = useState(initialType);
  const guides = useAsync(() => listGuides(query.place ? { placeId: query.place } : {}), [query.place]);
  const hotels = useAsync(() => listHotels(query.place ? { placeId: query.place } : {}), [query.place]);

  const [form, setForm] = useState({
    targetId: query.guide || query.hotel || '',
    name: user?.name || '', email: user?.email || '', phone: '',
    startDate: '', endDate: '', visitors: 2, rooms: 1, message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [serverError, setServerError] = useState('');

  useEffect(() => { if (user) setForm((f) => ({ ...f, name: f.name || user.name, email: f.email || user.email })); }, [user]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const options = type === 'guide' ? guides : hotels;
  const selected = (options.data || []).find((x) => x.id === form.targetId);

  const validate = () => {
    const e = {};
    if (!form.targetId) e.targetId = `Choose a ${type}`;
    if (form.name.trim().length < 2) e.name = 'Enter your full name';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (form.phone && !/^\+?[0-9\s-]{8,15}$/.test(form.phone)) e.phone = 'Enter a valid phone number, e.g. +880 1XXX XXXXXX';
    if (!form.startDate) e.startDate = 'Choose a start date';
    else if (form.startDate < today()) e.startDate = 'Start date cannot be in the past';
    if (!form.endDate) e.endDate = 'Choose an end date';
    else if (form.startDate && form.endDate < form.startDate) e.endDate = 'End date must be on or after the start date';
    const v = Number(form.visitors);
    if (!Number.isInteger(v) || v < 1 || v > 50) e.visitors = 'Enter 1 to 50 visitors';
    if (type === 'hotel') { const r = Number(form.rooms); if (!Number.isInteger(r) || r < 1 || r > 20) e.rooms = 'Enter 1 to 20 rooms'; }
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    setServerError('');
    if (Object.keys(e).length) { document.getElementById(Object.keys(e)[0])?.focus(); return; }
    setSubmitting(true);
    try {
      const res = await createBookingRequest({
        type, targetId: form.targetId, targetName: selected?.name || form.targetId,
        name: form.name.trim(), userEmail: form.email.trim().toLowerCase(), phone: form.phone,
        startDate: form.startDate, endDate: form.endDate, visitors: Number(form.visitors),
        rooms: type === 'hotel' ? Number(form.rooms) : null, message: form.message.trim(),
      });
      setResult(res.data);
    } catch (err) { setServerError(err.message); }
    setSubmitting(false);
  };

  if (result) {
    return (
      <div className="container section" style={{ maxWidth: 680 }}>
        <div className="card card-pad stack" role="status">
          <div className="row between"><h1 style={{ fontSize: 30, margin: 0 }}>Request sent</h1><StatusBadge status={result.status} /></div>
          <p style={{ margin: 0 }}>Your {result.type === 'hotel' ? 'reservation' : 'booking'} request to <strong>{result.targetName}</strong> has been sent. It is <strong>not confirmed yet</strong> — you'll see the status change in your dashboard when they reply.</p>
          <dl className="info-list">
            <div><dt>Reference</dt><dd className="mono">{result.id}</dd></div>
            <div><dt>Dates</dt><dd>{result.startDate} → {result.endDate}</dd></div>
            <div><dt>Visitors</dt><dd>{result.visitors}</dd></div>
          </dl>
          <div className="row"><Link to="/dashboard" className="btn btn-primary">View my requests</Link><Link to="/planner" className="btn btn-ghost">Back to Tour Planner</Link></div>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader eyebrow="Tour Planner" title="Booking Request" crumbs={[{ label: 'Tour Planner', to: '/planner' }, { label: 'Booking Request' }]}>
        Send a request to a guide or hotel. Nothing is charged — they reply to confirm or decline.
        {query.place && <> Showing options for <strong>{placeNameSync(query.place)}</strong>.</>}
      </PageHeader>
      <div className="container layout-detail">
        <form className="card card-pad stack" onSubmit={submit} noValidate>
          <div className="tabs" role="tablist" aria-label="Request type">
            {['guide', 'hotel'].map((t) => (
              <button key={t} type="button" role="tab" aria-selected={type === t} className={`tab ${type === t ? 'active' : ''}`}
                onClick={() => { setType(t); setForm({ ...form, targetId: '' }); setErrors({}); }}>
                {t === 'guide' ? 'Guide' : 'Hotel'}
              </button>
            ))}
          </div>

          {options.error && <div className="alert danger">Could not load {type}s. <button type="button" className="btn btn-sm btn-ghost" onClick={options.retry}>Retry</button></div>}
          <Field as="select" id="targetId" label={type === 'guide' ? 'Guide' : 'Hotel'} value={form.targetId} onChange={set('targetId')} error={errors.targetId} disabled={options.loading}>
            <option value="">{options.loading ? 'Loading…' : (options.data || []).length ? `Choose a ${type}` : `No ${type}s available`}</option>
            {(options.data || []).map((x) => <option key={x.id} value={x.id}>{x.name}{x.sample ? ' (sample)' : ''}</option>)}
          </Field>

          <div className="form-grid">
            <Field id="name" label="Full name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
            <Field id="email" label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
            <Field id="phone" label="Phone (optional)" type="tel" value={form.phone} onChange={set('phone')} error={errors.phone} placeholder="+880" />
            <Field id="visitors" label="Visitors" type="number" min="1" value={form.visitors} onChange={set('visitors')} error={errors.visitors} />
            <Field id="startDate" label={type === 'hotel' ? 'Check-in' : 'Start date'} type="date" min={today()} value={form.startDate} onChange={set('startDate')} error={errors.startDate} />
            <Field id="endDate" label={type === 'hotel' ? 'Check-out' : 'End date'} type="date" min={form.startDate || today()} value={form.endDate} onChange={set('endDate')} error={errors.endDate} />
            {type === 'hotel' && <Field id="rooms" label="Rooms" type="number" min="1" value={form.rooms} onChange={set('rooms')} error={errors.rooms} />}
            <Field as="textarea" id="message" className="full" label="Message (optional)" value={form.message} onChange={set('message')}
              hint="Sites you want to visit, accessibility needs, language preference…" />
          </div>

          {serverError && <div className="alert danger" role="alert">{serverError}</div>}
          <div className="row">
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Sending…' : type === 'hotel' ? 'Request Reservation' : 'Send Booking Request'}
            </button>
            <span className="small muted">No payment is taken.</span>
          </div>
        </form>

        <aside className="stack sticky-side">
          <section className="card card-pad">
            <h3>Your request</h3>
            {selected ? (
              <>
                <p style={{ margin: '0 0 8px' }}><strong>{selected.name}</strong></p>
                {selected.sample && <SampleBadge />}
              </>
            ) : <p className="muted" style={{ margin: 0 }}>Choose a {type} to see it here.</p>}
          </section>
          <section className="card card-pad">
            <h3>How requests work</h3>
            <div className="stack small">
              <div className="row"><StatusBadge status="Pending" /> Sent, waiting for a reply</div>
              <div className="row"><StatusBadge status="Confirmed" /> Accepted by the {type}</div>
              <div className="row"><StatusBadge status="Rejected" /> Not available</div>
              <div className="row"><StatusBadge status="Cancelled" /> Withdrawn</div>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
