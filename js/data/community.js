/**
 * Wander & Heritage — Community & Heritage Preservation Central Database
 * Community submissions, preservation alerts, researcher papers, and field updates.
 */

export const COMMUNITY_POSTS = [
  {
    id: 'c-preserve-1',
    author: 'Dr. Afsana Parveen',
    authorRole: 'Verified Researcher',
    verified: true,
    placeId: 'paharpur',
    placeName: 'Somapura Mahavihara (Paharpur)',
    sector: 'historical-heritage',
    type: 'research',
    badge: 'Archaeological Survey',
    title: 'Drainage Restoration & Salt Efflorescence at Somapura Mahavihara',
    body: 'Recent microclimate measurements around the north-facing central sanctum indicate ground moisture retention during post-monsoon months. Visitors are advised not to lean on salt-affected lower terracotta friezes. Our conservation team is implementing porous lime-grout stabilization.',
    createdAt: '2026-10-14',
    status: 'Approved',
    likes: 47,
    comments: [
      { author: 'Tanvir Hossain', text: 'Thank you Dr. Parveen. We remind our tour groups daily to stay on the flagged walkways.', date: '2026-10-15' }
    ]
  },
  {
    id: 'c-preserve-2',
    author: 'Shabbir Chowdhury',
    authorRole: 'Registered Traveler',
    verified: false,
    placeId: 'saint-martins',
    placeName: "Saint Martin's Island",
    sector: 'sea-coastal',
    type: 'preservation-alert',
    badge: 'Eco-Alert',
    title: 'Plastic Cleanup & Dead Coral Protection at Chhera Dwip',
    body: 'Visited Chhera Dwip during low tide yesterday. It is heartbreaking to see single-use water bottles left on the tide pools. If you visit, please bring your trash back to your resort in Teknaf or mainland. Never buy coral souvenirs from vendors as it fuels illegal extraction.',
    createdAt: '2026-10-02',
    status: 'Approved',
    likes: 89,
    comments: [
      { author: 'Mohiuddin Kalu (Local Guide)', text: 'Our island youth association conducts weekly beach sweeps every Friday morning. Visitors are welcome to join!', date: '2026-10-03' }
    ]
  },
  {
    id: 'c-preserve-3',
    author: 'Rahim Ahmed',
    authorRole: 'Verified Local Guide',
    verified: true,
    placeId: 'sajek-valley',
    placeName: 'Sajek Valley',
    sector: 'hill-nature',
    type: 'tip',
    badge: 'Traveler Tip',
    title: 'Cultural Etiquette When Visiting Konglak & Ruilui Indigenous Paras',
    body: 'When wandering through indigenous Lushai and Tripura hamlets in Sajek, please always ask permission before photographing village elders, weaving looms, or inside residential homes. Dress modestly and support local weaving cooperatives directly.',
    createdAt: '2026-09-28',
    status: 'Approved',
    likes: 63,
    comments: []
  },
  {
    id: 'c-preserve-4',
    author: 'Prof. Zahid Hasan',
    authorRole: 'Verified Researcher',
    verified: true,
    placeId: 'panam-city',
    placeName: 'Panam City & Sonargaon',
    sector: 'historical-heritage',
    type: 'research',
    badge: 'Conservation Update',
    title: 'Documentation of Structural Cracks in 19th-Century Merchant Mansions',
    body: 'Building No. 17 and No. 24 require urgent structural retrofitting. Uncontrolled vegetation growth on roof balustrades has expanded brick fissures. We submitted our preliminary engineering report to the Department of Archaeology.',
    createdAt: '2026-09-12',
    status: 'Approved',
    likes: 35,
    comments: []
  },
  {
    id: 'c-preserve-5',
    author: 'Tahmidur Rahman',
    authorRole: 'Registered Traveler',
    verified: false,
    placeId: 'tanguar-haor',
    placeName: 'Tanguar Haor & Sunamganj',
    sector: 'hill-nature',
    type: 'tip',
    badge: 'Haor Guidelines',
    title: 'Best Night Anchoring Spots and Noise Pollution Rules',
    body: 'Tanguar Haor has strict sanctuary regulations prohibiting loud soundboxes after 8:00 PM to protect roosting migratory waterfowl. Ensure your houseboat operator docks at designated security moorings near Tahirpur police camp.',
    createdAt: '2026-08-20',
    status: 'Approved',
    likes: 54,
    comments: []
  }
];

export function getCommunityPosts(type = 'all', status = 'Approved') {
  return COMMUNITY_POSTS.filter(p => {
    if (status && p.status !== status) return false;
    if (type !== 'all' && p.type !== type) return false;
    return true;
  });
}
