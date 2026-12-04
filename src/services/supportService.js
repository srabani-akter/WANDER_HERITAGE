// =========================================================
// supportService — User <-> Admin Live Support Chat
// Mock-first (USE_MOCKS in src/config.js), preserving
// { success, data, meta } envelope and strict ownership/role checks.
// =========================================================
import { USE_MOCKS, request, mockResponse, mockError } from './api.js';
import { readJSON, writeJSON, makeId } from '../utils/storage.js';

const CONV_KEY = 'wh_support_conversations';
const MSG_KEY = 'wh_support_messages';

export const SUPPORT_SUBJECTS = ['Booking', 'Guide', 'Correction', 'Other'];
export const SUPPORT_STATUSES = ['Waiting', 'Active', 'Closed'];
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export function safeUploadFileName(originalName = 'image.jpg') {
  const extMatch = String(originalName).toLowerCase().match(/\.(jpg|jpeg|png|webp)$/);
  const ext = extMatch ? extMatch[1] : 'jpg';
  const base = String(originalName)
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'attachment';
  return `${Date.now()}-${base}.${ext}`;
}

export function validateSupportImage(file) {
  if (!file) return { valid: false, code: 'NO_FILE' };
  const nameOk = /\.(jpg|jpeg|png|webp)$/i.test(file.name || '');
  const typeOk = ALLOWED_IMAGE_TYPES.includes(file.type);
  if (!typeOk && !nameOk) {
    return { valid: false, code: 'INVALID_TYPE' };
  }
  if (typeof file.size === 'number' && file.size > MAX_IMAGE_BYTES) {
    return { valid: false, code: 'TOO_LARGE' };
  }
  return { valid: true, safeName: safeUploadFileName(file.name) };
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadSupportImage(file, user) {
  if (!user?.email) return mockError('Sign in required.', 401);
  const check = validateSupportImage(file);
  if (!check.valid) {
    return mockError(check.code, 400);
  }

  if (!USE_MOCKS) {
    const formData = new FormData();
    formData.append('file', file, check.safeName);
    const res = await request('post', '/uploads', { body: formData });
    return res;
  }

  const dataUrl = await readFileAsDataUrl(file);
  return mockResponse({
    imageUrl: dataUrl,
    safeFilename: check.safeName,
    storage: 'localStorage-base64',
  });
}

function readConvs() { return readJSON(CONV_KEY, []); }
function writeConvs(list) { writeJSON(CONV_KEY, list); }
function readMsgs() { return readJSON(MSG_KEY, []); }
function writeMsgs(list) { writeJSON(MSG_KEY, list); }

function isAdmin(user) {
  return Boolean(user && user.role === 'admin');
}

function canAccessConversation(conv, user) {
  if (!conv || !user?.email) return false;
  if (isAdmin(user)) return true;
  return conv.userEmail === user.email.toLowerCase();
}

export async function createConversation({ user, subject, message }) {
  if (!user?.email) return mockError('Sign in required to start a support conversation.', 401);
  const cleanSubject = SUPPORT_SUBJECTS.includes(subject) ? subject : 'Other';
  const cleanText = String(message || '').trim();
  if (!cleanText) return mockError('Message is required.', 400);

  if (!USE_MOCKS) {
    return request('post', '/support/conversations', { body: { subject: cleanSubject, message: cleanText } });
  }

  const now = new Date().toISOString();
  const conv = {
    id: makeId('sup'),
    userEmail: user.email.toLowerCase(),
    subject: cleanSubject,
    status: 'Waiting',
    createdAt: now,
    assignedTo: null,
  };
  const msg = {
    id: makeId('msg'),
    conversationId: conv.id,
    sender: 'user',
    text: cleanText,
    imageUrl: null,
    createdAt: now,
    read: false,
  };

  const convs = readConvs();
  convs.unshift(conv);
  writeConvs(convs);

  const msgs = readMsgs();
  msgs.push(msg);
  writeMsgs(msgs);

  return mockResponse({ conversation: conv, message: msg });
}

export async function listMyConversations(user) {
  if (!user?.email) return mockError('Sign in required.', 401);
  if (!USE_MOCKS) return request('get', '/support/conversations/mine');

  const email = user.email.toLowerCase();
  const msgs = readMsgs();
  const rows = readConvs()
    .filter((c) => c.userEmail === email)
    .map((c) => ({
      ...c,
      unreadCount: msgs.filter((m) => m.conversationId === c.id && m.sender === 'admin' && !m.read).length,
    }));

  return mockResponse(rows, { total: rows.length });
}

export async function getConversation(conversationId, user) {
  if (!user?.email) return mockError('Sign in required.', 401);
  if (!USE_MOCKS) return request('get', `/support/conversations/${conversationId}`);

  const conv = readConvs().find((c) => c.id === conversationId);
  if (!conv) return mockError('Conversation not found.', 404);
  if (!canAccessConversation(conv, user)) return mockError('Forbidden: you cannot access another user conversation.', 403);

  return mockResponse(conv);
}

export async function listMessages(conversationId, user) {
  if (!user?.email) return mockError('Sign in required.', 401);
  if (!USE_MOCKS) return request('get', `/support/conversations/${conversationId}/messages`);

  const conv = readConvs().find((c) => c.id === conversationId);
  if (!conv) return mockError('Conversation not found.', 404);
  if (!canAccessConversation(conv, user)) return mockError('Forbidden: you cannot read another user messages.', 403);

  const rows = readMsgs().filter((m) => m.conversationId === conversationId);
  return mockResponse(rows, { total: rows.length });
}

export async function sendSupportMessage({ conversationId, user, text = '', imageUrl = null, asAdmin = false }) {
  if (!user?.email) return mockError('Sign in required.', 401);
  const cleanText = String(text || '').trim();
  if (!cleanText && !imageUrl) return mockError('Message text or image is required.', 400);

  // Enforce sender identity strictly — never let a normal user send as 'admin'
  if (asAdmin && !isAdmin(user)) {
    return mockError('Forbidden: only administrators can send admin replies.', 403);
  }
  const sender = (asAdmin && isAdmin(user)) ? 'admin' : 'user';

  if (!USE_MOCKS) {
    return request('post', `/support/conversations/${conversationId}/messages`, {
      body: { text: cleanText, imageUrl, sender },
    });
  }

  const convs = readConvs();
  const idx = convs.findIndex((c) => c.id === conversationId);
  if (idx === -1) return mockError('Conversation not found.', 404);
  const conv = convs[idx];

  if (!canAccessConversation(conv, user)) {
    return mockError('Forbidden: cannot send messages to another user conversation.', 403);
  }
  if (conv.status === 'Closed') {
    return mockError('This conversation is closed.', 400);
  }

  const msg = {
    id: makeId('msg'),
    conversationId,
    sender,
    text: cleanText,
    imageUrl: imageUrl || null,
    createdAt: new Date().toISOString(),
    read: false,
  };

  const msgs = readMsgs();
  msgs.push(msg);
  try {
    writeJSON(MSG_KEY, msgs);
    // Verify write succeeded if large base64 attachment was included
    const verify = localStorage.getItem(MSG_KEY);
    if (!verify || !verify.includes(msg.id)) {
      throw new Error('QUOTA_EXCEEDED');
    }
  } catch {
    return mockError('Storage quota exceeded while saving attachment.', 507);
  }

  // Move Waiting -> Active when admin replies
  if (sender === 'admin' && conv.status === 'Waiting') {
    convs[idx] = { ...conv, status: 'Active', assignedTo: conv.assignedTo || user.email.toLowerCase() };
    writeConvs(convs);
  }

  return mockResponse(msg);
}

export async function markMessagesRead(conversationId, user) {
  if (!user?.email) return mockError('Sign in required.', 401);
  if (!USE_MOCKS) return request('post', `/support/conversations/${conversationId}/read`);

  const conv = readConvs().find((c) => c.id === conversationId);
  if (!conv) return mockError('Conversation not found.', 404);
  if (!canAccessConversation(conv, user)) return mockError('Forbidden.', 403);

  const targetSender = isAdmin(user) ? 'user' : 'admin';
  const msgs = readMsgs().map((m) =>
    m.conversationId === conversationId && m.sender === targetSender ? { ...m, read: true } : m
  );
  writeMsgs(msgs);
  return mockResponse({ updated: true });
}

// ---------- Admin Operations ----------
export async function adminListConversations(user, filters = {}) {
  if (!isAdmin(user)) return mockError('Forbidden: administrator access required.', 403);
  if (!USE_MOCKS) return request('get', '/admin/support/conversations', { params: filters });

  const { status = '', subject = '', searchUser = '', sort = 'newest' } = filters;
  const needle = searchUser.trim().toLowerCase();
  const msgs = readMsgs();

  let rows = readConvs()
    .filter((c) => {
      if (status && c.status !== status) return false;
      if (subject && c.subject !== subject) return false;
      if (needle && !c.userEmail.includes(needle)) return false;
      return true;
    })
    .map((c) => ({
      ...c,
      unreadCount: msgs.filter((m) => m.conversationId === c.id && m.sender === 'user' && !m.read).length,
    }));

  rows.sort((a, b) => (sort === 'oldest' ? a.createdAt.localeCompare(b.createdAt) : b.createdAt.localeCompare(a.createdAt)));
  return mockResponse(rows, { total: rows.length });
}

export async function assignConversation(conversationId, user) {
  if (!isAdmin(user)) return mockError('Forbidden: administrator access required.', 403);
  if (!USE_MOCKS) return request('patch', `/admin/support/conversations/${conversationId}/assign`);

  const convs = readConvs();
  const idx = convs.findIndex((c) => c.id === conversationId);
  if (idx === -1) return mockError('Conversation not found.', 404);
  convs[idx] = {
    ...convs[idx],
    assignedTo: user.email.toLowerCase(),
    status: convs[idx].status === 'Waiting' ? 'Active' : convs[idx].status,
  };
  writeConvs(convs);
  return mockResponse(convs[idx]);
}

export async function closeConversation(conversationId, user) {
  if (!isAdmin(user)) return mockError('Forbidden: administrator access required.', 403);
  if (!USE_MOCKS) return request('patch', `/admin/support/conversations/${conversationId}/close`);

  const convs = readConvs();
  const idx = convs.findIndex((c) => c.id === conversationId);
  if (idx === -1) return mockError('Conversation not found.', 404);
  convs[idx] = { ...convs[idx], status: 'Closed' };
  writeConvs(convs);
  return mockResponse(convs[idx]);
}

export async function reopenConversation(conversationId, user) {
  if (!isAdmin(user)) return mockError('Forbidden: administrator access required.', 403);
  if (!USE_MOCKS) return request('patch', `/admin/support/conversations/${conversationId}/reopen`);

  const convs = readConvs();
  const idx = convs.findIndex((c) => c.id === conversationId);
  if (idx === -1) return mockError('Conversation not found.', 404);
  convs[idx] = { ...convs[idx], status: 'Active' };
  writeConvs(convs);
  return mockResponse(convs[idx]);
}
