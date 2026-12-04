/**
 * Wander & Heritage — Central Tourism Destination Database
 * Unified source of truth for all three primary sectors:
 * 1. Sea & Coastal Escape ('sea-coastal')
 * 2. Hill Tracts & Nature ('hill-nature')
 * 3. Historical & Heritage ('historical-heritage')
 */

export const TOURISM_SECTORS = {
  'sea-coastal': {
    id: 'sea-coastal',
    title: 'Sea & Coastal Escape',
    titleBn: 'সমুদ্র ও উপকূলীয় অবকাশ',
    tagline: 'Miles of golden sandy shores, secluded coral atolls, and the roaring Bay of Bengal.',
    description: 'Explore the world’s longest natural sandy beach at Cox’s Bazar, the pristine blue lagoons of Saint Martin’s Island, and serene sunset shores along the southern rim of Bangladesh.',
    heroImage: '/images/destinations/coxs-bazar-1.jpg?v=2',
    subcategories: ['Beaches', 'Coral Islands', 'Coastal Dunes & Estuaries', 'Marine Drives', 'Coastal Mangroves'],
    accentColor: '#1A6B85'
  },
  'hill-nature': {
    id: 'hill-nature',
    title: 'Hill Tracts & Nature',
    titleBn: 'পাহাড় ও জীববৈচিত্র্য',
    tagline: 'Misty cloud kingdoms, roaring waterfalls, emerald tea hills, and primeval wilderness.',
    description: 'Rise above the clouds in the valleys of Sajek, trek through the wild ridges of Keokradong, paddle the tranquil freshwaters of Ratargul, and wander the rolling tea estates of Srimangal.',
    heroImage: '/images/destinations/sajek.jpg?v=2',
    subcategories: ['Cloud Valleys & Hills', 'Mountain Peaks & Trekking', 'Tea Estates & Rainforests', 'Wetlands & Haors', 'Swamp Forests', 'Waterfalls'],
    accentColor: '#2D7350'
  },
  'historical-heritage': {
    id: 'historical-heritage',
    title: 'Historical & Heritage',
    titleBn: 'ঐতিহাসিক ও সাংস্কৃতিক ঐতিহ্য',
    tagline: 'Ancient Buddhist monasteries, terracotta temples, Sultanate mosques, and colonial palaces.',
    description: 'Walk through over two millennia of Bengal history from the ancient citadels of Mahasthangarh and Somapura Mahavihara to the terracotta splendor of Kantajew and the grand Mughal forts of Dhaka.',
    heroImage: '/images/destinations/historical-sites-collage.png?v=2',
    subcategories: ['Forts & Palaces', 'Mosques', 'Archaeological Sites', 'Temples', 'Colonial Heritage', 'Shrines & Memorials'],
    accentColor: '#C56B4B'
  }
};

