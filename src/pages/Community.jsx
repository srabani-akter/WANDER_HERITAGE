// =========================================================
// Community — tips and corrections. New posts go to
// "Pending review" (moderated in Admin when backend exists).
// =========================================================
import React, { useState } from 'react';
import { Link } from '../router.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { listCommunity, addCommunityPost } from '../services/userService.js';
import { listAllPlaces, placeNameSync } from '../services/placesService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { PageHeader, Field, Avatar, Badge, SampleBadge } from '../components/ui/Bits.jsx';
import { LoadingBlock, ErrorState, EmptyState } from '../components/ui/States.jsx';
import { formatDate } from '../utils/format.js';

export default function Community() {
  const { user } = useAuth();
  const posts = useAsync(() => listCommunity(), []);
  const places = useAsync(() => listAllPlaces(), []);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({ type: 'tip', placeId: '', title: '', body: '' });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!form.placeId) er.placeId = 'Choose the site this is about';
    if (form.title.trim().length < 5) er.title = 'Title needs at least 5 characters';
    if (form.body.trim().length < 20) er.body = 'Please write at least 20 characters';
    setErrors(er);
    if (Object.keys(er).length) return;
    try {
      await addCommunityPost({ ...form, author: user.name });
      setForm({ type: 'tip', placeId: '', title: '', body: '' });
      setMsg('Thanks! Your post is pending review.');
      posts.retry();
    } catch (err) { setMsg(err.message); }
  };

  const rows = (posts.data || []).filter((p) => filter === 'all' || p.type === filter);

  return (
    <>
      <PageHeader eyebrow="Community" title="Tips & corrections">
        Practical advice from visitors. Please follow the <Link to="/legal/guidelines">Community Guidelines</Link>.
      </PageHeader>
      <div className="container layout-detail">
        <section className="stack">
          <div className="chips">
            {[['all', 'All'], ['tip', 'Tips'], ['correction', 'Corrections']].map(([id, l]) => (
              <button key={id} className={`chip ${filter === id ? 'active' : ''}`} onClick={() => setFilter(id)}>{l}</button>
            ))}
          </div>
          {posts.loading ? <LoadingBlock label="Loading posts…" />
            : posts.error ? <ErrorState message={posts.error} onRetry={posts.retry} />
            : rows.length === 0 ? <EmptyState title="No posts here yet" message="Be the first to share a tip." />
            : rows.map((p) => (
              <article key={p.id} className="card card-pad">
                <div className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                  <Avatar />
                  <div style={{ flex: 1 }}>
                    <div className="row" style={{ gap: 8 }}>
                      <strong>{p.author}</strong>
                      <Badge tone={p.type === 'tip' ? 'success' : 'info'}>{p.type === 'tip' ? 'Tip' : 'Correction'}</Badge>
                      {p.sample && <SampleBadge />}
                      {p.status && <Badge tone="warning">{p.status}</Badge>}
                      <span className="small muted">{formatDate(p.createdAt)}</span>
                    </div>
                    <h3 style={{ margin: '8px 0 4px' }}>{p.title}</h3>
                    <p style={{ margin: '0 0 6px' }}>{p.body}</p>
                    <Link to={`/sites/${p.placeId}`} className="small">{placeNameSync(p.placeId)}</Link>
                  </div>
                </div>
              </article>
            ))}
        </section>

        <aside className="card card-pad sticky-side">
          <h3>Share something</h3>
          {!user ? <p className="muted" style={{ margin: 0 }}><Link to="/login?next=/community">Sign in</Link> to post a tip or correction.</p> : (
            <form className="stack" onSubmit={submit} noValidate>
              <Field as="select" id="cm-type" label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="tip">Tip</option><option value="correction">Correction</option>
              </Field>
              <Field as="select" id="cm-place" label="Heritage site" value={form.placeId} onChange={(e) => setForm({ ...form, placeId: e.target.value })} error={errors.placeId}>
                <option value="">{places.loading ? 'Loading…' : 'Choose a site'}</option>
                {(places.data || []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Field>
              <Field id="cm-title" label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={errors.title} />
              <Field as="textarea" id="cm-body" label="Details" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} error={errors.body} />
              {msg && <div className="alert success" role="status">{msg}</div>}
              <button className="btn btn-primary">Submit for review</button>
            </form>
          )}
        </aside>
      </div>
    </>
  );
}
