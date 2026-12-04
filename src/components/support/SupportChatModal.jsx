// =========================================================
// SupportChatModal — User <-> Admin Live Support Chat UI
// Supports creating requests, viewing conversation history,
// polling while open (cleaned up on close/unmount), and
// loading / empty / error / retry states.
// =========================================================
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from '../../router.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import {
  SUPPORT_SUBJECTS,
  createConversation,
  listMyConversations,
  listMessages,
  sendSupportMessage,
  markMessagesRead,
  validateSupportImage,
  uploadSupportImage,
} from '../../services/supportService.js';

const STATUS_BADGE = { Waiting: 'warning', Active: 'success', Closed: '' };

export default function SupportChatModal({ open, onClose }) {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [view, setView] = useState('list'); // 'list' | 'new' | 'chat'
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);

  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState(null);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [msgsError, setMsgsError] = useState(null);

  const [subject, setSubject] = useState('Booking');
  const [requestMsg, setRequestMsg] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [replyText, setReplyText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [sendError, setSendError] = useState('');
  const [sending, setSending] = useState(false);

  const msgEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const loadConversations = useCallback(async (silent = false) => {
    if (!user?.email) return;
    if (!silent) { setLoadingList(true); setListError(null); }
    try {
      const res = await listMyConversations(user);
      setConversations(res.data || []);
      if (activeConv) {
        const updated = (res.data || []).find((c) => c.id === activeConv.id);
        if (updated) setActiveConv(updated);
      }
    } catch (err) {
      if (!silent) setListError(err.message);
    } finally {
      if (!silent) setLoadingList(false);
    }
  }, [user, activeConv]);

  const loadMessagesFor = useCallback(async (convId, silent = false) => {
    if (!user?.email || !convId) return;
    if (!silent) { setLoadingMsgs(true); setMsgsError(null); }
    try {
      const res = await listMessages(convId, user);
      setMessages(res.data || []);
      await markMessagesRead(convId, user);
    } catch (err) {
      if (!silent) setMsgsError(err.message);
    } finally {
      if (!silent) setLoadingMsgs(false);
    }
  }, [user]);

  useEffect(() => {
    if (open && user?.email) {
      loadConversations();
    }
  }, [open, user?.email]);

  // Poll every 3.5s ONLY while modal is open
  useEffect(() => {
    if (!open || !user?.email) return undefined;
    const id = setInterval(() => {
      loadConversations(true);
      if (view === 'chat' && activeConv?.id) {
        loadMessagesFor(activeConv.id, true);
      }
    }, 3500);
    return () => clearInterval(id);
  }, [open, user?.email, view, activeConv?.id, loadConversations, loadMessagesFor]);

  useEffect(() => {
    if (msgEndRef.current) msgEndRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, view]);

  if (!open) return null;

  const openChat = (conv) => {
    setActiveConv(conv);
    setView('chat');
    setSendError('');
    loadMessagesFor(conv.id);
  };

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    if (!requestMsg.trim()) {
      setFormError(t('support.validation.requestMessageRequired'));
      return;
    }
    setFormError('');
    setSubmitting(true);
    try {
      const res = await createConversation({ user, subject, message: requestMsg.trim() });
      setRequestMsg('');
      await loadConversations(true);
      openChat(res.data.conversation);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const clearAttachment = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateSupportImage(file);
    if (!check.valid) {
      setSendError(
        check.code === 'TOO_LARGE'
          ? t('support.validation.fileTooLarge')
          : t('support.validation.invalidFileType')
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    setSendError('');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSendReply = async (e) => {
    if (e) e.preventDefault();
    if (!replyText.trim() && !selectedFile) {
      setSendError(t('support.validation.messageRequired'));
      return;
    }
    setSendError('');
    setSending(true);
    try {
      let imageUrl = null;
      if (selectedFile) {
        setUploading(true);
        const upRes = await uploadSupportImage(selectedFile, user);
        imageUrl = upRes.data.imageUrl;
        setUploading(false);
      }
      await sendSupportMessage({
        conversationId: activeConv.id,
        user,
        text: replyText.trim(),
        imageUrl,
      });
      setReplyText('');
      clearAttachment();
      await loadMessagesFor(activeConv.id, true);
    } catch (err) {
      setUploading(false);
      setSendError(err.status === 507 ? t('support.validation.quotaExceeded') : err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="wh-support-backdrop" role="dialog" aria-modal="true" aria-label={t('support.title')}>
      <div className="card wh-support-modal">
        <div className="wh-chat-header">
          <div>
            <strong>{t('support.title')}</strong>
            {view === 'chat' && activeConv && (
              <div className="small" style={{ opacity: 0.9 }}>
                {t(`support.subjects.${activeConv.subject}`)} · {t(`support.status.${activeConv.status}`)}
              </div>
            )}
          </div>
          <button type="button" className="wh-chat-close" aria-label="Close" onClick={onClose}>✕</button>
        </div>

        {!user ? (
          <div className="card-pad state">
            <p className="muted">{t('support.emptyConversations')}</p>
            <Link to="/login" className="btn btn-primary btn-sm" onClick={onClose}>{t('nav.signIn')}</Link>
          </div>
        ) : view === 'list' ? (
          <div className="card-pad stack" style={{ overflowY: 'auto', flex: 1 }}>
            <div className="row between">
              <h3 style={{ margin: 0 }}>{t('support.myConversations')}</h3>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setView('new')}>
                + {t('support.newRequest')}
              </button>
            </div>

            {loadingList ? (
              <p className="muted small">{t('support.loading')}</p>
            ) : listError ? (
              <div className="alert danger row between">
                <span>{listError}</span>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => loadConversations()}>{t('support.retry')}</button>
              </div>
            ) : conversations.length === 0 ? (
              <div className="state" style={{ padding: '24px 12px' }}>
                <p className="muted">{t('support.emptyConversations')}</p>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setView('new')}>
                  {t('support.newRequest')}
                </button>
              </div>
            ) : (
              <div className="stack" style={{ gap: 10 }}>
                {conversations.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="card card-pad"
                    style={{ textAlign: 'left', cursor: 'pointer', border: '1px solid var(--color-border)', padding: 14 }}
                    onClick={() => openChat(c)}
                  >
                    <div className="row between">
                      <strong>{t(`support.subjects.${c.subject}`)}</strong>
                      <div className="row" style={{ gap: 6 }}>
                        {c.unreadCount > 0 && <span className="badge primary">{c.unreadCount} {t('support.unread')}</span>}
                        <span className={`badge ${STATUS_BADGE[c.status] || ''}`}>{t(`support.status.${c.status}`)}</span>
                      </div>
                    </div>
                    <div className="small muted mono" style={{ marginTop: 4 }}>{c.id}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : view === 'new' ? (
          <form className="card-pad stack" onSubmit={handleCreateRequest} style={{ overflowY: 'auto', flex: 1 }}>
            <div className="row between">
              <h3 style={{ margin: 0 }}>{t('support.newRequest')}</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setView('list')}>{t('support.backToList')}</button>
            </div>

            <div className="field">
              <label htmlFor="sup-subj">{t('support.subject')}</label>
              <select id="sup-subj" className="input" value={subject} onChange={(e) => setSubject(e.target.value)}>
                {SUPPORT_SUBJECTS.map((s) => (
                  <option key={s} value={s}>{t(`support.subjects.${s}`)}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="sup-msg">{t('support.message')}</label>
              <textarea
                id="sup-msg"
                className="input"
                value={requestMsg}
                onChange={(e) => setRequestMsg(e.target.value)}
                placeholder={t('support.messagePlaceholder')}
              />
            </div>

            {formError && <div className="alert danger small">{formError}</div>}

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? t('support.submitting') : t('support.submitRequest')}
            </button>
          </form>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
            <div className="row between" style={{ padding: '8px 14px', borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface-alt)' }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setView('list')}>← {t('support.backToList')}</button>
              <span className={`badge ${STATUS_BADGE[activeConv?.status] || ''}`}>
                {t(`support.status.${activeConv?.status || 'Waiting'}`)}
              </span>
            </div>

            <div className="wh-chat-messages" style={{ flex: 1 }}>
              {loadingMsgs ? (
                <p className="muted small">{t('support.loadingMessages')}</p>
              ) : msgsError ? (
                <div className="alert danger row between">
                  <span>{msgsError}</span>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => loadMessagesFor(activeConv.id)}>{t('support.retry')}</button>
                </div>
              ) : messages.length === 0 ? (
                <p className="muted small">{t('support.emptyMessages')}</p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className={`wh-chat-bubble ${m.sender === 'user' ? 'user' : 'bot'}`}>
                    <div className="small" style={{ opacity: 0.75, marginBottom: 2, fontSize: 11 }}>
                      {m.sender === 'admin' ? t('nav.admin') : t('nav.myAccount')}
                    </div>
                    {m.text && <div style={{ whiteSpace: 'pre-line' }}>{m.text}</div>}
                    {m.imageUrl && (
                      <img src={m.imageUrl} alt="Support attachment" style={{ maxWidth: '100%', borderRadius: 10, marginTop: 6 }} />
                    )}
                  </div>
                ))
              )}
              <div ref={msgEndRef} />
            </div>

            {activeConv?.status === 'Closed' ? (
              <div className="card-pad small muted" style={{ borderTop: '1px solid var(--color-border)', textAlign: 'center' }}>
                {t('support.closedNotice')}
              </div>
            ) : (
              <form className="stack" style={{ padding: 10, borderTop: '1px solid var(--color-border)', background: 'var(--color-surface)' }} onSubmit={handleSendReply}>
                {sendError && (
                  <div className="alert danger small row between" style={{ padding: '6px 10px' }}>
                    <span>{sendError}</span>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleSendReply()}>{t('support.retry')}</button>
                  </div>
                )}
                {previewUrl && (
                  <div className="row between" style={{ background: 'var(--color-surface-alt)', padding: 8, borderRadius: 10 }}>
                    <img src={previewUrl} alt="Preview" style={{ height: 52, borderRadius: 6 }} />
                    <button type="button" className="btn btn-ghost btn-sm" onClick={clearAttachment}>{t('support.removePhoto')}</button>
                  </div>
                )}
                <div className="small muted" style={{ fontSize: 12 }}>
                  ⚠️ {t('support.securityWarning')}
                </div>
                <div className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                  />
                  <button type="button" className="btn btn-outline btn-sm" disabled={sending || uploading} onClick={() => fileInputRef.current?.click()}>
                    📷 {uploading ? t('support.uploading') : t('support.attachPhoto')}
                  </button>
                  <input
                    type="text"
                    className="input"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={t('support.replyPlaceholder')}
                  />
                  <button type="submit" className="btn btn-primary btn-sm" disabled={sending || uploading}>
                    {sending ? t('support.sending') : t('support.send')}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
