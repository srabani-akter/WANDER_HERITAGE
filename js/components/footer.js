/**
 * Wander & Heritage — Universal Footer Component
 * Synchronizes automatically with EN/BN language changes.
 */

import { getLanguage, t } from '../services/i18n.js';

let footerListenerRegistered = false;

export function renderFooter() {
  const lang = getLanguage();

  const footerHtml = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <h3>${t('footer.brandTitle', lang)}</h3>
            <p>${t('footer.desc', lang)}</p>
            <div style="margin-top: 16px; display:flex; gap:10px; flex-wrap:wrap;">
              <span class="badge badge-gold">${t('footer.badgeBoard', lang)}</span>
              <span class="badge badge-verified">${t('footer.badgeCommunity', lang)}</span>
            </div>
          </div>

          <div class="footer-col">
            <h4>${t('footer.colSectors', lang)}</h4>
            <ul class="footer-links">
              <li><a href="category.html?sector=sea-coastal">${t('footer.linkSea', lang)}</a></li>
              <li><a href="category.html?sector=hill-nature">${t('footer.linkHill', lang)}</a></li>
              <li><a href="category.html?sector=historical-heritage">${t('footer.linkHeritage', lang)}</a></li>
              <li><a href="sites.html">${t('footer.linkAllDest', lang)}</a></li>
              <li><a href="map.html">${t('footer.linkMap', lang)}</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h4>${t('footer.colPlanning', lang)}</h4>
            <ul class="footer-links">
              <li><a href="ai-suggestions.html">${t('footer.linkAiSuggestions', lang)}</a></li>
              <li><a href="planner.html">${t('footer.linkPlanner', lang)}</a></li>
              <li><a href="calculator.html">${t('footer.linkCalculator', lang)}</a></li>
              <li><a href="guides.html">${t('footer.linkGuides', lang)}</a></li>
              <li><a href="hotels.html">${t('footer.linkHotels', lang)}</a></li>
              <li><a href="community.html">${t('footer.linkCommunity', lang)}</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h4>${t('footer.colAccounts', lang)}</h4>
            <ul class="footer-links">
              <li><a href="login.html">${t('footer.linkLogin', lang)}</a></li>
              <li><a href="dashboard.html">${t('footer.linkDashboard', lang)}</a></li>
              <li><a href="community.html#guidelines">${t('footer.linkGuidelines', lang)}</a></li>
              <li><a href="about.html">${t('footer.linkAbout', lang)}</a></li>
              <li><a href="about.html#legal">${t('footer.linkEthics', lang)}</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <div>
            &copy; ${new Date().getFullYear()} ${t('footer.copyright', lang)}
          </div>
          <div style="display:flex; gap:20px; flex-wrap:wrap;">
            <a href="about.html#privacy" style="color:inherit;">${t('footer.privacy', lang)}</a>
            <a href="about.html#ethics" style="color:inherit;">${t('footer.leaveNoTrace', lang)}</a>
            <a href="about.html#api" style="color:inherit;">${t('footer.apiDocs', lang)}</a>
          </div>
        </div>
      </div>
    </footer>
  `;

  const footerContainer = document.getElementById('footer-container');
  if (footerContainer) {
    footerContainer.innerHTML = footerHtml;
  } else {
    const existing = document.querySelector('footer.site-footer');
    if (existing) {
      existing.outerHTML = footerHtml;
    } else {
      document.body.insertAdjacentHTML('beforeend', footerHtml);
    }
  }

  if (!footerListenerRegistered) {
    footerListenerRegistered = true;
    window.addEventListener('wh:langchange', () => renderFooter());
  }
}
