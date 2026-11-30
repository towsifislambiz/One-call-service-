import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import IconRenderer from '../components/IconRenderer';
import {
  ArrowLeft,
  Star,
  Clock,
  CheckCircle2,
  PhoneCall,
  Search,
  Sparkles,
  ShieldCheck,
  Tag,
  ChevronRight,
  Filter,
  Check,
  Zap,
  Snowflake,
  Wind,
  Droplets,
  Refrigerator,
  Package,
  Wrench,
  ShoppingBag,
  Utensils,
  Pill,
  HeartHandshake,
  Truck,
  Building,
  Plane,
  Bus,
  Activity,
  FileText,
  Gift,
  Coffee,
  ShoppingBasket,
  Users,
} from 'lucide-react';

// Dedicated Sub-Category and Vehicle Data for All 11 Categories
const CATEGORY_SUBCATEGORIES = {
  'vehicle-rental': [
    {
      id: 'bike',
      number: '১',
      nameBn: 'বাইক (Bike)',
      nameEn: 'Motorcycle / Bike',
      tagline: 'ঘণ্টা/দৈনিক রাইড',
      iconType: 'bike',
      color: 'from-amber-500 via-orange-500 to-amber-600',
      textColor: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      activeRing: 'ring-amber-500',
      capacity: '১ - ২ জন যাত্রী',
      eta: '১০ - ১৫ মিনিট',
      fareType: 'ফিক্সড ৪ ঘণ্টা বা দূরত্বভিত্তিক',
      specs: '১০০ সিসি থেকে ১৬০ সিসি সুজুকি/হোন্ডা/ইয়ামাহা বাইক। জ্যাম এড়িয়ে দ্রুত পৌঁছাতে অভিজ্ঞ রাইডার সহ বাইক সার্ভিস।',
      serviceId: 'rent-bike-hourly',
    },
    {
      id: 'cng',
      number: '২',
      nameBn: 'সিএনজি (CNG)',
      nameEn: 'CNG Auto Rickshaw',
      tagline: 'রিজার্ভ ও লোকাল ট্রিপ',
      iconType: 'cng',
      color: 'from-emerald-500 via-green-600 to-teal-700',
      textColor: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
      activeRing: 'ring-emerald-500',
      capacity: '৩ - ৪ জন যাত্রী',
      eta: '১৫ - ২০ মিনিট',
      fareType: 'কোটেশন / ট্রিপ রিজার্ভ',
      specs: 'গ্রিন সিএনজি ফোর-স্ট্রোক অটোরিকশা। পরিবার বা ছোট দলের জন্য কক্সবাজার শহরের ভেতর ও সৈকত রোডে সুরক্ষিত ভ্রমণ।',
      serviceId: 'rent-cng-booking',
    },
    {
      id: 'jeep',
      number: '৩',
      nameBn: 'জিপ (Jeep)',
      nameEn: 'Chander Gari / Jeep',
      tagline: 'চান্দের গাড়ি ও ৪x৪ ট্যুর',
      iconType: 'jeep',
      color: 'from-blue-600 via-indigo-600 to-slate-800',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      activeRing: 'ring-blue-600',
      capacity: '৮ - ১২ জন যাত্রী',
      eta: '২০ - ৩০ মিনিট',
      fareType: 'দৈনিক / স্পট ট্যুর প্যাকেজ',
      specs: 'শক্তিশালী ৪x৪ খোলা চান্দের গাড়ি ও মাহিন্দ্রা জিপ। মেরিন ড্রাইভ, হিমছড়ি, ইনানী বিচ ও পাহাড়ি রোডে উন্মুক্ত বাতাস উপভোগের সেরা গাড়ি।',
      serviceId: 'rent-jeep-hiace',
    },
    {
      id: 'car',
      number: '৪',
      nameBn: 'কার (Car)',
      nameEn: 'Sedan / Noah / Hiace',
      tagline: 'প্রাইভেট কার ও নোয়া',
      iconType: 'car',
      color: 'from-sky-500 via-blue-600 to-indigo-700',
      textColor: 'text-sky-600',
      bgColor: 'bg-sky-50',
      borderColor: 'border-sky-200',
      activeRing: 'ring-sky-500',
      capacity: '৪ - ৮ জন যাত্রী (লাগেজ সহ)',
      eta: '১৫ - ২৫ মিনিট',
      fareType: 'দৈনিক বা এয়ারপোর্ট পিকআপ',
      specs: 'ফুল এসি সেডান কার (এক্সিও, প্রিমিও, অ্যালিয়ন) ও ফ্যামিলি মাইক্রোবাস (নোয়া, ভক্সি, হাইস)। ভিআইপি ও পরিবারের আরামদায়ক ট্রাভেল।',
      serviceId: 'rent-private-car-hourly',
    },
    {
      id: 'auto',
      number: '৫',
      nameBn: 'অটো (Auto)',
      nameEn: 'TomTom / Easybike',
      tagline: 'টমটম ও ব্যাটারি অটো',
      iconType: 'auto',
      color: 'from-teal-500 via-cyan-600 to-emerald-700',
      textColor: 'text-teal-600',
      bgColor: 'bg-teal-50',
      borderColor: 'border-teal-200',
      activeRing: 'ring-teal-500',
      capacity: '৪ - ৫ জন যাত্রী',
      eta: '১০ - ১৫ মিনিট',
      fareType: 'সাশ্রয়ী লোকাল ভাড়া',
      specs: 'কক্সবাজার শহরের পরিবেশবান্ধব ব্যাটারি টমটম ও ইজিবাইক। বাজার, হোটেল-মোটেল জোন ও অলিগলিতে সহজ সাশ্রয়ী যাতায়াত।',
      serviceId: 'rent-auto-tomtom',
    },
  ],
  'home-repair': [
    {
      id: 'electric',
      nameBn: 'ইলেকট্রিক ও ওয়্যারিং',
      nameEn: 'Electrical',
      tagline: 'শর্ট সার্কিট, সুইচ ও ফ্যান',
      iconType: 'electric',
      color: 'from-amber-500 to-yellow-600',
      textColor: 'text-amber-600',
      bgColor: 'bg-amber-50',
      activeRing: 'ring-amber-500',
      serviceId: 'home-electric-repair',
    },
    {
      id: 'ac',
      nameBn: 'এসি জেট ওয়াশ ও সার্ভিস',
      nameEn: 'AC Service',
      tagline: 'ইনস্টলেশন, ওয়াশ ও গ্যাস',
      iconType: 'ac',
      color: 'from-sky-500 to-blue-600',
      textColor: 'text-sky-600',
      bgColor: 'bg-sky-50',
      activeRing: 'ring-sky-500',
      serviceId: 'home-ac-servicing',
    },
    {
      id: 'plumbing',
      nameBn: 'প্লাম্বিং ও পাইপলাইন',
      nameEn: 'Plumbing',
      tagline: 'লিকেজ, মোটর ও ট্যাপ',
      iconType: 'plumbing',
      color: 'from-blue-500 to-cyan-600',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
      activeRing: 'ring-blue-500',
      serviceId: 'home-plumbing-service',
    },
    {
      id: 'fridge',
      nameBn: 'ফ্রিজ ও ওভেন মেরামত',
      nameEn: 'Fridge & Oven',
      tagline: 'রেফ্রিজারেটর ও মাইক্রোওয়েভ',
      iconType: 'fridge',
      color: 'from-indigo-500 to-purple-600',
      textColor: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      activeRing: 'ring-indigo-500',
      serviceId: 'home-fridge-repair',
    },
    {
      id: 'cleaning',
      nameBn: 'ডিপ ক্লিনিং ও পেস্ট',
      nameEn: 'Deep Cleaning',
      tagline: 'বাসা ও কিচেন জীবাণুমুক্ত',
      iconType: 'cleaning',
      color: 'from-emerald-500 to-teal-600',
      textColor: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      activeRing: 'ring-emerald-500',
      serviceId: 'home-deep-cleaning',
    },
  ],
  'vehicle-repair': [
    {
      id: 'bike-repair',
      nameBn: 'বাইক ফুল সার্ভিসিং',
      nameEn: 'Bike Servicing',
      tagline: 'টিউনিং ও অয়েল চেঞ্জ',
      iconType: 'bike',
      color: 'from-orange-500 to-red-600',
      serviceId: 'veh-bike-servicing',
    },
    {
      id: 'car-repair',
      nameBn: 'কার এসি ও ইঞ্জিন',
      nameEn: 'Car AC & Engine',
      tagline: 'কম্পিউটার ডায়াগনস্টিক',
      color: 'from-blue-500 to-indigo-600',
      serviceId: 'veh-car-ac-engine',
    },
    {
      id: 'roadside',
      nameBn: 'অন-রোড ব্রেকডাউন',
      nameEn: 'Roadside Assist',
      tagline: 'পাংচার ও জাম্পস্টার্ট',
      color: 'from-rose-500 to-red-700',
      serviceId: 'veh-car-roadside',
    },
    {
      id: 'cng-repair',
      nameBn: 'সিএনজি ও অটো মেরামত',
      nameEn: 'CNG Repair',
      tagline: 'ইঞ্জিন ও ব্রেক মেরামত',
      color: 'from-emerald-500 to-green-700',
      serviceId: 'veh-cng-auto-repair',
    },
  ],
  'grocery-shopping': [
    {
      id: 'vegetables',
      nameBn: 'টাটকা কাঁচাবাজার',
      nameEn: 'Fresh Vegetables',
      tagline: 'সবজি, আলু, পেঁয়াজ',
      iconType: 'vegetables',
      color: 'from-emerald-500 to-green-600',
      serviceId: 'groc-fresh-bazaar',
    },
    {
      id: 'fish-meat',
      nameBn: 'দেশি মাছ ও মাংস',
      nameEn: 'Fish & Meat',
      tagline: 'তাজা মাছ, মুরগি ও খাসি',
      color: 'from-rose-500 to-pink-600',
      serviceId: 'groc-fish-meat',
    },
    {
      id: 'staples',
      nameBn: 'নিত্যপ্রয়োজনীয় মুদি',
      nameEn: 'Daily Staples',
      tagline: 'চাল, ডাল, তেল ও মসলা',
      color: 'from-amber-500 to-orange-600',
      serviceId: 'groc-daily-essentials',
    },
    {
      id: 'supermarket',
      nameBn: 'সুপারশপ আইটেম',
      nameEn: 'Superstore',
      tagline: 'ব্র্যান্ডেড সামগ্রী ও স্ন্যাক্স',
      color: 'from-teal-500 to-cyan-600',
      serviceId: 'groc-superstore-bazaar',
    },
  ],
  'food-delivery': [
    {
      id: 'restaurant',
      nameBn: 'রেস্টুরেন্ট খাবার',
      nameEn: 'Restaurant Food',
      tagline: 'বিরিয়ানি, গ্রিল ও বার্গার',
      color: 'from-amber-500 to-red-600',
      serviceId: 'food-restaurant-order',
    },
    {
      id: 'homemade',
      nameBn: 'হোমমেড খাবার',
      nameEn: 'Homemade Lunch',
      tagline: 'ঘরের তৈরি স্বাস্থ্যকর মিল',
      color: 'from-emerald-500 to-teal-600',
      serviceId: 'food-homemade-lunch',
    },
    {
      id: 'bakery',
      nameBn: 'কেক ও বেকারি',
      nameEn: 'Cake & Bakery',
      tagline: 'বার্থডে কেক, পেস্ট্রি ও সুইট',
      color: 'from-pink-500 to-rose-600',
      serviceId: 'food-cake-bakery',
    },
    {
      id: 'snacks',
      nameBn: 'স্ট্রিট ফুড ও স্ন্যাক্স',
      nameEn: 'Street Snacks',
      tagline: 'চা, চমুচা, সিঙ্গাড়া ও ফুচকা',
      color: 'from-orange-500 to-amber-600',
      serviceId: 'food-street-snacks',
    },
  ],
  'emergency-delivery': [
    {
      id: 'medicine',
      nameBn: 'জরুরি ওষুধ (৩০ মিনিট)',
      nameEn: 'Emergency Medicine',
      tagline: 'প্রেসক্রিপশন অনুযায়ী ওষুধ',
      color: 'from-rose-500 to-red-700',
      serviceId: 'emerg-medicine-express',
    },
    {
      id: 'firstaid',
      nameBn: 'ফার্স্ট এইড কিট',
      nameEn: 'First Aid Kit',
      tagline: 'ব্যান্ডেজ, স্যাভলন ও অয়েন্টমেন্ট',
      color: 'from-emerald-500 to-teal-600',
      serviceId: 'emerg-first-aid-kit',
    },
    {
      id: 'baby',
      nameBn: 'বেবি কেয়ার ও দুধ',
      nameEn: 'Baby Care Express',
      tagline: 'ডায়াপার, ল্যাকটোজেন ও ওয়াইপস',
      color: 'from-pink-500 to-purple-600',
      serviceId: 'emerg-baby-care-express',
    },
    {
      id: 'devices',
      nameBn: 'মেডিক্যাল ডিভাইস',
      nameEn: 'Medical Devices',
      tagline: 'অক্সিজেন, বিপি ও থার্মোমিটার',
      color: 'from-blue-500 to-indigo-600',
      serviceId: 'emerg-oxygen-medical-device',
    },
  ],
  'parcel-courier': [
    {
      id: 'instant-parcel',
      nameBn: 'ইনস্ট্যান্ট পার্সেল',
      nameEn: 'Instant Parcel',
      tagline: 'সেম-ডে দ্রুত পৌঁছানো',
      color: 'from-purple-500 to-indigo-600',
      serviceId: 'parcel-point-to-point',
    },
    {
      id: 'document',
      nameBn: 'জরুরি ডকুমেন্ট ড্রপ',
      nameEn: 'Document Drop',
      tagline: 'অফিসিয়াল পেপার ও ফাইল',
      color: 'from-blue-500 to-sky-600',
      serviceId: 'parcel-urgent-document',
    },
    {
      id: 'gift',
      nameBn: 'সারপ্রাইজ গিফট',
      nameEn: 'Gift Delivery',
      tagline: 'ফুল, কেক ও উপহার',
      color: 'from-pink-500 to-rose-600',
      serviceId: 'parcel-gift-drop',
    },
    {
      id: 'bulk',
      nameBn: 'বিজনেস বাল্ক পার্সেল',
      nameEn: 'Business B2B',
      tagline: 'ই-কমার্স ও বাল্ক কালেকশন',
      color: 'from-emerald-500 to-teal-600',
      serviceId: 'parcel-business-b2b',
    },
  ],
  'anything-delivery': [
    {
      id: 'any-buy',
      nameBn: 'বাই অ্যান্ড ডেলিভারি',
      nameEn: 'Buy & Deliver',
      tagline: 'দোকান থেকে কিনে পৌঁছানো',
      color: 'from-sky-500 to-blue-600',
      serviceId: 'any-custom-delivery',
    },
    {
      id: 'gadgets',
      nameBn: 'ল্যাপটপ ও গ্যাজেট ড্রপ',
      nameEn: 'Gadget Pickup',
      tagline: 'সার্ভিস সেন্টার থেকে আনা',
      color: 'from-indigo-500 to-purple-600',
      serviceId: 'any-electronics-clothes',
    },
    {
      id: 'special-request',
      nameBn: 'কাস্টম যেকোনো কিছু',
      nameEn: 'Custom Request',
      tagline: 'আপনার বিশেষ যেকোনো চাহিদা',
      color: 'from-emerald-500 to-teal-600',
      serviceId: 'any-custom-delivery',
    },
  ],
  'personal-assistance': [
    {
      id: 'bill-pay',
      nameBn: 'ইউটিলিটি বিল পে',
      nameEn: 'Bill Payment',
      tagline: 'বিদ্যুৎ, গ্যাস ও পানির বিল',
      color: 'from-teal-500 to-emerald-600',
      serviceId: 'assist-errands',
    },
    {
      id: 'hospital-escort',
      nameBn: 'হাসপাতাল ভিজিট ও সঙ্গী',
      nameEn: 'Hospital Escort',
      tagline: 'বয়স্কদের ডাক্তার দেখানো সহায়তা',
      color: 'from-sky-500 to-blue-600',
      serviceId: 'assist-elderly-hospital',
    },
    {
      id: 'queue-support',
      nameBn: 'লাইনে দাঁড়ানো সহায়তা',
      nameEn: 'Queue Support',
      tagline: 'ব্যাংক ও সরকারি অফিস লাইন',
      color: 'from-purple-500 to-indigo-600',
      serviceId: 'assist-queue-paper',
    },
  ],
  'moving-services': [
    {
      id: 'pickup-van',
      nameBn: 'বাসা পরিবর্তন পিকআপ',
      nameEn: 'Pickup Van',
      tagline: '১-২ টন ভ্যান ও কভার্ড ভ্যান',
      color: 'from-indigo-500 to-blue-600',
      serviceId: 'moving-home-pickup',
    },
    {
      id: 'office-shift',
      nameBn: 'অফিস স্থানান্তর',
      nameEn: 'Office Shifting',
      tagline: 'ডেস্ক, এসি ও আইটি স্থানান্তর',
      color: 'from-blue-600 to-indigo-800',
      serviceId: 'moving-office-shift',
    },
    {
      id: 'furniture',
      nameBn: 'একক ফার্নিচার পরিবহন',
      nameEn: 'Furniture Move',
      tagline: 'খাট, সোফা ও ফ্রিজ পরিবহন',
      color: 'from-amber-500 to-orange-600',
      serviceId: 'moving-furniture-labor',
    },
  ],
  'travel-tourism': [
    {
      id: 'hotel-booking',
      nameBn: 'হোটেল ও রিসোর্ট বুকিং',
      nameEn: 'Hotels & Resorts',
      tagline: 'কক্সবাজার বিচ ভিউ হোটেল',
      color: 'from-sky-500 to-blue-600',
      serviceId: 'travel-hotel-booking',
    },
    {
      id: 'bus-ticket',
      nameBn: 'দূরপাল্লার বাস টিকেট',
      nameEn: 'Bus Tickets',
      tagline: 'ঢাকা-কক্সবাজার এসি/স্লিপার বাস',
      color: 'from-emerald-500 to-teal-600',
      serviceId: 'travel-bus-ticket',
    },
    {
      id: 'air-ticket',
      nameBn: 'অভ্যন্তরীণ এয়ার টিকেট',
      nameEn: 'Air Tickets',
      tagline: 'কক্সবাজার-ঢাকা বিমান টিকেট',
      color: 'from-indigo-500 to-blue-700',
      serviceId: 'travel-air-ticket',
    },
  ],
};

