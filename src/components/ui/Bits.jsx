// =========================================================
// Small shared UI pieces: badges, avatar, page header, tabs,
// pagination, form field, section head.
// =========================================================
import React from 'react';
import { Link } from '../../router.jsx';

export function Badge({ tone = '', children }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

// Always shown on mock hotels and guides.
export function SampleBadge() {
  return <span className="badge warning" title="Fictional listing used until real data is connected">Sample data</span>;
}

export function VerifiedBadge({ verified }) {
  return verified
    ? <span className="badge success">Verified</span>
    : <span className="badge">Not yet verified</span>;
}

// Booking request status badge (Pending, Confirmed, Rejected, Cancelled).
const STATUS_TONE = { Pending: 'warning', Confirmed: 'success', Rejected: 'danger', Cancelled: '' };
export function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_TONE[status] ?? ''}`}>{status}</span>;
}

// Neutral person silhouette — never real or generated faces.
export function Avatar({ size = '' , label = 'Profile picture placeholder' }) {
  return (
    <span className={`avatar ${size}`} role="img" aria-label={label}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="12" cy="8.5" r="4" />
        <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z" />
      </svg>
    </span>
  );
}

export function PageHeader({ eyebrow, title, children, crumbs }) {
  return (
    <header className="page-head container">
      {crumbs && (
        <nav className="breadcrumb" aria-label="Breadcrumb">
          {crumbs.map((c, i) => (
            <span key={i}>{i > 0 && ' / '}{c.to ? <Link to={c.to}>{c.label}</Link> : c.label}</span>
          ))}
        </nav>
      )}
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </header>
  );
}

export function SectionHead({ title, sub, action }) {
  return (
    <div className="section-head">
      <div><h2 style={{ marginBottom: 4 }}>{title}</h2>{sub && <p>{sub}</p>}</div>
      {action}
    </div>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id}
          className={`tab ${value === t.id ? 'active' : ''}`} onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <nav className="pagination" aria-label="Pagination">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
      {pages.map((p) => (
        <button key={p} className={p === page ? 'active' : ''} aria-current={p === page ? 'page' : undefined} onClick={() => onChange(p)}>{p}</button>
      ))}
      <button disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Next</button>
    </nav>
  );
}

/** Labelled input with error/hint. Pass `as="select"` or `as="textarea"`. */
export function Field({ label, id, error, hint, as = 'input', className = '', children, ...rest }) {
  const Tag = as;
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} className={`input ${error ? 'invalid' : ''}`} aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined} {...rest}>
        {children}
      </Tag>
      {error ? <span id={`${id}-err`} className="field-error">{error}</span>
        : hint ? <span id={`${id}-hint`} className="field-hint">{hint}</span> : null}
    </div>
  );
}
