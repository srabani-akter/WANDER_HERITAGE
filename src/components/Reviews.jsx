// =========================================================
// Reviews — lists ONLY real user-submitted reviews (none are seeded).
// Signed-in users can add one. No average rating is shown until
// there are real reviews to average.
// =========================================================
import React, { useState } from 'react';
import { useAsync } from '../hooks/useAsync.js';
import { listReviews, addReview } from '../services/userService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Link } from '../router.jsx';
import { Avatar } from './ui/Bits.jsx';
import { LoadingBlock, ErrorState } from './ui/States.jsx';
import { formatDate } from '../utils/format.js';

export default function Reviews({ targetId }) {
  const { user } = useAuth();
  const q = useAsync(() => listReviews(targetId), [targetId]);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!rating) errs.rating = 'Choose a rating from 1 to 5';
    if (text.trim().length < 20) errs.text = 'Please write at least 20 characters';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      await addReview({ targetId, rating, text: text.trim(), author: user.name });
      setRating(0); setText(''); setMsg('Thanks — your review is posted.');
      q.retry();
    } catch (err) { setMsg(err.message); }
    setSaving(false);
  };

  const rows = q.data || [];
  const avg = rows.length ? rows.reduce((s, r) => s + r.rating, 0) / rows.length : null;

  return (
    <section className="card card-pad" aria-labelledby="reviews-h">
      <div className="row between">
        <h2 id="reviews-h" style={{ margin: 0 }}>Reviews</h2>
        {avg !== null && <span className="muted">{avg.toFixed(1)} / 5 from {rows.length} visitor review{rows.length === 1 ? '' : 's'}</span>}
      </div>
      <hr className="divider" />

      {q.loading ? <LoadingBlock label="Loading reviews…" />
        : q.error ? <ErrorState message={q.error} onRetry={q.retry} />
        : rows.length === 0 ? <p className="muted">No reviews yet. Be the first to share your visit.</p>
        : (
          <div className="stack">
            {rows.map((r) => (
              <article key={r.id} className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
                <Avatar />
                <div>
                  <div className="row" style={{ gap: 8 }}>
                    <strong>{r.author}</strong>
                    <span className="stars" aria-label={`${r.rating} out of 5`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                    <span className="small muted">{formatDate(r.createdAt)}</span>
                  </div>
                  <p style={{ margin: '4px 0 0' }}>{r.text}</p>
                </div>
              </article>
            ))}
          </div>
        )}

      <hr className="divider" />
      {user ? (
        <form onSubmit={submit} className="stack" noValidate>
          <div className="field">
            <span className="label" id="rate-l">Your rating</span>
            <div className="star-input" role="radiogroup" aria-labelledby="rate-l">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`}
                  className={n <= rating ? 'on' : ''} onClick={() => setRating(n)}>★</button>
              ))}
            </div>
            {errors.rating && <span className="field-error">{errors.rating}</span>}
          </div>
          <div className="field">
            <label htmlFor={`rv-${targetId}`}>Your review</label>
            <textarea id={`rv-${targetId}`} className={`input ${errors.text ? 'invalid' : ''}`} value={text} onChange={(e) => setText(e.target.value)} placeholder="What should other visitors know?" />
            {errors.text && <span className="field-error">{errors.text}</span>}
          </div>
          {msg && <div className="alert success">{msg}</div>}
          <div><button className="btn btn-primary" disabled={saving}>{saving ? 'Posting…' : 'Post review'}</button></div>
        </form>
      ) : (
        <p className="muted" style={{ margin: 0 }}><Link to="/login">Sign in</Link> to write a review.</p>
      )}
    </section>
  );
}
