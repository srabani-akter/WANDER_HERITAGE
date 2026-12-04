/**
 * Wander & Heritage — Authentication & User Role Management
 * Supports all four mandatory roles:
 * 1. Registered Traveler
 * 2. Verified Researcher
 * 3. Verified Local Guide
 * 4. Platform Administrator
 *
 * NOTE: Production environments require backend session tokens (OAuth2/JWT) and secure HTTP-only cookies.
 * This client layer provides structured role-based authorization and session state management.
 */

export const USER_ROLES = {
  traveler: {
    key: 'traveler',
    title: 'Registered Traveler',
    badge: 'Traveler',
    badgeClass: 'badge-traveler',
    description: 'Explore destinations, book stays & guides, save wishlists, build itineraries, and submit trip reviews.',
    dashboardUrl: 'dashboard.html?tab=traveler'
  },
  researcher: {
    key: 'researcher',
    title: 'Verified Researcher',
    badge: 'Verified Researcher',
    badgeClass: 'badge-researcher',
    description: 'Submit archaeological field studies, heritage conservation audits, verify historical data, and monitor structural preservation.',
    dashboardUrl: 'dashboard.html?tab=researcher'
  },
  guide: {
    key: 'guide',
    title: 'Verified Local Guide',
    badge: 'Local Guide',
    badgeClass: 'badge-guide',
    description: 'Manage booking requests, set service availability, update tour profiles, and communicate with travelers.',
    dashboardUrl: 'dashboard.html?tab=guide'
  },
  admin: {
    key: 'admin',
    title: 'Platform Administrator',
    badge: 'Administrator',
    badgeClass: 'badge-admin',
    description: 'Oversee destination records, verify researchers & guides, moderate community submissions, and review platform metrics.',
    dashboardUrl: 'dashboard.html?tab=admin'
  }
};

export const DEMO_ACCOUNTS = [
  {
    name: 'Khaled Traveler',
    email: 'traveler@wanderheritage.bd',
    role: 'traveler',
    phone: '+880 1712 345678',
    avatar: null,
    institution: 'Independent Traveler',
    joinedDate: 'January 2026'
  },
  {
    name: 'Dr. Afsana Parveen',
    email: 'researcher@wanderheritage.bd',
    role: 'researcher',
    phone: '+880 1913 223344',
    avatar: null,
    institution: 'Department of Archaeology, University of Dhaka',
    verifiedSince: 'March 2025',
    joinedDate: 'March 2025'
  },
  {
    name: 'Rahim Ahmed',
    email: 'guide@wanderheritage.bd',
    role: 'guide',
    phone: '+880 1812 345678',
    avatar: null,
    institution: 'Sajek Hill Guides Cooperative (Lic #BD-8842)',
    verifiedSince: 'August 2024',
    joinedDate: 'August 2024'
  },
  {
    name: 'Platform Administrator',
    email: 'admin@wanderheritage.bd',
    role: 'admin',
    phone: '+880 1700 000000',
    avatar: null,
    institution: 'Wander & Heritage Core Operations',
    joinedDate: 'Inception'
  }
];

const AUTH_STORAGE_KEY = 'wh_active_session_v2';
const USERS_STORAGE_KEY = 'wh_registered_users_v2';

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  // Default demo user: Registered Traveler
  return DEMO_ACCOUNTS[0];
}

export function setCurrentUser(user) {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    window.dispatchEvent(new CustomEvent('auth:change', { detail: user }));
  } catch (e) {}
}

export function switchRole(roleKey) {
  const target = DEMO_ACCOUNTS.find(a => a.role === roleKey);
  if (target) {
    setCurrentUser(target);
    return target;
  }
  return null;
}

export function loginUser({ email, password, role = 'traveler' }) {
  const normEmail = email.trim().toLowerCase();
  
  // Check demo accounts
  const demo = DEMO_ACCOUNTS.find(a => a.email.toLowerCase() === normEmail);
  if (demo) {
    setCurrentUser(demo);
    return { success: true, user: demo };
  }

  // Check locally registered users
  const localUsers = getRegisteredUsers();
  const found = localUsers.find(u => u.email.toLowerCase() === normEmail);
  if (found) {
    setCurrentUser(found);
    return { success: true, user: found };
  }

  // Create new session with specified or detected role
  let assignedRole = role;
  if (normEmail.includes('admin')) assignedRole = 'admin';
  else if (normEmail.includes('research')) assignedRole = 'researcher';
  else if (normEmail.includes('guide')) assignedRole = 'guide';

  const newUser = {
    name: email.split('@')[0].replace('.', ' '),
    email: normEmail,
    role: assignedRole,
    avatar: null,
    joinedDate: new Date().toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
  };

  saveRegisteredUser(newUser);
  setCurrentUser(newUser);
  return { success: true, user: newUser };
}

export function registerUser({ name, email, password, role = 'traveler', institution = '', phone = '' }) {
  const normEmail = email.trim().toLowerCase();
  const localUsers = getRegisteredUsers();

  if (localUsers.some(u => u.email.toLowerCase() === normEmail) || DEMO_ACCOUNTS.some(a => a.email.toLowerCase() === normEmail)) {
    return { success: false, message: 'An account with this email already exists. Please sign in.' };
  }

  const user = {
    name: name.trim(),
    email: normEmail,
    role: role || 'traveler',
    phone: phone || '+880 1700 000000',
    institution: institution || 'Member',
    avatar: null,
    joinedDate: new Date().toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
  };

  saveRegisteredUser(user);
  setCurrentUser(user);
  return { success: true, user };
}

export function logoutUser() {
  // Reset to guest / demo traveler
  const guest = {
    name: 'Guest Traveler',
    email: 'guest@wanderheritage.bd',
    role: 'traveler',
    isGuest: true,
    avatar: null,
    joinedDate: 'Visitor'
  };
  setCurrentUser(guest);
  return guest;
}

function getRegisteredUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveRegisteredUser(user) {
  const users = getRegisteredUsers();
  users.push(user);
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (e) {}
}
