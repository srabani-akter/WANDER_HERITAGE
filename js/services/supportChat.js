/**
 * Wander & Heritage — Mock-First Live Support Chat Service
 * Stores conversations and messages in localStorage with strict user ownership isolation.
 */

const CONVS_KEY = 'wh_support_conversations';
const MSGS_KEY = 'wh_support_messages';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function nowIso() {
  return new Date().toISOString();
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function seedIfEmpty() {
  if (localStorage.getItem(CONVS_KEY) && localStorage.getItem(MSGS_KEY)) return;

  const t1 = new Date(Date.now() - 3600 * 1000 * 5).toISOString();
  const t2 = new Date(Date.now() - 3600 * 1000 * 2).toISOString();

  const seedConvs = [
    {
      id: 'sup-demo-1',
      userId: 'usr-traveler-01',
      userName: 'Anika Rahman',
      userEmail: 'traveler@heritage.bd',
      subject: 'Hotel check-in confirmation for Ahsan Manzil trip',
      status: 'open',
      assignedAdmin: 'Heritage Desk',
      unreadByAdmin: 1,
      unreadByUser: 0,
      createdAt: t1,
      updatedAt: t2
    },
    {
      id: 'sup-demo-2',
      userId: 'usr-researcher-01',
      userName: 'Dr. Mahmudul Karim',
      userEmail: 'researcher@heritage.bd',
      subject: 'Paharpur field survey permit inquiry',
      status: 'pending',
      assignedAdmin: 'Tariq Hasan (Admin)',
      unreadByAdmin: 0,
      unreadByUser: 1,
      createdAt: t1,
      updatedAt: t1
    }
  ];

  const seedMsgs = [
    {
      id: 'msg-seed-1',
      conversationId: 'sup-demo-1',
      senderRole: 'user',
      senderId: 'usr-traveler-01',
      senderName: 'Anika Rahman',
      text: 'Hello, I submitted a stay request near Old Dhaka and would like to confirm check-in hours.',
      attachment: null,
      createdAt: t1
    },
    {
      id: 'msg-seed-2',
      conversationId: 'sup-demo-2',
      senderRole: 'user',
      senderId: 'usr-researcher-01',
      senderName: 'Dr. Mahmudul Karim',
      text: 'Could you share the guidelines for uploading archival site notes?',
      attachment: null,
      createdAt: t1
    },
    {
      id: 'msg-seed-3',
      conversationId: 'sup-demo-2',
      senderRole: 'admin',
      senderId: 'usr-admin-01',
      senderName: 'Tariq Hasan (Admin)',
      text: 'Yes! You can submit archival notes via the Preservation tab. Our team reviews entries within 24 hours.',
      attachment: null,
      createdAt: t2
    }
  ];

  localStorage.setItem(CONVS_KEY, JSON.stringify(seedConvs));
  localStorage.setItem(MSGS_KEY, JSON.stringify(seedMsgs));
}

function readConvs() {
  seedIfEmpty();
  try {
    return JSON.parse(localStorage.getItem(CONVS_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeConvs(list) {
  localStorage.setItem(CONVS_KEY, JSON.stringify(list));
}

function readMsgs() {
  seedIfEmpty();
  try {
    return JSON.parse(localStorage.getItem(MSGS_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeMsgs(list) {
  localStorage.setItem(MSGS_KEY, JSON.stringify(list));
}

function canAccessConversation(conv, user) {
  if (!conv || !user) return false;
  if (user.role === 'admin') return true;
  return conv.userId === user.id || (user.email && conv.userEmail === user.email);
}

export function validateSupportImageFile(file, lang = 'en') {
  if (!file) return { valid: true, error: null };
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: lang === 'bn'
        ? 'শুধুমাত্র JPG, PNG বা WebP ছবি আপলোড করা যাবে।'
        : 'Only JPG, PNG, or WebP images are allowed.'
    };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      error: lang === 'bn'
        ? 'ছবির আকার সর্বোচ্চ ৫ মেগাবাইট (5 MB) হতে পারবে।'
        : 'Image size must be 5 MB or smaller.'
    };
  }
  return { valid: true, error: null };
}

export function listSupportConversations(user, { statusFilter = 'all', query = '' } = {}) {
  if (!user) return { success: false, error: 'Authentication required', data: [] };
  const q = String(query || '').trim().toLowerCase();
  const list = readConvs()
    .filter((c) => canAccessConversation(c, user))
    .filter((c) => statusFilter === 'all' || c.status === statusFilter)
    .filter((c) => !q || c.subject.toLowerCase().includes(q) || c.userName.toLowerCase().includes(q) || c.userEmail.toLowerCase().includes(q))
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  return { success: true, data: list, meta: { mode: 'mock', total: list.length } };
}

export function getSupportThread(conversationId, user) {
  const conv = readConvs().find((c) => c.id === conversationId);
  if (!conv) return { success: false, error: 'Conversation not found' };
  if (!canAccessConversation(conv, user)) {
    return { success: false, error: 'Unauthorized: you can only view your own support chats.' };
  }
  const messages = readMsgs()
    .filter((m) => m.conversationId === conversationId)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  return { success: true, data: { conversation: conv, messages }, meta: { mode: 'mock' } };
}

export function createSupportConversation(user, { subject, message, attachment = null }) {
  if (!user) return { success: false, error: 'Authentication required' };
  const cleanSubject = String(subject || '').trim();
  const cleanText = String(message || '').trim();
  if (!cleanSubject || (!cleanText && !attachment)) {
    return { success: false, error: 'Subject and message (or image) are required.' };
  }

  const ts = nowIso();
  const conv = {
    id: makeId('sup'),
    userId: user.id || user.email,
    userName: user.name || 'Traveler',
    userEmail: user.email || '',
    subject: cleanSubject.slice(0, 140),
    status: 'open',
    assignedAdmin: null,
    unreadByAdmin: 1,
    unreadByUser: 0,
    createdAt: ts,
    updatedAt: ts
  };

  const msg = {
    id: makeId('msg'),
    conversationId: conv.id,
    senderRole: 'user',
    senderId: user.id || user.email,
    senderName: user.name || 'Traveler',
    text: cleanText,
    attachment,
    createdAt: ts
  };

  const convs = readConvs();
  convs.unshift(conv);
  writeConvs(convs);

  const msgs = readMsgs();
  msgs.push(msg);
  writeMsgs(msgs);

  window.dispatchEvent(new CustomEvent('wh:supportchange'));
  return { success: true, data: { conversation: conv, message: msg }, meta: { mode: 'mock' } };
}

export function sendSupportMessage(conversationId, user, { text = '', attachment = null }) {
  const convs = readConvs();
  const idx = convs.findIndex((c) => c.id === conversationId);
  if (idx === -1) return { success: false, error: 'Conversation not found' };

  const conv = convs[idx];
  if (!canAccessConversation(conv, user)) {
    return { success: false, error: 'Unauthorized: you cannot post to another user’s conversation.' };
  }

  const cleanText = String(text || '').trim();
  if (!cleanText && !attachment) {
    return { success: false, error: 'Please enter a message or attach an image.' };
  }

  const isAdmin = user.role === 'admin';
  const ts = nowIso();
  const msg = {
    id: makeId('msg'),
    conversationId,
    senderRole: isAdmin ? 'admin' : 'user',
    senderId: user.id || user.email,
    senderName: user.name || (isAdmin ? 'Admin' : 'Traveler'),
    text: cleanText,
    attachment,
    createdAt: ts
  };

  convs[idx] = {
    ...conv,
    status: conv.status === 'closed' ? 'open' : conv.status,
    updatedAt: ts,
    unreadByAdmin: isAdmin ? 0 : (conv.unreadByAdmin || 0) + 1,
    unreadByUser: isAdmin ? (conv.unreadByUser || 0) + 1 : 0
  };
  writeConvs(convs);

  const msgs = readMsgs();
  msgs.push(msg);
  writeMsgs(msgs);

  window.dispatchEvent(new CustomEvent('wh:supportchange'));
  return { success: true, data: msg, meta: { mode: 'mock' } };
}

export function markSupportRead(conversationId, user) {
  const convs = readConvs();
  const idx = convs.findIndex((c) => c.id === conversationId);
  if (idx === -1 || !canAccessConversation(convs[idx], user)) return;
  if (user.role === 'admin') {
    convs[idx].unreadByAdmin = 0;
  } else {
    convs[idx].unreadByUser = 0;
  }
  writeConvs(convs);
}

export function updateSupportConversation(conversationId, user, patch = {}) {
  const convs = readConvs();
  const idx = convs.findIndex((c) => c.id === conversationId);
  if (idx === -1) return { success: false, error: 'Conversation not found' };
  const conv = convs[idx];
  if (!canAccessConversation(conv, user)) {
    return { success: false, error: 'Unauthorized' };
  }

  const next = { ...conv, updatedAt: nowIso() };
  if (patch.status && ['open', 'pending', 'closed'].includes(patch.status)) {
    next.status = patch.status;
  }
  if (Object.prototype.hasOwnProperty.call(patch, 'assignedAdmin') && user.role === 'admin') {
    next.assignedAdmin = patch.assignedAdmin || null;
  }
  convs[idx] = next;
  writeConvs(convs);
  window.dispatchEvent(new CustomEvent('wh:supportchange'));
  return { success: true, data: next, meta: { mode: 'mock' } };
}

export function getTotalUnreadSupportCount(user) {
  if (!user) return 0;
  const list = readConvs().filter((c) => canAccessConversation(c, user));
  if (user.role === 'admin') {
    return list.reduce((sum, c) => sum + (c.unreadByAdmin || 0), 0);
  }
  return list.reduce((sum, c) => sum + (c.unreadByUser || 0), 0);
}
