/**
 * Wander & Heritage — Live Support Chat Modal ("Talk to an admin")
 * Accessible from the AI Chatbot and the Dashboard.
 */

import { getCurrentUser } from '../services/auth.js';
import { getLanguage } from '../services/i18n.js';
import {
  listSupportConversations,
  getSupportThread,
  createSupportConversation,
  sendSupportMessage,
  markSupportRead,
  validateSupportImageFile
} from '../services/supportChat.js';

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });
}

export function openSupportModal(initialSubject = '') {
  const existing = document.getElementById('whSupportModalBackdrop');
  if (existing) existing.remove();

  const lang = getLanguage();
  const user = getCurrentUser();
  const isBn = lang === 'bn';

  const labels = {
    title: isBn ? 'লাইভ সাপোর্ট — অ্যাডমিনের সাথে কথা বলুন' : 'Live Support — Talk to an Admin',
    warning: isBn
      ? 'সতর্কতা: সাপোর্ট চ্যাটে কখনো পাসওয়ার্ড, এনআইডি, ব্যাংক/কার্ড নম্বর বা সংবেদনশীল ব্যক্তিগত নথি শেয়ার করবেন না।'
      : 'Security notice: Never share passwords, NID, bank/card numbers, or sensitive personal documents in support chat.',
    newChat: isBn ? 'নতুন সাপোর্ট চ্যাট' : 'New Support Chat',
    subjectPh: isBn ? 'বিষয় লিখুন (যেমন: বুকিং সাহায্য)' : 'Subject (e.g. Booking help)',
    msgPh: isBn ? 'আপনার বার্তা লিখুন...' : 'Write your message...',
    attach: isBn ? 'ছবি যোগ করুন (JPG/PNG/WebP, সর্বোচ্চ 5 MB)' : 'Attach photo (JPG/PNG/WebP, max 5 MB)',
    send: isBn ? 'পাঠান' : 'Send',
    start: isBn ? 'চ্যাট শুরু করুন' : 'Start Chat',
    back: isBn ? 'সকল চ্যাট' : 'All Chats',
    empty: isBn ? 'এখনো কোনো সাপোর্ট চ্যাট নেই।' : 'No support chats yet.'
  };

  let activeConvId = null;
  let pendingAttachment = null;

  const backdrop = document.createElement('div');
  backdrop.id = 'whSupportModalBackdrop';
  backdrop.className = 'modal-backdrop open';
  backdrop.style.zIndex = '2200';
  backdrop.innerHTML = `
    <div class="modal-card" style="max-width:600px; width:calc(100vw - 32px); max-height:85vh; display:flex; flex-direction:column;">
      <div class="modal-header">
        <h3 style="margin:0; font-size:1.15rem;">${esc(labels.title)}</h3>
        <button id="whSupCloseBtn" type="button" class="btn btn-ghost btn-sm" aria-label="Close">&times;</button>
      </div>
      <div style="padding:10px 20px; background:var(--color-warning-soft); color:var(--color-warning); font-size:0.82rem; font-weight:600; border-bottom:1px solid var(--color-border);">
        ⚠️ ${esc(labels.warning)}
      </div>
      <div id="whSupBody" class="modal-body" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:12px;"></div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const bodyEl = backdrop.querySelector('#whSupBody');
  backdrop.querySelector('#whSupCloseBtn').addEventListener('click', () => backdrop.remove());
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.remove(); });

  const renderView = () => {
    const convRes = listSupportConversations(user);
    const convs = convRes.success ? convRes.data : [];

    if (!activeConvId && !initialSubject && convs.length > 0) {
      // Show list + button to start new chat
      bodyEl.innerHTML = `
        <div class="row between">
          <strong class="small muted">${isBn ? 'আপনার সাপোর্ট চ্যাটসমূহ' : 'Your Support Conversations'} (${convs.length})</strong>
          <button id="whSupNewBtn" type="button" class="btn btn-primary btn-sm">+ ${esc(labels.newChat)}</button>
        </div>
        <div class="stack" style="gap:8px;">
          ${convs.map((c) => `
            <button type="button" class="card card-pad" data-open-conv="${esc(c.id)}" style="text-align:left; cursor:pointer; width:100%; border:1px solid var(--color-border);">
              <div class="row between">
                <strong>${esc(c.subject)}</strong>
                <span class="badge ${c.status === 'closed' ? 'badge-danger' : 'badge-verified'}">${esc(c.status)}</span>
              </div>
              <div class="small muted" style="margin-top:4px;">${new Date(c.updatedAt).toLocaleString()}</div>
            </button>
          `).join('')}
        </div>
      `;
      bodyEl.querySelector('#whSupNewBtn').addEventListener('click', () => {
        activeConvId = '__new__';
        renderView();
      });
      bodyEl.querySelectorAll('[data-open-conv]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeConvId = btn.getAttribute('data-open-conv');
          markSupportRead(activeConvId, user);
          renderView();
        });
      });
      return;
    }

    if (activeConvId === '__new__' || convs.length === 0 || (initialSubject && !activeConvId)) {
      bodyEl.innerHTML = `
        ${convs.length > 0 ? `<button id="whSupBackBtn" type="button" class="btn btn-ghost btn-sm" style="align-self:flex-start;">&larr; ${esc(labels.back)}</button>` : ''}
        <form id="whSupNewForm" class="stack" style="gap:10px;">
          <input id="whSupSubject" class="input" type="text" value="${esc(initialSubject)}" placeholder="${esc(labels.subjectPh)}" required />
          <textarea id="whSupFirstMsg" class="input" rows="3" placeholder="${esc(labels.msgPh)}" required></textarea>
          <label class="small muted" style="cursor:pointer;">
            📎 ${esc(labels.attach)}
            <input id="whSupFile" type="file" accept="image/jpeg,image/png,image/webp" style="display:block; margin-top:4px;" />
          </label>
          <div id="whSupErr" class="small" style="color:var(--color-danger); display:none;"></div>
          <button type="submit" class="btn btn-primary">${esc(labels.start)}</button>
        </form>
      `;
      const backBtn = bodyEl.querySelector('#whSupBackBtn');
      if (backBtn) backBtn.addEventListener('click', () => { activeConvId = null; initialSubject = ''; renderView(); });

      const fileInput = bodyEl.querySelector('#whSupFile');
      const errEl = bodyEl.querySelector('#whSupErr');
      fileInput.addEventListener('change', async () => {
        const f = fileInput.files[0];
        const check = validateSupportImageFile(f, lang);
        if (!check.valid) {
          errEl.textContent = check.error;
          errEl.style.display = 'block';
          fileInput.value = '';
          pendingAttachment = null;
          return;
        }
        errEl.style.display = 'none';
        if (f) {
          const dataUrl = await readFileAsDataUrl(f);
          pendingAttachment = { name: f.name, type: f.type, size: f.size, dataUrl };
        }
      });

      bodyEl.querySelector('#whSupNewForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const subj = bodyEl.querySelector('#whSupSubject').value;
        const msg = bodyEl.querySelector('#whSupFirstMsg').value;
        const res = createSupportConversation(user, { subject: subj, message: msg, attachment: pendingAttachment });
        if (!res.success) {
          errEl.textContent = res.error;
          errEl.style.display = 'block';
          return;
        }
        pendingAttachment = null;
        initialSubject = '';
        activeConvId = res.data.conversation.id;
        renderView();
      });
      return;
    }

    // Active thread view
    const threadRes = getSupportThread(activeConvId, user);
    if (!threadRes.success) {
      bodyEl.innerHTML = `<div class="small" style="color:var(--color-danger);">${esc(threadRes.error)}</div>`;
      return;
    }
    const { conversation, messages } = threadRes.data;
    bodyEl.innerHTML = `
      <div class="row between">
        <button id="whSupBackBtn" type="button" class="btn btn-ghost btn-sm">&larr; ${esc(labels.back)}</button>
        <span class="badge ${conversation.status === 'closed' ? 'badge-danger' : 'badge-verified'}">${esc(conversation.status)}</span>
      </div>
      <div><strong>${esc(conversation.subject)}</strong></div>
      <div id="whSupMsgs" style="display:flex; flex-direction:column; gap:10px; max-height:280px; overflow-y:auto; padding:10px; background:var(--color-surface-alt); border-radius:var(--radius-md); border:1px solid var(--color-border);">
        ${messages.map((m) => `
          <div style="align-self:${m.senderRole === 'user' ? 'flex-end' : 'flex-start'}; max-width:82%; padding:10px 12px; border-radius:14px; background:${m.senderRole === 'user' ? 'var(--color-primary)' : 'var(--color-surface)'}; color:${m.senderRole === 'user' ? '#FFFFFF' : 'var(--color-text)'}; border:1px solid var(--color-border);">
            <div class="small" style="font-weight:700; opacity:0.85; margin-bottom:2px;">${esc(m.senderName)}</div>
            ${m.text ? `<div>${esc(m.text)}</div>` : ''}
            ${m.attachment?.dataUrl ? `<img src="${m.attachment.dataUrl}" alt="${esc(m.attachment.name || 'Attachment')}" style="max-width:220px; border-radius:8px; margin-top:6px;">` : ''}
          </div>
        `).join('')}
      </div>
      <form id="whSupReplyForm" class="stack" style="gap:8px;">
        <div class="row" style="gap:8px; flex-wrap:nowrap;">
          <input id="whSupReplyInput" class="input" type="text" placeholder="${esc(labels.msgPh)}" />
          <button type="submit" class="btn btn-primary btn-sm" style="min-height:44px;">${esc(labels.send)}</button>
        </div>
        <input id="whSupReplyFile" type="file" accept="image/jpeg,image/png,image/webp" class="small" />
        <div id="whSupReplyErr" class="small" style="color:var(--color-danger); display:none;"></div>
      </form>
    `;

    bodyEl.querySelector('#whSupBackBtn').addEventListener('click', () => { activeConvId = null; renderView(); });
    const msgsBox = bodyEl.querySelector('#whSupMsgs');
    msgsBox.scrollTop = msgsBox.scrollHeight;

    const rFile = bodyEl.querySelector('#whSupReplyFile');
    const rErr = bodyEl.querySelector('#whSupReplyErr');
    rFile.addEventListener('change', async () => {
      const f = rFile.files[0];
      const check = validateSupportImageFile(f, lang);
      if (!check.valid) {
        rErr.textContent = check.error;
        rErr.style.display = 'block';
        rFile.value = '';
        pendingAttachment = null;
        return;
      }
      rErr.style.display = 'none';
      if (f) {
        const dataUrl = await readFileAsDataUrl(f);
        pendingAttachment = { name: f.name, type: f.type, size: f.size, dataUrl };
      }
    });

    bodyEl.querySelector('#whSupReplyForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const text = bodyEl.querySelector('#whSupReplyInput').value;
      const res = sendSupportMessage(activeConvId, user, { text, attachment: pendingAttachment });
      if (!res.success) {
        rErr.textContent = res.error;
        rErr.style.display = 'block';
        return;
      }
      pendingAttachment = null;
      renderView();
    });
  };

  renderView();
}