// Custom SVG Icons for the 5 Vehicles & Distinct Subcategories
function CustomVehicleIcon({ type, className = 'w-9 h-9' }) {
  switch (type) {
    case 'bike':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="5.5" cy="17.5" r="3.5" />
          <circle cx="18.5" cy="17.5" r="3.5" />
          <path d="M15 6h-3l-3 5.5h7.5l-2.5 6" />
          <path d="M12 17.5V14l-3-2.5" />
          <path d="M16 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
        </svg>
      );
    case 'cng':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {/* Wheels: Front small (5, 17.5) and Rear (18, 17.5) */}
          <circle cx="5" cy="17.5" r="2.2" />
          <circle cx="18" cy="17.5" r="2.5" />
          {/* Iconic CNG Hood & Roof Profile */}
          <path d="M5 15.5L7 9.5C7.5 7.5 8.5 6.5 10.5 6.5H16.5C18 6.5 19 7.5 19.5 9L20 14V17.5H15.5" />
          {/* Windshield */}
          <path d="M8 9.5H14L13 13.5H7L8 9.5Z" />
          {/* Driver partition */}
          <path d="M10 13.5V17" />
          <path d="M14 9.5V17" />
          <path d="M3 14H6" />
        </svg>
      );
    case 'jeep':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6.5" cy="16.5" r="2.8" />
          <circle cx="17.5" cy="16.5" r="2.8" />
          <path d="M2.5 12.5H4L6 8.5H14L16 11H21.5V14.5H20" />
          <path d="M9.5 14.5H14.5" />
          <path d="M4 14.5H2.5" />
          <path d="M7 9.5H13V12.5H6L7 9.5Z" />
          <path d="M2 10.5V13.5" />
          <path d="M9 8.5V6.5H14V8.5" />
        </svg>
      );
    case 'car':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="7" cy="16.5" r="2.5" />
          <circle cx="17" cy="16.5" r="2.5" />
          <path d="M2 13.5L4 9.5C4.8 8 6.5 7.5 8.5 7.5H15.5C17.5 7.5 19 8.5 20 10.5L22 13.5V15.5H19.5" />
          <path d="M9.5 16.5H14.5" />
          <path d="M4.5 16.5H2V13.5" />
          <path d="M6 10.5H10.5V13H4.5L6 10.5Z" />
          <path d="M12 10.5H17.5L19 13H12V10.5Z" />
        </svg>
      );
    case 'auto':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6" cy="17" r="2.2" />
          <circle cx="18" cy="17" r="2" />
          <path d="M3.5 15V8C3.5 7 4.5 6 6 6H16C17 6 18 7 18.5 8L19.5 13.5H17" />
          <path d="M5.5 10H14" />
          <path d="M6 14.5V10" />
          <path d="M12 14.5V10" />
          <path d="M16 14.5V8.5" />
          <path d="M7 4.5H15" strokeDasharray="1.5 1" />
          <path d="M11 3.5V5.5" />
        </svg>
      );
    default:
      return null;
  }
}

