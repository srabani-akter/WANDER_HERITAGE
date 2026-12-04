// =========================================================
// AI Suggestion — form + results. Each result shows a mode
// label ("AI-generated" or "Rule-based"), image, estimated
// cost, duration and reason.
// =========================================================
import React, { useState } from 'react';
import { Link } from '../router.jsx';
import { getSuggestions } from '../services/aiService.js';
import { addPlaceToDraft } from '../services/tripService.js';
import { PageHeader, Field, Badge } from '../components/ui/Bits.jsx';
import { LoadingGrid, EmptyState, ErrorState } from '../components/ui/States.jsx';
import ImageBox, { toneFor } from '../components/ui/ImageBox.jsx';
import { formatTaka, CATEGORY_LABELS, DIVISION_CENTRES } from '../utils/format.js';

const INTERESTS = ['Architecture', 'History', 'Photography', 'Religious sites', 'Museums', 'Food', 'Crafts', 'Rivers'];

export function AiTool() {
  const [form, setForm] = useState({ start: 'Dhaka', budget: '', category: '', days: 2, visitors: 2, interests: [] });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ status: 'idle', data: [], mode: null, error: null });
  const [added, setAdded] = useState({});

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const toggleInterest = (i) => setForm({ ...form, interests: form.interests.includes(i) ? form.interests.filter((x) => x !== i) : [...form.interests, i] });

  const validate = () => {
    const e = {};
    if (!form.start) e.start = 'Choose where you start';
    const b = Number(form.budget);
    if (form.budget === '') e.budget = 'Enter your total budget in ৳';
    else if (!isFinite(b) || b < 500) e.budget = 'Budget should be at least ৳500';
    const d = Number(form.days);
    if (!Number.isInteger(d) || d < 1 || d > 30) e.days = 'Enter 1 to 30 days';
    const v = Number(form.visitors);
    if (!Number.isInteger(v) || v < 1 || v > 50) e.visitors = 'Enter 1 to 50 visitors';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setState({ status: 'loading', data: [], mode: null, error: null });
    try {
      const res = await getSuggestions({ ...form, budget: Number(form.budget), days: Number(form.days), visitors: Number(form.visitors) });
      setState({ status: 'done', data: res.data, mode: res.meta.mode, error: null });
    } catch (err) {
      setState({ status: 'error', data: [], mode: null, error: err.message });
    }
  };

  return (
    <div className="stack" style={{ marginTop: 0 }}>
      <form className="card card-pad" onSubmit={submit} noValidate>
        <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
          <Field as="select" id="ai-start" label="Start location" value={form.start} onChange={set('start')} error={errors.start}>
            {Object.keys(DIVISION_CENTRES).map((d) => <option key={d} value={d}>{d}</option>)}
          </Field>
          <Field id="ai-budget" label="Total budget (৳)" type="number" min="0" placeholder="e.g. 15000" value={form.budget} onChange={set('budget')} error={errors.budget} />
          <Field as="select" id="ai-cat" label="Category" value={form.category} onChange={set('category')}>
            <option value="">Any</option>
            {Object.entries(CATEGORY_LABELS).map(([id, l]) => <option key={id} value={id}>{l}</option>)}
          </Field>
          <Field id="ai-days" label="Days" type="number" min="1" value={form.days} onChange={set('days')} error={errors.days} />
          <Field id="ai-vis" label="Visitors" type="number" min="1" value={form.visitors} onChange={set('visitors')} error={errors.visitors} />
        </div>
        <div className="field" style={{ marginTop: 16 }}>
          <span className="label">Interests (optional)</span>
          <div className="chips">
            {INTERESTS.map((i) => (
              <button type="button" key={i} className={`chip ${form.interests.includes(i) ? 'active' : ''}`} aria-pressed={form.interests.includes(i)} onClick={() => toggleInterest(i)}>{i}</button>
            ))}
          </div>
        </div>
        <div className="row" style={{ marginTop: 20 }}>
          <button className="btn btn-primary" disabled={state.status === 'loading'}>{state.status === 'loading' ? 'Finding places…' : 'Get suggestions'}</button>
          <span className="small muted">Suggestions are a starting point. Always check local guidance.</span>
        </div>
      </form>

      <section aria-live="polite">
        {state.status === 'loading' && <LoadingGrid count={3} />}
        {state.status === 'error' && <ErrorState message={state.error} onRetry={() => submit({ preventDefault() {} })} />}
        {state.status === 'done' && state.data.length === 0 && <EmptyState title="No matches" message="Try a different category or fewer interests." />}
        {state.status === 'done' && state.data.length > 0 && (
          <>
            <div className="row between" style={{ marginBottom: 16 }}>
              <h2 style={{ margin: 0 }}>Suggested for you</h2>
              <Badge tone={state.mode === 'ai' ? 'primary' : 'info'}>{state.mode === 'ai' ? 'AI-generated' : 'Rule-based'}</Badge>
            </div>
            <div className="grid-cards">
              {state.data.map((s) => (
                <article key={s.id} className="card item-card">
                  <ImageBox image={s.image} tone={toneFor(s.placeId)}
                    badges={<span className="badge solid">{state.mode === 'ai' ? 'AI-generated' : 'Rule-based'}</span>} />
                  <div className="body">
                    <h3 className="title">{s.title}</h3>
                    <div className="meta">{s.district}, {s.division} · {s.period}</div>
                    <dl className="info-list" style={{ margin: '4px 0' }}>
                      <div><dt>Estimated cost</dt><dd>up to {formatTaka(s.estimatedCost)}</dd></div>
                      <div><dt>Duration</dt><dd>{s.durationDays} day{s.durationDays > 1 ? 's' : ''}</dd></div>
                    </dl>
                    <p className="small" style={{ margin: 0 }}><strong>Why:</strong> {s.reason}</p>
                    <p className="small muted" style={{ margin: 0 }}>{s.costNote}</p>
                    <div className="foot">
                      <Link to={`/sites/${s.placeId}`} className="btn btn-outline btn-sm">View site</Link>
                      <button className="btn btn-ghost btn-sm" disabled={added[s.placeId]} onClick={() => { addPlaceToDraft(s.placeId); setAdded({ ...added, [s.placeId]: true }); }}>
                        {added[s.placeId] ? 'Added to trip' : 'Add to trip'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default function AiSuggestion() {
  return (
    <>
      <PageHeader eyebrow="Tour Planner" title="AI trip suggestions" crumbs={[{ label: 'Tour Planner', to: '/planner' }, { label: 'AI Suggestion' }]}>
        Tell us a little about your trip. Results are clearly labelled as AI-generated or rule-based.
      </PageHeader>
      <div className="container"><AiTool /></div>
    </>
  );
}
