// About + legal pages (Privacy, Terms, Community Guidelines).
import React from 'react';
import { Link } from '../router.jsx';
import { PageHeader } from '../components/ui/Bits.jsx';
import ImageBox from '../components/ui/ImageBox.jsx';
import { USE_MOCKS } from '../config.js';

export default function About() {
  return (
    <>
      <PageHeader eyebrow="About" title="Why Wander & Heritage">
        Bangladesh holds UNESCO-listed mosques and monasteries, terracotta temples and colonial-era streets — many of them hard to plan a visit to. We're building one honest, community-maintained guide.
      </PageHeader>
      <div className="container stack">
        <div className="split">
          <div className="card card-pad">
            <h2>What we promise</h2>
            <ul style={{ paddingLeft: 20, margin: 0 }} className="stack">
              <li><strong>No invented numbers.</strong> We don't show ratings, review counts, distances or prices unless they're real. Unknown details say "Check local guidance".</li>
              <li><strong>Clear labels.</strong> Sample hotels and guides are marked "Sample data". Suggestions are labelled AI-generated or rule-based.</li>
              <li><strong>Requests, not payments.</strong> Booking pages send a request. Guides and hotels reply to confirm.</li>
              <li><strong>Respect for sites.</strong> We encourage responsible visits to fragile and sacred places.</li>
            </ul>
          </div>
          <div className="card" style={{ overflow: 'hidden' }}>
            <ImageBox image={{ src: null, alt: 'Team or community photo at a heritage site', credit: 'Placeholder' }} tone={2} />
            <div className="card-pad">
              <h3>Help us improve</h3>
              <p className="muted">Share tips and corrections in the community.</p>
              <Link to="/community" className="btn btn-primary">Go to Community</Link>
            </div>
          </div>
        </div>
        {USE_MOCKS && <div className="alert info">Preview build: content is served from temporary mock data until the backend is connected.</div>}
      </div>
    </>
  );
}

const LEGAL = {
  privacy: { title: 'Privacy', body: [
    'This preview stores your account, favourites, trips and requests only in your own browser (localStorage). Nothing is sent to a server yet.',
    '"Use my location" asks your browser for permission and shows your position on the map. It is never saved.',
    'A full privacy policy will be published before launch.',
  ] },
  terms: { title: 'Terms', body: [
    'Information is provided as a guide only. Opening hours, fees and access can change — please check local guidance.',
    'Booking requests are not confirmed reservations. Wander & Heritage does not take payments.',
    'Full terms will be published before launch.',
  ] },
  guidelines: { title: 'Community Guidelines', body: [
    'Be accurate: share what you saw, and mark corrections clearly.',
    'Be respectful of places of worship, local communities and other visitors.',
    'No fake reviews, advertising or personal information about others.',
    'Posts are reviewed before they appear publicly.',
  ] },
};

export function Legal({ page }) {
  const doc = LEGAL[page];
  if (!doc) return null;
  return (
    <>
      <PageHeader title={doc.title} crumbs={[{ label: 'Home', to: '/' }, { label: doc.title }]} />
      <div className="container"><div className="card card-pad" style={{ maxWidth: 760 }}>
        {doc.body.map((p, i) => <p key={i}>{p}</p>)}
      </div></div>
    </>
  );
}
