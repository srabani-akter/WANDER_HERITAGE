// 404 page.
import React from 'react';
import { Link } from '../router.jsx';

export default function NotFound() {
  return (
    <div className="container section" style={{ maxWidth: 620, textAlign: 'center' }}>
      <div className="card card-pad" style={{ padding: 48 }}>
        <div className="eyebrow">Error 404</div>
        <h1>This path leads nowhere</h1>
        <p className="muted">The page you're looking for doesn't exist or has moved.</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <Link to="/" className="btn btn-primary">Go home</Link>
          <Link to="/sites" className="btn btn-outline">Browse heritage sites</Link>
        </div>
      </div>
    </div>
  );
}
