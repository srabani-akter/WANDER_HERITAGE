// =========================================================
// TourismChatbot — Floating AI Tourism Assistant (React 18)
// Integrated with LanguageContext (Bangla / English / Auto),
// centralized i18n, bilingual place names, and Support handoff.
// =========================================================
import React, { useState, useEffect, useRef } from 'react';
import { Link } from '../../router.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import {
  sendChatMessage,
  getPlaceByIdSync,
  formatBilingualPlaceName,
} from '../../services/chatbotService.js';

export default function TourismChatbot({ onOpenSupport }) {
  const { user } = useAuth();
  const { siteLang, chatLangPref, setChatLangPref, chatUiLang, t } = useLanguage();
  const userKey = user?.email || 'guest';

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messagesByUser, setMessagesByUser] = useState({});
  const listRef = useRef(null);

  const history = messagesByUser[userKey] || [];
  const quickPrompts = t('chat.quickPrompts', chatUiLang);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [history, loading, open]);

  const appendMessages = (newItems) => {
    setMessagesByUser((prev) => ({
      ...prev,
      [userKey]: [...(prev[userKey] || []), ...newItems],
    }));
  };

  const handleSend = async (rawText) => {
    const text = (rawText ?? input).trim();
    if (!text || loading) return;
    setInput('');

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text };
    const nextHistory = [...history, userMsg];
    appendMessages([userMsg]);
    setLoading(true);

    try {
      const res = await sendChatMessage({
        message: text,
        chatLangPref,
        siteLang,
        history: nextHistory.slice(-6),
        userEmail: userKey,
      });
      const data = res.data;
      appendMessages([{
        id: `b-${Date.now()}`,
        role: 'bot',
        text: data.answer,
        siteIds: data.siteIds || [],
        suggestions: data.suggestions || [],
        needsHuman: Boolean(data.needsHuman),
        isEmergency: Boolean(data.isEmergency),
        isFallback: Boolean(data.isFallback),
        lang: data.effectiveLang || chatUiLang,
      }]);
    } catch {
      appendMessages([{
        id: `b-${Date.now()}`,
        role: 'bot',
        text: t('chat.errorReply', chatUiLang),
        siteIds: [],
        suggestions: [],
        isFallback: true,
        lang: chatUiLang,
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="wh-chat-launcher"
        aria-label={t('chat.title', chatUiLang)}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? '✕' : '💬'}
      </button>

      {open && (
        <aside className="wh-chat-panel" role="dialog" aria-label={t('chat.title', chatUiLang)}>
          <div className="wh-chat-header">
            <div>
              <strong>{t('chat.title', chatUiLang)}</strong>
              <div className="small" style={{ opacity: 0.85 }}>{t('chat.subtitle', chatUiLang)}</div>
            </div>
            <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
              <select
                aria-label={t('chat.langLabel', chatUiLang)}
                value={chatLangPref}
                onChange={(e) => setChatLangPref(e.target.value)}
                style={{
                  background: 'rgba(255,255,255,0.18)',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.35)',
                  borderRadius: 999,
                  padding: '4px 8px',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <option value="bn" style={{ color: '#222' }}>{t('chat.langOptions.bn', chatUiLang)}</option>
                <option value="en" style={{ color: '#222' }}>{t('chat.langOptions.en', chatUiLang)}</option>
                <option value="auto" style={{ color: '#222' }}>{t('chat.langOptions.auto', chatUiLang)}</option>
              </select>
              <button type="button" className="wh-chat-close" aria-label="Close" onClick={() => setOpen(false)}>✕</button>
            </div>
          </div>

          <div className="wh-chat-notice">
            {t('chat.notice', chatUiLang)}
          </div>

          <div className="wh-chat-messages" ref={listRef}>
            <div className="wh-chat-bubble bot">
              <div>{t('chat.welcome', chatUiLang)}</div>
              <div className="wh-chat-chips">
                {Array.isArray(quickPrompts) && quickPrompts.map((p) => (
                  <button key={p} type="button" className="chip small" onClick={() => handleSend(p)}>{p}</button>
                ))}
              </div>
            </div>

            {history.map((msg) => {
              const msgLang = msg.lang || chatUiLang;
              return (
                <div key={msg.id} className={`wh-chat-bubble ${msg.role === 'user' ? 'user' : 'bot'}`}>
                  {msg.isEmergency && (
                    <div className="alert danger" style={{ marginBottom: 8, padding: '8px 12px', fontSize: 13 }}>
                      <strong>{t('chat.emergencyBadge', msgLang)}</strong>
                    </div>
                  )}

                  <div style={{ whiteSpace: 'pre-line' }}>{msg.text}</div>

                  {msg.siteIds && msg.siteIds.length > 0 && (
                    <div className="wh-chat-sites">
                      {msg.siteIds.map((sid) => {
                        const place = getPlaceByIdSync(sid);
                        if (!place) return null;
                        return (
                          <div key={sid} className="wh-chat-site-card">
                            <strong>{formatBilingualPlaceName(place)}</strong>
                            <div className="small muted">{place.district}, {place.division}</div>
                            <Link to={`/sites/${place.id}`} className="btn btn-outline btn-sm" style={{ marginTop: 6 }} onClick={() => setOpen(false)}>
                              {t('chat.viewSite', msgLang)}
                            </Link>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {msg.needsHuman && (
                    <div style={{ marginTop: 8 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          setOpen(false);
                          if (onOpenSupport) onOpenSupport();
                        }}
                      >
                        {t('chat.talkToAdmin', msgLang)}
                      </button>
                    </div>
                  )}

                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="wh-chat-chips">
                      {msg.suggestions.map((s) => (
                        <button key={s} type="button" className="chip small" onClick={() => handleSend(s)}>{s}</button>
                      ))}
                    </div>
                  )}

                  {msg.isFallback && (
                    <div className="small muted" style={{ marginTop: 6, fontSize: 12 }}>
                      {t('chat.ruleBasedLabel', msgLang)}
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="wh-chat-bubble bot">
                <span className="muted small">{t('chat.thinking', chatUiLang)}</span>
              </div>
            )}
          </div>

          <form
            className="wh-chat-inputbar"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              className="input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('chat.inputPlaceholder', chatUiLang)}
              aria-label={t('chat.inputPlaceholder', chatUiLang)}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading || !input.trim()}>
              {t('chat.send', chatUiLang)}
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
