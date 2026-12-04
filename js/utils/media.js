/**
 * Wander & Heritage — Shared Media & Neutral Placeholder Helper
 * Renders real local /images/* photos with lazy loading, aspect-ratio,
 * and an onerror fallback to a neutral tinted placeholder with category icon.
 */

const SECTOR_ICONS = {
  'sea-coastal': '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><circle cx="17" cy="6" r="2.5"/></svg>',
  'hill-nature': '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>',
  'historical-heritage': '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 21h18"/><path d="M5 21V9l7-4 7 4v12"/><path d="M9 21v-6h6v6"/></svg>'
};

export function renderPlaceholderMarkup(label, sector = 'historical-heritage') {
  const icon = SECTOR_ICONS[sector] || SECTOR_ICONS['historical-heritage'];
  const safeLabel = String(label || 'Heritage Site').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `
    <div class="wh-media-placeholder sector-${sector}" role="img" aria-label="${safeLabel}">
      <div class="wh-ph-icon">${icon}</div>
      <span class="wh-ph-name">${safeLabel}</span>
    </div>
  `;
}

export function renderDestinationMedia(dest, title, lang = 'en', { lazy = true, height = '100%' } = {}) {
  const imgObj = dest?.images?.[0];
  const src = imgObj?.src;
  const alt = lang === 'bn' ? (imgObj?.altBn || imgObj?.alt || title) : (imgObj?.alt || title);
  const safeAlt = String(alt || '').replace(/"/g, '&quot;');
  const safeTitle = String(title || '').replace(/"/g, '&quot;');

  if (!src) {
    return renderPlaceholderMarkup(title, dest?.sector || 'historical-heritage');
  }

  const loadingAttr = lazy ? 'loading="lazy"' : '';
  return `
    <img
      src="${src}"
      alt="${safeAlt}"
      ${loadingAttr}
      width="800"
      height="500"
      style="width:100%; height:${height}; object-fit:cover;"
      onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
    />
    <div class="wh-media-placeholder sector-${dest?.sector || 'historical-heritage'}" style="display:none;" role="img" aria-label="${safeTitle}">
      <div class="wh-ph-icon">${SECTOR_ICONS[dest?.sector] || SECTOR_ICONS['historical-heritage']}</div>
      <span class="wh-ph-name">${safeTitle}</span>
    </div>
  `;
}

export function renderNeutralAvatar(name = 'Guide', className = 'guide-avatar', sizePx = null) {
  const safeName = String(name || 'User').replace(/"/g, '&quot;');
  const style = sizePx ? `width:${sizePx}px; height:${sizePx}px;` : '';
  return `
    <div class="${className} wh-neutral-avatar" style="${style}" role="img" aria-label="${safeName}">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="width:60%; height:60%;">
        <circle cx="12" cy="8.5" r="4"></circle>
        <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z"></path>
      </svg>
    </div>
  `;
}
