import { ALL_SERVICES } from '../data/servicesData';

/**
 * Categories that involve physical item/parcel/grocery/food/moving delivery
 * where "Delivery Area", "Delivery Fee", and "Delivery Man / Rider" apply.
 */
export const DELIVERY_CATEGORY_IDS = new Set([
  'grocery-shopping',
  'food-delivery',
  'emergency-delivery',
  'parcel-courier',
  'anything-delivery',
  'moving-services',
]);

const DELIVERY_KEYWORDS = [
  'কেক',
  'খাবার',
  'রেস্টুরেন্ট',
  'বাজার',
  'মুদি',
  'ওষুধ',
  'পার্সেল',
  'কুরিয়ার',
  'ডেলিভারি',
  'বাসা পরিবর্তন',
  'মালামাল',
  'cake',
  'food',
  'bakery',
  'grocery',
  'bazaar',
  'medicine',
  'parcel',
  'courier',
  'delivery',
  'moving',
];

/**
 * Resolves the canonical categoryId for either a categoryId string, service object, or booking object.
 */
export function resolveCategoryId(input, servicesList = ALL_SERVICES) {
  if (!input) return '';
  if (typeof input === 'string') return input;

  if (input.categoryId) return input.categoryId;
  if (input.category) return input.category;

  const list = Array.isArray(servicesList) && servicesList.length > 0 ? servicesList : ALL_SERVICES;
  if (input.serviceId) {
    const byId = list.find((s) => s.id === input.serviceId);
    if (byId?.categoryId) return byId.categoryId;
  }
  if (input.serviceName) {
    const cleanName = String(input.serviceName).trim().toLowerCase();
    const byName = list.find(
      (s) =>
        s.nameBn?.trim().toLowerCase() === cleanName ||
        s.name?.trim().toLowerCase() === cleanName
    );
    if (byName?.categoryId) return byName.categoryId;
    if (DELIVERY_KEYWORDS.some((kw) => cleanName.includes(kw))) {
      return 'anything-delivery';
    }
  }
  return '';
}

/**
 * Returns true if the given categoryId, service, or booking represents a delivery-type order.
 */
export function isDeliveryCategory(input, servicesList = ALL_SERVICES) {
  const catId = resolveCategoryId(input, servicesList);
  return DELIVERY_CATEGORY_IDS.has(catId);
}

/**
 * Returns category-appropriate role labels (Rider/Delivery Man, Technician, Driver, Specialist)
 * so delivery orders like Birthday Cake never say "Technician Assigned".
 */
