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
  LayoutGrid,
  Smartphone,
  UtensilsCrossed,
  Store,
  Ship,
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
      serviceId: 'groc-fresh-bazaar',
    },
    {
      id: 'staples',
      nameBn: 'নিত্যপ্রয়োজনীয় মুদি',
      nameEn: 'Daily Staples',
      tagline: 'চাল, ডাল, তেল ও মসলা',
      color: 'from-amber-500 to-orange-600',
      serviceId: 'groc-supermarket',
    },
    {
      id: 'supermarket',
      nameBn: 'সুপারশপ আইটেম',
      nameEn: 'Superstore',
      tagline: 'ব্র্যান্ডেড সামগ্রী ও স্ন্যাক্স',
      color: 'from-teal-500 to-cyan-600',
      serviceId: 'groc-supermarket',
    },
  ],
  'food-delivery': [
    {
      id: 'restaurant',
      nameBn: 'রেস্টুরেন্ট খাবার',
      nameEn: 'Restaurant Food',
      tagline: 'বিরিয়ানি, গ্রিল ও বার্গার',
      color: 'from-amber-500 to-red-600',
      serviceId: 'food-restaurant-pick',
    },
    {
      id: 'homemade',
      nameBn: 'হোমমেড খাবার',
      nameEn: 'Homemade Lunch',
      tagline: 'ঘরের তৈরি স্বাস্থ্যকর মিল',
      color: 'from-emerald-500 to-teal-600',
      serviceId: 'food-homemade-tiffin',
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
      serviceId: 'food-restaurant-pick',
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
      serviceId: 'emerg-first-aid',
    },
    {
      id: 'baby',
      nameBn: 'বেবি কেয়ার ও দুধ',
      nameEn: 'Baby Care Express',
      tagline: 'ডায়াপার, ল্যাকটোজেন ও ওয়াইপস',
      color: 'from-pink-500 to-purple-600',
      serviceId: 'emerg-baby-care',
    },
    {
      id: 'devices',
      nameBn: 'মেডিক্যাল ডিভাইস',
      nameEn: 'Medical Devices',
      tagline: 'অক্সিজেন, বিপি ও থার্মোমিটার',
      color: 'from-blue-500 to-indigo-600',
      serviceId: 'emerg-first-aid',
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
      serviceId: 'parcel-point-to-point',
    },
    {
      id: 'gift',
      nameBn: 'সারপ্রাইজ গিফট',
      nameEn: 'Gift Delivery',
      tagline: 'ফুল, কেক ও উপহার',
      color: 'from-pink-500 to-rose-600',
      serviceId: 'parcel-gift-surprise',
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
      serviceId: 'assist-elderly-care',
    },
    {
      id: 'queue-support',
      nameBn: 'লাইনে দাঁড়ানো সহায়তা',
      nameEn: 'Queue Support',
      tagline: 'ব্যাংক ও সরকারি অফিস লাইন',
      color: 'from-purple-500 to-indigo-600',
      serviceId: 'assist-queue-bank',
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
      id: 'saint-martin',
      nameBn: 'সেন্ট মার্টিন ট্যুর ও শিপ',
      nameEn: 'Saint Martin Tour & Ship',
      tagline: 'সেন্ট মার্টিন ক্রুজ শিপ টিকেট ও রিসোর্ট প্যাকেজ',
      taglineEn: 'Saint Martin cruise ship tickets & island resort packages',
      color: 'from-cyan-500 to-blue-700',
      serviceId: 'travel-saint-martin',
    },
    {
      id: 'hotel-booking',
      nameBn: 'হোটেল ও রিসোর্ট বুকিং',
      nameEn: 'Hotels & Resorts',
      tagline: 'কক্সবাজার ও সেন্ট মার্টিন হোটেল বুকিং',
      taglineEn: "Cox's Bazar & Saint Martin verified beach resorts",
      color: 'from-sky-500 to-blue-600',
      serviceId: 'travel-hotel-booking',
    },
    {
      id: 'bus-ticket',
      nameBn: 'দূরপাল্লার বাস টিকেট',
      nameEn: 'Bus Tickets',
      tagline: 'ঢাকা-কক্সবাজার এসি/স্লিপার বাস',
      taglineEn: "Dhaka-Cox's Bazar AC/Sleeper bus tickets",
      color: 'from-emerald-500 to-teal-600',
      serviceId: 'travel-bus-tickets',
    },
    {
      id: 'air-ticket',
      nameBn: 'অভ্যন্তরীণ এয়ার টিকেট',
      nameEn: 'Air Tickets',
      tagline: 'কক্সবাজার-ঢাকা বিমান টিকেট',
      taglineEn: "Cox's Bazar-Dhaka domestic & international flights",
      color: 'from-indigo-500 to-blue-700',
      serviceId: 'travel-air-tickets',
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
      return <UtensilsCrossed className={className} />;
    case 'staples':
    case 'groceries':
    case 'any-buy':
      return <ShoppingBag className={className} />;
    case 'supermarket':
      return <Store className={className} />;
    case 'gadgets':
      return <Smartphone className={className} />;
    case 'special-request':
      return <Sparkles className={className} />;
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
    case 'saint-martin':
      return <Ship className={className} />;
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
  const isRepairCat = currentCategory.id === 'home-repair' || currentCategory.id === 'vehicle-repair';

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-slate-50 pb-32 sm:pb-24">
      {/* Compact Category Header (Premium Blue & White Theme) */}
      <div className="bg-gradient-to-br from-[#062E5D] via-[#093A73] to-[#0B4F9E] text-white border-b-4 border-sky-400/70">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-3.5">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-sky-200">
            <Link to="/" className="hover:text-white flex items-center gap-1.5 font-bold transition-colors shrink-0">
              <ArrowLeft className="w-3.5 h-3.5" />
              {lang === 'bn' ? 'হোম পেজে ফিরুন' : 'Back to Home'}
            </Link>
            <span className="text-sky-400/50">/</span>
            <span className="text-white font-bold truncate">{getCategoryName(currentCategory)}</span>
          </div>

          {/* Category Title & Quick Actions */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div
                className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-md border border-white/20"
                style={{
                  backgroundColor: currentCategory.color || '#0284C7',
                  color: '#FFFFFF',
                }}
              >
                <IconRenderer name={currentCategory.iconName} className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <div className="space-y-0.5 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg sm:text-2xl font-black leading-snug">{getCategoryName(currentCategory)}</h1>
                  {currentCategory.badge && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-white border border-white/20 shrink-0">
                      {getBadgeLabel(currentCategory.badge)}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-sky-100/90 max-w-xl line-clamp-2 leading-relaxed">
                  {getCategoryTagline(currentCategory)}
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={`tel:${brandInfo.hotline}`}
                className="px-3.5 sm:px-4 py-2 rounded-xl bg-white text-[#062E5D] hover:bg-sky-50 font-black text-xs flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#0B4F9E]" />
                <span>{brandInfo.hotline}</span>
              </a>
              <button
                onClick={openCustomModal}
                className="px-3.5 sm:px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'Custom Request' : 'কাস্টম রিকুয়েস্ট'}</span>
              </button>
            </div>
          </div>

          {/* Quick Categories Pills Horizontal Carousel */}
          <div className="pt-2.5 border-t border-white/10 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {categories.map((c) => {
              const isActive = c.id === currentCategory.id;
              return (
                <Link
                  key={c.id}
                  to={`/category/${c.id}`}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-white text-[#062E5D] shadow-xs font-black'
                      : 'bg-white/10 text-sky-100 hover:bg-white/20 hover:text-white'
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
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-6">
        {/* Focused Sub-Category Inner View when an option (e.g. Bike / Car / Fish & Meat) is tapped */}
        {selectedSubCategory && activeSubObj ? (
          <div className="bg-white border border-sky-200 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3 animate-fade-in">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedSubCategory(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#062E5D] font-black text-xs border border-sky-200 transition-colors active:scale-95"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#0B4F9E]" />
                <span>{lang === 'bn' ? 'সব অপশনে ফিরুন' : 'Back to Options'}</span>
              </button>

              <span className="text-[11px] font-bold text-[#0B4F9E] bg-sky-50 px-3 py-1 rounded-full border border-sky-100">
                {lang === 'bn'
                  ? `${filteredServices.length}টি প্যাকেজ পাওয়া গেছে`
                  : filteredServices.length === 1
                  ? '1 package found'
                  : `${filteredServices.length} packages found`}
              </span>
            </div>

            <div className="flex items-start gap-3.5 pt-1">
              <div
                className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${
                  activeSubObj.color || 'from-[#062E5D] to-[#0B4F9E]'
                } text-white flex items-center justify-center shrink-0 shadow-md`}
              >
                {renderSubcategoryIcon(activeSubObj.iconType || activeSubObj.id, 'w-6 h-6 text-white')}
              </div>
              <div className="min-w-0 space-y-1 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-black text-base sm:text-lg text-[#062E5D]">
                    {lang === 'bn' ? activeSubObj.nameBn : activeSubObj.nameEn}
                  </h2>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    ✓ {isVehicleRental
                      ? (lang === 'bn' ? 'ভেরিফাইড গাড়ি ও ড্রাইভার' : 'Verified Vehicle')
                      : isRepairCat
                      ? (lang === 'bn' ? 'ভেরিফাইড টেকনিশিয়ান' : 'Verified Technician')
                      : (lang === 'bn' ? 'ভেরিফাইড সার্ভিস' : 'Verified Service')}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeSubObj.specs || (lang === 'en' ? activeSubObj.taglineEn || activeSubObj.tagline : activeSubObj.tagline)}
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Sub-category Grid + Local Search (Shown when browsing all options) */
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-xl font-black text-slate-900">
                  {lang === 'bn'
                    ? `সকল সেবা ও প্যাকেজ (${filteredServices.length}টি)`
                    : `Available Services & Packages (${filteredServices.length})`}
                </h2>
                <p className="text-xs text-slate-500">
                  {lang === 'bn'
                    ? 'যেকোনো অপশনে ট্যাপ করলে ভেতরের প্যাকেজগুলো সরাসরি দেখতে পাবেন'
                    : 'Tap any option card below to view matching packages directly'}
                </p>
              </div>

              {/* Local Search Input */}
              <div className="relative w-full sm:w-72">
                <input
                  type="text"
                  placeholder={lang === 'bn' ? 'এই ক্যাটাগরিতে খুঁজুন...' : 'Search in this category...'}
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white text-slate-800 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 shadow-xs"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Subcategory Visual Icon Grid (Matches All Services Launcher Style) */}
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setPriceFilter('all');
                  setSelectedSubCategory(null);
                }}
                className="relative rounded-3xl p-3 border flex flex-col items-center text-center gap-2 active:scale-95 transition-all bg-sky-50/90 border-[#0B4F9E] ring-2 ring-[#0B4F9E]/25 shadow-sm"
              >
                <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#0B4F9E] text-white flex items-center justify-center">
                  <Check className="w-2.5 h-2.5" />
                </span>
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#062E5D] via-[#0B4F9E] to-sky-600 text-white flex items-center justify-center shadow-md shadow-sky-900/20">
                  <LayoutGrid className="w-5 h-5 sm:w-6 sm:h-6 text-white drop-shadow-xs" />
                </div>
                <span className="text-[11px] font-bold text-slate-900 leading-tight line-clamp-2">
                  {lang === 'bn' ? `সবগুলো (${categoryServices.length})` : `All (${categoryServices.length})`}
                </span>
              </button>

              {currentSubCategories?.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => {
                    setSelectedSubCategory(sub.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="relative rounded-3xl p-3 border flex flex-col items-center text-center gap-2 active:scale-95 transition-all bg-white border-slate-200/90 shadow-xs hover:border-[#0B4F9E] hover:shadow-md"
                >
                  <div
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br ${
                      sub.color || 'from-brand-blue to-sky-600'
                    } text-white flex items-center justify-center shadow-md`}
                  >
                    {renderSubcategoryIcon(
                      sub.iconType || sub.id,
                      'w-5 h-5 sm:w-6 sm:h-6 text-white drop-shadow-xs'
                    )}
                  </div>
                  <span className="text-[11px] font-bold text-slate-900 leading-tight line-clamp-2">
                    {lang === 'bn' ? sub.nameBn : sub.nameEn}
                  </span>
                </button>
              ))}
            </div>

            {/* Compact Price Filter Pills */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'দর অনুযায়ী:' : 'Rate:'}</span>
              </span>
              <button
                type="button"
                onClick={() => setPriceFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                  priceFilter === 'all'
                    ? 'bg-[#062E5D] text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {lang === 'bn' ? 'সব দর' : 'All Rates'}
              </button>
              <button
                type="button"
                onClick={() => setPriceFilter(priceFilter === 'fixed' ? 'all' : 'fixed')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                  priceFilter === 'fixed'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {lang === 'bn' ? 'ফিক্সড রেট' : 'Fixed Rate'}
              </button>

              <button
                type="button"
                onClick={() => setPriceFilter(priceFilter === 'quote' ? 'all' : 'quote')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                  priceFilter === 'quote'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {lang === 'bn' ? 'কোটেশন সাপেক্ষ' : 'Quote'}
              </button>
            </div>
          </div>
        )}

        {/* Services Grid (Shown Directly at the Top!) */}
        {filteredServices.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 space-y-4 shadow-xs">
            <p className="text-sm text-slate-500">
              {lang === 'bn'
                ? 'এই ফিল্টারে কোনো নির্দিষ্ট সার্ভিস প্যাকেজ পাওয়া যায়নি।'
                : 'No services found matching your filter in this category.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {selectedSubCategory && (
                <button
                  onClick={() => {
                    setSelectedSubCategory(null);
                    setPriceFilter('all');
                    setLocalSearch('');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs"
                >
                  {lang === 'bn' ? 'সবগুলো দেখুন' : 'Show All Packages'}
                </button>
              )}
              <button
                onClick={openCustomModal}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-sm hover:bg-emerald-700"
              >
                {lang === 'bn' ? 'কাস্টম রিকুয়েস্ট জমা দিন' : 'Submit a Custom Request'}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredServices.map((service) => {
              const isQuote = service.priceType === 'quote';
              const isVehicleCard = isVehicleRental || Boolean(service.vehicleImage);

              if (isVehicleCard) {
                const vImage =
                  service.vehicleImage ||
                  `/assets/vehicles/${service.subCategory || 'car'}.jpg`;
                return (
                  <div
                    key={service.id}
                    className="bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-lg hover:border-[#0B4F9E]/50 transition-all duration-200 flex flex-col justify-between overflow-hidden group"
                  >
                    <div>
                      {/* Clean 16:9 Cox's Bazar Vehicle Photo */}
                      <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                        <img
                          src={vImage}
                          alt={service.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                        <div className="absolute top-3 left-3">
                          <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-[#062E5D]/85 backdrop-blur-xs text-white border border-white/20">
                            {getBadgeLabel(service.badge) || (lang === 'bn' ? 'ভেরিফাইড রেন্টাল' : 'Verified Rental')}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 sm:p-5 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-black text-slate-900 leading-snug">
                            {getServiceName(service)}
                          </h3>
                          <span className="shrink-0 text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            ✓ Verified
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                          <span className="font-black text-slate-900">{service.rating || '4.8'}</span>
                          <span className="text-slate-500 font-medium">
                            ({service.reviewCount || 120} {lang === 'bn' ? 'রিভিউ' : 'Reviews'})
                          </span>
                        </div>

                        {/* 2x2 Spec Grid matching Noah Reference Mockup */}
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-2.5 border-t border-slate-100 text-xs">
                          <div>
                            <span className="text-[10px] font-semibold text-slate-400 block">
                              {lang === 'bn' ? 'আসন ক্ষমতা (Capacity)' : 'Capacity'}
                            </span>
                            <span className="font-black text-slate-800">
                              {lang === 'bn' ? service.capacity || '৪ - ৭ জন যাত্রী' : service.capacityEn || '4 - 7 Passengers'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] font-semibold text-slate-400 block">
                              {lang === 'bn' ? 'ড্রাইভার (Driver)' : 'Driver'}
                            </span>
                            <span className="font-black text-slate-800">
                              {lang === 'bn' ? service.driverIncluded || 'অভিজ্ঞ ড্রাইভার সহ' : service.driverIncludedEn || 'Included'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] font-semibold text-slate-400 block">
                              {lang === 'bn' ? 'ভাড়ার ধরন (Rental)' : 'Rental'}
                            </span>
                            <span className="font-black text-slate-800">
                              {lang === 'bn' ? service.rentalMode || 'ঘণ্টা / দৈনিক' : service.rentalModeEn || 'Hourly / Daily'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] font-semibold text-slate-400 block">
                              {lang === 'bn' ? 'অবস্থান (Location)' : 'Location'}
                            </span>
                            <span className="font-black text-slate-800">
                              {lang === 'bn' ? service.vehicleLocation || 'কক্সবাজার' : service.vehicleLocationEn || "Cox's Bazar"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Starting from + Pill Book Now CTA */}
                    <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 bg-slate-50/50">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 block">
                          {lang === 'bn' ? 'শুরু মাত্র' : 'Starting from'}
                        </span>
                        <span className="text-xl font-black text-[#0B4F9E]">
                          ৳{Number(service.price || 0).toLocaleString('en-US')}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openBookingModal(service)}
                        className="px-6 py-2.5 rounded-full bg-[#0B4F9E] hover:bg-[#062E5D] text-white font-black text-xs shadow-sm transition-all active:scale-95"
                      >
                        {lang === 'bn' ? 'বুক করুন' : 'Book Now'}
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={service.id}
                  className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-brand-blue/50 transition-all duration-200 flex flex-col justify-between group"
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
                      {service.name}
                    </p>

                    {/* Description */}
                    <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                      {getServiceDesc(service)}
                    </p>

                    {/* Meta info */}
                    <div className="flex items-center gap-3 mt-3.5 pt-3 border-t border-slate-100 text-xs text-slate-500">
                      <span className="flex items-center gap-1 text-amber-500 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {service.rating || '4.9'} ({service.reviewCount || 100}+ Reviews)
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {getDurationLabel(service.estimatedTime) || (lang === 'bn' ? '৩০-৪৫ মিনিট' : '30-45 mins')}
                      </span>
                    </div>
                  </div>

                  {/* Pricing and Action */}
                  <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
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
                        className="px-5 py-2.5 rounded-full bg-[#0B4F9E] hover:bg-[#062E5D] text-white font-bold text-xs shadow-sm transition-all active:scale-95"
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
        <div className="mt-8 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#062E5D] via-[#0B4F9E] to-sky-700 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="space-y-1.5 text-center md:text-left">
            <h3 className="text-lg sm:text-xl font-black">
              {lang === 'bn' ? 'এই তালিকায় আপনার কাঙ্ক্ষিত সেবাটি নেই?' : "Can't find the exact service you need?"}
            </h3>
            <p className="text-xs sm:text-sm text-emerald-100 max-w-xl">
              {lang === 'bn'
                ? 'সমস্যা নেই! আমাদের জানান আপনি ঠিক কী চান। আমাদের টিম আপনার চাহিদা অনুযায়ী কাজ সম্পন্ন করে দেবে।'
                : 'No worries! Tell us what you need and our dedicated on-call team will take care of it.'}
            </p>
          </div>
          <button
            onClick={openCustomModal}
            className="px-6 py-3 rounded-2xl bg-white text-emerald-900 hover:bg-emerald-50 font-black text-xs shadow-md shrink-0 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>{lang === 'bn' ? 'কাস্টম রিকুয়েস্ট সাবমিট করুন' : 'Submit Custom Request'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}