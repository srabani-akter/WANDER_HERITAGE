// =========================================================
// AdminSupportPanel — Admin "Support chats" tab
// View all conversations, filter by status/subject/user,
// sort newest/oldest, unread counts, reply, assign, close/reopen.
// =========================================================
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import {
  SUPPORT_SUBJECTS,
  SUPPORT_STATUSES,
  adminListConversations,
  listMessages,
  sendSupportMessage,
  markMessagesRead,
  assignConversation,
  closeConversation,
  reopenConversation,
  validateSupportImage,
  uploadSupportImage,
} from '../../services/supportService.js';

const STATUS_BADGE = { Waiting: 'warning', Active: 'success', Closed: '' };

export default function AdminSupportPanel() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [statusFilter, setStatusFilter] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [searchUser, setSearchUser] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');

  const [conversations, setConversations] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState(null);

  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [msgsError, setMsgsError] = useState(null);

  const [replyText, setReplyText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [sendError, setSendError] = useState('');
  const [sending, setSending] = useState(false);

  const msgEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const loadList = useCallback(async (silent = false) => {
    if (!silent) { setLoadingList(true); setListError(null); }
    try {
      const res = await adminListConversations(user, {
        status: statusFilter,
        subject: subjectFilter,
        searchUser,
        sort: sortOrder,
      });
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
  }, [user, statusFilter, subjectFilter, searchUser, sortOrder, activeConv]);

  const loadMessagesFor = useCallback(async (convId, silent = false) => {
    if (!convId) return;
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
    loadList();
  }, [statusFilter, subjectFilter, searchUser, sortOrder]);

  // Poll every 3.5s while Support chats tab is mounted
  useEffect(() => {
    const id = setInterval(() => {
      loadList(true);
      if (activeConv?.id) loadMessagesFor(activeConv.id, true);
    }, 3500);
    return () => clearInterval(id);
  }, [activeConv?.id, loadList, loadMessagesFor]);

  useEffect(() => {
    if (msgEndRef.current) msgEndRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const selectConversation = (conv) => {
    setActiveConv(conv);
    setSendError('');
    loadMessagesFor(conv.id);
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

  const handleReply = async (e) => {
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
        asAdmin: true,
      });
      setReplyText('');
      clearAttachment();
      await loadMessagesFor(activeConv.id, true);
      await loadList(true);
    } catch (err) {
      setUploading(false);
      setSendError(err.status === 507 ? t('support.validation.quotaExceeded') : err.message);
    } finally {
      setSending(false);
    }
  };

  const handleAssign = async () => {
    if (!activeConv) return;
    const res = await assignConversation(activeConv.id, user);
    setActiveConv(res.data);
    loadList(true);
  };

  const handleClose = async () => {
    if (!activeConv) return;
    const res = await closeConversation(activeConv.id, user);
    setActiveConv(res.data);
    loadList(true);
  };

  const handleReopen = async () => {
    if (!activeConv) return;
    const res = await reopenConversation(activeConv.id, user);
    setActiveConv(res.data);
    loadList(true);
  };

  return (
    <section className="card card-pad stack">
      <div className="row" style={{ gap: 10 }}>
        <input
          type="text"
          className="input"
          style={{ flex: '1 1 200px' }}
          placeholder={t('support.searchUser')}
          value={searchUser}
          onChange={(e) => setSearchUser(e.target.value)}
        />
        <select className="input" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">{t('support.filterStatus')}</option>
          {SUPPORT_STATUSES.map((s) => <option key={s} value={s}>{t(`support.status.${s}`)}</option>)}
        </select>
        <select className="input" style={{ width: 'auto' }} value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
          <option value="">{t('support.filterSubject')}</option>
          {SUPPORT_SUBJECTS.map((s) => <option key={s} value={s}>{t(`support.subjects.${s}`)}</option>)}
        </select>
        <select className="input" style={{ width: 'auto' }} value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
          <option value="newest">{t('support.sortNewest')}</option>
          <option value="oldest">{t('support.sortOldest')}</option>
        </select>
      </div>

      <div className="split" style={{ alignItems: 'stretch' }}>
        {/* Conversations List */}
        <div className="stack" style={{ gap: 8, maxHeight: 480, overflowY: 'auto' }}>
          {loadingList ? (
            <p className="muted small">{t('support.loading')}</p>
          ) : listError ? (
            <div className="alert danger row between">
              <span>{listError}</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => loadList()}>{t('support.retry')}</button>
            </div>
          ) : conversations.length === 0 ? (
            <p className="muted small">{t('support.emptyConversations')}</p>
          ) : (
            conversations.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => selectConversation(c)}
                className="card card-pad"
                style={{
                  textAlign: 'left',
                  padding: 12,
                  cursor: 'pointer',
                  border: `1.5px solid ${activeConv?.id === c.id ? 'var(--color-primary)' : 'var(--color-border)'}`,
                  background: activeConv?.id === c.id ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                }}
              >
                <div className="row between">
                  <strong>{c.userEmail}</strong>
                  <div className="row" style={{ gap: 6 }}>
                    {c.unreadCount > 0 && <span className="badge primary">{c.unreadCount} {t('support.unread')}</span>}
                    <span className={`badge ${STATUS_BADGE[c.status] || ''}`}>{t(`support.status.${c.status}`)}</span>
                  </div>
                </div>
                <div className="small muted" style={{ marginTop: 4 }}>
                  {t(`support.subjects.${c.subject}`)} · {c.assignedTo ? `${t('support.assignedTo')}: ${c.assignedTo}` : t('support.unassigned')}
                </div>
              </button>
            ))
          )}
        </div>

        {/* Active Conversation Thread */}
        <div className="card" style={{ border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', minHeight: 420, maxHeight: 480 }}>
          {!activeConv ? (
            <div className="state" style={{ margin: 'auto' }}>
              <p className="muted small">{t('support.emptyMessages')}</p>
            </div>
          ) : (
            <>
              <div className="row between" style={{ padding: '10px 14px', borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface-alt)' }}>
                <div>
                  <strong>{activeConv.userEmail}</strong>
                  <div className="small muted">{t(`support.subjects.${activeConv.subject}`)} · {t(`support.status.${activeConv.status}`)}</div>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={handleAssign}>{t('support.assignToMe')}</button>
                  {activeConv.status === 'Closed' ? (
                    <button type="button" className="btn btn-primary btn-sm" onClick={handleReopen}>{t('support.reopenChat')}</button>
                  ) : (
                    <button type="button" className="btn btn-danger btn-sm" onClick={handleClose}>{t('support.closeChat')}</button>
                  )}
                </div>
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
                    <div key={m.id} className={`wh-chat-bubble ${m.sender === 'admin' ? 'user' : 'bot'}`}>
                      <div className="small" style={{ opacity: 0.75, marginBottom: 2, fontSize: 11 }}>
                        {m.sender === 'admin' ? t('nav.admin') : activeConv.userEmail}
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

              {activeConv.status === 'Closed' ? (
                <div className="card-pad small muted" style={{ borderTop: '1px solid var(--color-border)', textAlign: 'center' }}>
                  {t('support.closedNotice')}
                </div>
              ) : (
                <form className="stack" style={{ padding: 10, borderTop: '1px solid var(--color-border)', background: 'var(--color-surface)' }} onSubmit={handleReply}>
                  {sendError && (
                    <div className="alert danger small row between" style={{ padding: '6px 10px' }}>
                      <span>{sendError}</span>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleReply()}>{t('support.retry')}</button>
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
            </>
          )}
        </div>
      </div>
    </section>
  );
}
