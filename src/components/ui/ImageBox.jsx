// =========================================================
// ImageBox — 16:10 image with alt text and credit.
// If `image.src` is empty we draw a striped placeholder that
// shows the alt text (never bake text into real images).
// image = { src, alt, credit }
// =========================================================
import React, { useState } from 'react';

export default function ImageBox({ image, tone = 1, badges, showCredit = false, lazy = true, className = '', style }) {
  const img = image || { src: null, alt: 'Image coming soon', credit: '' };
  const [failed, setFailed] = useState(false);
  const showPhoto = Boolean(img.src) && !failed;
  return (
    <figure style={{ margin: 0 }}>
      <div className={`ph tone-${tone} ${className}`} style={style}>
        {showPhoto
          ? <img src={img.src} alt={img.alt} width="800" height="500" style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading={lazy ? 'lazy' : undefined} onError={() => setFailed(true)} />
          : <span className="ph-label" role="img" aria-label={img.alt}>{img.alt}</span>}
        {badges && <div className="ph-badges">{badges}</div>}
      </div>
      {showCredit && img.credit && <figcaption className="credit">Image: {img.credit}</figcaption>}
    </figure>
  );
}

// Pick a placeholder tone from a string so cards vary but stay stable.
export function toneFor(id = '') {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return (Math.abs(h) % 4) + 1;
}
