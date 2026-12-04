// =========================================================
// Reusable equal-height cards with 16:10 images.
// PlaceCard, HotelCard, GuideCard — all share .item-card styling.
// =========================================================
import React from 'react';
import { Link } from '../../router.jsx';
import ImageBox, { toneFor } from '../ui/ImageBox.jsx';
import { SampleBadge, VerifiedBadge, Avatar, Badge } from '../ui/Bits.jsx';
import { CATEGORY_LABELS, PERIOD_LABELS } from '../../utils/format.js';

export function PlaceCard({ place }) {
  return (
    <Link to={`/sites/${place.id}`} className="card item-card">
      <ImageBox image={place.images[0]} tone={toneFor(place.id)}
        badges={<span className="badge solid">{CATEGORY_LABELS[place.category]}</span>} />
      <div className="body">
        <h3 className="title">{place.name}</h3>
        <div className="meta">{place.district}, {place.division} · {PERIOD_LABELS[place.period]}</div>
        <p className="desc">{place.summary}</p>
        <div className="foot"><VerifiedBadge verified={place.verified} /></div>
      </div>
    </Link>
  );
}

export function HotelCard({ hotel }) {
  return (
    <Link to={`/hotels/${hotel.id}`} className="card item-card">
      <ImageBox image={hotel.images[0]} tone={toneFor(hotel.id)} badges={hotel.sample && <SampleBadge />} />
      <div className="body">
        <h3 className="title">{hotel.name}</h3>
        <div className="meta">{hotel.type} · {hotel.area}, {hotel.district}</div>
        <p className="desc">{hotel.summary}</p>
        <div className="foot">
          {hotel.amenities.slice(0, 2).map((a) => <Badge key={a}>{a}</Badge>)}
        </div>
      </div>
    </Link>
  );
}

export function GuideCard({ guide }) {
  return (
    <Link to={`/guides/${guide.id}`} className="card item-card">
      <div className="body" style={{ gap: 12 }}>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <Avatar />
          <div style={{ minWidth: 0 }}>
            <h3 className="title" style={{ fontSize: 17 }}>{guide.name}</h3>
            <div className="meta">{guide.district}, {guide.division}</div>
          </div>
        </div>
        <p className="desc">{guide.bio}</p>
        <div className="meta">Languages: {guide.languages.join(', ')}</div>
        <div className="foot">
          {guide.sample && <SampleBadge />}
          {guide.specialties.slice(0, 2).map((s) => <Badge key={s} tone="primary">{s}</Badge>)}
        </div>
      </div>
    </Link>
  );
}
