/**
 * Wander & Heritage — Local Guides Central Database
 * Contains verified and registered local guides across all three sectors.
 * Preserves existing guide records and adds guides from project designs (e.g., Rahim Ahmed for Sajek).
 */

export const GUIDES = [
  {
    id: 'g-rahim-sajek',
    name: 'Rahim Ahmed',
    nameBn: 'রহিম আহমেদ',
    title: 'Senior Cultural & Nature Guide',
    verified: true,
    sector: 'hill-nature',
    division: 'Chattogram',
    district: 'Rangamati',
    area: 'Sajek Valley & Ruilui Para',
    avatar: null,
    languages: ['Bangla', 'English', 'Chakma', 'Tripura'],
    specialties: ['Cloud Chasing & Peaks', 'Indigenous Tribal Traditions', 'Konglak Peak Treks', 'Bamboo Forest Trails'],
    servicePlaces: ['sajek-valley', 'nilgiri-bandarban'],
    feePerDay: 2500,
    rating: 4.9,
    reviewCount: 38,
    experienceYears: 7,
    bio: 'Born in Rangamati, Rahim has guided over 500 trekking groups through the cloud trails of Sajek Valley and the tribal hamlets of Ruilui and Konglak. Passionate about preserving indigenous folklore and responsible eco-tourism.',
    availability: 'Available Today',
    phone: '+880 1812 345678',
    email: 'rahim.sajek@wanderheritage.bd'
  },
  {
    id: 'g-coxs-guide-1',
    name: 'Tanvir Hossain',
    nameBn: 'তানভীর হোসেন',
    title: 'Marine & Coastal Heritage Guide',
    verified: true,
    sector: 'sea-coastal',
    division: 'Chattogram',
    district: "Cox's Bazar",
    area: 'Kolatoli & Marine Drive',
    avatar: null,
    languages: ['Bangla', 'English', 'Rakhine'],
    specialties: ['Coastal Ecology', 'Marine Drive Jeep Excursions', 'Rakhine Cultural Sites', 'Sunset Photography'],
    servicePlaces: ['coxs-bazar', 'inani-beach'],
    feePerDay: 2200,
    rating: 4.8,
    reviewCount: 44,
    experienceYears: 6,
    bio: 'Tanvir is a certified marine life enthusiast and surf advocate who has explored every kilometer of the Marine Drive from Laboni to Inani and Teknaf.',
    availability: 'Available',
    phone: '+880 1711 987654',
    email: 'tanvir.cox@wanderheritage.bd'
  },
  {
    id: 'g-saint-martin-guide',
    name: 'Mohiuddin Kalu',
    nameBn: 'মহিউদ্দিন কালু',
    title: 'Coral Island Eco-Specialist',
    verified: true,
    sector: 'sea-coastal',
    division: 'Chattogram',
    district: "Cox's Bazar",
    area: "Saint Martin's Island & Chhera Dwip",
    avatar: null,
    languages: ['Bangla', 'English', 'Chatgaya'],
    specialties: ['Snorkeling & Coral Walks', 'Chhera Dwip Boating', 'Sea Turtle Conservation', 'Island Folklore'],
    servicePlaces: ['saint-martins'],
    feePerDay: 2000,
    rating: 4.9,
    reviewCount: 29,
    experienceYears: 8,
    bio: 'Lifelong native of Saint Martin’s Island. Mohiuddin works with local conservationists to protect living corals while guiding visitors safely around Chhera Dwip tide pools.',
    availability: 'Available',
    phone: '+880 1822 456789',
    email: 'mohiuddin.island@wanderheritage.bd'
  },
  {
    id: 'g-srimangal-guide',
    name: 'Joyanta Sinha',
    nameBn: 'জয়ন্ত সিংহ',
    title: 'Rainforest & Tea Country Naturalist',
    verified: true,
    sector: 'hill-nature',
    division: 'Sylhet',
    district: 'Moulvibazar',
    area: 'Srimangal & Lawachara Rainforest',
    avatar: null,
    languages: ['Bangla', 'English', 'Bishnupriya Manipuri', 'Sylheti'],
    specialties: ['Hoolock Gibbon Tracking', 'Birdwatching Expeditions', 'Tea Estate Bicycle Treks', 'Manipuri Craft Villages'],
    servicePlaces: ['srimangal-tea'],
    feePerDay: 2400,
    rating: 5.0,
    reviewCount: 52,
    experienceYears: 10,
    bio: 'Recognized naturalist guide registered with the Bangladesh Forest Department. Joyanta has logged over 1,200 treks inside Lawachara National Park and Srimangal tea estates.',
    availability: 'Available Today',
    phone: '+880 1713 112233',
    email: 'joyanta.tea@wanderheritage.bd'
  },
  {
    id: 'g-old-dhaka-walks',
    name: 'Nayeemur Rahman',
    nameBn: 'নাঈমুর রহমান',
    title: 'Mughal Architecture & Heritage Historian',
    verified: true,
    sector: 'historical-heritage',
    division: 'Dhaka',
    district: 'Dhaka',
    area: 'Old Dhaka Historic Quarter',
    avatar: null,
    languages: ['Bangla', 'English', 'Urdu'],
    specialties: ['Mughal Citadel Architecture', 'Colonial Mansions', 'Old Dhaka Heritage Food Trails', 'Historical Photography'],
    servicePlaces: ['lalbagh-fort', 'ahsan-manzil', 'star-mosque', 'armenian-church', 'bara-katra'],
    feePerDay: 2800,
    rating: 4.9,
    reviewCount: 65,
    experienceYears: 9,
    bio: 'Graduate in Bengal History from University of Dhaka. Nayeem leads experiential walking tours decoding the 400-year evolution of Dhaka from Mughal provincial capital to modern metropolis.',
    availability: 'Available',
    phone: '+880 1911 334455',
    email: 'nayeem.dhaka@wanderheritage.bd'
  },
  {
    id: 'g-bagerhat',
    name: 'Kazi Ruhul Amin',
    nameBn: 'কাজী রুহুল আমিন',
    title: 'Sultanate UNESCO Site Specialist',
    verified: true,
    sector: 'historical-heritage',
    division: 'Khulna',
    district: 'Bagerhat',
    area: 'Historic Mosque City of Bagerhat',
    avatar: null,
    languages: ['Bangla', 'English', 'Arabic'],
    specialties: ['15th-Century Sultanate Masonry', 'Khan Jahan Ali Legend', 'Medieval Hydrology & Ponds'],
    servicePlaces: ['sixty-dome-mosque', 'khan-jahan-mausoleum'],
    feePerDay: 2000,
    rating: 4.8,
    reviewCount: 31,
    experienceYears: 12,
    bio: 'Resident of Bagerhat who has dedicated 12 years to explaining the architectural brilliance and spiritual legacy of the historic Khalifatabad mosque city to scholars and visitors.',
    availability: 'Available',
    phone: '+880 1714 556677',
    email: 'ruhul.bagerhat@wanderheritage.bd'
  },
  {
    id: 'g-varendra',
    name: 'Subrata Kumar Roy',
    nameBn: 'সুব্রত কুমার রায়',
    title: 'Buddhist Archaeology & Terracotta Specialist',
    verified: true,
    sector: 'historical-heritage',
    division: 'Rajshahi',
    district: 'Rajshahi',
    area: 'Varendra Heritage Corridor',
    avatar: null,
    languages: ['Bangla', 'English', 'Hindi'],
    specialties: ['Pala Dynasty Archaeology', 'Somapura Mahavihara Excavations', 'Terracotta Iconography', 'Puthia Temple Complex'],
    servicePlaces: ['paharpur', 'mahasthangarh', 'puthia-temples', 'choto-sona-mosque'],
    feePerDay: 2600,
    rating: 4.9,
    reviewCount: 41,
    experienceYears: 11,
    bio: 'Archaeological researcher and guide specializing in the northern Varendra tract. Subrata connects the historical dots between Mahasthangarh, Paharpur, and the terracotta temples of Puthia.',
    availability: 'Available Today',
    phone: '+880 1715 778899',
    email: 'subrata.varendra@wanderheritage.bd'
  },
  {
    id: 'g-sonargaon',
    name: 'Shamsul Haque',
    nameBn: 'শামসুল হক',
    title: 'Colonial Merchant City & Folk Art Guide',
    verified: true,
    sector: 'historical-heritage',
    division: 'Dhaka',
    district: 'Narayanganj',
    area: 'Panam City & Sonargaon',
    avatar: null,
    languages: ['Bangla', 'English'],
    specialties: ['Panam Merchant Mansions', 'Jamdani Weaving Traditions', 'Isa Khan Medieval Capital'],
    servicePlaces: ['panam-city', 'sonargaon-folk-museum'],
    feePerDay: 2000,
    rating: 4.7,
    reviewCount: 36,
    experienceYears: 8,
    bio: 'Deeply knowledgeable about the architecture of Panam Nagar and the folk art of Sonargaon. Shamsul guides guests through historical merchant buildings and nearby master weaver villages.',
    availability: 'Available',
    phone: '+880 1819 998877',
    email: 'shamsul.sonargaon@wanderheritage.bd'
  }
];

export function getGuideById(id) {
  if (!id) return null;
  return GUIDES.find(g => g.id.toLowerCase() === id.toLowerCase()) || null;
}

export function getGuidesForPlace(placeId) {
  if (!placeId) return GUIDES;
  return GUIDES.filter(g => g.servicePlaces.includes(placeId));
}

export function searchGuides({ query = '', division = '', language = '', sector = '' } = {}) {
  const q = query.trim().toLowerCase();
  return GUIDES.filter(g => {
    if (sector && g.sector !== sector) return false;
    if (division && g.division.toLowerCase() !== division.toLowerCase()) return false;
    if (language && !g.languages.some(l => l.toLowerCase() === language.toLowerCase())) return false;
    if (!q) return true;

    return g.name.toLowerCase().includes(q) ||
      g.area.toLowerCase().includes(q) ||
      g.specialties.some(s => s.toLowerCase().includes(q));
  });
}