// Subcategory Icon Component
function renderSubcategoryIcon(iconType, className = 'w-7 h-7 text-white') {
  if (['bike', 'bike-repair'].includes(iconType)) {
    return <CustomVehicleIcon type="bike" className={className} />;
  }
  if (['cng', 'cng-repair'].includes(iconType)) {
    return <CustomVehicleIcon type="cng" className={className} />;
  }
  if (['jeep'].includes(iconType)) {
    return <CustomVehicleIcon type="jeep" className={className} />;
  }
  if (['car', 'car-repair'].includes(iconType)) {
    return <CustomVehicleIcon type="car" className={className} />;
  }
  if (['auto'].includes(iconType)) {
    return <CustomVehicleIcon type="auto" className={className} />;
  }

  switch (iconType) {
    case 'electric':
      return <Zap className={className} />;
    case 'ac':
      return <Wind className={className} />;
    case 'plumbing':
      return <Droplets className={className} />;
    case 'fridge':
      return <Refrigerator className={className} />;
    case 'cleaning':
      return <Sparkles className={className} />;
    case 'wrench':
    case 'roadside':
      return <Wrench className={className} />;
    case 'vegetables':
      return <ShoppingBasket className={className} />;
    case 'fish':
    case 'fish-meat':
      return <ShoppingBag className={className} />;
    case 'staples':
    case 'groceries':
    case 'supermarket':
    case 'any-buy':
      return <ShoppingBag className={className} />;
    case 'restaurant':
    case 'homemade':
      return <Utensils className={className} />;
    case 'cake':
    case 'bakery':
    case 'gift':
      return <Gift className={className} />;
    case 'coffee':
    case 'snacks':
      return <Coffee className={className} />;
    case 'medicine':
      return <Pill className={className} />;
    case 'firstaid':
    case 'medical':
    case 'devices':
      return <Activity className={className} />;
    case 'baby':
      return <HeartHandshake className={className} />;
    case 'instant-parcel':
    case 'furniture':
      return <Package className={className} />;
    case 'document':
    case 'bill-pay':
      return <FileText className={className} />;
    case 'bulk':
    case 'pickup-van':
      return <Truck className={className} />;
    case 'office-shift':
    case 'hotel-booking':
      return <Building className={className} />;
    case 'bus-ticket':
      return <Bus className={className} />;
    case 'air-ticket':
      return <Plane className={className} />;
    case 'hospital-escort':
      return <Activity className={className} />;
    case 'queue-support':
      return <Users className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

export default function CategoryPage() {
  const { categoryId } = useParams();
  const {
    categories,
    services,
    openBookingModal,
    openCustomModal,
    brandInfo,
    lang,
    t,
    getServiceName,
    getCategoryName,
    getCategoryTagline,
    getBadgeLabel,
    getServiceDesc,
    getUnitLabel,
    getDurationLabel,
  } = useService();
  const [localSearch, setLocalSearch] = useState('');
  const [priceFilter, setPriceFilter] = useState('all'); // all | fixed | quote
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);

  const currentCategory = categories.find((c) => c.id === categoryId) || categories[0];
  const isVehicleRental = currentCategory.id === 'vehicle-rental';

  // Subcategories available for this category
  const currentSubCategories = CATEGORY_SUBCATEGORIES[currentCategory.id] || null;

  // Reset selected subcategory when route changes
  useEffect(() => {
    setSelectedSubCategory(null);
    setLocalSearch('');
    setPriceFilter('all');
  }, [categoryId]);

  // Services in this category
  const categoryServices = services.filter((s) => s.categoryId === currentCategory.id);

  // Filtered by subcategory, price filter, and search query
  const filteredServices = categoryServices.filter((s) => {
    // 1. Subcategory filter
    if (selectedSubCategory) {
      if (s.subCategory) {
        if (s.subCategory !== selectedSubCategory) return false;
      } else {
        const subObj = currentSubCategories?.find((sub) => sub.id === selectedSubCategory);
        if (subObj?.serviceId && s.id !== subObj.serviceId) {
          const kw = selectedSubCategory.toLowerCase();
          const match =
            (s.name && s.name.toLowerCase().includes(kw)) ||
            (s.nameBn && s.nameBn.toLowerCase().includes(kw)) ||
            (s.shortDesc && s.shortDesc.toLowerCase().includes(kw));
          if (!match) return false;
        }
      }
    }

    // 2. Price filter
    if (priceFilter !== 'all') {
      if (priceFilter === 'fixed' && s.priceType !== 'fixed') return false;
      if (priceFilter === 'quote' && s.priceType !== 'quote') return false;
    }

    // 3. Search query
    if (!localSearch.trim()) return true;
    const q = localSearch.toLowerCase();
    return (
      (s.name && s.name.toLowerCase().includes(q)) ||
      (s.nameBn && s.nameBn.toLowerCase().includes(q)) ||
      (s.shortDesc && s.shortDesc.toLowerCase().includes(q))
    );
  });

  const activeSubObj = currentSubCategories?.find((sub) => sub.id === selectedSubCategory) || null;

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20">
      {/* Category Header Hero */}
      <div
        className="relative bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white pt-8 pb-14 px-4 sm:px-6 border-b"
        style={{
          borderBottomColor: currentCategory.color || '#0284C7',
          borderBottomWidth: '4px',
        }}
      >
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <Link to="/" className="hover:text-white flex items-center gap-1.5 font-bold transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              {lang === 'bn' ? 'হোম পেজে ফিরুন' : 'Back to Home'}
            </Link>
            <span className="text-slate-600">/</span>
            <span className="text-white font-bold">{getCategoryName(currentCategory)}</span>
          </div>

          {/* Category Info */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-xl border border-white/20"
                style={{
                  backgroundColor: currentCategory.color || '#0284C7',
                  color: '#FFFFFF',
                }}
              >
                <IconRenderer name={currentCategory.iconName} className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-black">{getCategoryName(currentCategory)}</h1>
                  {currentCategory.badge && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/20 text-white border border-white/20">
                      {currentCategory.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-sky-300 uppercase tracking-widest font-black">
                  {lang === 'bn' ? currentCategory.name : currentCategory.nameBn}
                </p>
                <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                  {getCategoryTagline(currentCategory)}
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`tel:${brandInfo.hotline}`}
                className="px-5 py-3 rounded-2xl bg-white text-slate-900 hover:bg-slate-100 font-black text-xs flex items-center gap-2 shadow-lg transition-all active:scale-95"
              >
                <PhoneCall className="w-4 h-4 text-brand-blue animate-bounce" />
                <span>{brandInfo.hotline}</span>
              </a>
              <button
                onClick={openCustomModal}
                className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs flex items-center gap-2 shadow-lg glow-emerald transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>{t('nav.customRequest', 'কাস্টম রিকুয়েস্ট')}</span>
              </button>
            </div>
          </div>

          {/* Quick Categories Pills Horizontal Carousel */}
          <div className="pt-4 border-t border-white/10 flex items-center gap-2 overflow-x-auto no-scrollbar py-2">
            <span className="text-xs text-slate-400 shrink-0 font-bold mr-1">
              {lang === 'bn' ? 'অন্যান্য ক্যাটাগরি:' : 'Other Categories:'}
            </span>
            {categories.map((c) => {
              const isActive = c.id === currentCategory.id;
              return (
                <Link
                  key={c.id}
                  to={`/category/${c.id}`}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-md font-black scale-105'
                      : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  <IconRenderer name={c.iconName} className="w-3.5 h-3.5" />
                  <span>{getCategoryName(c)}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* SUB-CATEGORY & VEHICLE SELECTION SHOWCASE */}
        {currentSubCategories && currentSubCategories.length > 0 && (
          <div className="mb-10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-brand-blue bg-sky-50 border border-sky-200/80 px-3 py-1 rounded-full inline-block">
                  {isVehicleRental
                    ? lang === 'bn'
                      ? 'যানবাহন পছন্দ করুন • ৫টি অপশন'
                      : 'CHOOSE VEHICLE • 5 OPTIONS'
                    : lang === 'bn'
                    ? 'উপ-ক্যাটাগরি ও সার্ভিস টাইপ'
                    : 'SUB-CATEGORIES'}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 tracking-tight">
                  {isVehicleRental
                    ? lang === 'bn'
                      ? 'কোন গাড়িটি প্রয়োজন? আইকনে ক্লিক করে বিস্তারিত দেখুন'
                      : 'Select a Vehicle to View Specs, Rates & Instant Booking'
                    : lang === 'bn'
                    ? 'কোন সেবাটি প্রয়োজন? নির্দিষ্ট সেবায় ক্লিক করুন'
                    : 'Select a Service to View Details & Packages'}
                </h2>
              </div>

              {selectedSubCategory && (
                <button
                  onClick={() => setSelectedSubCategory(null)}
                  className="px-4 py-2 rounded-xl bg-slate-200/80 hover:bg-slate-300 text-slate-800 text-xs font-black self-start sm:self-auto transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
                >
                  <span>{isVehicleRental ? (lang === 'bn' ? 'সব গাড়ি দেখুন ↺' : 'Show All Vehicles ↺') : (lang === 'bn' ? 'সব সেবা দেখুন ↺' : 'Show All ↺')}</span>
                </button>
              )}
            </div>

            {/* Sub-Category / Vehicle Cards Grid */}
            <div
              className={`grid gap-2.5 sm:gap-4 ${
                isVehicleRental || currentSubCategories.length === 5
                  ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5 [&>*:last-child:nth-child(odd)]:col-span-2 sm:[&>*:last-child:nth-child(odd)]:col-span-1'
                  : currentSubCategories.length === 4
                  ? 'grid-cols-2 sm:grid-cols-2 md:grid-cols-4'
                  : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-3'
              }`}
            >
              {currentSubCategories.map((sub, index) => {
                const isSelected = selectedSubCategory === sub.id;
                const isOddLast = (isVehicleRental || currentSubCategories.length === 5) && index === currentSubCategories.length - 1;

                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      // Toggle active state or select
                      setSelectedSubCategory(isSelected ? null : sub.id);
                    }}
                    className={`relative p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border text-center transition-all duration-300 flex flex-col justify-between items-center group active:scale-95 ${
                      isSelected
                        ? `bg-white border-2 border-brand-blue shadow-xl ring-4 ${sub.activeRing || 'ring-sky-400/30'} -translate-y-1`
                        : 'bg-white hover:bg-slate-50/90 border-slate-200/90 shadow-xs sm:shadow-sm hover:shadow-md hover:-translate-y-0.5'
                    }`}
                  >
                    {/* Selected Badge */}
                    {isSelected && (
                      <span className="absolute -top-2.5 right-3 bg-brand-blue text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow flex items-center gap-1 animate-scale-up">
                        <Check className="w-3 h-3 stroke-[3]" />
                        <span>{lang === 'bn' ? 'নির্বাচিত' : 'Selected'}</span>
                      </span>
                    )}

                    {/* Number Badge (1, 2, 3, 4, 5 for vehicle rental) */}
                    {sub.number && (
                      <span
                        className={`absolute top-2.5 left-2.5 w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center ${
                          isSelected ? 'bg-brand-blue text-white' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {sub.number}
                      </span>
                    )}

                    <div className={`flex ${isOddLast ? 'flex-row sm:flex-col' : 'flex-col'} items-center gap-2.5 sm:gap-1 w-full justify-between`}>
                      {/* Vehicle / Subcategory Icon */}
                      <div
                        className={`w-14 h-14 sm:w-18 sm:h-18 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 shadow-md shrink-0 ${
                          isSelected
                            ? `bg-gradient-to-tr ${sub.color || 'from-brand-blue to-emerald-600'} text-white shadow-lg`
                            : `${sub.bgColor || 'bg-slate-100'} ${sub.textColor || 'text-slate-800'}`
                        }`}
                      >
                        {renderSubcategoryIcon(
                          sub.iconType || sub.id,
                          `w-8 h-8 sm:w-10 sm:h-10 ${isSelected ? 'text-white' : sub.textColor || 'text-slate-800'}`
                        )}
                      </div>

                      {/* Names & Tagline */}
                      <div className={`space-y-0.5 flex-1 ${isOddLast ? 'text-left sm:text-center pl-1 sm:pl-0' : 'text-center mt-2 w-full'}`}>
                        <h4
                          className={`font-black text-sm sm:text-base leading-snug tracking-tight ${
                            isSelected ? 'text-brand-darkBlue font-black' : 'text-slate-900'
                          }`}
                        >
                          {lang === 'bn' ? sub.nameBn : sub.nameEn}
                        </h4>
                        <p className="text-[11px] text-slate-500 font-medium line-clamp-1">
                          {sub.tagline}
                        </p>
                      </div>

                      {/* Tap to view label */}
                      <div className={`${isOddLast ? 'sm:w-full sm:mt-3 sm:pt-2 sm:border-t sm:border-slate-100' : 'w-full mt-3 pt-2 border-t border-slate-100'} flex items-center justify-center gap-1 text-[11px] font-bold shrink-0`}>
                        <span className={isSelected ? 'text-brand-blue' : 'text-slate-400 group-hover:text-slate-700'}>
                          {isSelected
                            ? lang === 'bn'
                              ? 'বিস্তারিত নিচে দেখুন ↓'
                              : 'Details Below ↓'
                            : lang === 'bn'
                            ? 'বিস্তারিত দেখুন →'
                            : 'View Details →'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* EXPANDED DETAILS CARD ON CLICK (Requirement: "icon e click kore bistarito dekabe") */}
            {selectedSubCategory && activeSubObj && (
              <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-2xl border border-slate-800 relative overflow-hidden animate-fade-in mt-6">
                {/* Background glow accent */}
                <div className="absolute top-0 right-0 w-80 h-80 bg-sky-500/15 rounded-full blur-3xl pointer-events-none"></div>

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Left: Icon, Title & Detailed Specs */}
                  <div className="flex items-start gap-4 sm:gap-5">
                    <div
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr ${
                        activeSubObj.color || 'from-brand-blue to-emerald-600'
                      } text-white flex items-center justify-center shrink-0 shadow-xl border border-white/20`}
                    >
                      {renderSubcategoryIcon(activeSubObj.iconType || activeSubObj.id, 'w-9 h-9 sm:w-11 sm:h-11 text-white')}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-black uppercase px-3 py-0.5 rounded-full bg-white/20 text-white tracking-wider border border-white/10">
                          {activeSubObj.number ? `অপশন #${activeSubObj.number}` : 'সিলেক্টেড সার্ভিস'}
                        </span>
                        <h3 className="text-xl sm:text-2xl font-black text-white">
                          {lang === 'bn' ? activeSubObj.nameBn : activeSubObj.nameEn}
                        </h3>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                        {activeSubObj.specs || activeSubObj.tagline}
                      </p>

                      {/* Feature specs pills */}
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                        {activeSubObj.capacity && (
                          <span className="px-3 py-1 rounded-xl bg-white/10 text-slate-200 border border-white/10 flex items-center gap-1.5 font-bold">
                            👥 ধারণক্ষমতা: {activeSubObj.capacity}
                          </span>
                        )}
                        {activeSubObj.eta && (
                          <span className="px-3 py-1 rounded-xl bg-white/10 text-emerald-300 border border-white/10 flex items-center gap-1.5 font-bold">
                            ⏱️ উপস্থিতি: {activeSubObj.eta}
                          </span>
                        )}
                        {activeSubObj.fareType && (
                          <span className="px-3 py-1 rounded-xl bg-white/10 text-amber-300 border border-white/10 flex items-center gap-1.5 font-bold">
                            💰 ভাড়া: {activeSubObj.fareType}
                          </span>
                        )}
                        <span className="px-3 py-1 rounded-xl bg-white/10 text-sky-300 border border-white/10 flex items-center gap-1.5 font-bold">
                          {isVehicleRental
                            ? '🛡️ ১০০% ভেরিফাইড ড্রাইভার ও লাইসেন্স'
                            : '🛡️ ১০০% ভেরিফাইড টেকনিশিয়ান ও সার্ভিস ওয়ারেন্টি'}
                        </span>
                        <span className="px-3 py-1 rounded-xl bg-white/10 text-slate-300 border border-white/10 flex items-center gap-1.5 font-bold">
                          {isVehicleRental ? '📍 কক্সবাজার ও মেরিন ড্রাইভ' : '📍 কক্সবাজার জোন ও অন-সাইট সার্ভিস'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Instant Booking & Helpline Buttons */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 pt-2 lg:pt-0">
                    <button
                      onClick={() => {
                        const matched =
                          categoryServices.find((s) => s.id === activeSubObj.serviceId) ||
                          categoryServices.find((s) => s.subCategory === activeSubObj.id) ||
                          categoryServices[0];
                        openBookingModal(matched);
                      }}
                      className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black text-xs sm:text-sm shadow-xl glow-emerald flex items-center justify-center gap-2 transition-all active:scale-95"
                    >
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>{isVehicleRental ? (lang === 'bn' ? 'সরাসরি এই গাড়ি বুক করুন' : 'Book This Vehicle Now') : (lang === 'bn' ? 'সরাসরি এই সেবা বুক করুন' : 'Book This Service Now')}</span>
                    </button>
                    <a
                      href={`tel:${brandInfo.hotline}`}
                      className="px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
                    >
                      <PhoneCall className="w-4 h-4 text-emerald-400" />
                      <span>{brandInfo.hotline}</span>
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              onClick={() => {
                setPriceFilter('all');
                setSelectedSubCategory(null);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                priceFilter === 'all' && !selectedSubCategory
                  ? 'bg-brand-blue text-white shadow-md'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {lang === 'bn' ? `সকল প্যাকেজ (${categoryServices.length})` : `All Packages (${categoryServices.length})`}
            </button>
            <button
              onClick={() => setPriceFilter('fixed')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                priceFilter === 'fixed'
                  ? 'bg-brand-blue text-white shadow-md'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {lang === 'bn' ? 'ফিক্সড রেট' : 'Fixed Rate'}
            </button>
            <button
              onClick={() => setPriceFilter('quote')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                priceFilter === 'quote'
                  ? 'bg-brand-blue text-white shadow-md'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {lang === 'bn' ? 'কোটেশন সাপেক্ষ' : 'Custom Quote'}
            </button>
          </div>

          {/* Local Search Input */}
          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder={lang === 'bn' ? 'এই ক্যাটাগরিতে খুঁজুন...' : 'Search in this category...'}
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white text-slate-800 text-xs rounded-2xl border border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 shadow-sm"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Services Grid */}
        {filteredServices.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-4 shadow-sm">
            <p className="text-sm text-slate-500">
              {lang === 'bn'
                ? 'আপনার অনুসন্ধানের সাথে কোনো নির্দিষ্ট সার্ভিস বা প্যাকেজ মিল পাওয়া যায়নি।'
                : 'No services found matching your search in this category.'}
            </p>
            <button
              onClick={openCustomModal}
              className="px-6 py-3 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-md hover:bg-emerald-700"
            >
              {lang === 'bn' ? 'আপনার চাহিদা অনুযায়ী কাস্টম রিকুয়েস্ট জমা দিন' : 'Submit a Custom Request'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => {
              const isQuote = service.priceType === 'quote';

              return (
                <div
                  key={service.id}
                  className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-2xl hover:border-brand-blue/50 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    {/* Badge and Rating */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-brand-ice text-brand-darkBlue border border-brand-blue/20">
                        {getCategoryName(currentCategory)}
                      </span>
                      {service.badge && (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {getBadgeLabel(service.badge)}
                        </span>
                      )}
                    </div>

                    {/* Service Name */}
                    <h3 className="text-base font-black text-slate-900 group-hover:text-brand-blue transition-colors leading-snug">
                      {getServiceName(service)}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 uppercase tracking-wider font-semibold">
                      {lang === 'bn' ? service.name : service.name}
                    </p>

                    {/* Description */}
                    <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                      {getServiceDesc(service)}
                    </p>

                    {/* Meta info */}
                    <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
                      <span className="flex items-center gap-1 text-amber-500 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {service.rating || '4.9'} ({service.reviewCount || 100}+)
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {getDurationLabel(service.estimatedTime) || (lang === 'bn' ? '৩০-৪৫ মিনিট' : '30-45 mins')}
                      </span>
                    </div>
                  </div>

                  {/* Pricing and Action */}
                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        {lang === 'bn' ? 'সার্ভিস ফি' : 'Service Fee'}
                      </span>
                      <span className="text-xl font-black text-brand-darkBlue">
                        {isQuote ? (lang === 'bn' ? 'কোটেশন প্রযোজ্য' : 'Quote on request') : `৳${service.price}`}
                      </span>
                      {service.unit && (
                        <span className="text-[10px] text-slate-500 block">{getUnitLabel(service.unit)}</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${brandInfo.hotline}`}
                        className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:text-brand-blue hover:bg-sky-50 transition-colors"
                        title={lang === 'bn' ? 'সরাসরি কল করে কথা বলুন' : 'Call directly'}
                      >
                        <PhoneCall className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => openBookingModal(service)}
                        className="px-5 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white font-bold text-xs shadow-md glow-blue transition-all active:scale-95"
                      >
                        {lang === 'bn' ? 'বুক করুন' : 'Book Now'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Can't find service callout */}
        <div className="mt-14 p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-700 to-slate-900 text-white shadow-xl glow-emerald flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-xl sm:text-2xl font-black">
              {lang === 'bn' ? 'এই তালিকায় আপনার কাঙ্ক্ষিত সেবাটি নেই?' : "Can't find the exact service you need?"}
            </h3>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
              {lang === 'bn'
                ? 'সমস্যা নেই! আমাদের জানান আপনি ঠিক কী চান। আমাদের বিশেষ দল আপনার চাহিদা অনুযায়ী কাজ সম্পন্ন করে দেবে।'
                : 'No worries! Tell us what you need and our dedicated on-call team will take care of it tailored to your requirements.'}
            </p>
          </div>
          <button
            onClick={openCustomModal}
            className="px-6 py-3.5 rounded-2xl bg-white text-emerald-900 hover:bg-emerald-50 font-black text-xs shadow-lg shrink-0 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>{lang === 'bn' ? 'কাস্টম রিকুয়েস্ট সাবমিট করুন' : 'Submit Custom Request'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}