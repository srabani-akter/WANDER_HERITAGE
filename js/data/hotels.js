/**
 * Wander & Heritage — Hotels and Accommodations Central Database
 * Sample listings across all three sectors using local project room photos.
 */

export const HOTELS = [
  {
    id: 'h-sayeman-resort',
    name: 'Sayeman Beach Resort',
    nameBn: 'সায়েমন বিচ রিসোর্ট',
    sample: true,
    sector: 'sea-coastal',
    type: 'Beachfront Resort',
    division: 'Chattogram',
    district: "Cox's Bazar",
    area: 'Marine Drive, Kolatoli',
    lat: 21.4168,
    lng: 91.9792,
    rating: 4.8,
    reviewCount: 142,
    nearPlaces: ['coxs-bazar', 'inani-beach'],
    amenities: ['Oceanfront Infinity Pool', 'Private Beach Access', 'Seafood Restaurant', 'Complimentary Breakfast', 'Wi-Fi'],
    roomTypes: [
      { name: 'Ocean View Deluxe King', price: 9500, capacity: '2 Adults, 1 Child', bed: '1 King Bed' },
      { name: 'Panoramic Sea Suite', price: 16500, capacity: '3 Adults', bed: '1 Super King + Sofa' },
      { name: 'Superior Hill View Room', price: 7500, capacity: '2 Adults', bed: '2 Queen Beds' }
    ],
    priceHint: '৳7,500 - ৳16,500 / night',
    minPrice: 7500,
    summary: 'Beachfront resort overlooking Kolatoli and Marine Drive.',
    images: [
      { src: '/images/hotels/hotel-room-1.jpg?v=2', alt: 'Hotel bedroom interior', altBn: 'হোটেল কক্ষের অভ্যন্তর' }
    ]
  },
  {
    id: 'h-inani-resort',
    name: 'Inani Coastal Eco Resort',
    nameBn: 'ইনানী কোস্টাল ইকো রিসোর্ট',
    sample: true,
    sector: 'sea-coastal',
    type: 'Eco Beach Resort',
    division: 'Chattogram',
    district: "Cox's Bazar",
    area: 'Inani Beach, Marine Drive',
    lat: 21.2155,
    lng: 92.0401,
    rating: 4.9,
    reviewCount: 98,
    nearPlaces: ['inani-beach', 'coxs-bazar'],
    amenities: ['Beach Access', 'Swimming Pool', 'Restaurant', 'Fitness & Spa'],
    roomTypes: [
      { name: 'Deluxe Sea Front Room', price: 11000, capacity: '2 Adults', bed: '1 King Bed' },
      { name: 'Executive Ocean Suite', price: 21000, capacity: '3 Adults', bed: '1 King Bed + Living Room' }
    ],
    priceHint: '৳11,000 - ৳21,000 / night',
    minPrice: 11000,
    summary: 'Resort situated along the quiet sands of Inani beach.',
    images: [
      { src: '/images/hotels/hotel-room-2.jpg?v=2', alt: 'Coastal resort guest room', altBn: 'উপকূলীয় রিসোর্টের অতিথি কক্ষ' }
    ]
  },
  {
    id: 'h-saint-martin-resort',
    name: 'Coral View Eco-Cottages',
    nameBn: 'কোরাল ভিউ ইকো-কটেজ',
    sample: true,
    sector: 'sea-coastal',
    type: 'Island Eco-Resort',
    division: 'Chattogram',
    district: "Cox's Bazar",
    area: "East Beach, Saint Martin's Island",
    lat: 20.6250,
    lng: 92.3250,
    rating: 4.7,
    reviewCount: 65,
    nearPlaces: ['saint-martins'],
    amenities: ['Beach Access', 'Solar Power', 'Bicycle Hire'],
    roomTypes: [
      { name: 'Beachfront Wooden Cottage', price: 5500, capacity: '2 Adults', bed: '1 King Bamboo Bed' },
      { name: 'Family Coral Suite', price: 8500, capacity: '4 Adults', bed: '2 Double Beds' }
    ],
    priceHint: '৳5,500 - ৳8,500 / night',
    minPrice: 5500,
    summary: 'Eco-cottages positioned near the island shore.',
    images: [
      { src: '/images/hotels/hotel-room-3.jpg?v=2', alt: 'Island lodge guest room', altBn: 'দ্বীপ লজের কক্ষ' }
    ]
  },
  {
    id: 'h-sajek-resort',
    name: 'Sajek Hilltop Clouds Lodge',
    nameBn: 'সাজেক হিলটপ লজ',
    sample: true,
    sector: 'hill-nature',
    type: 'Mountain Eco-Lodge',
    division: 'Chattogram',
    district: 'Rangamati',
    area: 'Ruilui Para, Sajek Valley',
    lat: 23.3830,
    lng: 92.2945,
    rating: 4.9,
    reviewCount: 116,
    nearPlaces: ['sajek-valley'],
    amenities: ['Valley Balcony', 'Mountain Breakfast', 'Viewing Deck'],
    roomTypes: [
      { name: 'Cloud View Cottage', price: 6500, capacity: '2 Adults', bed: '1 King Bed' },
      { name: 'Konglak Family Loft', price: 9500, capacity: '4 Adults', bed: '2 King Beds' }
    ],
    priceHint: '৳6,500 - ৳9,500 / night',
    minPrice: 6500,
    summary: 'Ridge cottage overlooking Ruilui Valley.',
    images: [
      { src: '/images/hotels/hotel-room-4.jpg?v=2', alt: 'Hilltop lodge room', altBn: 'পাহাড়ি লজের কক্ষ' }
    ]
  },
  {
    id: 'h-grand-sultan',
    name: 'Sreemangal Tea Garden Resort',
    nameBn: 'শ্রীমঙ্গল টি গার্ডেন রিসোর্ট',
    sample: true,
    sector: 'hill-nature',
    type: 'Tea Estate Resort',
    division: 'Sylhet',
    district: 'Moulvibazar',
    area: 'Radhanagar, Srimangal',
    lat: 24.3180,
    lng: 91.7340,
    rating: 4.9,
    reviewCount: 175,
    nearPlaces: ['srimangal-tea', 'ratargul', 'jaflong'],
    amenities: ['Swimming Pool', 'Spa', 'Restaurants'],
    roomTypes: [
      { name: 'King Deluxe Tea Garden View', price: 12500, capacity: '2 Adults', bed: '1 Super King Bed' },
      { name: 'Royal Suite', price: 28000, capacity: '2 Adults, 2 Children', bed: '1 Master Bed' }
    ],
    priceHint: '৳12,500 - ৳28,000 / night',
    minPrice: 12500,
    summary: 'Resort nestled near the tea plantations of Srimangal.',
    images: [
      { src: '/images/hotels/hotel-room-5.jpg?v=3', alt: 'Tea resort suite', altBn: 'চা-বাগান রিসোর্ট স্যুইট' }
    ]
  },
  {
    id: 'h-tanguar-houseboat',
    name: 'Jol Tori Eco-Houseboat',
    nameBn: 'জলতরি ইকো হাউসবোট',
    sample: true,
    sector: 'hill-nature',
    type: 'Floating Cruiser',
    division: 'Sylhet',
    district: 'Sunamganj',
    area: 'Tahirpur & Tanguar Haor',
    lat: 25.1200,
    lng: 91.0700,
    rating: 4.8,
    reviewCount: 48,
    nearPlaces: ['tanguar-haor'],
    amenities: ['Floating Cabins', 'Meals Included', 'Life Jackets', 'Rooftop Deck'],
    roomTypes: [
      { name: 'Private AC Haor Cabin', price: 9000, capacity: '2 Adults', bed: '1 Queen Bed' },
      { name: 'Charter Houseboat (8-10 Pax)', price: 38000, capacity: '10 Persons', bed: '4 Cabins' }
    ],
    priceHint: '৳9,000 / cabin / night',
    minPrice: 9000,
    summary: 'Timber houseboat for Tanguar Haor trips.',
    images: [
      { src: '/images/hotels/hotel-room-6.jpg?v=3', alt: 'Houseboat cabin', altBn: 'হাউসবোট কেবিন' }
    ]
  },
  {
    id: 'h-buriganga-guesthouse',
    name: 'Old Dhaka Heritage Guesthouse',
    nameBn: 'ওল্ড ঢাকা হেরিটেজ গেস্টহাউস',
    sample: true,
    sector: 'historical-heritage',
    type: 'Heritage Townhouse',
    division: 'Dhaka',
    district: 'Dhaka',
    area: 'Wari, Old Dhaka',
    lat: 23.7125,
    lng: 90.4180,
    rating: 4.7,
    reviewCount: 54,
    nearPlaces: ['ahsan-manzil', 'lalbagh-fort', 'star-mosque', 'armenian-church'],
    amenities: ['Inner Courtyard', 'Breakfast', 'Wi-Fi', 'Luggage Storage'],
    roomTypes: [
      { name: 'Heritage Courtyard Room', price: 3800, capacity: '2 Adults', bed: '1 Double Bed' },
      { name: 'Master Suite', price: 6200, capacity: '3 Adults', bed: '1 King Bed' }
    ],
    priceHint: '৳3,800 - ৳6,200 / night',
    minPrice: 3800,
    summary: 'Restored guesthouse with access to Old Dhaka monuments.',
    images: [
      { src: '/images/hotels/hotel-room-7.jpg?v=3', alt: 'Old Dhaka guesthouse room', altBn: 'পুরান ঢাকা গেস্টহাউস কক্ষ' }
    ]
  },
  {
    id: 'h-bagerhat-rest',
    name: 'Khalifatabad Heritage Rest House',
    nameBn: 'খলিফাতাবাদ হেরিটেজ রেস্টহাউস',
    sample: true,
    sector: 'historical-heritage',
    type: 'Guest Lodge',
    division: 'Khulna',
    district: 'Bagerhat',
    area: 'Bagerhat Sadar',
    lat: 22.6680,
    lng: 89.7850,
    rating: 4.6,
    reviewCount: 32,
    nearPlaces: ['sixty-dome-mosque', 'sundarbans-mangrove'],
    amenities: ['Garden Lawns', 'Local Breakfast', 'Bicycle Hire', 'Parking'],
    roomTypes: [
      { name: 'Standard Twin Room', price: 2200, capacity: '2 Adults', bed: '2 Single Beds' },
      { name: 'Deluxe AC Room', price: 3200, capacity: '2 Adults', bed: '1 Queen Bed' }
    ],
    priceHint: '৳2,200 - ৳3,200 / night',
    minPrice: 2200,
    summary: 'Quiet lodge located near the Sixty Dome Mosque.',
    images: [
      { src: '/images/hotels/hotel-room-8.jpg?v=3', alt: 'Bagerhat rest house room', altBn: 'বাগেরহাট রেস্টহাউস কক্ষ' }
    ]
  },
  {
    id: 'h-paharpur-stay',
    name: 'Somapura Heritage Lodge',
    nameBn: 'সোমপুর হেরিটেজ লজ',
    sample: true,
    sector: 'historical-heritage',
    type: 'Eco Guesthouse',
    division: 'Rajshahi',
    district: 'Naogaon',
    area: 'Badalgachhi, Paharpur',
    lat: 25.0250,
    lng: 88.9850,
    rating: 4.7,
    reviewCount: 29,
    nearPlaces: ['paharpur', 'mahasthangarh'],
    amenities: ['Village Meals', 'Courtyard Seating', 'Solar Hot Water'],
    roomTypes: [
      { name: 'Village View Cottage Room', price: 2500, capacity: '2 Adults', bed: '1 Queen Bed' },
      { name: 'Family Room', price: 4000, capacity: '4 Adults', bed: '2 Double Beds' }
    ],
    priceHint: '৳2,500 - ৳4,000 / night',
    minPrice: 2500,
    summary: 'Countryside lodge near Somapura Mahavihara ruins.',
    images: [
      { src: '/images/hotels/hotel-room-9.jpg?v=3', alt: 'Paharpur lodge bedroom', altBn: 'পাহাড়পুর লজের কক্ষ' }
    ]
  }
];

export function getHotelById(id) {
  if (!id) return null;
  return HOTELS.find(h => h.id.toLowerCase() === id.toLowerCase()) || null;
}

export function getHotelsForPlace(placeId) {
  if (!placeId) return HOTELS;
  return HOTELS.filter(h => h.nearPlaces.includes(placeId));
}

export function searchHotels({ query = '', sector = '', division = '', maxPrice = null } = {}) {
  const q = query.trim().toLowerCase();
  return HOTELS.filter(h => {
    if (sector && h.sector !== sector) return false;
    if (division && h.division.toLowerCase() !== division.toLowerCase()) return false;
    if (maxPrice && h.minPrice > Number(maxPrice)) return false;
    if (!q) return true;

    return h.name.toLowerCase().includes(q) ||
      h.area.toLowerCase().includes(q) ||
      h.summary.toLowerCase().includes(q) ||
      h.amenities.some(a => a.toLowerCase().includes(q));
  });
}
