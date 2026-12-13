// ===================================================================
// ONE CALL SERVICE BANGLADESH — POWERFUL SEARCH & DISCOVERY ENGINE v3.0
// Features: Bilingual (Bangla & English), Phonetic / Banglish matching,
// Synonym expansion, Multi-tier relevance scoring, & Highlight helpers
// ===================================================================

// 1. COMPREHENSIVE SYNONYM & KEYWORD DICTIONARY
export const SEARCH_SYNONYMS = {
  // AC & Climate
  'ac': ['এসি', 'এয়ার কন্ডিশনার', 'জেট ওয়াশ', 'কুলিং', 'গ্যাস রিফিল', 'সার্ভিসিং', 'air conditioner', 'cooling', 'jetwash', 'gas charge', 'inverter'],
  'এসি': ['ac', 'air conditioner', 'jet wash', 'কুলিং', 'গ্যাস', 'মাস্টার সার্ভিসিং'],
  'cooling': ['ac', 'এসি', 'ফ্রিজ'],
  'jet wash': ['ac', 'এসি জেট ওয়াশ', 'ক্লিনিং'],

  // Electronics & Home Appliances
  'fridge': ['ফ্রিজ', 'refrigerator', 'deep fridge', 'ডিপ ফ্রিজ', 'ঠান্ডা', 'কম্প্রেসর'],
  'ফ্রিজ': ['fridge', 'refrigerator', 'ডিপ ফ্রিজ', 'কুলিং', 'গ্যাস রিফিল'],
  'washing machine': ['ওয়াশিং মেশিন', 'কাপড় ধোয়া', 'laundry', 'ড্রাম রিপেয়ার'],
  'ওয়াশিং মেশিন': ['washing machine', 'ওভেন', 'মাইক্রোওয়েভ'],
  'oven': ['ওভেন', 'মাইক্রোওয়েভ', 'microwave'],
  'tv': ['টিভি', 'television', 'led tv', 'ডিসপ্লে'],
  'টিভি': ['tv', 'television', 'স্মার্ট টিভি'],
  'ips': ['আইপিএস', 'ইনভার্টার', 'ব্যাটারি', 'generator', 'জেনারেটর', 'ইউপিএস', 'ups'],
  'আইপিএস': ['ips', 'inverter', 'ব্যাটারি', 'জেনারেটর'],

  // Electrical & Wiring
  'electric': ['ইলেকট্রিক', 'ইলেকট্রিশিয়ান', 'কারেন্ট', 'সুইচ', 'ফ্যান', 'লাইট', 'wiring', 'সার্কিট', 'শর্ট সার্কিট'],
  'ইলেকট্রিক': ['electric', 'electrician', 'কারেন্ট', 'সুইচ', 'ফ্যান', 'ওয়্যারিং', 'বিদ্যুৎ'],
  'current': ['ইলেকট্রিক', 'কারেন্ট', 'লোডশেডিং', 'আইপিএস'],
  'fan': ['ফ্যান', 'সিলিং ফ্যান', 'exhaust fan'],
  'light': ['লাইট', 'টিউবলাইট', 'বাতি'],

  // Plumbing & Sanitary
  'plumber': ['প্লাম্বার', 'প্লাম্বিং', 'পাইপলাইন', 'লিক', 'ট্যাপ', 'পানির মোটর', 'বেসিন', 'কমোড', 'water pipe'],
  'প্লাম্বার': ['plumber', 'plumbing', 'পাইপ', 'ট্যাপ', 'পানির লাইন', 'মোটর'],
  'পানি': ['প্লাম্বার', 'প্লাম্বিং', 'পানির মোটর', 'ওয়াটার পাম্প'],
  'pipe': ['পাইপলাইন', 'প্লাম্বার', 'লিকেজ'],

  // Cleaning & Pest Control
  'cleaning': ['ক্লিনিং', 'হোম ডিপ ক্লিনিং', 'সাফ', 'ওয়াশ', 'deep clean', 'ঝাড়ু', 'জীবাণুনাশক'],
  'ক্লিনিং': ['cleaning', 'ডিপ ক্লিন', 'জীবাণুনাশক', 'ওয়াশ'],
  'pest control': ['পেস্ট কন্ট্রোল', 'তেলাপোকা', 'ছারপোকা', 'ইঁদুর', 'কীটপতঙ্গ', 'জীবাণু'],
  'তেলাপোকা': ['pest control', 'পেস্ট কন্ট্রোল', 'কীটপতঙ্গ'],
  'ছারপোকা': ['pest control', 'পেস্ট কন্ট্রোল'],

  // Vehicles (Bike & Car)
  'bike': ['বাইক', 'মোটরসাইকেল', 'motorcycle', 'scooter', 'মাস্টার সার্ভিসিং', 'মবিল', 'চাকা', 'পাংচার', 'ইঞ্জিন'],
  'বাইক': ['bike', 'motorcycle', 'মোটরসাইকেল', 'অয়েল চেঞ্জ', 'সার্ভিসিং'],
  'motorcycle': ['মোটরসাইকেল', 'বাইক', 'bike'],
  'car': ['গাড়ি', 'গাড়ি', 'car repair', 'প্রাইভেট কার', 'ইঞ্জিন', 'ব্রেক', 'অয়েল', 'ওয়াশ', 'অটোমোবাইল'],
  'গাড়ি': ['car', 'গাড়ি মেরামত', 'প্রাইভেট কার', 'ট্যাক্সি', 'রেন্ট এ কার', 'টুইং'],
  'গাড়ি': ['car', 'গাড়ি মেরামত', 'প্রাইভেট কার'],
  'cng': ['সিএনজি', 'অটোরিকশা', 'auto rickshaw'],
  'সিএনজি': ['cng', 'অটো', 'অটোরিকশা'],
  'towing': ['টুইং', 'টোট্রাক', 'গাড়ি টানা', 'ব্রেকডাউন'],
  'roadside': ['রোডসাইড', 'জরুরি সাহায্য', 'পাংচার', 'ব্যাটারি জাম্পস্টার্ট'],

  // Emergency & Medicine
  'medicine': ['ওষুধ', 'ঔষধ', 'প্রেসক্রিপশন', 'ফার্মেসি', 'জরুরি ওষুধ', 'first aid', 'ফার্স্ট এইড', 'ব্যান্ডেজ'],
  'ওষুধ': ['medicine', 'ঔষধ', 'প্রেসক্রিপশন', 'ফার্মেসি', 'ডেলিভারি', 'ফার্স্ট এইড'],
  'ঔষধ': ['medicine', 'ওষুধ', 'প্রেসক্রিপশন'],
  'pharmacy': ['ফার্মেসি', 'ওষুধ', 'মেডিসিন'],
  'emergency': ['জরুরি', 'ইমারজেন্সি', 'দ্রুত', '২৪ ঘণ্টা'],
  'জরুরি': ['emergency', 'urgent', 'তাৎক্ষণিক', 'ওষুধ', 'অ্যাম্বুলেন্স'],

  // Grocery & Daily Shopping
  'grocery': ['কাঁচাবাজার', 'বাজার', 'মুদি দোকান', 'bazaar', 'চাল', 'ডাল', 'তেল', 'সুপারশপ', 'shopping'],
  'কাঁচাবাজার': ['grocery', 'বাজার', 'সবজি', 'তাজা সবজি', 'শাকসবজি'],
  'বাজার': ['bazaar', 'grocery', 'কাঁচাবাজার', 'মাছ', 'মাংস', 'সবজি', 'মুদি'],
  'bazaar': ['বাজার', 'কাঁচাবাজার', 'grocery'],
  'mach': ['মাছ', 'তাজা মাছ', 'ইলিশ', 'রুই'],
  'মাছ': ['মাছ বাজার', 'কাঁচাবাজার', 'fish'],
  'মাংস': ['মাংস বাজার', 'গরুর মাংস', 'মুরগি', 'meat'],

  // Food & Restaurant
  'food': ['খাবার', 'রেস্টুরেন্ট', 'বার্গার', 'বিরিয়ানি', 'ফাস্ট ফুড', 'লাঞ্চ', 'ডিনার', 'restaurant'],
  'খাবার': ['food', 'রেস্টুরেন্ট', 'বিরিয়ানি', 'ফাস্ট ফুড'],
  'cake': ['কেক', 'বেকারি', 'মিষ্টি', 'পেস্ট্রি', 'birthday cake'],
  'কেক': ['cake', 'বেকারি', 'জন্মদিনের কেক'],

  // Parcel & Courier
  'parcel': ['পার্সেল', 'কুরিয়ার', 'ডকুমেন্ট', 'চিঠি', 'প্যাকেট', 'ডেলিভারি', 'courier'],
  'পার্সেল': ['parcel', 'কুরিয়ার', 'ডেলিভারি', 'মালামাল'],
  'courier': ['কুরিয়ার', 'পার্সেল', 'parcel', 'ডেলিভারি'],
  'কুরিয়ার': ['courier', 'পার্সেল', 'ডেলিভারি'],

  // Moving & Shifting
  'shifting': ['শিফটিং', 'বাসা বদল', 'বাসা শিফটিং', 'হোম শিফটিং', 'moving', 'ট্রাক', 'পিকআপ', 'ভ্যান', 'লেবার'],
  'শিফটিং': ['shifting', 'বাসা পরিবর্তন', 'অফিস শিফটিং', 'পিকআপ ভ্যান', 'লেবার'],
  'বাসা বদল': ['shifting', 'হোম শিফটিং', 'পিকআপ', 'ট্রাক'],
  'truck': ['ট্রাক', 'ছোট ট্রাক', 'পিকআপ ভ্যান', 'পরিবহন'],
  'পিকআপ': ['pickup', 'ট্রাক', 'পিকআপ ভ্যান'],

  // Vehicle Rental
  'rental': ['রেন্টাল', 'ভাড়া', 'রেন্ট এ কার', 'rent a car', 'গাড়ি ভাড়া', 'হাইয়েস', 'মাইক্রোবাস', 'ড্রাইভার সহ'],
  'ভাড়া': ['rental', 'গাড়ি ভাড়া', 'রেন্টাল', 'কার রেন্টাল'],
  'রেন্ট এ কার': ['rent a car', 'rental', 'কার রেন্টাল', 'প্রাইভেট কার ভাড়া'],

  // Travel & Tickets
  'travel': ['ভ্রমণ', 'ট্যুর', 'ট্যুরিজম', 'tourism', 'হোটেল', 'টিকিট', 'বাস টিকিট', 'এয়ার টিকিট', 'সেন্ট মার্টিন', 'saint martin', 'শিপ'],
  'ট্যুর': ['tour', 'travel', 'ভ্রমণ', 'ট্যুর প্যাকেজ', 'হোটেল বুকিং', 'সেন্ট মার্টিন', 'saint martin'],
  'saint martin': ['সেন্ট মার্টিন', 'সেন্টমার্টিন', 'saint', 'ship', 'শিপ', 'জাহাজ', 'ট্যুর', 'travel', 'cruise'],
  'সেন্ট মার্টিন': ['saint martin', 'সেন্টমার্টিন', 'শিপ', 'জাহাজ', 'ট্যুর', 'travel', 'cruise'],
  'hotel': ['হোটেল', 'রিসোর্ট', 'কক্সবাজার', 'সাজেক', 'সেন্ট মার্টিন'],
  'ticket': ['টিকিট', 'বাসের টিকিট', 'বিমান টিকিট', 'air ticket', 'শিপ টিকেট', 'ship ticket'],

  // Personal Assistance
  'assistance': ['সহায়তা', 'পার্সোনাল অ্যাসিস্ট্যান্ট', 'বিল পেমেন্ট', 'লাইন ধরা', 'কাজ করে দেওয়া'],
  'সহায়তা': ['assistance', 'errand', 'কাজ', 'বিল দেওয়া'],
};

