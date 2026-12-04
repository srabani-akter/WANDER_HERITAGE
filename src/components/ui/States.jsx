// =========================================================
// Shared loading / empty / error states + AsyncList wrapper.
// =========================================================
import React from 'react';

export function LoadingGrid({ count = 3 }) {
  return (
    <div className="grid-cards" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div className="card" key={i} style={{ overflow: 'hidden' }}>
          <div className="skeleton" style={{ aspectRatio: '16/10', borderRadius: 0 }} />
          <div style={{ padding: 20 }}>
            <div className="skeleton" style={{ height: 18, width: '70%', marginBottom: 10 }} />
            <div className="skeleton" style={{ height: 14, width: '45%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function LoadingBlock({ label = 'Loading…' }) {
  return <div className="card state" aria-busy="true"><p className="muted" style={{ margin: 0 }}>{label}</p></div>;
}

export function EmptyState({ title = 'Nothing here yet', message, action }) {
  return (
    <div className="card state">
      <h3>{title}</h3>
      {message && <p className="muted">{message}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card state" role="alert">
      <h3>We couldn't load this</h3>
      <p className="muted">{message || 'Please check your connection and try again.'}</p>
      {onRetry && <button className="btn btn-outline" onClick={onRetry}>Try again</button>}
    </div>
  );
}

/**
 * AsyncList — renders loading / error / empty / items for a useAsync result.
 * <AsyncList state={q} render={(items) => ...} emptyTitle="No sites" />
 */
export function AsyncList({ state, render, emptyTitle, emptyMessage, emptyAction, loadingCount = 3 }) {
  if (state.loading) return <LoadingGrid count={loadingCount} />;
  if (state.error) return <ErrorState message={state.error} onRetry={state.retry} />;
  if (!state.data || state.data.length === 0) return <EmptyState title={emptyTitle} message={emptyMessage} action={emptyAction} />;
  return render(state.data);
}
