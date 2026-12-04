/**
 * Wander & Heritage — Central Application Store
 * LocalStorage-backed state persistence for Bookings, Trips, Wishlist, Reviews, and Moderation.
 * Explicitly separates client-side local caching from real backend requirements.
 */

import { DESTINATIONS } from '../data/destinations.js';
import { GUIDES } from '../data/guides.js';
import { HOTELS } from '../data/hotels.js';
import { COMMUNITY_POSTS } from '../data/community.js';

const STORAGE_KEYS = {
  BOOKINGS: 'wh_bookings_v2',
  TRIPS: 'wh_trips_v2',
  TRIP_DRAFT: 'wh_trip_draft_v2',
  REVIEWS: 'wh_reviews_v2',
  COMMUNITY: 'wh_community_submissions_v2',
  FAVORITES: 'wh_favs_v2_',
  VERIFICATIONS: 'wh_verifications_v2'
};

function readStorage(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch (e) {
    console.warn(`Storage read error for ${key}:`, e);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`Storage write error for ${key}:`, e);
  }
}

export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 5)}`;
}

// ==========================================
// BOOKINGS MANAGEMENT
// ==========================================
export function getBookings(userEmail = null, role = null) {
  const allBookings = readStorage(STORAGE_KEYS.BOOKINGS, getInitialBookings());
  if (!userEmail) return allBookings;

  if (role === 'admin') return allBookings;
  if (role === 'guide') {
    // If guide, return bookings where the guide is assigned
    return allBookings.filter(b => b.type === 'guide' && (b.targetEmail === userEmail || b.guideEmail === userEmail || b.targetId === 'g-rahim-sajek'));
  }
  return allBookings.filter(b => b.userEmail && b.userEmail.toLowerCase() === userEmail.toLowerCase());
}

export function createBooking(bookingData) {
  const all = readStorage(STORAGE_KEYS.BOOKINGS, getInitialBookings());
  const newBooking = {
    id: generateId('bk'),
    status: 'Pending', // Pending, Confirmed, Completed, Cancelled, Rejected
    createdAt: new Date().toISOString(),
    ...bookingData
  };
  all.unshift(newBooking);
  writeStorage(STORAGE_KEYS.BOOKINGS, all);
  return newBooking;
}

export function updateBookingStatus(bookingId, status) {
  const all = readStorage(STORAGE_KEYS.BOOKINGS, getInitialBookings());
  const idx = all.findIndex(b => b.id === bookingId);
  if (idx !== -1) {
    all[idx].status = status;
    all[idx].updatedAt = new Date().toISOString();
    writeStorage(STORAGE_KEYS.BOOKINGS, all);
    return all[idx];
  }
  return null;
}

function getInitialBookings() {
  return [
    {
      id: 'bk-demo-01',
      type: 'guide',
      targetId: 'g-rahim-sajek',
      targetName: 'Rahim Ahmed (Sajek Cloud Guide)',
      userEmail: 'traveler@wanderheritage.bd',
      userName: 'Khaled Traveler',
      userPhone: '+880 1712 345678',
      startDate: '2026-12-10',
      endDate: '2026-12-12',
      visitors: 2,
      totalEstimate: 5000,
      status: 'Confirmed',
      specialRequests: 'Interested in Konglak sunrise photography and local tribal village walk.',
      createdAt: '2026-11-15T10:30:00Z'
    },
    {
      id: 'bk-demo-02',
      type: 'hotel',
      targetId: 'h-sayeman-resort',
      targetName: 'Sayeman Beach Resort (Cox’s Bazar)',
      roomName: 'Ocean View Deluxe King',
      userEmail: 'traveler@wanderheritage.bd',
      userName: 'Khaled Traveler',
      userPhone: '+880 1712 345678',
      startDate: '2026-12-24',
      endDate: '2026-12-26',
      visitors: 2,
      rooms: 1,
      totalEstimate: 19000,
      status: 'Pending',
      specialRequests: 'High floor oceanfront room requested for anniversary.',
      createdAt: '2026-11-20T14:15:00Z'
    }
  ];
}

// ==========================================
// WISHLIST / FAVORITES
// ==========================================
export function getFavorites(email = 'guest') {
  const key = STORAGE_KEYS.FAVORITES + (email || 'guest').toLowerCase();
  return readStorage(key, ['sajek-valley', 'coxs-bazar', 'paharpur']);
}

export function toggleFavorite(email = 'guest', destinationId) {
  const key = STORAGE_KEYS.FAVORITES + (email || 'guest').toLowerCase();
  const current = getFavorites(email);
  const exists = current.includes(destinationId);
  const next = exists ? current.filter(id => id !== destinationId) : [...current, destinationId];
  writeStorage(key, next);
  return { isFavorite: !exists, count: next.length };
}

// ==========================================
// TOUR PLANNER & TRIPS
// ==========================================
export function getSavedTrips(userEmail = null) {
  const trips = readStorage(STORAGE_KEYS.TRIPS, getInitialTrips());
  if (!userEmail) return trips;
  return trips.filter(t => !t.userEmail || t.userEmail.toLowerCase() === userEmail.toLowerCase());
}

export function saveTrip(trip) {
  const trips = readStorage(STORAGE_KEYS.TRIPS, getInitialTrips());
  const existingIdx = trips.findIndex(t => t.id === trip.id);
  const tripRecord = {
    ...trip,
    id: trip.id || generateId('trip'),
    updatedAt: new Date().toISOString()
  };
  if (existingIdx !== -1) {
    trips[existingIdx] = tripRecord;
  } else {
    trips.unshift(tripRecord);
  }
  writeStorage(STORAGE_KEYS.TRIPS, trips);
  return tripRecord;
}

export function deleteTrip(tripId) {
  const trips = readStorage(STORAGE_KEYS.TRIPS, getInitialTrips());
  const filtered = trips.filter(t => t.id !== tripId);
  writeStorage(STORAGE_KEYS.TRIPS, filtered);
  return filtered;
}

export function getTripDraft() {
  return readStorage(STORAGE_KEYS.TRIP_DRAFT, {
    name: 'My Bangladesh Expedition',
    durationDays: 3,
    visitors: 2,
    budgetPerPerson: 12000,
    days: [
      { day: 1, title: 'Arrival & Valley Exploration', destinations: ['sajek-valley'] },
      { day: 2, title: 'Mountain Peaks & Culture', destinations: [] },
      { day: 3, title: 'Forest & Scenic Departure', destinations: [] }
    ]
  });
}

export function saveTripDraft(draft) {
  writeStorage(STORAGE_KEYS.TRIP_DRAFT, draft);
}

function getInitialTrips() {
  return [
    {
      id: 'trip-demo-01',
      name: 'Chittagong Hills & Sea Escape',
      userEmail: 'traveler@wanderheritage.bd',
      durationDays: 4,
      visitors: 2,
      estimatedCost: 24000,
      createdAt: '2026-11-01',
      days: [
        { day: 1, title: 'Ascent to the Clouds', destinations: ['sajek-valley'] },
        { day: 2, title: 'Sajek Peaks & Konglak', destinations: ['sajek-valley'] },
        { day: 3, title: 'Transfer to Coast & Marine Drive', destinations: ['coxs-bazar'] },
        { day: 4, title: 'Inani Coral Sands & Sunset', destinations: ['inani-beach'] }
      ]
    }
  ];
}

// ==========================================
// REVIEWS
// ==========================================
export function getReviews(targetId) {
  const reviews = readStorage(STORAGE_KEYS.REVIEWS, getInitialReviews());
  if (!targetId) return reviews;
  return reviews.filter(r => r.targetId.toLowerCase() === targetId.toLowerCase());
}

export function addReview(reviewData) {
  const reviews = readStorage(STORAGE_KEYS.REVIEWS, getInitialReviews());
  const newReview = {
    id: generateId('rev'),
    createdAt: new Date().toISOString(),
    status: 'Approved',
    ...reviewData
  };
  reviews.unshift(newReview);
  writeStorage(STORAGE_KEYS.REVIEWS, reviews);
  return newReview;
}

function getInitialReviews() {
  return [
    {
      id: 'rev-01',
      targetId: 'sajek-valley',
      author: 'Kamrul Hasan',
      rating: 5,
      date: '2026-10-22',
      comment: 'Waking up to the morning sea of clouds from our wooden cottage was one of the most sublime moments of my life. The local bamboo chicken in Ruilui para is a must-try.'
    },
    {
      id: 'rev-02',
      targetId: 'coxs-bazar',
      author: 'Nabila Karim',
      rating: 5,
      date: '2026-10-18',
      comment: 'The Marine Drive route down to Inani is world-class. Calmer waters and beautiful coral stones.'
    },
    {
      id: 'rev-03',
      targetId: 'sixty-dome-mosque',
      author: 'David Harrison',
      rating: 5,
      date: '2026-09-15',
      comment: 'The sheer scale and medieval brick craftsmanship of Sixty Dome Mosque is breathtaking. A true UNESCO treasure.'
    }
  ];
}

// ==========================================
// COMMUNITY & HERITAGE CONTRIBUTIONS
// ==========================================
export function getCommunitySubmissions(filter = 'all') {
  const stored = readStorage(STORAGE_KEYS.COMMUNITY, COMMUNITY_POSTS);
  if (filter === 'all') return stored;
  return stored.filter(p => p.type === filter || p.status === filter);
}

export function submitCommunityContribution(postData) {
  const stored = readStorage(STORAGE_KEYS.COMMUNITY, COMMUNITY_POSTS);
  const newPost = {
    id: generateId('cp'),
    status: 'Pending', // Pending admin moderation
    likes: 0,
    comments: [],
    createdAt: new Date().toISOString().slice(0, 10),
    ...postData
  };
  stored.unshift(newPost);
  writeStorage(STORAGE_KEYS.COMMUNITY, stored);
  return newPost;
}

export function moderateCommunityPost(postId, newStatus) {
  const stored = readStorage(STORAGE_KEYS.COMMUNITY, COMMUNITY_POSTS);
  const idx = stored.findIndex(p => p.id === postId);
  if (idx !== -1) {
    stored[idx].status = newStatus;
    writeStorage(STORAGE_KEYS.COMMUNITY, stored);
    return stored[idx];
  }
  return null;
}

// ==========================================
// PLATFORM STATISTICS (ADMIN METRICS)
// ==========================================
export function getPlatformMetrics() {
  const bookings = getBookings();
  const community = getCommunitySubmissions('all');
  const reviews = getReviews();

  return {
    totalDestinations: DESTINATIONS.length,
    verifiedDestinations: DESTINATIONS.filter(d => d.verified).length,
    seaDestinations: DESTINATIONS.filter(d => d.sector === 'sea-coastal').length,
    hillDestinations: DESTINATIONS.filter(d => d.sector === 'hill-nature').length,
    heritageDestinations: DESTINATIONS.filter(d => d.sector === 'historical-heritage').length,
    totalGuides: GUIDES.length,
    verifiedGuides: GUIDES.filter(g => g.verified).length,
    totalHotels: HOTELS.length,
    totalBookings: bookings.length,
    pendingBookings: bookings.filter(b => b.status === 'Pending').length,
    confirmedBookings: bookings.filter(b => b.status === 'Confirmed').length,
    communityContributions: community.length,
    pendingModeration: community.filter(c => c.status === 'Pending').length,
    totalReviews: reviews.length
  };
}