// 2. TRENDING POPULAR SEARCH SUGGESTIONS
export const TRENDING_SEARCHES = [
  { label: 'এসি জেট ওয়াশ', labelEn: 'AC Jet Wash', query: 'এসি জেট ওয়াশ', icon: 'Sparkles', color: '#0284C7' },
  { label: 'জরুরি ওষুধ ডেলিভারি', labelEn: 'Emergency Medicine', query: 'জরুরি ওষুধ', icon: 'Clock', color: '#E11D48' },
  { label: 'টাটকা কাঁচাবাজার', labelEn: 'Fresh Grocery', query: 'কাঁচাবাজার', icon: 'ShoppingBasket', color: '#10B981' },
  { label: 'মোটরসাইকেল সার্ভিসিং', labelEn: 'Bike Servicing', query: 'মোটরসাইকেল', icon: 'Wrench', color: '#0369A1' },
  { label: 'বাসা শিফটিং ও পিকআপ', labelEn: 'Home Shifting', query: 'বাসা শিফটিং', icon: 'Truck', color: '#6366F1' },
  { label: 'প্রাইভেট কার রেন্টাল', labelEn: 'Car Rental', query: 'কার রেন্টাল', icon: 'Car', color: '#F59E0B' },
  { label: 'প্লাম্বিং ও পাইপ রিপেয়ার', labelEn: 'Plumbing Repair', query: 'প্লাম্বিং', icon: 'Wrench', color: '#0D9488' },
  { label: 'হোম ডিপ ক্লিনিং', labelEn: 'Home Deep Cleaning', query: 'ক্লিনিং', icon: 'Home', color: '#8B5CF6' },
];

