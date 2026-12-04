// =========================================================
// Heritage Sites — search, filters (category, division,
// district, period), verified toggle, sort, pagination,
// real result count. Filters live in the URL so links share.
// =========================================================
import React, { useEffect, useState } from 'react';
import { navigate, withQuery } from '../router.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { listPlaces } from '../services/placesService.js';
import { getLookups } from '../services/lookupsService.js';
import { AsyncList } from '../components/ui/States.jsx';
import { PageHeader, Pagination } from '../components/ui/Bits.jsx';
import { PlaceCard } from '../components/cards/Cards.jsx';
import Icon from '../components/ui/Icon.jsx';

export default function Sites({ query }) {
  // URL is the source of truth for filters.
  const f = {
    q: query.q || '', category: query.category || '', division: query.division || '',
    district: query.district || '', period: query.period || '', verified: query.verified === '1',
    sort: query.sort || 'name-asc', page: Number(query.page) || 1,
  };
  const [qInput, setQInput] = useState(f.q);
  useEffect(() => setQInput(f.q), [f.q]);

  const lookups = useAsync(() => getLookups(), []);
  const places = useAsync(() => listPlaces(f), [JSON.stringify(f)]);

  // Update one or more filters; reset to page 1 unless page is set.
  const update = (patch) => {
    const next = { ...f, page: 1, ...patch };
    if ('division' in patch && !('district' in patch)) next.district = '';
    navigate(withQuery('/sites', { ...next, verified: next.verified ? '1' : '', page: next.page > 1 ? next.page : '' }));
  };
  const clearAll = () => navigate('/sites');
  const hasFilters = f.q || f.category || f.division || f.district || f.period || f.verified;

  const L = lookups.data;
  const districts = L ? (f.division ? (L.districts[f.division] || []) : Object.values(L.districts).flat().sort()) : [];
  const total = places.meta.total ?? 0;

  return (
    <>
      <PageHeader eyebrow="Explore" title="Heritage Sites">
        Browse heritage sites across Bangladesh. Details marked "Verified" have been checked by our team.
      </PageHeader>

      <div className="container layout-side">
        {/* ---------- Filters ---------- */}
        <aside className="card card-pad sticky-side" aria-label="Filters">
          <form onSubmit={(e) => { e.preventDefault(); update({ q: qInput }); }} className="stack">
            <div className="field">
              <label htmlFor="s-q">Search</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input id="s-q" className="input" value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="Name or place" />
                <button className="icon-btn" type="submit" aria-label="Search" style={{ flex: 'none' }}><Icon name="search" /></button>
              </div>
            </div>
            {lookups.error && <div className="alert danger small">Filters could not load. <button type="button" className="btn btn-sm btn-ghost" onClick={lookups.retry}>Retry</button></div>}
            <Select id="s-cat" label="Category" value={f.category} onChange={(v) => update({ category: v })}
              options={(L?.categories || []).map((c) => [c.id, c.label])} disabled={!L} />
            <Select id="s-div" label="Division" value={f.division} onChange={(v) => update({ division: v })}
              options={(L?.divisions || []).map((d) => [d, d])} disabled={!L} />
            <Select id="s-dis" label="District" value={f.district} onChange={(v) => update({ district: v })}
              options={districts.map((d) => [d, d])} disabled={!L} />
            <Select id="s-per" label="Period" value={f.period} onChange={(v) => update({ period: v })}
              options={(L?.periods || []).map((p) => [p.id, p.label])} disabled={!L} />
            <label className="toggle">
              <input type="checkbox" checked={f.verified} onChange={(e) => update({ verified: e.target.checked })} />
              Verified sites only
            </label>
            {hasFilters && <button type="button" className="btn btn-ghost btn-block" onClick={clearAll}>Clear all filters</button>}
          </form>
        </aside>

        {/* ---------- Results ---------- */}
        <section aria-live="polite">
          <div className="row between" style={{ marginBottom: 16 }}>
            <p style={{ margin: 0 }} className="muted">
              {places.loading ? 'Loading…' : places.error ? '' : <><strong style={{ color: 'var(--color-text)' }}>{total}</strong> {total === 1 ? 'site' : 'sites'} found</>}
            </p>
            <div className="row" style={{ gap: 8 }}>
              <label htmlFor="s-sort" className="small muted">Sort by</label>
              <select id="s-sort" className="input" style={{ width: 'auto' }} value={f.sort} onChange={(e) => update({ sort: e.target.value })}>
                <option value="name-asc">Name (A–Z)</option>
                <option value="name-desc">Name (Z–A)</option>
                <option value="division">Division</option>
                <option value="period-old">Period (oldest first)</option>
                <option value="period-new">Period (newest first)</option>
              </select>
            </div>
          </div>
          <AsyncList state={places} loadingCount={6}
            emptyTitle="No sites match these filters"
            emptyMessage="Try removing a filter or searching a different name."
            emptyAction={<button className="btn btn-outline" onClick={clearAll}>Clear filters</button>}
            render={(rows) => (
              <>
                <div className="grid-cards">{rows.map((p) => <PlaceCard key={p.id} place={p} />)}</div>
                <Pagination page={places.meta.page} totalPages={places.meta.totalPages} onChange={(p) => update({ page: p })} />
              </>
            )} />
        </section>
      </div>
    </>
  );
}

function Select({ id, label, value, onChange, options, disabled }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
        <option value="">All</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}