export const DESTINATIONS = [
  // ==========================================
  // SECTOR 1: SEA & COASTAL ESCAPE
  // ==========================================
  {
    id: 'coxs-bazar',
    slug: 'coxs-bazar',
    name: "Cox's Bazar Sea Beach",
    nameBn: "কক্সবাজার সমুদ্র সৈকত",
    sector: 'sea-coastal',
    sectorTitle: 'Sea & Coastal Escape',
    subcategory: 'Beaches',
    division: 'Chattogram',
    district: "Cox's Bazar",
    lat: 21.4272,
    lng: 91.9702,
    verified: true,
    featured: true,
    popular: true,
    summary: "The world's longest unbroken natural sandy sea beach stretching 120 kilometers along the Bay of Bengal.",
    description: "Cox's Bazar is Bangladesh's premier coastal haven. Stretches from Kolatoli, Laboni, and Sugandha in the town to the tranquil coral-strewn shores of Inani and Himchari along the iconic Marine Drive. Known for dramatic sunsets, fresh seafood delicacies, and thriving Rakhine craft markets.",
    attractions: ["Laboni Beach", "Sugandha Beach", "Himchari National Park & Waterfall", "Inani Coral Beach", "Marine Drive Road", "Radiant Fish World"],
    activities: ["Beachcombing & Sunset Watching", "Surfing & Speedboating", "Marine Drive Scenic Drive", "Tasting Fresh Grilled Pomfret", "Visiting Burmese Markets"],
    bestTime: "October to March (Mild weather and gentle seas)",
    howToReach: "Direct flights from Dhaka (DAC) to Cox's Bazar Airport (CXB) in 55 minutes. Modern AC sleeper buses operate daily from Dhaka, Chattogram, and Sylhet. Cox's Bazar Railway Station connects via the new high-speed rail line.",
    entryFee: "Free public beach access (Himchari Eco-Park: ৳50)",
    hours: "Open 24/7 (Water activities 06:00 AM - 06:00 PM)",
    travelTips: "Always obey lifeguard flags and tidal warning bells. Carry sunscreen and sunglasses. Avoid swimming during extreme high tide.",
    estimatedBudget: "Moderate (৳3,500 - ৳7,500 per day)",
    budgetTier: "Moderate",
    images: [
      {
        "src": "/images/destinations/coxs-bazar-1.jpg?v=2",
        "alt": "Cox's Bazar golden sandy sea beach",
        "altBn": "কক্সবাজার সমুদ্র সৈকত",
        "credit": "Local project asset"
      },
      {
        "src": "/images/destinations/coxs-bazar-2.jpg?v=2",
        "alt": "Cox's Bazar coastal shoreline",
        "altBn": "কক্সবাজারের উপকূলীয় তীর",
        "credit": "Local project asset"
      }
    ],
    nearbyStays: ['h-sayeman-resort', 'h-seagull-hotel', 'h-inani-resort'],
    localGuides: ['g-coxs-guide-1', 'g-coxs-guide-2'],
    searchKeywords: ["sea", "beach", "coastal", "cox's bazar", "coxs bazar", "ocean", "waves", "marine drive", "sunset", "bay of bengal", "sand"]
  },
  {
    id: 'saint-martins',
    slug: 'saint-martins',
    name: "Saint Martin's Island (Narikel Jinjira)",
    nameBn: "সেন্ট মার্টিন দ্বীপ",
    sector: 'sea-coastal',
    sectorTitle: 'Sea & Coastal Escape',
    subcategory: 'Coral Islands',
    division: 'Chattogram',
    district: "Cox's Bazar",
    lat: 20.6279,
    lng: 92.3225,
    verified: true,
    featured: true,
    popular: true,
    summary: "The only coral island in Bangladesh, featuring crystal-clear turquoise waters and swaying coconut palms.",
    description: "Located in the northeastern part of the Bay of Bengal, Saint Martin's Island is an eight-square-kilometer tropical paradise surrounded by vibrant living corals and rich marine biodiversity. The southern tip extends into the uninhabited islet of Chhera Dwip, famous for black volcanic and dead coral formations.",
    attractions: ["Chhera Dwip Coral Atoll", "West Beach Sunset Point", "Marine Turtle Hatchery", "Coconut Groves", "Traditional Wooden Fishing Harbors"],
    activities: ["Scuba Diving & Snorkeling", "Bicycle Riding along Beach Paths", "Fresh Barbequed Coral Fish", "Night Camping & Stargazing", "Boat Cruise to Chhera Dwip"],
    bestTime: "November to February (Sea cruise ships operate during these months)",
    howToReach: "Take a highway bus or private car to Teknaf Ship Jetty, then board a government-approved passenger ship (Keari Sindbad, Bay One) for a scenic 2.5-hour cruise across the Naf river estuary into Saint Martin's Island.",
    entryFee: "Eco-tourism environmental pass: ৳100",
    hours: "Open year-round; passenger ships arrive at 12:30 PM and depart at 03:00 PM",
    travelTips: "Do not collect or step on living corals. Bring sufficient cash as ATMs are often offline on the island. Electricity is predominantly solar or generator-run during set hours.",
    estimatedBudget: "Moderate to High (৳5,000 - ৳9,000 per day)",
    budgetTier: "Moderate",
    images: [
      {
        "src": "/images/destinations/saint-martin.jpg?v=2",
        "alt": "Saint Martin's Island turquoise water and coral shore",
        "altBn": "সেন্ট মার্টিন দ্বীপের প্রবাল তীর",
        "credit": "Local project asset"
      }
    ],
    nearbyStays: ['h-saint-martin-resort', 'h-coral-view-resort'],
    localGuides: ['g-saint-martin-guide'],
    searchKeywords: ["saint martin", "coral island", "island", "sea", "beach", "chhera dwip", "ocean", "snorkeling", "scuba", "marine", "tropical"]
  },
  {
    id: 'kuakata',
    slug: 'kuakata',
    name: "Kuakata Sea Beach",
    nameBn: "কুয়াকাটা সমুদ্র সৈকত",
    sector: 'sea-coastal',
    sectorTitle: 'Sea & Coastal Escape',
    subcategory: 'Beaches',
    division: 'Barishal',
    district: "Patuakhali",
    lat: 21.8167,
    lng: 90.1167,
    verified: true,
    featured: true,
    popular: true,
    summary: "Known as 'Sagar Kanya' (Daughter of the Sea), offering rare panoramic views of both sunrise and sunset over the water.",
    description: "Kuakata is an 18-kilometer scenic sandy beach located in southwestern Bangladesh. Beyond its unique vantage point for both sunrise and sunset, Kuakata is culturally vibrant with an indigenous Rakhine community, ancient Buddhist wells (Kua), and proximity to the Gangamati mangrove forest and Fatrar Char.",
    attractions: ["Sunrise & Sunset Viewpoints", "Gangamati Mangrove Reserve", "Ancient Rakhine Buddhist Temple & 200-year Well", "Jhaubon Pine Forest", "Lal Kakrar Char (Red Crab Beach)"],
    activities: ["Watching Dawn Sunrise and Twilight Sunset", "Motorbike Tours along the shoreline", "Visiting Indigenous Rakhine Weaving Villages", "Exploring Red Crab colonies at sunrise"],
    bestTime: "October to March (Pleasant breeze and calm sea)",
    howToReach: "Accessible directly by luxury highway buses from Dhaka via the Padma Bridge and Payra Bridge in roughly 6 to 7 hours. Alternatively, take an overnight launch cruise from Dhaka Sadarghat to Patuakhali/Barishal, then a 2-hour scenic bus ride.",
    entryFee: "Free public access",
    hours: "Open 24/7",
    travelTips: "Rent a verified local motorcycle or battery van for a tour to the Red Crab Beach and Gangamati during early morning low tide.",
    estimatedBudget: "Budget to Moderate (৳2,500 - ৳5,000 per day)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/kuakata.jpg?v=2",
        "alt": "Golden sunset reflection on Kuakata Sea Beach in Patuakhali",
        "altBn": "পটুয়াখালীর কুয়াকাটা সমুদ্র সৈকতে সোনালী সূর্যাস্তের প্রতিচ্ছবি",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-kuakata-grand', 'h-sagar-kanya-resort'],
    localGuides: ['g-kuakata-guide'],
    searchKeywords: ["kuakata", "sunrise", "sunset", "beach", "sagar kanya", "sea", "ocean", "patuakhali", "barishal", "red crab"]
  },
  {
    id: 'inani-beach',
    slug: 'inani-beach',
    name: "Inani Coral Beach & Marine Drive",
    nameBn: "ইনানী সৈকত ও মেরিন ড্রাইভ",
    sector: 'sea-coastal',
    sectorTitle: 'Sea & Coastal Escape',
    subcategory: 'Marine Drives',
    division: 'Chattogram',
    district: "Cox's Bazar",
    lat: 21.1969,
    lng: 92.0469,
    verified: true,
    featured: false,
    popular: true,
    summary: "Serene beach known for dramatic sharp coral boulders on golden sand bordered by verdant forested hills.",
    description: "Located 32 kilometers south of Cox's Bazar town along the scenic Marine Drive, Inani Beach stands out for its ancient coral rock formations embedded in the golden sand. The seawater here is calmer and clearer than the main town beach, offering quiet serenity against the backdrop of the lush Teknaf hill range.",
    attractions: ["Ancient Coral Stone Boulders", "Himchari Hill Pass", "Marine Drive Sea Cliffs", "Fresh Spring Fountains"],
    activities: ["Exploring Tide Pools and Marine Mollusks", "Open-top Jeep Rides along Marine Drive", "Sunset Photography", "Quiet Beach Lounging"],
    bestTime: "November to March",
    howToReach: "Take a scenic open-air Chander Gari (4WD pickup), CNG auto-rickshaw, or private car from Cox's Bazar town along the 80-km Marine Drive road.",
    entryFee: "Free access",
    hours: "Open daylight hours recommended (06:00 AM - 07:00 PM)",
    travelTips: "Wear protective footwear or sandals when walking over coral boulders as they can be sharp and slippery with green algae.",
    estimatedBudget: "Moderate (৳3,000 - ৳6,000 per day)",
    budgetTier: "Moderate",
    images: [
      {
        "src": "/images/destinations/inani-beach.jpg?v=2",
        "alt": "Coral boulders along the clear tidal shore of Inani Beach in Cox's Bazar",
        "altBn": "কক্সবাজারের ইনানী সৈকতের স্বচ্ছ জলে প্রবাল পাথর",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-inani-resort', 'h-sayeman-resort'],
    localGuides: ['g-coxs-guide-2'],
    searchKeywords: ["inani", "marine drive", "coral beach", "sea", "beach", "himchari", "coastal", "rocks"]
  },
  {
    id: 'nijhum-dwip',
    slug: 'nijhum-dwip',
    name: "Nijhum Dwip National Park",
    nameBn: "নিঝুম দ্বীপ জাতীয় উদ্যান",
    sector: 'sea-coastal',
    sectorTitle: 'Sea & Coastal Escape',
    subcategory: 'Coastal Dunes & Estuaries',
    division: 'Barishal',
    district: "Noakhali",
    lat: 22.0628,
    lng: 91.0028,
    verified: true,
    featured: false,
    popular: false,
    summary: "A tranquil delta island sanctuary home to thousands of spotted chital deer, winter migratory birds, and pristine estuaries.",
    description: "Formed by silt in the Meghna River estuary where it enters the Bay of Bengal, Nijhum Dwip is a remote eco-paradise. Over 40,000 spotted deer roam its protected mangrove forests. The beaches are completely untamed, offering pristine solitude for genuine eco-explorers.",
    attractions: ["Chital Deer Mangrove Sanctuary", "Chowdhury Khal Canoe Trail", "Virgin Mangrove Beaches", "Migratory Waterfowl Colonies"],
    activities: ["Early Morning Deer Watching with Local Rangers", "Canoe Safari through Tidal Mangrove Canals", "Night Stargazing", "Birdwatching"],
    bestTime: "November to February",
    howToReach: "Launch from Dhaka Sadarghat to Hatiya (Tamoruddin), then local trawler or motorcycle crossing the canal to Nijhum Dwip.",
    entryFee: "National Park eco-fee: ৳50",
    hours: "Open daily; forest safaris best at dawn",
    travelTips: "Facilities are basic; carry essential medicines, power banks, and flashlights.",
    estimatedBudget: "Budget (৳2,000 - ৳3,500 per day)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/nijhum-dwip.png?v=2",
        "alt": "Palm trees reflected along the tranquil coastal embankment of Nijhum Dwip",
        "altBn": "নিঝুম দ্বীপের শান্ত উপকূলীয় বাঁধ ও তালগাছের প্রতিচ্ছবি",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-nijhum-resort'],
    localGuides: ['g-nijhum-guide'],
    searchKeywords: ["nijhum dwip", "deer", "island", "estuary", "noakhali", "hatiya", "wildlife", "sea", "mangrove", "nature"]
  },

  // ==========================================
  // SECTOR 2: HILL TRACTS & NATURE
  // ==========================================
  {
    id: 'sajek-valley',
    slug: 'sajek-valley',
    name: "Sajek Valley — Kingdom of Clouds",
    nameBn: "সাজেক ভ্যালি",
    sector: 'hill-nature',
    sectorTitle: 'Hill Tracts & Nature',
    subcategory: 'Cloud Valleys & Hills',
    division: 'Chattogram',
    district: "Rangamati",
    lat: 23.3820,
    lng: 92.2938,
    verified: true,
    featured: true,
    popular: true,
    summary: "A breathtaking hill haven perched 1,800 feet above sea level, where wooden cottages hover above rolling seas of white clouds.",
    description: "Located in Baghaichhari Upazila of Rangamati near the Mizoram border, Sajek Valley is renowned for its surreal weather shifts where fluffy white clouds roll through the living rooms of wooden resorts. With indigenous Lushai, Tripura, and Pankho cultures, Sajek offers an unforgettable blend of mountain serenity and tribal hospitality.",
    attractions: ["Konglak Peak (Highest point of Sajek)", "Ruilui Para Cultural Village", "Helipad Sunrise Point", "Stone Garden", "Sajek Bamboo Bridge", "Alutila Mystery Cave (en route Khagrachhari)"],
    activities: ["Watching the Morning Sea of Clouds (Megher Bhela)", "Hiking to Konglak Para", "Tasting Traditional Bamboo Chicken & Mountain Tea", "Night Stargazing from Wooden Balconies", "Cultural Interaction with Tribal Elders"],
    bestTime: "September to March (Autumn clouds are dense and dramatic; winter brings crisp mountain air)",
    howToReach: "Reach Khagrachhari town by AC bus from Dhaka (6-7 hours). From Khagrachhari, take an authorized 4WD open-top Chander Gari under Bangladesh Army security escort (escorts depart daily at 10:30 AM and 03:00 PM from Dighinala).",
    entryFee: "Sajek Valley entry token: ৳50 per person",
    hours: "Security escort entry times: 10:30 AM and 03:00 PM",
    travelTips: "Pre-book resorts well in advance, especially for weekends. Teletalk and Robi mobile networks have the best connectivity in the hills. Bring winter jackets for chilly evenings.",
    estimatedBudget: "Moderate (৳3,500 - ৳7,000 per day)",
    budgetTier: "Moderate",
    images: [
      {
        "src": "/images/destinations/sajek.jpg?v=2",
        "alt": "Sajek Valley mountain clouds in Rangamati Hill Tracts",
        "altBn": "সাজেক ভ্যালি, রাঙ্গামাটি",
        "credit": "Local project asset"
      }
    ],
    nearbyStays: ['h-sajek-resort', 'h-runmoy-resort'],
    localGuides: ['g-rahim-sajek', 'g-khagrachhari-guide'],
    searchKeywords: ["sajek", "sajek valley", "clouds", "hills", "mountains", "nature", "rangamati", "khagrachhari", "konglak", "megh", "trekking"]
  },
  {
    id: 'nilgiri-bandarban',
    slug: 'nilgiri-bandarban',
    name: "Nilgiri & Bandarban Hill Tracts",
    nameBn: "নীলগিরি ও বান্দরবান পাহাড়",
    sector: 'hill-nature',
    sectorTitle: 'Hill Tracts & Nature',
    subcategory: 'Cloud Valleys & Hills',
    division: 'Chattogram',
    district: "Bandarban",
    lat: 21.9890,
    lng: 92.3380,
    verified: true,
    featured: true,
    popular: true,
    summary: "High-altitude hill station standing 2,200 feet above sea level with jaw-dropping views of cloud canyons and endless mountain horizons.",
    description: "Bandarban represents the wildest and most dramatic mountainous landscape in Bangladesh. Nilgiri Resort, operated by the military, sits at the top of a serpentine ridge where clouds drift through your fingertips. Surrounding destinations include the Golden Temple (Buddha Dhatu Jadi), Chimbuk Hill, and Shailopropat Waterfall.",
    attractions: ["Nilgiri High-Altitude Hill Station", "Chimbuk Hill & Tribal Markets", "Buddha Dhatu Jadi (Golden Temple)", "Shailopropat Cascading Falls", "Nilachol Sunset Point"],
    activities: ["Cloud Watching at Dawn", "Scenic 4WD Ridge Drives", "Exploring Marma and Bawm Villages", "Tasting Fresh Hill Fruits and Jhum Corn", "Panoramic Photography"],
    bestTime: "September to February",
    howToReach: "Take a highway bus from Dhaka to Bandarban town (approx 8 hours). From Bandarban, hire a registered Chander Gari for the 45-km mountain highway climb to Nilgiri.",
    entryFee: "Nilgiri entry: ৳100 per person",
    hours: "Open 07:00 AM - 06:00 PM for day visitors",
    travelTips: "Carry national ID card or passport copies as checkpoints require registration for security purposes. Book Nilgiri hill cottages months ahead.",
    estimatedBudget: "Moderate to High (৳4,000 - ৳8,500 per day)",
    budgetTier: "Moderate",
    images: [
      {
        "src": "/images/destinations/bandarban.jpg?v=2",
        "alt": "Bandarban misty hill ridges",
        "altBn": "বান্দরবানের পাহাড়ি চূড়া",
        "credit": "Local project asset"
      }
    ],
    nearbyStays: ['h-nilgiri-resort', 'h-bandarban-hotel'],
    localGuides: ['g-bandarban-guide'],
    searchKeywords: ["nilgiri", "bandarban", "hills", "mountains", "clouds", "chimbuk", "nilachol", "nature", "trekking"]
  },
  {
    id: 'jaflong',
    slug: 'jaflong',
    name: "Jaflong Stone & River Valley",
    nameBn: "জাফলং",
    sector: 'hill-nature',
    sectorTitle: 'Hill Tracts & Nature',
    subcategory: 'Cloud Valleys & Hills',
    division: 'Sylhet',
    district: "Sylhet",
    lat: 25.1636,
    lng: 92.0175,
    verified: true,
    featured: false,
    popular: true,
    summary: "Scenic river valley at the foothills of the Meghalaya range along the Piyain River.",
    description: "Jaflong lies along the Sylhet-Meghalaya border where the Piyain River flows past stone beds, hanging bridges, and Khasi hills.",
    attractions: ["Piyain River Stone Beds", "Zero Point Border View", "Dauki Hanging Bridge"],
    activities: ["River Boating", "Valley Photography"],
    bestTime: "October to March (Clear river water)",
    howToReach: "Road transport from Sylhet city (approx. 60 km) via Sylhet-Tamabil highway.",
    entryFee: "Check local guidance",
    hours: "Daylight hours recommended",
    travelTips: "Check river water levels during monsoon before crossing by boat.",
    estimatedBudget: "Check local guidance",
    budgetTier: "Budget",
    images: [
      { src: '/images/destinations/jaflong.jpg?v=2', alt: 'Jaflong river and Meghalaya hills in Sylhet', altBn: 'সিলেটের জাফলং নদী ও পাহাড়', credit: 'Local project asset' }
    ],
    nearbyStays: ['h-grand-sultan'],
    localGuides: [],
    searchKeywords: ["jaflong", "sylhet", "piyain", "river", "hills", "valley"]
  },
  {
    id: 'srimangal-tea',
    slug: 'srimangal-tea',
    name: "Srimangal — The Tea Capital of Bangladesh",
    nameBn: "শ্রীমঙ্গল চা বাগান ও লাউয়াছড়া",
    sector: 'hill-nature',
    sectorTitle: 'Hill Tracts & Nature',
    subcategory: 'Tea Estates & Rainforests',
    division: 'Sylhet',
    district: "Moulvibazar",
    lat: 24.3065,
    lng: 91.7296,
    verified: true,
    featured: true,
    popular: true,
    summary: "Rolling emerald tea garden estates, dense tropical rainforest at Lawachara, and rare endangered Western Hoolock Gibbons.",
    description: "Srimangal is celebrated as the tea capital of Bangladesh, containing dozens of historic tea gardens established during the British colonial era. In the heart of the region lies Lawachara National Park, a semi-evergreen rainforest teeming with biodiversity, alongside indigenous Khasia betel-leaf villages and Manipur weaving communities.",
    attractions: ["Finlay & Madhabpur Tea Estates", "Lawachara National Park & Rainforest", "Madhabpur Lake (Blue Lotus sanctuary)", "Baikka Beel Wetland Sanctuary", "Nilkantha Tea Cabin (Famous 7-Layer Tea)", "Hum Hum Waterfall"],
    activities: ["Bicycle Riding through Tea Garden Trails", "Rainforest Trekking to Spot Western Hoolock Gibbons", "Birdwatching at Baikka Beel", "Tasting 7-Layer Tea and Organic Leaf Infusions", "Visiting Manipuri Handicraft Centers"],
    bestTime: "September to March (Lush green post-monsoon; cool and dry in winter)",
    howToReach: "Direct train (Parabat, Upaban, Jayantika Express) from Dhaka Kamalapur Railway Station to Srimangal in 4.5 hours. Alternatively, highway AC buses run from Dhaka and Sylhet.",
    entryFee: "Lawachara National Park: ৳50 per person (Guide recommended: ৳500)",
    hours: "Lawachara Park: 08:00 AM - 05:00 PM; Tea Gardens: Open daylight hours",
    travelTips: "Rent a bicycle to tour the peaceful undulating tea estate roads. For Lawachara, walk quietly and avoid playing loud music to see rare gibbons and hornbills.",
    estimatedBudget: "Budget to Moderate (৳2,500 - ৳5,500 per day)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/sreemangal.jpg?v=2",
        "alt": "Sreemangal tea gardens (temporary image — watermarked)",
        "altBn": "শ্রীমঙ্গলের চা বাগান (অস্থায়ী ছবি)",
        "credit": "Temporary local asset — flagged for watermark replacement",
        "watermarkFlag": true
      }
    ],
    nearbyStays: ['h-grand-sultan', 'h-srimangal-eco-cottage'],
    localGuides: ['g-srimangal-guide'],
    searchKeywords: ["srimangal", "tea", "tea garden", "lawachara", "rainforest", "nature", "sylhet", "moulvibazar", "green", "birds", "gibbon"]
  },
  {
    id: 'tanguar-haor',
    slug: 'tanguar-haor',
    name: "Tanguar Haor & Sunamganj Wetlands",
    nameBn: "টাঙ্গুয়ার হাওর",
    sector: 'hill-nature',
    sectorTitle: 'Hill Tracts & Nature',
    subcategory: 'Wetlands & Haors',
    division: 'Sylhet',
    district: "Sunamganj",
    lat: 25.1228,
    lng: 91.0728,
    verified: true,
    featured: true,
    popular: true,
    summary: "A pristine Ramsar site wetland sanctuary stretching beneath the Meghalaya hills, famous for luxury wooden houseboat expeditions.",
    description: "Tanguar Haor is a globally significant freshwater wetland ecosystem encompassing over 100 square kilometers. During monsoon, it transforms into an inland sea of shimmering turquoise water reflecting the soaring Indian Meghalaya mountains. Traditional engine boats and premium eco-houseboats offer magical multi-day cruises.",
    attractions: ["Watchtower Sanctuary Core", "Jadukata River & Blue Water Stream", "Barekkator & Shimul Bagan (Silk Cotton Tree Forest)", "Niladri Lake (Shahid Siraj Lake)", "Meghalaya Border Panorama"],
    activities: ["Overnight Houseboating on the Open Water", "Swimming in the Crystal-Clear Jadukata River", "Stargazing under Dark Night Skies", "Birdwatching Winter Migratory Waterfowl", "Cycling through Shimul Bagan in Spring"],
    bestTime: "Monsoon (July to September) for high-water houseboat cruising; Winter (December to February) for migratory birdwatching",
    howToReach: "Bus from Dhaka to Sunamganj town (6 hours), then CNG auto-rickshaw or motorbike to Tahirpur Jetty, where pre-booked houseboats await.",
    entryFee: "Haor environmental conservation entry: ৳100 per boat",
    hours: "Boat cruising permitted daylight; night anchoring at designated security spots",
    travelTips: "Always wear life jackets when swimming in open haor water. Never throw plastic or trash into the water.",
    estimatedBudget: "Moderate to High (৳4,500 - ৳9,000 per day for houseboat packages)",
    budgetTier: "Moderate",
    images: [
      {
        "src": "/images/destinations/tanguar-haor.jpg?v=2",
        "alt": "Tourist boat on Tanguar Haor wetlands with Meghalaya hills in the distance",
        "altBn": "মেঘালয় পাহাড়ের পাদদেশে টাঙ্গুয়ার হাওরের জলে ভ্রমণ নৌকা",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-tanguar-houseboat', 'h-tahirpur-lodge'],
    localGuides: ['g-tanguar-guide'],
    searchKeywords: ["tanguar haor", "haor", "houseboat", "sunamganj", "sylhet", "wetland", "jadukata", "water", "nature", "shimul bagan"]
  },
  {
    id: 'ratargul',
    slug: 'ratargul',
    name: "Ratargul Freshwater Swamp Forest",
    nameBn: "রাতারগুল সোয়াম্প ফরেস্ট",
    sector: 'hill-nature',
    sectorTitle: 'Hill Tracts & Nature',
    subcategory: 'Swamp Forests',
    division: 'Sylhet',
    district: "Sylhet",
    lat: 25.0028,
    lng: 91.9328,
    verified: true,
    featured: false,
    popular: true,
    summary: "The only freshwater swamp forest in Bangladesh, where evergreen Millettia trees stand half-submerged in emerald water.",
    description: "Located near Gowainghat in Sylhet along the Gowain River, Ratargul is an enchanted Amazon-like submerged forest. During the monsoon, water levels rise up to 20-30 feet, submerging the roots and lower trunks of Koroch trees. Navigating the quiet forest labyrinth by narrow wooden dinghy boat is an unforgettable eco-adventure.",
    attractions: ["Submerged Koroch Tree Canopies", "Forest Watchtower", "Gowain River Junction", "Rich Avifauna and Water Snakes"],
    activities: ["Silent Dinghy Boat Rowing through Forest Canopy", "Climbing the Observation Watchtower", "Wildlife and Landscape Photography"],
    bestTime: "July to October (Monsoon and post-monsoon when the forest is fully flooded)",
    howToReach: "From Sylhet city (Amberkhana), take a CNG auto-rickshaw or microbus to Motorghat / Ratargul village (approx 1 hour), then hire a local rowing boat.",
    entryFee: "Forest department boat permit: ৳100 per person + Boat hire approx ৳800-৳1,200",
    hours: "06:00 AM - 05:30 PM daily",
    travelTips: "Avoid engine boats inside the forest core to prevent scaring wildlife and damaging submerged vegetation.",
    estimatedBudget: "Budget (৳2,000 - ৳4,000 per day)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/ratargul.png?v=2",
        "alt": "Submerged green canopy of Ratargul Freshwater Swamp Forest in Sylhet",
        "altBn": "সিলেটের রাতারগুল সোয়াম্প ফরেস্টের জলমগ্ন সবুজ অরণ্য",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-sylhet-city-hotel'],
    localGuides: ['g-sylhet-guide'],
    searchKeywords: ["ratargul", "swamp forest", "forest", "swamp", "water", "sylhet", "boat", "nature", "amazon of bangladesh"]
  },
  {
    id: 'sundarbans-mangrove',
    slug: 'sundarbans-mangrove',
    name: "Sundarbans Mangrove Wilderness",
    nameBn: "সুন্দরবন ম্যানগ্রোভ বন",
    sector: 'hill-nature',
    sectorTitle: 'Hill Tracts & Nature',
    subcategory: 'Swamp Forests',
    division: 'Khulna',
    district: "Bagerhat",
    lat: 21.9497,
    lng: 89.1833,
    verified: true,
    featured: true,
    popular: true,
    summary: "The world's largest contiguous mangrove forest and UNESCO World Heritage sanctuary, home to the Royal Bengal Tiger.",
    description: "Spanning the coastal delta of Bangladesh, the Sundarbans is a mystical wilderness of tidal waterways, mudflats, and salt-tolerant Sundari trees. Home to approximately 100 wild Royal Bengal Tigers, saltwater crocodiles, spotted deer, and gangetic dolphins. Multi-day vessel cruises wind through Kotka, Kochikhali, and Hiron Point.",
    attractions: ["Kotka Wildlife Sanctuary & Watchtower", "Jamtola Secluded Tiger Beach", "Kochikhali Mangrove Creek", "Karamjal Wildlife Center", "Hiron Point Reserve"],
    activities: ["Small Boat Silent Creek Safaris", "Tiger Tracking and Pugmark Walks with Forest Guards", "Dolphin Watching in Estuarine Confluences", "Birdwatching over Mangrove Canopies"],
    bestTime: "November to March (Calm winter waters, optimal wildlife visibility)",
    howToReach: "Board multi-day tourist launch cruisers from Khulna (Mongla Port) or take a direct AC bus/train from Dhaka to Khulna/Mongla.",
    entryFee: "Forest Department permit + armed security guard: included in authorized tour packages",
    hours: "Multi-day guided tours only; daylight creek cruises",
    travelTips: "Always travel with registered Sundarbans eco-tour operators with armed forest guards. Never wander into the forest alone.",
    estimatedBudget: "Moderate to Luxury (৳6,000 - ৳15,000 for 3-day all-inclusive package)",
    budgetTier: "Luxury",
    images: [
      {
        "src": "/images/destinations/sundarbans.png?v=2",
        "alt": "Royal Bengal Tigers swimming through mangrove channels in the Sundarbans",
        "altBn": "সুন্দরবনের ম্যানগ্রোভ খালে সাঁতার কাটা রয়্যাল বেঙ্গল টাইগার",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-mongla-resort', 'h-sundarban-cruise'],
    localGuides: ['g-sundarbans-guide'],
    searchKeywords: ["sundarban", "sundarbans", "mangrove", "tiger", "royal bengal tiger", "nature", "khulna", "bagerhat", "wildlife", "safari"]
  },

  // ==========================================
  // SECTOR 3: HISTORICAL & HERITAGE
  // ==========================================
  {
    id: 'ahsan-manzil',
    slug: 'ahsan-manzil',
    name: "Ahsan Manzil (The Pink Palace)",
    nameBn: "আহসান মঞ্জিল",
    sector: 'historical-heritage',
    sectorTitle: 'Historical & Heritage',
    subcategory: 'Forts & Palaces',
    division: 'Dhaka',
    district: "Dhaka",
    lat: 23.7086,
    lng: 90.4060,
    verified: true,
    featured: true,
    popular: true,
    built: "Completed 1872; restored 1888",
    period: "colonial",
    summary: "The majestic pink residential palace of the Nawabs of Dhaka overlooking the Buriganga River, now a grand national museum.",
    description: "Standing on the banks of the Buriganga River in Kumartoli, Old Dhaka, Ahsan Manzil was the official residence and seat of the Nawab family of Dhaka. With its distinct neoclassical dome, grand riverside staircases, and vibrant pink lime plaster facade, it was the focal point of Muslim political leadership and colonial elite society in late 19th-century Bengal.",
    attractions: ["Grand Triple-flight Riverfront Staircase", "Octagonal Central Dome", "Darbar Hall (Audience Room)", "Nawab Family State Bedchambers and Artifacts", "Buriganga Riverfront Promenade"],
    activities: ["Exploring 23 Restored Palace Galleries", "Architectural and Portrait Photography", "Tasting Traditional Old Dhaka Biryani nearby in Nazira Bazar"],
    bestTime: "October to March; pleasant morning hours",
    howToReach: "Located in Kumartoli, Old Dhaka. Take a taxi, ride-share car, or metro to Sadarghat launch terminal area, then a short rickshaw ride through Islampur.",
    entryFee: "Citizens: ৳40, SAARC: ৳100, Foreigners: ৳500 (Online ticketing available)",
    hours: "Saturday to Wednesday: 10:30 AM - 05:30 PM; Friday: 03:00 PM - 07:30 PM; Closed Thursday",
    travelTips: "Avoid bringing large backpacks inside the museum galleries. Best visited on weekdays to avoid long weekend ticket lines.",
    estimatedBudget: "Budget (৳1,000 - ৳2,500 per day)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/ahsan-manzil.jpg?v=2",
        "alt": "Ahsan Manzil (The Pink Palace) historic facade and grand staircase in Old Dhaka",
        "altBn": "পুরান ঢাকার ঐতিহাসিক আহসান মঞ্জিলের গোলাপি প্রাসাদ ও সিঁড়ি",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-buriganga-guesthouse', 'h-shahbagh-inn'],
    localGuides: ['g-old-dhaka-walks'],
    searchKeywords: ["ahsan manzil", "pink palace", "nawab", "palace", "dhaka", "old dhaka", "heritage", "museum", "buriganga", "colonial"]
  },
  {
    id: 'lalbagh-fort',
    slug: 'lalbagh-fort',
    name: "Lalbagh Fort (Fort Aurangabad)",
    nameBn: "লালবাগ কেল্লা",
    sector: 'historical-heritage',
    sectorTitle: 'Historical & Heritage',
    subcategory: 'Forts & Palaces',
    division: 'Dhaka',
    district: "Dhaka",
    lat: 23.7190,
    lng: 90.3882,
    verified: true,
    featured: true,
    popular: true,
    built: "Begun 1678 by Prince Muhammad Azam",
    period: "mughal",
    summary: "A magnificent 17th-century Mughal fortress complex enclosing the marble tomb of Pari Bibi, a three-domed mosque, and the Diwan-i-Aam.",
    description: "Construction of Fort Aurangabad was commissioned in 1678 by Mughal Prince Muhammad Azam, third son of Emperor Aurangzeb, and later continued by Subahdar Shaista Khan. When Shaista Khan’s beloved daughter Iran Dukht (Pari Bibi) passed away suddenly inside the fort, it was regarded as ill-omened and work was stopped. The site stands today as an iconic example of Mughal defensive and funerary architecture in Bengal.",
    attractions: ["Mausoleum of Pari Bibi with Black Basalt and Marble Inlays", "Diwan-i-Aam with Ancient Hammam (Subterranean Bath)", "Three-domed Lalbagh Mosque", "Massive Octagonal Bastion Towers and Secret Tunnels"],
    activities: ["Touring the Mughal Weaponry and Manuscript Museum", "Walking through manicured Charbagh Formal Gardens", "Sunset Photography against Red Sandstone Walls"],
    bestTime: "November to February; early morning provides quiet walks",
    howToReach: "Located in Lalbagh, Old Dhaka. Easily reached by rickshaw or CNG auto-rickshaw from New Market, Azimpur, or Dhaka University campus.",
    entryFee: "Citizens: ৳20, SAARC: ৳100, Foreigners: ৳300",
    hours: "Tuesday to Saturday: 10:00 AM - 05:00 PM; Friday: 02:30 PM - 05:00 PM; Closed Sunday and Monday half-day",
    travelTips: "Wear socks as shoes must be removed when entering the sacred tomb chamber and mosque prayer hall.",
    estimatedBudget: "Budget (৳1,000 - ৳2,000 per day)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/lalbagh-pari-bibi.png?v=2",
        "alt": "Tomb of Pari Bibi and reflecting pool inside Lalbagh Fort in Old Dhaka",
        "altBn": "পুরান ঢাকার লালবাগ কেল্লার ভেতরে পরী বিবির মাজার ও ফোয়ারা",
        "credit": "Local archive"
      },
      {
        "src": "/images/destinations/lalbagh-fort.png?v=2",
        "alt": "Three-domed Mughal mosque inside Lalbagh Fort in Old Dhaka",
        "altBn": "পুরান ঢাকার লালবাগ কেল্লার ভেতরের তিন গম্বুজবিশিষ্ট মুঘল মসজিদ",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-buriganga-guesthouse', 'h-shahbagh-inn'],
    localGuides: ['g-old-dhaka-walks'],
    searchKeywords: ["lalbagh fort", "lalbagh", "fort", "mughal", "pari bibi", "shaista khan", "dhaka", "history", "heritage", "mosque"]
  },
  {
    id: 'sixty-dome-mosque',
    slug: 'sixty-dome-mosque',
    name: "Sixty Dome Mosque (Shait Gumbad Masjid)",
    nameBn: "ষাট গম্বুজ মসজিদ",
    sector: 'historical-heritage',
    sectorTitle: 'Historical & Heritage',
    subcategory: 'Mosques',
    division: 'Khulna',
    district: "Bagerhat",
    lat: 22.6744,
    lng: 89.7417,
    verified: true,
    featured: true,
    popular: true,
    built: "Mid-15th century by Khan Jahan Ali",
    period: "sultanate",
    summary: "UNESCO World Heritage marvel and the largest historic Sultanate-era brick mosque in the Indian subcontinent, featuring 81 domes.",
    description: "Founded in the mid-15th century by the saint-warrior Khan Jahan Ali in historic Khalifatabad (modern-day Bagerhat), this monumental mosque is an engineering triumph. Despite its popular name 'Sixty Domes', the mosque actually features 77 low domes supported by 60 slender stone pillars, plus 4 corner tower domes (total 81). Its thick, tapering brick walls and multiple arched openings represent the pure Khan Jahan architectural style.",
    attractions: ["Hypostyle Prayer Hall with 60 Stone Pillars", "Terracotta Mihrabs with Floral Vines", "Ghora Dighi Massive Sacred Water Tank", "Bagerhat Archaeological Site Museum"],
    activities: ["Studying 15th-Century Medieval Sultanate Brickwork", "Walking along the Quiet Banks of Ghora Dighi Lake", "Visiting Khan Jahan Ali's Tomb and Sacred Crocodile Pond nearby"],
    bestTime: "November to March (Dry, pleasant temperatures)",
    howToReach: "Take a highway bus from Dhaka to Bagerhat via the Padma Bridge (approx 4.5 hours). From Khulna city, it is just a 40-minute drive by bus or private car.",
    entryFee: "Citizens: ৳20, Foreigners: ৳300",
    hours: "09:00 AM - 05:00 PM daily",
    travelTips: "Combine with a visit to Khan Jahan Ali's Mazar and Nine Dome Mosque located within a few kilometers.",
    estimatedBudget: "Budget to Moderate (৳2,000 - ৳4,500 per day)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/sixty-dome-mosque.png?v=2",
        "alt": "Sixty Dome Mosque (Shait Gumbad Masjid) red-brick facade and garden pathway in Bagerhat",
        "altBn": "বাগেরহাটের ষাট গম্বুজ মসজিদের লাল ইটের সম্মুখভাগ ও বাগান পথ",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-bagerhat-rest', 'h-mongla-resort'],
    localGuides: ['g-bagerhat'],
    searchKeywords: ["sixty dome mosque", "shait gumbad", "bagerhat", "unesco", "mosque", "khan jahan ali", "sultanate", "heritage", "history"]
  },
  {
    id: 'paharpur',
    slug: 'paharpur',
    name: "Somapura Mahavihara (Paharpur)",
    nameBn: "সোমপুর মহাবিহার (পাহাড়পুর)",
    sector: 'historical-heritage',
    sectorTitle: 'Historical & Heritage',
    subcategory: 'Archaeological Sites',
    division: 'Rajshahi',
    district: "Naogaon",
    lat: 25.0315,
    lng: 88.9770,
    verified: true,
    featured: true,
    popular: true,
    built: "Late 8th century (Pala Emperor Dharmapala)",
    period: "ancient",
    summary: "One of the largest and most famous ancient Buddhist monasteries in the world, designated as a UNESCO World Heritage Site.",
    description: "Somapura Mahavihara was built in the late 8th century under King Dharmapala of the Pala Dynasty. Covering nearly 27 acres, this colossal quadripartite monastic city housed scholars and monks from Tibet, China, and across Asia. Its towering cruciform central temple, decorated with hundreds of exquisite terracotta relief plaques, inspired Southeast Asian temple architecture including Pagan in Myanmar and Angkor Wat in Cambodia.",
    attractions: ["Towering Terracotta Central Cruciform Shrine", "177 Monastic Cells and Assembly Halls", "Paharpur Archaeological Site Museum", "Sandstone Reliefs of Hindu and Buddhist Deities"],
    activities: ["Walking the Monastic Outer Perimeter Walkway", "Admiring Ancient Terracotta Panels Depicting Folk Life", "Studying Pala Buddhist Architecture"],
    bestTime: "October to February",
    howToReach: "Take a train (Drutojan or Ekota Express) from Dhaka to Jamalganj Railway Station (Naogaon), then a short 5-km auto-rickshaw ride. Alternatively, base in Bogura or Joypurhat and take a private car.",
    entryFee: "Citizens: ৳20, Foreigners: ৳300",
    hours: "09:00 AM - 05:00 PM (Closed Sunday)",
    travelTips: "Carry plenty of water and wear sun hats as the open courtyard is vast with little shade during mid-day.",
    estimatedBudget: "Budget to Moderate (৳2,500 - ৳5,000 per day)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/paharpur.jpg?v=2",
        "alt": "Cruciform central brick stupa at Somapura Mahavihara in Paharpur, Naogaon",
        "altBn": "নওগাঁর পাহাড়পুরে সোমপুর মহাবিহারের কেন্দ্রীয় ইটের স্তূপ",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-paharpur-stay', 'h-bogura-hotel'],
    localGuides: ['g-varendra'],
    searchKeywords: ["paharpur", "somapura mahavihara", "buddhist", "monastery", "unesco", "archaeological", "pala dynasty", "naogaon", "rajshahi", "ancient"]
  },
  {
    id: 'mahasthangarh',
    slug: 'mahasthangarh',
    name: "Mahasthangarh (Ancient Pundranagar)",
    nameBn: "মহাস্থানগড়",
    sector: 'historical-heritage',
    sectorTitle: 'Historical & Heritage',
    subcategory: 'Archaeological Sites',
    division: 'Rajshahi',
    district: "Bogura",
    lat: 24.9608,
    lng: 89.3444,
    verified: true,
    featured: false,
    popular: true,
    built: "3rd Century BCE to 12th Century CE",
    period: "ancient",
    summary: "The oldest fortified archaeological city citadel in Bangladesh, the ancient capital of the Pundravardhana civilization.",
    description: "Dating back to at least the 3rd century BCE (Mauryan period), Mahasthangarh contains the fortified remnants of Pundranagar on the banks of the sacred Karatoya River. Excavations have revealed defensive ramparts, Mauryan Brahmi inscriptions, Buddhist mounds, Gupta terracotta plaques, and the tomb of the Sufi saint Shah Sultan Balkhi Mahisawar.",
    attractions: ["Bairagir Bhita & Govinda Bhita Temples", "Gokul Medh (Behula's Basor Ghar)", "Mahasthangarh Site Museum", "Jiyat Kunda (Well of Life)", "Ancient Fortified Ramparts"],
    activities: ["Exploring 2,300-year-old City Walls", "Visiting Gokul Medh Buddhist Stupa", "Tasting Bogura's World-Famous Curd (Doi) in Town"],
    bestTime: "November to February",
    howToReach: "Highway AC bus from Dhaka to Bogura town (approx 4 hours), then a 20-minute CNG auto-rickshaw north along the Bogura-Rangpur highway.",
    entryFee: "Citizens: ৳20, Foreigners: ৳300",
    hours: "09:00 AM - 05:00 PM (Closed Sunday)",
    travelTips: "Hire a knowledgeable local guide to understand the multiple stratigraphic layers of the excavation sites.",
    estimatedBudget: "Budget (৳2,000 - ৳4,000 per day)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/mahasthangarh.jpg?v=2",
        "alt": "Ancient brick archaeological ruins at Mahasthangarh in Bogura",
        "altBn": "বগুড়ার মহাস্থানগড়ের প্রাচীন ইটের প্রত্নতাত্ত্বিক ধ্বংসাবশেষ",
        "credit": "Local archive"
      },
      {
        "src": "/images/destinations/mahasthangarh-gokul-medh.png?v=2",
        "alt": "Gokul Medh terraced brick mound at Mahasthangarh in Bogura",
        "altBn": "বগুড়ার মহাস্থানগড়ের গোকুল মেধ প্রত্নতাত্ত্বিক ঢিবি",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-bogura-hotel'],
    localGuides: ['g-varendra'],
    searchKeywords: ["mahasthangarh", "bogura", "ancient city", "pundranagar", "archaeology", "history", "gokul medh", "mauryan"]
  },
  {
    id: 'kantajew-temple',
    slug: 'kantajew-temple',
    name: "Kantajew Temple (Kantanagar Temple)",
    nameBn: "কান্তজীউ মন্দির",
    sector: 'historical-heritage',
    sectorTitle: 'Historical & Heritage',
    subcategory: 'Temples',
    division: 'Rangpur',
    district: "Dinajpur",
    lat: 25.7925,
    lng: 88.6653,
    verified: true,
    featured: true,
    popular: true,
    built: "Completed 1752 by Maharaja Ramnath",
    period: "colonial",
    summary: "One of the most ornate late medieval terracotta Hindu temples in the subcontinent, recounting the entire Ramayana and Mahabharata.",
    description: "Built over 48 years by Maharaja Pran Nath and his adopted son Ram Nath, Kantajew Temple is an awe-inspiring nawaratna (nine-spired) brick temple on the banks of the Dhepa River. Every square inch of its outer and inner walls is adorned with tens of thousands of intricately carved terracotta tiles that depict scenes from the Hindu epics, court life, and contemporary Mughal-colonial society.",
    attractions: ["Epic Ramayana Terracotta Narrative Panels", "Nawaratna Architectural Layout", "Dhepa Riverbank Setting", "Annual Ras Mela Gathering Ground"],
    activities: ["Inspecting Detailed Terracotta Craftsmanship with Binoculars or Telephoto Lens", "Attending the Historic Ras Mela (held on full moon of Kartik)", "Exploring Rural Dinajpur Villages"],
    bestTime: "November to February",
    howToReach: "Take a train or overnight AC bus from Dhaka to Dinajpur town (7 hours), then a 20-km auto-rickshaw or taxi north to Kantanagar village.",
    entryFee: "Free access to temple grounds",
    hours: "06:00 AM - 07:00 PM daily",
    travelTips: "Remove shoes before stepping onto the temple plinth. Photography of outer terracotta walls is welcomed.",
    estimatedBudget: "Budget to Moderate (৳2,500 - ৳4,500 per day)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/kantajew-temple.jpg?v=2",
        "alt": "Kantajew Temple terracotta facade in Dinajpur",
        "altBn": "কান্তজীউ মন্দির, দিনাজপুর",
        "credit": "Local project asset"
      }
    ],
    nearbyStays: ['h-dinajpur-guest'],
    localGuides: ['g-north-terracotta'],
    searchKeywords: ["kantajew", "kantanagar", "temple", "terracotta", "dinajpur", "rangpur", "hindu temple", "heritage", "history"]
  },
  {
    id: 'panam-city',
    slug: 'panam-city',
    name: "Panam City & Sonargaon",
    nameBn: "পানাম নগর ও সোনারগাঁও",
    sector: 'historical-heritage',
    sectorTitle: 'Historical & Heritage',
    subcategory: 'Colonial Heritage',
    division: 'Dhaka',
    district: "Narayanganj",
    lat: 23.6480,
    lng: 90.5980,
    verified: true,
    featured: true,
    popular: true,
    built: "Late 19th to early 20th century",
    period: "colonial",
    summary: "A hauntingly beautiful 19th-century merchant ghost town lined with 52 opulent Indo-European mansions, once the medieval capital of Bengal.",
    description: "Panam City is an exceptionally preserved historic settlement located in Sonargaon, the medieval capital of Bengal under Isa Khan. In the 19th century, wealthy Hindu merchant families built single- and two-story brick mansions blending neoclassical European ornamentation, Corinthian columns, and Mughal balconies along a single 600-meter paved boulevard.",
    attractions: ["52 Restored Merchant Palaces along Panam Street", "Sonargaon Folk Art and Craft Museum (Bara Sardar Bari)", "Historic Goaldi Sultanate Mosque (1519 CE)", "Isa Khan Heritage Moats and Canals"],
    activities: ["Walking the Eerie and Elegant Panam Main Street", "Exploring Folk Craft Exhibits at Bara Sardar Bari", "Watching Traditional Jamdani Sari Weavers at Work"],
    bestTime: "October to March (Ideal day trip from Dhaka)",
    howToReach: "Only 30 km southeast of Dhaka via the Dhaka-Chittagong Highway. Take a highway bus to Mograpara bus stand (Sonargaon), then a 10-minute auto-rickshaw.",
    entryFee: "Citizens: ৳30, Foreigners: ৳300",
    hours: "Tuesday to Saturday: 09:00 AM - 05:00 PM; Closed Sunday and Monday half-day",
    travelTips: "Do not climb onto crumbling balconies or fragile window frames. Hire an official guide at the gate to hear historical stories of the merchant families.",
    estimatedBudget: "Budget (৳1,200 - ৳3,000 for day trip)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/panam-city.jpg?v=2",
        "alt": "Historic colonial merchant mansions along Panam Nagar street in Sonargaon",
        "altBn": "সোনারগাঁওয়ের পানাম নগরের ঐতিহাসিক বণিক প্রাসাদ ও রাজপথ",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-sonargaon-lodge'],
    localGuides: ['g-sonargaon'],
    searchKeywords: ["panam city", "panam nagar", "sonargaon", "ghost town", "colonial", "mansions", "narayanganj", "dhaka", "history", "heritage"]
  },
  {
    id: 'puthia-temples',
    slug: 'puthia-temples',
    name: "Puthia Temple Complex",
    nameBn: "পুঠিয়া রাজবাড়ি ও মন্দির",
    sector: 'historical-heritage',
    sectorTitle: 'Historical & Heritage',
    subcategory: 'Temples',
    division: 'Rajshahi',
    district: "Rajshahi",
    lat: 24.3644,
    lng: 88.8375,
    verified: true,
    featured: false,
    popular: true,
    built: "18th and 19th centuries",
    period: "colonial",
    summary: "The highest concentration of historic Hindu terracotta temples in Bangladesh surrounding a grand zamindar palace and peaceful moated lakes.",
    description: "Puthia features an extraordinary cluster of 14 monumental temples and a grand neoclassic palace arranged around tranquil water tanks (Shiva Sagar). The complex includes the five-spired Pancharatna Govinda Temple (famed for exquisite terracotta reliefs), the monumental white Shiva Temple, and the multi-story Jagaddhatri Temple.",
    attractions: ["Bhubaneswar Shiva Temple (Largest Shiva temple in Bangladesh)", "Pancharatna Govinda Temple with Terracotta Panels", "Puthia Rajbari (Palace of Rani Hemanta Kumari)", "Shiva Dighi Moat and Lake Gardens"],
    activities: ["Admiring Unique Chala and Ratna Style Temple Architecture", "Strolling around the Peaceful Sacred Ponds", "Photography of Terracotta Sculptures"],
    bestTime: "October to March",
    howToReach: "Located 30 km east of Rajshahi city along the Rajshahi-Natore highway. Easily accessible by local bus or private taxi from Rajshahi in 40 minutes.",
    entryFee: "Free entry to temple courtyards",
    hours: "Open daylight hours (07:00 AM - 06:00 PM)",
    travelTips: "Can be conveniently combined with a visit to Natore Rajbari on the same day trip from Rajshahi.",
    estimatedBudget: "Budget (৳1,500 - ৳3,000 per day)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/puthia-rajbari.png?v=2",
        "alt": "Puthia Rajbari palace reflected in the tranquil pond in Rajshahi",
        "altBn": "রাজশাহীর পুঠিয়া রাজবাড়ি ও দিঘির জলে প্রতিচ্ছবি",
        "credit": "Local archive"
      },
      {
        "src": "/images/destinations/puthia-temple.png?v=2",
        "alt": "Pancharatna Govinda Temple and pond at Puthia Temple Complex",
        "altBn": "পুঠিয়া মন্দির চত্বরের পঞ্চরত্ন গোবিন্দ মন্দির ও দিঘি",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-rajshahi-residency'],
    localGuides: ['g-varendra'],
    searchKeywords: ["puthia", "puthia temples", "rajshahi", "temple", "shiva temple", "rajbari", "terracotta", "heritage", "history"]
  },
  {
    id: 'shalban-vihara',
    slug: 'shalban-vihara',
    name: "Shalban Vihara & Mainamati Ruins",
    nameBn: "শালবন বিহার ও ময়নামতি",
    sector: 'historical-heritage',
    sectorTitle: 'Historical & Heritage',
    subcategory: 'Archaeological Sites',
    division: 'Chattogram',
    district: "Cumilla",
    lat: 23.4314,
    lng: 91.1344,
    verified: true,
    featured: false,
    popular: true,
    built: "8th Century CE (King Bhavadeva of Deva Dynasty)",
    period: "ancient",
    summary: "Ancient 8th-century Buddhist monastic city and excavation complex nestled in the Lalmai hills, once a thriving center of Asian learning.",
    description: "Excavated in the 1950s within the Salban forest in the Lalmai-Mainamati ridge of Cumilla, Shalban Vihara was a celebrated seat of Buddhist higher learning. Built by King Bhavadeva of the Deva dynasty, it contains 115 monastic cells arranged around a central cruciform sanctuary. The adjoining archaeological museum exhibits invaluable bronze statues, coins, terracotta seals, and royal copper plates.",
    attractions: ["115 Ancient Monastic Student Dormitory Cells", "Cruciform Central Sanctum", "Mainamati Archaeological Museum", "Ananda Vihara & Kutila Mura ruins nearby", "Cumilla War Cemetery"],
    activities: ["Touring the Monastic Ruins", "Viewing Golden Bronze Buddha Statues in the Museum", "Tasting Traditional Cumilla Rasomalai at Matri Bhander"],
    bestTime: "November to February",
    howToReach: "Only 2 hours from Dhaka via the Dhaka-Chattogram 4-lane highway or railway to Cumilla station, then 8 km southwest to Kotbari.",
    entryFee: "Citizens: ৳20, Foreigners: ৳300",
    hours: "09:00 AM - 05:00 PM (Closed Sunday)",
    travelTips: "Be sure to stop by the legendary Matri Bhander in Manoharpur, Cumilla to taste authentic authentic Rasomalai.",
    estimatedBudget: "Budget (৳1,500 - ৳3,000 for day trip)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/shalban-vihara.jpg?v=2",
        "alt": "Central brick staircase and Buddhist monastery ruins at Shalban Vihara in Cumilla",
        "altBn": "কুমিল্লার শালবন বিহারের কেন্দ্রীয় ইটের সিঁড়ি ও বৌদ্ধ বিহারের ধ্বংসাবশেষ",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-cumilla-inn'],
    localGuides: ['g-mainamati'],
    searchKeywords: ["shalban vihara", "mainamati", "cumilla", "buddhist", "vihara", "monastery", "archaeology", "ancient", "lalmai"]
  },
  {
    id: 'tajhat-palace',
    slug: 'tajhat-palace',
    name: "Tajhat Palace (Tajhat Rajbari)",
    nameBn: "তাজহাট জমিদার বাড়ি",
    sector: 'historical-heritage',
    sectorTitle: 'Historical & Heritage',
    subcategory: 'Forts & Palaces',
    division: 'Rangpur',
    district: "Rangpur",
    lat: 25.7225,
    lng: 89.2667,
    verified: true,
    featured: false,
    popular: true,
    built: "Completed 1917 by Maharaja Gopal Lal Roy",
    period: "colonial",
    summary: "A grand 20th-century neoclassical royal palace resembling a mini-Ahsan Manzil, set amid majestic gardens and reflecting ponds.",
    description: "Built in the early 20th century by Maharaja Kumar Gopal Lal Roy, Tajhat Palace boasts a 76-meter neoclassical facade crowned by an octagonal ribbed dome with Corinthian pillars imported from Italy. Today it functions as the Rangpur Archaeological Museum, exhibiting ancient Sanskrit manuscripts, Terracotta seals, and Mughal weaponry.",
    attractions: ["Imported Italian White Marble Grand Staircase", "Octagonal Central Dome", "Manicured Royal Lawns and Water Lily Ponds", "Ancient Terracotta and Inscription Gallery"],
    activities: ["Walking the Symmetrical Palace Corridors", "Photographing Grand Neoclassical Architecture", "Picnicking in Palace Gardens"],
    bestTime: "October to March",
    howToReach: "Located 6 km south of Rangpur city center. Accessible via rickshaw, auto-rickshaw, or taxi from Rangpur railway or bus terminal.",
    entryFee: "Citizens: ৳20, Foreigners: ৳300",
    hours: "10:00 AM - 05:00 PM (Closed Sunday)",
    travelTips: "Best photographed during late afternoon golden hour when light hits the white and pale yellow facade.",
    estimatedBudget: "Budget (৳1,500 - ৳3,000 per day)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/tajhat-palace.png?v=2",
        "alt": "Tajhat Palace white neoclassical facade and marble staircase in Rangpur",
        "altBn": "রংপুরের তাজহাট জমিদার বাড়ির সাদা প্রাসাদ ও মার্বেল সিঁড়ি",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-dinajpur-guest'],
    localGuides: ['g-north-terracotta'],
    searchKeywords: ["tajhat palace", "tajhat rajbari", "rangpur", "palace", "zamindar", "neoclassical", "heritage", "history"]
  },
  {
    id: 'shah-jalal-shrine',
    slug: 'shah-jalal-shrine',
    name: "Dargah-e-Hazrat Shah Jalal",
    nameBn: "হযরত শাহজালাল (রহঃ) মাজার",
    sector: 'historical-heritage',
    sectorTitle: 'Historical & Heritage',
    subcategory: 'Shrines & Memorials',
    division: 'Sylhet',
    district: "Sylhet",
    lat: 24.9015,
    lng: 91.8698,
    verified: true,
    featured: false,
    popular: true,
    built: "14th Century CE",
    period: "sultanate",
    summary: "The celebrated 14th-century spiritual sanctuary and Sufi shrine of Hazrat Shah Jalal (R), visited by millions of pilgrims.",
    description: "The Dargah complex of Hazrat Shah Jalal is one of the most revered spiritual landmarks in the Bengal delta. Surrounding the tomb of the 14th-century Sufi master is a centuries-old mosque, a sacred tank filled with legendary catfish (Gajar Mach), and flocks of sacred blue-rock pigeons (Jalali Kobutor). The atmosphere resonates with mystical devotional warmth.",
    attractions: ["Mausoleum Tomb of Hazrat Shah Jalal", "Sacred Catfish Pond (Pukur)", "Jalali Pigeons Courtyard", "Ancient Chula (Cooking Hearth) and Well"],
    activities: ["Soaking in the Spiritual and Devotional Ambience", "Feeding the Sacred Catfish and Blue Pigeons", "Evening Qawwali and Sufi Chants"],
    bestTime: "Year-round (Evenings are peaceful and spiritual)",
    howToReach: "Located in the heart of Sylhet city (Dargah Gate). Reachable by rickshaw or taxi from anywhere in Sylhet within 15 minutes.",
    entryFee: "Free entry for all visitors of every faith",
    hours: "Open 24 hours daily (Tomb visiting hours: 06:00 AM - 10:00 PM)",
    travelTips: "Visitors must dress modestly (arms and legs covered; women should cover their heads). Shoes must be deposited at the entrance desk.",
    estimatedBudget: "Budget (৳1,000 - ৳2,500 per day)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/shah-jalal-shrine.png?v=2",
        "alt": "Entrance gate of Dargah-e-Hazrat Shah Jalal (R) in Sylhet",
        "altBn": "সিলেটের হযরত শাহজালাল (রহঃ) দরগাহ শরীফের প্রবেশদ্বার",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-sylhet-city-hotel'],
    localGuides: ['g-sylhet'],
    searchKeywords: ["shah jalal", "dargah", "shrine", "sylhet", "sufi", "mazar", "spiritual", "history", "heritage"]
  },
  {
    id: 'choto-sona-mosque',
    slug: 'choto-sona-mosque',
    name: "Choto Sona Mosque (Small Golden Mosque)",
    nameBn: "ছোট সোনা মসজিদ",
    sector: 'historical-heritage',
    sectorTitle: 'Historical & Heritage',
    subcategory: 'Mosques',
    division: 'Rajshahi',
    district: "Chapai Nawabganj",
    lat: 24.8017,
    lng: 88.1500,
    verified: true,
    featured: false,
    popular: true,
    built: "1493–1519 CE (Sultan Husain Shah)",
    period: "sultanate",
    summary: "The 'Gem of Bengal Sultanate architecture', built of dark black stone with 15 gilded domes in historic Gaur.",
    description: "Built during the reign of Sultan Alauddin Husain Shah between 1493 and 1519, Choto Sona Mosque in historic Gaur is famous for its fifteen gilded domes that once shone brilliantly in the sun. The exterior is clad in black basalt stone carved with delicate floral foliage and terracotta rosettes, demonstrating the pinnacle of Bengal's medieval stone masonry.",
    attractions: ["15 Low Carved Domes", "Black Basalt Stone Cladding with Floral Arabesques", "Royal Gallery (Badshah-ka-Takht)", "Tahkhana Palace and Darasbari Mosque nearby"],
    activities: ["Admiring Sultanate Stone Carving", "Visiting the Tahkhana Palace complex", "Exploring the border ruins of historic Gaur city"],
    bestTime: "November to February",
    howToReach: "Reach Chapai Nawabganj or Rajshahi by bus/train, then take a local vehicle to Shibganj (Gaur border area, approx 35 km).",
    entryFee: "Citizens: ৳20, Foreigners: ৳300",
    hours: "09:00 AM - 05:00 PM daily",
    travelTips: "A passport or NID is useful to carry as the historic ruins of Gaur lie right along the international border.",
    estimatedBudget: "Budget (৳1,500 - ৳3,500 per day)",
    budgetTier: "Budget",
    images: [
      {
        "src": "/images/destinations/choto-sona-mosque.jpg?v=2",
        "alt": "Black basalt stone exterior and carved arches of Choto Sona Mosque in Gaur",
        "altBn": "গৌড়ের ছোট সোনা মসজিদের কালো পাথরের দেয়াল ও কারুকার্যময় খিলান",
        "credit": "Local archive"
      }
    ],
    nearbyStays: ['h-rajshahi-residency'],
    localGuides: ['g-varendra'],
    searchKeywords: ["choto sona mosque", "small golden mosque", "gaur", "chapai nawabganj", "sultanate", "mosque", "stone", "heritage"]
  }
];

export function getDestinationById(id) {
  if (!id) return null;
  return DESTINATIONS.find(d => d.id.toLowerCase() === id.toLowerCase() || d.slug.toLowerCase() === id.toLowerCase()) || null;
}

export function getDestinationsBySector(sectorId) {
  if (!sectorId) return DESTINATIONS;
  return DESTINATIONS.filter(d => d.sector.toLowerCase() === sectorId.toLowerCase());
}

export function searchDestinations({ query = '', sector = '', district = '', budget = '', subcategory = '' } = {}) {
  const q = query.trim().toLowerCase();
  return DESTINATIONS.filter(d => {
    if (sector && d.sector.toLowerCase() !== sector.toLowerCase()) return false;
    if (subcategory && d.subcategory.toLowerCase() !== subcategory.toLowerCase()) return false;
    if (district && d.district.toLowerCase() !== district.toLowerCase() && d.division.toLowerCase() !== district.toLowerCase()) return false;
    if (budget && d.budgetTier && d.budgetTier.toLowerCase() !== budget.toLowerCase()) return false;
    if (!q) return true;

    // Search query matching across name, location, keywords, attractions
    const matchesName = d.name.toLowerCase().includes(q) || (d.nameBn && d.nameBn.includes(q));
    const matchesLocation = d.district.toLowerCase().includes(q) || d.division.toLowerCase().includes(q);
    const matchesSummary = d.summary.toLowerCase().includes(q) || d.description.toLowerCase().includes(q);
    const matchesSubcategory = d.subcategory.toLowerCase().includes(q);
    const matchesKeywords = d.searchKeywords && d.searchKeywords.some(kw => kw.toLowerCase().includes(q) || q.includes(kw.toLowerCase()));
    const matchesAttractions = d.attractions && d.attractions.some(a => a.toLowerCase().includes(q));

    return matchesName || matchesLocation || matchesSummary || matchesSubcategory || matchesKeywords || matchesAttractions;
  });
}