// 3. TEXT NORMALIZATION (Bangla & English)
export function normalizeText(text) {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[।.,\/#!$%\^&\*;:{}=\-_`~()?"'’]/g, ' ')
    .replace(/\s+/g, ' ');
}

// 4. POWERFUL MULTI-TIER SEARCH & RANKING ALGORITHM
export function searchServices(services = [], query = '', categories = []) {
  const cleanQuery = normalizeText(query);
  if (!cleanQuery) return [];

  const queryWords = cleanQuery.split(' ').filter(Boolean);

  // Expand query words with synonyms
  const expandedTerms = new Set([...queryWords]);
  queryWords.forEach((word) => {
    if (SEARCH_SYNONYMS[word]) {
      SEARCH_SYNONYMS[word].forEach((syn) => expandedTerms.add(normalizeText(syn)));
    }
  });

  const scoredResults = services
    .map((service) => {
      let score = 0;
      const nameBn = normalizeText(service.nameBn);
      const nameEn = normalizeText(service.name);
      const desc = normalizeText(service.shortDesc);
      const catId = normalizeText(service.categoryId);

      // Find matching category name
      const categoryObj = categories.find((c) => c.id === service.categoryId);
      const catNameBn = categoryObj ? normalizeText(categoryObj.nameBn) : '';
      const catNameEn = categoryObj ? normalizeText(categoryObj.name) : '';

      // TIER 1: Exact Query Matches (Ultra high relevance)
      if (nameBn === cleanQuery || nameEn === cleanQuery) {
        score += 150;
      } else if (nameBn.startsWith(cleanQuery) || nameEn.startsWith(cleanQuery)) {
        score += 100;
      } else if (nameBn.includes(cleanQuery) || nameEn.includes(cleanQuery)) {
        score += 75;
      }

      // TIER 2: Category Match
      if (cleanQuery.includes(catId) || catNameBn.includes(cleanQuery) || catNameEn.includes(cleanQuery)) {
        score += 50;
      }

      // TIER 3: Word-by-word matching
      queryWords.forEach((w) => {
        if (nameBn.includes(w)) score += 35;
        if (nameEn.includes(w)) score += 30;
        if (catNameBn.includes(w) || catNameEn.includes(w)) score += 20;
        if (desc.includes(w)) score += 15;
      });

      // TIER 4: Expanded Synonyms Matching
      expandedTerms.forEach((term) => {
        if (nameBn.includes(term)) score += 25;
        if (nameEn.includes(term)) score += 20;
        if (desc.includes(term)) score += 10;
        if (catNameBn.includes(term)) score += 15;
      });

      // TIER 5: Special tag or badge boost
      if (service.badge && normalizeText(service.badge).includes(cleanQuery)) {
        score += 20;
      }

      return {
        ...service,
        categoryNameBn: categoryObj?.nameBn || service.categoryId,
        categoryNameEn: categoryObj?.name || service.categoryId,
        categoryColor: categoryObj?.color || '#0284C7',
        categoryIcon: categoryObj?.iconName || 'Wrench',
        searchScore: score,
      };
    })
    .filter((s) => s.searchScore > 0 && s.active !== false)
    .sort((a, b) => b.searchScore - a.searchScore);

  return scoredResults;
}

// 5. SEARCH HISTORY MANAGEMENT (LocalStorage)
const HISTORY_KEY = 'ocs_search_history_v1';

export function getSearchHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveSearchHistory(term) {
  if (!term || !term.trim()) return;
  try {
    const clean = term.trim();
    const current = getSearchHistory();
    const updated = [clean, ...current.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error(err);
  }
}

export function removeSearchHistory(term) {
  try {
    const current = getSearchHistory();
    const updated = current.filter((item) => item !== term);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function clearSearchHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
    return [];
  } catch {
    return [];
  }
}

// 6. QUERY HIGHLIGHT HELPER (returns array of fragments)
export function getHighlightedTextParts(text = '', query = '') {
  if (!text) return [{ text: '', match: false }];
  const cleanQ = query.trim().toLowerCase();
  if (!cleanQ) return [{ text, match: false }];

  const lower = text.toLowerCase();
  const index = lower.indexOf(cleanQ);

  if (index === -1) {
    return [{ text, match: false }];
  }

  const before = text.slice(0, index);
  const matched = text.slice(index, index + cleanQ.length);
  const after = text.slice(index + cleanQ.length);

  return [
    { text: before, match: false },
    { text: matched, match: true },
    { text: after, match: false },
  ];
}
