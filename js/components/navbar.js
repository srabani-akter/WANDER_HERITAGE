/**
 * Wander & Heritage — Universal Navigation Component
 * Clean single-row topbar (with "More" dropdown so links never overflow in EN or BN)
 * plus an accessible Slide-Out Sidebar Menu available on all screen sizes.
 */

import { getCurrentUser, USER_ROLES, DEMO_ACCOUNTS, switchRole } from '../services/auth.js';
import { getLanguage, toggleLanguage, t } from '../services/i18n.js';
import { getTheme, toggleTheme } from '../services/theme.js';

let currentActivePath = '';
let listenersRegistered = false;
let sidebarMode = 'closed'; // 'closed' | 'hover' | 'pinned'
let edgeCloseTimer = null;

const SUN_ICON = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
const MOON_ICON = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;

const ROLE_TITLES_BN = {
  traveler: 'ভ্রমণকারী',
  researcher: 'গবেষক',
  guide: 'গাইড',
  admin: 'অ্যাডমিন'
};

export function renderNavbar(activePath = '') {
  if (activePath) {
    currentActivePath = activePath;
  } else if (!currentActivePath) {
    currentActivePath = window.location.pathname.split('/').pop() || 'index.html';
  }

  const user = getCurrentUser();
  const currentRole = USER_ROLES[user.role] || USER_ROLES.traveler;
  const lang = getLanguage();
  const theme = getTheme();
  const roleLabel = lang === 'bn' ? (ROLE_TITLES_BN[user.role] || currentRole.badge) : currentRole.badge;
  const path = currentActivePath;
  const isMoreActive = ['guides.html', 'hotels.html', 'calculator.html', 'community.html', 'about.html'].includes(path);

  const navHtml = `
    <header class="site-header">
      <div class="container nav-wrapper">
        <div class="row nav-brand-group" style="gap:10px; flex-wrap:nowrap; flex-shrink:0;">
          <!-- Sidebar Toggle Button (Available on Desktop & Mobile) -->
          <button id="sidebarOpenBtn" type="button" class="sidebar-trigger-btn" aria-label="${t('nav.menu', lang)}" title="${t('nav.sidebarTitle', lang)}">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            <span class="sidebar-trigger-label">${t('nav.menu', lang)}</span>
          </button>

          <a href="index.html" class="brand-logo" aria-label="${t('nav.brandTitle', lang)}">
            <div class="brand-symbol">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <div class="brand-text">
              <span class="brand-title">${t('nav.brandTitle', lang)}</span>
              <span class="brand-sub">${t('nav.brandSub', lang)}</span>
            </div>
          </a>
        </div>

        <nav aria-label="Main Navigation" class="desktop-nav-container">
          <ul class="nav-links">
            <li><a href="index.html" class="nav-link ${path === 'index.html' || path === '' ? 'active' : ''}">${t('nav.home', lang)}</a></li>
            <li><a href="sites.html" class="nav-link ${path === 'sites.html' ? 'active' : ''}">${t('nav.discover', lang)}</a></li>
            <li><a href="ai-suggestions.html" class="nav-link ${path === 'ai-suggestions.html' ? 'active' : ''}">${t('nav.aiSuggestions', lang)}</a></li>
            <li><a href="planner.html" class="nav-link ${path === 'planner.html' ? 'active' : ''}">${t('nav.planner', lang)}</a></li>
            <li><a href="map.html" class="nav-link ${path === 'map.html' ? 'active' : ''}">${t('nav.map', lang)}</a></li>
            <li class="nav-more-wrap">
              <button id="navMoreBtn" type="button" class="nav-link ${isMoreActive ? 'active' : ''}" aria-expanded="false">
                ${t('nav.more', lang)}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"/></svg>
              </button>
              <div id="navMoreMenu" class="nav-more-dropdown">
                <a href="guides.html" class="nav-dropdown-item ${path === 'guides.html' ? 'active' : ''}">${t('nav.guides', lang)}</a>
                <a href="hotels.html" class="nav-dropdown-item ${path === 'hotels.html' ? 'active' : ''}">${t('nav.stays', lang)}</a>
                <a href="calculator.html" class="nav-dropdown-item ${path === 'calculator.html' ? 'active' : ''}">${t('nav.calculator', lang)}</a>
                <a href="community.html" class="nav-dropdown-item ${path === 'community.html' ? 'active' : ''}">${t('nav.preservation', lang)}</a>
                <a href="about.html" class="nav-dropdown-item ${path === 'about.html' ? 'active' : ''}">${t('nav.about', lang)}</a>
              </div>
            </li>
          </ul>
        </nav>

        <div class="nav-actions">
          <button id="langToggleBtn" type="button" class="lang-toggle-btn" aria-label="${t('nav.langToggleAria', lang)}" title="${t('nav.langToggleAria', lang)}">
            <span class="${lang === 'en' ? 'lang-active-badge' : 'muted'}">EN</span>
            <span style="opacity:0.4;">|</span>
            <span class="bn ${lang === 'bn' ? 'lang-active-badge' : 'muted'}">বাংলা</span>
          </button>

          <button id="themeToggleBtn" type="button" class="theme-toggle-btn" aria-label="${theme === 'dark' ? t('nav.themeDark', lang) : t('nav.themeLight', lang)}" title="${theme === 'dark' ? t('nav.themeDark', lang) : t('nav.themeLight', lang)}">
            ${theme === 'dark' ? SUN_ICON : MOON_ICON}
          </button>

          <button id="roleSwitcherBtn" type="button" class="role-pill-btn nav-role-desktop" title="${t('nav.switchRole', lang)}">
            <span class="role-dot" style="background-color: var(--role-${user.role})"></span>
            <span>${roleLabel}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"/></svg>
          </button>

          <a href="${currentRole.dashboardUrl}" class="btn btn-outline btn-sm nav-dash-desktop" title="${roleLabel}">
            ${t('nav.dashboard', lang)}
          </a>
        </div>
      </div>
    </header>

    <!-- Slide-Out Sidebar Navigation Menu -->
    <div id="sidebarBackdrop" class="wh-sidebar-backdrop">
      <aside id="whSidebar" class="wh-sidebar" role="dialog" aria-label="${t('nav.sidebarTitle', lang)}">
        <div class="wh-sidebar-header">
          <div>
            <strong style="font-family:var(--font-serif); color:var(--color-primary); font-size:1.15rem;">${t('nav.brandTitle', lang)}</strong>
            <div class="small muted">${t('nav.sidebarTitle', lang)}</div>
          </div>
          <button id="sidebarCloseBtn" type="button" class="icon-btn" aria-label="${t('nav.close', lang)}">&times;</button>
        </div>

        <nav class="wh-sidebar-body" aria-label="${t('nav.sidebarTitle', lang)}">
          <ul class="wh-sidebar-list">
            <li><a href="index.html" class="wh-sidebar-link ${path === 'index.html' || path === '' ? 'active' : ''}">${t('nav.home', lang)}</a></li>
            <li><a href="sites.html" class="wh-sidebar-link ${path === 'sites.html' ? 'active' : ''}">${t('nav.discover', lang)}</a></li>
            <li><a href="ai-suggestions.html" class="wh-sidebar-link ${path === 'ai-suggestions.html' ? 'active' : ''}">${t('nav.aiSuggestions', lang)}</a></li>
            <li><a href="planner.html" class="wh-sidebar-link ${path === 'planner.html' ? 'active' : ''}">${t('nav.planner', lang)}</a></li>
            <li><a href="guides.html" class="wh-sidebar-link ${path === 'guides.html' ? 'active' : ''}">${t('nav.guides', lang)}</a></li>
            <li><a href="hotels.html" class="wh-sidebar-link ${path === 'hotels.html' ? 'active' : ''}">${t('nav.stays', lang)}</a></li>
            <li><a href="map.html" class="wh-sidebar-link ${path === 'map.html' ? 'active' : ''}">${t('nav.map', lang)}</a></li>
            <li><a href="calculator.html" class="wh-sidebar-link ${path === 'calculator.html' ? 'active' : ''}">${t('nav.calculator', lang)}</a></li>
            <li><a href="community.html" class="wh-sidebar-link ${path === 'community.html' ? 'active' : ''}">${t('nav.preservation', lang)}</a></li>
            <li><a href="about.html" class="wh-sidebar-link ${path === 'about.html' ? 'active' : ''}">${t('nav.about', lang)}</a></li>
            <li><a href="${currentRole.dashboardUrl}" class="wh-sidebar-link ${path === 'dashboard.html' ? 'active' : ''}">${t('nav.dashboard', lang)}</a></li>
          </ul>

          <div class="wh-sidebar-section">
            <div class="small muted" style="font-weight:700; margin-bottom:8px;">${t('footer.colSectors', lang)}</div>
            <ul class="wh-sidebar-list">
              <li><a href="category.html?sector=sea-coastal" class="wh-sidebar-link">🌊 ${t('nav.sectors.sea', lang)}</a></li>
              <li><a href="category.html?sector=hill-nature" class="wh-sidebar-link">⛰️ ${t('nav.sectors.hill', lang)}</a></li>
              <li><a href="category.html?sector=historical-heritage" class="wh-sidebar-link">🏛️ ${t('nav.sectors.heritage', lang)}</a></li>
            </ul>
          </div>

          <div class="wh-sidebar-section">
            <div class="small muted" style="margin-bottom:8px;">${t('nav.signedInAs', lang)} <strong>${user.name}</strong> (${roleLabel})</div>
            <button id="sidebarRoleSwitchBtn" type="button" class="btn btn-outline btn-sm btn-block">${t('nav.switchRole', lang)}</button>
          </div>
        </nav>
      </aside>
    </div>

    <!-- Role Switcher Modal -->
    <div id="roleModal" class="modal-backdrop">
      <div class="modal-dialog">
        <div class="modal-header">
          <h3 style="font-family:var(--font-serif); color:var(--color-primary);">${t('nav.selectRoleTitle', lang)}</h3>
          <button id="closeRoleModalBtn" type="button" class="icon-btn" aria-label="${t('nav.close', lang)}">&times;</button>
        </div>
        <div class="modal-body">
          <p class="small muted" style="margin-bottom:18px;">
            ${t('nav.selectRoleDesc', lang)}
          </p>
          <div class="stack" style="gap:12px;">
            ${DEMO_ACCOUNTS.map(acc => {
              const r = USER_ROLES[acc.role];
              const isCurrent = acc.role === user.role;
              const badgeTitle = lang === 'bn' ? (ROLE_TITLES_BN[acc.role] || r.badge) : r.badge;
              return `
                <div class="card card-pad" style="cursor:pointer; border:1.5px solid ${isCurrent ? 'var(--color-primary)' : 'var(--color-border)'}; background:${isCurrent ? 'var(--color-primary-soft)' : 'var(--color-surface)'}; transition:all 0.2s;" data-switch-role="${acc.role}">
                  <div class="row between">
                    <div class="row" style="gap:12px;">
                      <div class="wh-neutral-avatar" style="width:44px; height:44px;"><svg viewBox="0 0 24 24" fill="currentColor" style="width:60%; height:60%;"><circle cx="12" cy="8.5" r="4"></circle><path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z"></path></svg></div>
                      <div>
                        <strong>${acc.name}</strong>
                        <div class="small muted">${acc.institution || acc.email}</div>
                      </div>
                    </div>
                    <div>
                      <span class="badge ${r.badgeClass}">${badgeTitle}</span>
                      ${isCurrent ? `<span style="margin-left:6px; font-weight:700; color:var(--color-primary);">✓ ${t('nav.active', lang)}</span>` : ''}
                    </div>
                  </div>
                  <p class="small" style="margin-top:8px; margin-bottom:0; color:var(--color-text-muted);">${r.description}</p>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        <div class="modal-footer">
          <a href="login.html" class="btn btn-ghost btn-sm">${t('nav.fullLogin', lang)}</a>
          <button id="dismissRoleModalBtn" type="button" class="btn btn-secondary btn-sm">${t('nav.close', lang)}</button>
        </div>
      </div>
    </div>
    <div class="wh-edge-indicator" aria-hidden="true"></div>
  `;

  let headerContainer = document.getElementById('navbar-container');
  if (headerContainer) {
    headerContainer.innerHTML = navHtml;
  } else {
    headerContainer = document.createElement('div');
    headerContainer.id = 'navbar-container';
    headerContainer.innerHTML = navHtml;
    document.body.prepend(headerContainer);
  }

  // Event bindings
  const roleBtn = document.getElementById('roleSwitcherBtn');
  const roleModal = document.getElementById('roleModal');
  const closeRoleBtn = document.getElementById('closeRoleModalBtn');
  const dismissRoleBtn = document.getElementById('dismissRoleModalBtn');
  const langBtn = document.getElementById('langToggleBtn');
  const themeBtn = document.getElementById('themeToggleBtn');

  const sidebarOpenBtn = document.getElementById('sidebarOpenBtn');
  const sidebarCloseBtn = document.getElementById('sidebarCloseBtn');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  const sidebarRoleBtn = document.getElementById('sidebarRoleSwitchBtn');

  const moreBtn = document.getElementById('navMoreBtn');
  const moreMenu = document.getElementById('navMoreMenu');

  const openModal = () => roleModal && roleModal.classList.add('open');
  const closeModal = () => roleModal && roleModal.classList.remove('open');
  const openSidebar = (mode = 'pinned') => {
    if (!sidebarBackdrop) return;
    if (edgeCloseTimer) {
      clearTimeout(edgeCloseTimer);
      edgeCloseTimer = null;
    }
    sidebarMode = mode;
    sidebarBackdrop.classList.add('open');
  };
  const closeSidebar = () => {
    if (!sidebarBackdrop) return;
    if (edgeCloseTimer) {
      clearTimeout(edgeCloseTimer);
      edgeCloseTimer = null;
    }
    sidebarMode = 'closed';
    sidebarBackdrop.classList.remove('open');
  };

  if (langBtn) langBtn.addEventListener('click', () => toggleLanguage());
  if (themeBtn) themeBtn.addEventListener('click', () => toggleTheme());
  if (roleBtn) roleBtn.addEventListener('click', openModal);
  if (closeRoleBtn) closeRoleBtn.addEventListener('click', closeModal);
  if (dismissRoleBtn) dismissRoleBtn.addEventListener('click', closeModal);

  if (sidebarOpenBtn) sidebarOpenBtn.addEventListener('click', () => openSidebar('pinned'));
  if (sidebarCloseBtn) sidebarCloseBtn.addEventListener('click', closeSidebar);
  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener('click', (e) => {
      if (e.target === sidebarBackdrop) closeSidebar();
    });
  }
  if (sidebarRoleBtn) {
    sidebarRoleBtn.addEventListener('click', () => {
      closeSidebar();
      openModal();
    });
  }

  if (moreBtn && moreMenu) {
    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = moreMenu.classList.toggle('open');
      moreBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', () => {
      moreMenu.classList.remove('open');
      moreBtn.setAttribute('aria-expanded', 'false');
    });
  }

  if (roleModal) {
    roleModal.addEventListener('click', (e) => {
      if (e.target === roleModal) closeModal();
    });
    roleModal.querySelectorAll('[data-switch-role]').forEach(card => {
      card.addEventListener('click', () => {
        switchRole(card.getAttribute('data-switch-role'));
        closeModal();
        window.location.reload();
      });
    });
  }

  if (!listenersRegistered) {
    listenersRegistered = true;
    window.addEventListener('wh:langchange', () => renderNavbar(currentActivePath));
    window.addEventListener('wh:themechange', () => renderNavbar(currentActivePath));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const bd = document.getElementById('sidebarBackdrop');
        if (bd && bd.classList.contains('open')) {
          sidebarMode = 'closed';
          bd.classList.remove('open');
        }
      }
    });
    if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      document.addEventListener('mousemove', (e) => {
        const bd = document.getElementById('sidebarBackdrop');
        const rm = document.getElementById('roleModal');
        if (!bd || (rm && rm.classList.contains('open'))) return;
        if (e.clientX <= 12) {
          if (edgeCloseTimer) {
            clearTimeout(edgeCloseTimer);
            edgeCloseTimer = null;
          }
          if (!bd.classList.contains('open')) {
            sidebarMode = 'hover';
            bd.classList.add('open');
          }
        } else if (sidebarMode === 'hover' && bd.classList.contains('open')) {
          if (e.clientX <= 320) {
            if (edgeCloseTimer) {
              clearTimeout(edgeCloseTimer);
              edgeCloseTimer = null;
            }
          } else if (!edgeCloseTimer) {
            edgeCloseTimer = setTimeout(() => {
              if (sidebarMode === 'hover') {
                sidebarMode = 'closed';
                bd.classList.remove('open');
              }
              edgeCloseTimer = null;
            }, 200);
          }
        }
      });
    }
  }
}