export function getServiceRoleLabels(input, _lang = 'bn', servicesList = ALL_SERVICES) {
  const catId = resolveCategoryId(input, servicesList);

  if (DELIVERY_CATEGORY_IDS.has(catId)) {
    return {
      isDelivery: true,
      workerBn: 'ডেলিভারি ম্যান / রাইডার',
      workerEn: 'Delivery Rider',
      assignedLabelBn: 'ডেলিভারি ম্যান নির্ধারিত',
      assignedLabelEn: 'Delivery Rider Assigned',
      assignedDescBn: 'অভিজ্ঞ ডেলিভারি ম্যান / রাইডার নির্ধারিত হয়েছে',
      assignedDescEn: 'Verified delivery rider assigned',
      inProgressLabelBn: 'ডেলিভারির পথে',
      inProgressLabelEn: 'Out for Delivery',
      inProgressDescBn: 'ডেলিভারি ম্যান আপনার অর্ডার নিয়ে রওনা দিয়েছেন',
      inProgressDescEn: 'Delivery rider is on the way with your order',
      assigningTextBn: 'নিকটতম ডেলিভারি ম্যান / রাইডার নির্ধারণ করা হচ্ছে...',
      assigningTextEn: 'Assigning nearest verified delivery rider...',
      pendingHeaderBn: 'ডেলিভারি ম্যান নির্ধারণ প্রক্রিয়াধীন:',
      pendingHeaderEn: 'Delivery rider assignment in progress:',
      pendingDescBn: 'অ্যাডমিন স্টাফ অনুমোদন করার সাথে সাথেই আপনি এখানে ডেলিভারি ম্যানের ছবি, ফোন নম্বর ও বিস্তারিত দেখতে পাবেন।',
      pendingDescEn: 'Once Admin approves, full delivery rider details will appear here.',
      verifiedBadgeBn: '✓ ১০০% NID ভেরিফাইড ডেলিভারি রাইডার নিয়োজিত',
      verifiedBadgeEn: '✓ 100% NID Verified Rider Assigned',
      adminApprovedHeaderBn: 'অ্যাডমিন অনুমোদিত ডেলিভারি ম্যান / রাইডার',
      adminApprovedHeaderEn: 'Admin Approved Delivery Rider',
      callTitleBn: 'ডেলিভারি ম্যানকে সরাসরি কল করুন',
      callTitleEn: 'Call Delivery Rider Directly',
      dispatchEmoji: '🛵',
      subtitleBn: 'আপনার বুকিং আইডি দিয়ে রিয়েল-টাইম ডেলিভারি স্ট্যাটাস ও রাইডারের তথ্য দেখুন',
      subtitleEn: 'Track real-time order status & assigned rider details with your Booking ID',
    };
  }

  if (catId === 'vehicle-rental') {
    return {
      isDelivery: false,
      workerBn: 'ড্রাইভার / গাড়ি',
      workerEn: 'Driver',
      assignedLabelBn: 'ড্রাইভার নির্ধারিত',
      assignedLabelEn: 'Driver Assigned',
      assignedDescBn: 'অভিজ্ঞ ড্রাইভার ও গাড়ি নির্ধারিত হয়েছে',
      assignedDescEn: 'Verified driver & vehicle assigned',
      inProgressLabelBn: 'যাত্রার জন্য পথে',
      inProgressLabelEn: 'On the Way',
      inProgressDescBn: 'ড্রাইভার নির্ধারিত গাড়ি নিয়ে পিকআপ পয়েন্টে আসছেন',
      inProgressDescEn: 'Driver is heading to your pickup location',
      assigningTextBn: 'গাড়ি ও অভিজ্ঞ ড্রাইভার নির্ধারণ করা হচ্ছে...',
      assigningTextEn: 'Assigning vehicle & verified driver...',
      pendingHeaderBn: 'ড্রাইভার নির্ধারণ প্রক্রিয়াধীন:',
      pendingHeaderEn: 'Driver assignment in progress:',
      pendingDescBn: 'অ্যাডমিন স্টাফ অনুমোদন করার সাথে সাথেই আপনি এখানে ড্রাইভারের ছবি, ফোন নম্বর ও বিস্তারিত দেখতে পাবেন।',
      pendingDescEn: 'Once Admin approves, full driver details will appear here.',
      verifiedBadgeBn: '✓ ১০০% NID ভেরিফাইড ড্রাইভার নিয়োজিত',
      verifiedBadgeEn: '✓ 100% NID Verified Driver Assigned',
      adminApprovedHeaderBn: 'অ্যাডমিন অনুমোদিত ড্রাইভার',
      adminApprovedHeaderEn: 'Admin Approved Driver',
      callTitleBn: 'ড্রাইভারকে সরাসরি কল করুন',
      callTitleEn: 'Call Driver Directly',
      dispatchEmoji: '🚗',
      subtitleBn: 'আপনার বুকিং আইডি দিয়ে রিয়েল-টাইম গাড়ি ও ড্রাইভারের তথ্য দেখুন',
      subtitleEn: 'Track real-time booking status & driver details with your Booking ID',
    };
  }

  if (catId === 'travel-tourism' || catId === 'personal-assistance') {
    return {
      isDelivery: false,
      workerBn: 'সার্ভিস কর্মী',
      workerEn: 'Service Specialist',
      assignedLabelBn: 'কর্মী নির্ধারিত',
      assignedLabelEn: 'Specialist Assigned',
      assignedDescBn: 'অভিজ্ঞ সার্ভিস কর্মী নির্ধারিত হয়েছে',
      assignedDescEn: 'Verified specialist assigned',
      inProgressLabelBn: 'কাজে নিয়োজিত',
      inProgressLabelEn: 'In Progress',
      inProgressDescBn: 'নির্ধারিত কর্মী আপনার কাজটি সম্পন্ন করছেন',
      inProgressDescEn: 'Assigned specialist is handling your request',
      assigningTextBn: 'দক্ষ সার্ভিস কর্মী নির্ধারণ করা হচ্ছে...',
      assigningTextEn: 'Assigning verified service specialist...',
      pendingHeaderBn: 'সার্ভিস কর্মী নির্ধারণ প্রক্রিয়াধীন:',
      pendingHeaderEn: 'Specialist assignment in progress:',
      pendingDescBn: 'অ্যাডমিন স্টাফ অনুমোদন করার সাথে সাথেই আপনি এখানে কর্মীর ছবি, ফোন নম্বর ও বিস্তারিত দেখতে পাবেন।',
      pendingDescEn: 'Once Admin approves, full specialist details will appear here.',
      verifiedBadgeBn: '✓ ১০০% NID ভেরিফাইড সার্ভিস কর্মী নিয়োজিত',
      verifiedBadgeEn: '✓ 100% NID Verified Specialist Assigned',
      adminApprovedHeaderBn: 'অ্যাডমিন অনুমোদিত সার্ভিস কর্মী',
      adminApprovedHeaderEn: 'Admin Approved Specialist',
      callTitleBn: 'কর্মীকে সরাসরি কল করুন',
      callTitleEn: 'Call Specialist Directly',
      dispatchEmoji: '🤝',
      subtitleBn: 'আপনার বুকিং আইডি দিয়ে রিয়েল-টাইম সার্ভিস স্ট্যাটাস ও কর্মীর তথ্য দেখুন',
      subtitleEn: 'Track real-time service status & specialist details with your Booking ID',
    };
  }

  // Default: Technical / Home Repair / Vehicle Repair
  return {
    isDelivery: false,
    workerBn: 'টেকনিশিয়ান',
    workerEn: 'Technician',
    assignedLabelBn: 'টেকনিশিয়ান নির্ধারিত',
    assignedLabelEn: 'Technician Assigned',
    assignedDescBn: 'এক্সপার্ট টেকনিশিয়ান নির্ধারিত হয়েছে',
    assignedDescEn: 'Expert technician assigned',
    inProgressLabelBn: 'কাজে নিয়োজিত',
    inProgressLabelEn: 'In Progress',
    inProgressDescBn: 'টেকনিশিয়ান ঠিকানায় এসে কাজ করছেন',
    inProgressDescEn: 'Technician working at premises',
    assigningTextBn: 'নিকটতম টেকনিশিয়ান নির্ধারণ করা হচ্ছে...',
    assigningTextEn: 'Assigning nearest verified technician...',
    pendingHeaderBn: 'টেকনিশিয়ান নির্ধারণ প্রক্রিয়াধীন:',
    pendingHeaderEn: 'Technician assignment in progress:',
    pendingDescBn: 'অ্যাডমিন স্টাফ অনুমোদন করার সাথে সাথেই আপনি এখানে টেকনিশিয়ানের ছবি, ফোন নম্বর ও বিস্তারিত দেখতে পাবেন।',
    pendingDescEn: 'Once Admin approves, full technician details will appear here.',
    verifiedBadgeBn: '✓ ১০০% NID ভেরিফাইড টেকনিশিয়ান নিয়োজিত',
    verifiedBadgeEn: '✓ 100% NID Verified Technician Assigned',
    adminApprovedHeaderBn: 'অ্যাডমিন অনুমোদিত টেকনিশিয়ান / কর্মী',
    adminApprovedHeaderEn: 'Admin Approved Technician / Staff',
    callTitleBn: 'টেকনিশিয়ানকে সরাসরি কল করুন',
    callTitleEn: 'Call Technician Directly',
    dispatchEmoji: '🛠️',
    subtitleBn: 'আপনার বুকিং আইডি দিয়ে রিয়েল-টাইম সার্ভিস স্ট্যাটাস ও টেকনিশিয়ানের তথ্য দেখুন',
    subtitleEn: 'Track real-time service status & technician details with your Booking ID',
  };
}
