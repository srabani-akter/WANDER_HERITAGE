// =========================================================
// Navbar — clean single-row topbar with "More" dropdown,
// Slide-Out Sidebar menu button, language & theme toggles.
// =========================================================
import React, { useEffect, useState } from 'react';
import { Link } from '../../router.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import Icon from '../ui/Icon.jsx';

const PRIMARY_LINKS = [
  { to: '/', key: 'nav.home', match: (p) => p === '/' },
  { to: '/sites', key: 'nav.sites', match: (p) => p.startsWith('/sites') },
  { to: '/planner', key: 'nav.planner', match: (p) => /^\/(planner|guides|hotels|booking|ai|trip)/.test(p) },
  { to: '/map', key: 'nav.map', match: (p) => p.startsWith('/map') },
];

const MORE_LINKS = [
  { to: '/calculator', key: 'nav.calculator', match: (p) => p.startsWith('/calculator') },
  { to: '/about', key: 'nav.about', match: (p) => p.startsWith('/about') || p.startsWith('/community') },
];

export default function Navbar({ path }) {
  const [sidebarMode, setSidebarMode] = useState('closed'); // 'closed' | 'hover' | 'pinned'
  const [moreOpen, setMoreOpen] = useState(false);
  const { user } = useAuth();
  const { siteLang, toggleSiteLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const sidebarOpen = sidebarMode !== 'closed';

  useEffect(() => {
    setSidebarMode('closed');
    setMoreOpen(false);
  }, [path]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setSidebarMode('closed'); };
    window.addEventListener('keydown', onKey);
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return () => window.removeEventListener('keydown', onKey);
    }
    let timer = null;
    const onMove = (e) => {
      if (e.clientX <= 12) {
        if (timer) { clearTimeout(timer); timer = null; }
        setSidebarMode((m) => (m === 'closed' ? 'hover' : m));
      } else if (e.clientX <= 310) {
        if (timer) { clearTimeout(timer); timer = null; }
      } else {
        setSidebarMode((m) => {
          if (m === 'hover' && !timer) {
            timer = setTimeout(() => { setSidebarMode((cur) => (cur === 'hover' ? 'closed' : cur)); timer = null; }, 200);
          }
          return m;
        });
      }
    };
    window.addEventListener('mousemove', onMove);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousemove', onMove);
      if (timer) clearTimeout(timer);
    };
  }, []);

  const account = user
    ? <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="btn btn-primary btn-sm">{user.role === 'admin' ? t('nav.admin') : t('nav.myAccount')}</Link>
    : <Link to="/login" className="btn btn-primary btn-sm">{t('nav.signIn')}</Link>;

  const controls = (
    <div className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>
      <button type="button" className="btn btn-ghost btn-sm" onClick={toggleSiteLang}
        aria-label="Toggle language" style={{ padding: '6px 12px', fontWeight: 700, whiteSpace: 'nowrap' }}>
        {siteLang === 'en' ? 'বাংলা' : 'EN'}
      </button>
      <button type="button" className="icon-btn" style={{ width: 38, height: 38, flexShrink: 0 }} onClick={toggleTheme}
        aria-label={theme === 'dark' ? t('nav.lightMode') : t('nav.darkMode')}
        title={theme === 'dark' ? t('nav.lightMode') : t('nav.darkMode')}>
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>
    </div>
  );

  return (
    <>
      <header className="nav">
        <div className="container nav-inner" style={{ justifyContent: 'space-between' }}>
          <div className="row" style={{ gap: 10, flexWrap: 'nowrap', flexShrink: 0 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSidebarMode('pinned')}
              aria-label={t('nav.menu')} style={{ padding: '6px 10px', whiteSpace: 'nowrap' }}>
              <Icon name="menu" size={18} />
              <span className="hide-sm">{t('nav.menu')}</span>
            </button>
            <Link to="/" className="logo" aria-label={t('nav.brand')} style={{ whiteSpace: 'nowrap' }}>
              <span className="logo-mark" aria-hidden="true">W</span>
              <span>{t('nav.brand')}</span>
            </Link>
          </div>

          <nav className="nav-links" aria-label="Main" style={{ marginLeft: 0 }}>
            {PRIMARY_LINKS.map((l) => (
              <Link key={l.to} to={l.to} className={`nav-link ${l.match(path) ? 'active' : ''}`}
                style={{ whiteSpace: 'nowrap' }} aria-current={l.match(path) ? 'page' : undefined}>
                {t(l.key)}
              </Link>
            ))}
            <div style={{ position: 'relative' }}>
              <button type="button" className="nav-link" style={{ background: 'none', border: 0, cursor: 'pointer', whiteSpace: 'nowrap' }}
                onClick={() => setMoreOpen((v) => !v)}>
                {t('nav.more')} ▾
              </button>
              {moreOpen && (
                <div className="card" style={{ position: 'absolute', top: 'calc(100% + 6px)', right: 0, minWidth: 170, padding: 6, zIndex: 1200, border: '1px solid var(--color-border)' }}>
                  {MORE_LINKS.map((m) => (
                    <Link key={m.to} to={m.to} className={`nav-link ${m.match(path) ? 'active' : ''}`} style={{ display: 'block', whiteSpace: 'nowrap' }}>
                      {t(m.key)}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <div className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>
            {controls}
            <span className="hide-sm">{account}</span>
          </div>
        </div>
      </header>

      <div className={`wh-react-sidebar-backdrop ${sidebarOpen ? 'open' : ''}`} aria-hidden={!sidebarOpen}
        onClick={(e) => { if (e.target === e.currentTarget) setSidebarMode('closed'); }}>
        <aside className="card wh-react-sidebar" aria-label={t('nav.sidebarTitle')}>
          <div className="row between" style={{ padding: '16px 18px', borderBottom: '1px solid var(--color-border)' }}>
            <strong>{t('nav.sidebarTitle')}</strong>
            <button type="button" className="icon-btn" style={{ width: 36, height: 36 }} onClick={() => setSidebarMode('closed')}>✕</button>
          </div>
          <div className="stack" style={{ padding: 16, gap: 6 }}>
            {[...PRIMARY_LINKS, ...MORE_LINKS].map((l) => (
              <Link key={l.to} to={l.to} className={`nav-link ${l.match(path) ? 'active' : ''}`} style={{ display: 'block' }}>
                {t(l.key)}
              </Link>
            ))}
            <div style={{ paddingTop: 12, marginTop: 8, borderTop: '1px solid var(--color-border)' }}>
              {account}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
