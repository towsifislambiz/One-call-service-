import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useService, normalizePhoneKey } from '../context/ServiceContext';
import IconRenderer from '../components/IconRenderer';
import { searchServices } from '../utils/searchEngine';
import { isNativeAndroidApp } from '../utils/platform';
import { isDeliveryCategory, getServiceRoleLabels } from '../utils/serviceRoles';
import { useFilteredNotifications } from '../components/NotificationBell';
import {
  PhoneCall,
  Search,
  Sparkles,
  ShieldCheck,
  Clock,
  Star,
  CheckCircle,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Zap,
  MapPin,
  ChevronRight,
  Truck,
  HeartHandshake,
  Calculator,
  Flame,
  Award,
  Layers,
  Phone,
  ThumbsUp,
  Bell,
  ClipboardList,
  Briefcase,
  SlidersHorizontal,
  CalendarCheck,
  Headphones,
} from 'lucide-react';

const CATEGORY_TAGS_BN = {
  'home-repair': ['এসি জেট ওয়াশ', 'ইলেকট্রিক ফল্ট', 'প্লাম্বিং'],
  'vehicle-repair': ['বাইক টিউনিং', 'কার এসি ও ইঞ্জিন', 'রোডসাইড পাংচার'],
  'grocery-shopping': ['টাটকা কাঁচাবাজার', 'মাছ-মাংস', 'সুপারশপ'],
  'food-delivery': ['রেস্টুরেন্ট ফুড', 'হোমমেড খাবার', 'কেক ও বেকারি'],
  'emergency-delivery': ['জরুরি ওষুধ', 'ফার্স্ট এইড', 'বেবি ফুড'],
  'parcel-courier': ['সেম-ডে পার্সেল', 'ডকুমেন্ট ড্রপ', 'গিফট ডেলিভারি'],
  'anything-delivery': ['যেকোনো মালামাল', 'বাই অ্যান্ড ডেলিভারি', 'কোর সার্ভিস'],
  'personal-assistance': ['বিদ্যুৎ বিল পে', 'লাইনে দাঁড়ানো', 'অফিস সাপোর্ট'],
  'moving-services': ['বাসা পরিবর্তন', 'পিকআপ ভ্যান', 'লোডিং লেবার'],
  'vehicle-rental': ['সিএনজি রিজার্ভ', 'বাইক রেন্টাল', 'প্রাইভেট কার ও জিপ'],
  'travel-tourism': ['হোটেল বুকিং', 'সেন্ট মার্টিন', 'বাস ও বিমান টিকেট'],
};

const CATEGORY_TAGS_EN = {
  'home-repair': ['AC Jet Wash', 'Electric Repair', 'Plumbing'],
  'vehicle-repair': ['Bike Tuning', 'Car AC & Engine', 'Roadside Help'],
  'grocery-shopping': ['Fresh Bazaar', 'Fish & Meat', 'Supermarket'],
  'food-delivery': ['Restaurant Food', 'Homemade Dishes', 'Bakery & Cake'],
  'emergency-delivery': ['Emergency Meds', 'First Aid', 'Baby Care'],
  'parcel-courier': ['Same-Day Parcel', 'Document Drop', 'Gift Delivery'],
  'anything-delivery': ['Any Item', 'Buy & Deliver', 'Core Service'],
  'personal-assistance': ['Utility Bill Pay', 'Line Standing', 'Office Filing'],
  'moving-services': ['Home Shifting', 'Pickup Van', 'Loading Labor'],
  'vehicle-rental': ['CNG Reserve', 'Bike Rental', 'Private Car & SUV'],
  'travel-tourism': ['Saint Martin', 'Hotel Booking', 'Bus & Air Tickets'],
};

// Theme Palette for 11 Service Categories (Clean soft tints for website + vibrant icons for app)
const CATEGORY_3D_STYLES = {
  'home-repair': {
    gradient: 'from-sky-500 via-blue-600 to-indigo-700',
    shadow: 'shadow-sky-500/35',
    accent: 'bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-600',
    badgeBg: 'bg-sky-50 text-sky-800 border-sky-200',
    borderGlow: 'hover:border-sky-300',
    softIcon: 'bg-sky-50 text-[#0B4F9E] border-sky-100',
  },
  'vehicle-repair': {
    gradient: 'from-blue-600 via-indigo-600 to-slate-800',
    shadow: 'shadow-blue-600/35',
    accent: 'bg-gradient-to-r from-blue-500 via-indigo-600 to-slate-700',
    badgeBg: 'bg-blue-50 text-blue-800 border-blue-200',
    borderGlow: 'hover:border-blue-300',
    softIcon: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  },
  'grocery-shopping': {
    gradient: 'from-emerald-400 via-emerald-600 to-teal-700',
    shadow: 'shadow-emerald-500/35',
    accent: 'bg-gradient-to-r from-emerald-400 via-teal-500 to-emerald-700',
    badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    borderGlow: 'hover:border-emerald-300',
    softIcon: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
  'food-delivery': {
    gradient: 'from-amber-400 via-orange-500 to-red-500',
    shadow: 'shadow-amber-500/35',
    accent: 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-600',
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
    borderGlow: 'hover:border-amber-300',
    softIcon: 'bg-amber-50 text-amber-600 border-amber-100',
  },
  'emergency-delivery': {
    gradient: 'from-rose-500 via-red-600 to-pink-600',
    shadow: 'shadow-rose-500/35',
    accent: 'bg-gradient-to-r from-rose-400 via-red-500 to-rose-700',
    badgeBg: 'bg-rose-50 text-rose-800 border-rose-200',
    borderGlow: 'hover:border-rose-300',
    softIcon: 'bg-rose-50 text-rose-600 border-rose-100',
  },
  'parcel-courier': {
    gradient: 'from-purple-500 via-violet-600 to-indigo-700',
    shadow: 'shadow-purple-500/35',
    accent: 'bg-gradient-to-r from-purple-400 via-violet-500 to-indigo-600',
    badgeBg: 'bg-purple-50 text-purple-800 border-purple-200',
    borderGlow: 'hover:border-purple-300',
    softIcon: 'bg-purple-50 text-purple-600 border-purple-100',
  },
  'anything-delivery': {
    gradient: 'from-cyan-400 via-sky-500 to-blue-600',
    shadow: 'shadow-cyan-500/35',
    accent: 'bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600',
    badgeBg: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    borderGlow: 'hover:border-cyan-300',
    softIcon: 'bg-cyan-50 text-cyan-600 border-cyan-100',
  },
  'personal-assistance': {
    gradient: 'from-teal-400 via-emerald-500 to-cyan-700',
    shadow: 'shadow-teal-500/35',
    accent: 'bg-gradient-to-r from-teal-400 via-emerald-500 to-cyan-600',
    badgeBg: 'bg-teal-50 text-teal-800 border-teal-200',
    borderGlow: 'hover:border-teal-300',
    softIcon: 'bg-teal-50 text-teal-600 border-teal-100',
  },
  'moving-services': {
    gradient: 'from-indigo-500 via-blue-600 to-slate-800',
    shadow: 'shadow-indigo-500/35',
    accent: 'bg-gradient-to-r from-indigo-400 via-blue-500 to-slate-700',
    badgeBg: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    borderGlow: 'hover:border-indigo-300',
    softIcon: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  'vehicle-rental': {
    gradient: 'from-blue-500 via-sky-600 to-indigo-700',
    shadow: 'shadow-blue-500/35',
    accent: 'bg-gradient-to-r from-blue-400 via-sky-500 to-indigo-600',
    badgeBg: 'bg-blue-50 text-blue-800 border-blue-200',
    borderGlow: 'hover:border-blue-300',
    softIcon: 'bg-sky-50 text-blue-600 border-sky-100',
  },
  'travel-tourism': {
    gradient: 'from-sky-500 via-teal-600 to-emerald-600',
    shadow: 'shadow-sky-500/35',
    accent: 'bg-gradient-to-r from-sky-400 via-teal-500 to-emerald-600',
    badgeBg: 'bg-teal-50 text-teal-800 border-teal-200',
    borderGlow: 'hover:border-teal-300',
    softIcon: 'bg-emerald-50 text-teal-600 border-emerald-100',
  },
};

export default function HomePage() {
  const {
    lang,
    t,
    getServiceName,
    getCategoryName,
    getCategoryTagline,
    getCategoryBadge,
    getBadgeLabel,
    getServiceDesc,
    getUnitLabel,
    getDurationLabel,
    getAreaName,
    categories,
    services,
    brandInfo,
    selectedArea,
    setSelectedArea,
    dhakaAreas,
    openBookingModal,
    openCustomModal,
    openSearchModal,
    searchQuery,
    setSearchQuery,
    siteHeadings,
    bookings,
    customerUser,
    reviews,
  } = useService();

  const isEn = lang === 'en';
  const isNativeApp = isNativeAndroidApp();

  // Resolve site headings cleanly in English mode even if default/Firebase heading stores Bangla text
  const getSiteText = (customVal, bnDefault, enFallback) => {
    if (!isEn) return customVal || bnDefault;
    const trimmed = String(customVal || '').trim();
    if (trimmed && trimmed !== bnDefault && !/[\u0980-\u09FF]/.test(trimmed)) {
      return trimmed;
    }
    return enFallback;
  };
  const { visibleNotifications } = useFilteredNotifications('auto');
  const categoryTags = isEn ? CATEGORY_TAGS_EN : CATEGORY_TAGS_BN;

  const [searchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || searchQuery;
  const navigate = useNavigate();

  // Interactive Live Estimator State
  const [calcServiceId, setCalcServiceId] = useState(services[0]?.id || '');
  const activeAreaObj = dhakaAreas.find((a) => a.id === selectedArea) || dhakaAreas[0];
  const rawAreaCharge = activeAreaObj.fee || activeAreaObj.deliveryCharge || 60;

  const calculatedService = services.find((s) => s.id === calcServiceId) || services[0];
  const isDeliveryCalc = isDeliveryCategory(calculatedService, services);
  const areaCharge = isDeliveryCalc ? rawAreaCharge : 0;
  const calcBasePrice = calculatedService?.price || 0;
  const calcTotalPrice =
    calculatedService?.priceType === 'quote' ? areaCharge : calcBasePrice + areaCharge;

  // Filter services using our advanced scoring search engine
  const filteredServices = queryParam
    ? searchServices(services, queryParam, categories)
    : [];

  const popularServices = services.slice(0, 6);

  // Active ongoing order for Native App Home Banner (strictly matched to logged-in user)
  const myNormPhone = normalizePhoneKey(customerUser?.phone);
  const myNormEmail = customerUser?.email ? customerUser.email.trim().toLowerCase() : '';
  const activeAppBooking = customerUser
    ? bookings.find((b) => {
        const matchesUser =
          (myNormPhone && normalizePhoneKey(b.customerPhone) === myNormPhone) ||
          (myNormEmail && b.customerEmail?.trim().toLowerCase() === myNormEmail);
        return matchesUser && (b.status === 'assigned' || b.status === 'in_progress' || b.status === 'pending');
      })
    : null;

  // =========================================================================
  // DISTINCT NATIVE ANDROID APP HOME DESIGN (ONLY IN ANDROID APP)
  // =========================================================================
  if (isNativeApp) {
    return (
      <div className="min-h-screen bg-slate-100 pb-24">
        <div className="max-w-3xl mx-auto px-4 pt-4 space-y-5">
          {/* 1. Live Active Order Card OR App Welcome Promo Card */}
          {activeAppBooking ? (() => {
            const activeRoleLabels = getServiceRoleLabels(activeAppBooking, lang, services);
            return (
            <div className="bg-gradient-to-br from-slate-900 via-brand-darkBlue to-sky-900 text-white rounded-3xl p-4 shadow-lg border border-sky-400/20 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  {isEn ? 'Active Order Live' : 'সক্রিয় অর্ডার চলছে'}
                </span>
                <span className="font-mono text-xs font-bold text-sky-200">
                  #{activeAppBooking.id}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-white truncate">
                    {activeAppBooking.serviceName}
                  </h3>
                  <p className="text-[11px] text-sky-200 mt-0.5 truncate">
                    {activeAppBooking.staffApprovedByAdmin !== false && activeAppBooking.assignedStaffDetails
                      ? `${isEn ? activeRoleLabels.workerEn : activeRoleLabels.workerBn}: ${activeAppBooking.assignedStaffDetails.name} • ⏱️ ${activeAppBooking.estimatedArrival || activeAppBooking.assignedStaffDetails.estimatedArrival || '২০-৩০ মিনিট'}`
                      : activeAppBooking.staffApprovalStatus === 'pending_admin'
                      ? (isEn ? 'Pending admin staff approval...' : 'অ্যাডমিন স্টাফ অনুমোদন প্রক্রিয়াধীন...')
                      : (isEn ? activeRoleLabels.assigningTextEn : activeRoleLabels.assigningTextBn)}
                  </p>
                </div>
                <Link
                  to={`/track/${activeAppBooking.id}`}
                  className="px-3.5 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shrink-0 shadow transition-transform active:scale-95"
                >
                  {isEn ? 'Track' : 'ট্র্যাক'}
                </Link>
              </div>
            </div>
            );
          })() : (
            <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-700 text-white rounded-3xl p-4 shadow-lg flex items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-white/20 text-amber-200">
                  {isEn ? '⚡ PROMO: ONECALL50' : '⚡ প্রোমো: ONECALL50'}
                </span>
                <h3 className="font-black text-sm sm:text-base leading-snug">
                  {isEn ? '50 BDT Off First App Booking!' : 'অ্যাপ থেকে প্রথম অর্ডারে ৫০৳ ছাড়!'}
                </h3>
                <p className="text-[11px] text-emerald-50/90">
                  {isEn ? 'Instant 30-45 min dispatch across Cox’s Bazar' : 'কক্সবাজারে মাত্র ৩০-৪৫ মিনিটে এক্সপ্রেস সেবা'}
                </p>
              </div>
              <button
                type="button"
                onClick={openCustomModal}
                className="px-3.5 py-2.5 rounded-2xl bg-white text-emerald-800 font-black text-xs shadow-md shrink-0 active:scale-95 transition-transform"
              >
                {isEn ? 'Book Now' : 'অর্ডার দিন'}
              </button>
            </div>
          )}

          {/* 2. Native App 3-Column Launcher Grid for All Services (4 quick actions live in top 3-dot menu) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-slate-900">
                {isEn ? 'All Services' : 'সব সার্ভিস ক্যাটাগরি'}
              </h2>
              <span className="text-[11px] font-bold text-brand-blue bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200">
                {isEn ? `${categories.length} Services` : `${categories.length}টি সেবা`}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {categories.map((cat) => {
                const style3d = CATEGORY_3D_STYLES[cat.id] || CATEGORY_3D_STYLES['home-repair'];
                return (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.id}`}
                    className="bg-white rounded-3xl p-3 border border-slate-200/90 shadow-xs flex flex-col items-center text-center gap-2 active:scale-95 transition-transform"
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${style3d.gradient} text-white flex items-center justify-center shadow-md ${style3d.shadow}`}
                    >
                      <IconRenderer name={cat.iconName} className="w-6 h-6 text-white drop-shadow-sm" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-900 leading-tight line-clamp-2">
                      {getCategoryName(cat)}
                    </span>
                  </Link>
                );
              })}

              {/* 12th Tile: Custom Request */}
              <button
                type="button"
                onClick={openCustomModal}
                className="bg-gradient-to-br from-[#062E5D] to-[#0B4F9E] text-white rounded-3xl p-3 shadow-sm flex flex-col items-center text-center gap-2 active:scale-95 transition-transform"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-sky-200" />
                </div>
                <span className="text-[11px] font-bold leading-tight">
                  {isEn ? 'Custom Request' : 'কাস্টম রিকুয়েস্ট'}
                </span>
              </button>
            </div>
          </section>

          {/* 4. Latest Admin / Order Notifications Card */}
          {visibleNotifications.length > 0 && (
            <section className="bg-white rounded-3xl p-4 border border-slate-200 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-amber-500" />
                  <span>{isEn ? 'Recent Notifications' : 'সাম্প্রতিক নোটিফিকেশন ও অ্যালার্ট'}</span>
                </h3>
                <span className="text-[10px] text-slate-400 font-semibold">{isEn ? 'Live' : 'লাইভ'}</span>
              </div>
              <div className="space-y-2">
                {visibleNotifications.slice(0, 2).map((ntf) => {
                  const targetRoute = ntf.route
                    ? ntf.route
                    : ntf.id?.startsWith('NTF-UPD-')
                    ? '/app-update'
                    : ntf.bookingId
                    ? `/track/${ntf.bookingId}`
                    : null;
                  return (
                    <button
                      key={ntf.id}
                      type="button"
                      onClick={() => {
                        if (targetRoute) navigate(targetRoute);
                      }}
                      className={`w-full text-left p-2.5 rounded-2xl border border-slate-200/70 text-xs space-y-0.5 transition-colors ${
                        targetRoute
                          ? 'bg-sky-50/70 hover:bg-sky-100/70 cursor-pointer active:scale-[0.99]'
                          : 'bg-slate-50 cursor-default'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-slate-900 leading-snug">{ntf.title}</p>
                        {targetRoute && (
                          <ChevronRight className="w-3.5 h-3.5 text-brand-blue shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 line-clamp-2">{ntf.message}</p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* 5. Horizontal Swipe Popular Services */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-slate-900">
                {isEn ? 'Instant Book' : 'দ্রুত বুকিং সেবা'}
              </h2>
              <span className="text-[11px] text-slate-500 font-semibold">
                {isEn ? 'Swipe →' : 'বামে-ডানে দেখুন →'}
              </span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
              {popularServices.map((srv) => (
                <div
                  key={srv.id}
                  className="min-w-[220px] bg-white rounded-3xl p-3.5 border border-slate-200 shadow-xs flex flex-col justify-between gap-3 snap-start"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-bold text-brand-blue bg-sky-50 px-2 py-0.5 rounded-full">
                        {getDurationLabel(srv.estimatedTime)}
                      </span>
                      <span className="text-[10px] font-bold text-amber-600">★ {srv.rating || 4.9}</span>
                    </div>
                    <h4 className="font-bold text-xs text-slate-900 mt-1.5 line-clamp-2">
                      {getServiceName(srv)}
                    </h4>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="font-black text-sm text-slate-900">
                      {srv.priceType === 'quote' ? (isEn ? 'Quote' : 'কোটেশন') : `৳${srv.price}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => openBookingModal(srv)}
                      className="px-3 py-1.5 rounded-xl bg-brand-blue text-white font-bold text-[11px] active:scale-95 transition-transform"
                    >
                      {isEn ? 'Book' : 'বুক করুন'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Interactive Live Cost Estimator (Same feature as Website, optimized for Mobile App) */}
          <section className="bg-white rounded-3xl p-4 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <Calculator className="w-4 h-4 text-brand-blue" />
                <span>{isEn ? 'Quick Fare & Cost Calculator' : 'তাৎক্ষণিক খরচ হিসাব (ক্যালকুলেটর)'}</span>
              </h3>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                {getAreaName(activeAreaObj)}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 text-xs">
              <select
                value={calcServiceId}
                onChange={(e) => setCalcServiceId(e.target.value)}
                className="w-full min-w-0 max-w-full px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 font-bold text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue/30 truncate"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {getServiceName(s)} — {s.priceType === 'quote' ? (isEn ? 'Quote' : 'কোটেশন') : `৳${s.price}`}
                  </option>
                ))}
              </select>

              <div className="flex items-center justify-between bg-sky-50/80 border border-sky-200 rounded-2xl px-3.5 py-2.5">
                <div>
                  <span className="text-[10px] text-slate-500 block font-semibold">
                    {isDeliveryCalc
                      ? (isEn ? 'Estimated Total (with Delivery Area Fee)' : 'সর্বমোট আনুমানিক খরচ (ডেলিভারি ফি সহ)')
                      : (isEn ? 'Estimated Total' : 'সর্বমোট আনুমানিক খরচ')}
                  </span>
                  <strong className="text-base font-black text-brand-darkBlue">
                    {calculatedService?.priceType === 'quote'
                      ? areaCharge > 0
                        ? `${isEn ? 'Quote' : 'কোটেশন'} + ৳${areaCharge}`
                        : (isEn ? 'By Quotation' : 'কোটেশন সাপেক্ষে')
                      : `৳${calcTotalPrice}`}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => openBookingModal(calculatedService)}
                  className="px-3.5 py-2 rounded-xl bg-brand-blue text-white font-bold text-xs shadow-xs active:scale-95 transition-transform"
                >
                  {isEn ? 'Book Now' : 'বুক করুন'}
                </button>
              </div>
            </div>
          </section>

          {/* 7. Verified Customer Reviews */}
          {(reviews || []).length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-black text-slate-900">
                  {isEn ? 'Client Reviews' : 'গ্রাহকদের রিভিউ'}
                </h2>
                <Link
                  to="/account"
                  className="text-[11px] font-bold text-brand-blue hover:underline"
                >
                  {isEn ? 'Write Review →' : 'রিভিউ দিন →'}
                </Link>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
                {(reviews || []).slice(0, 4).map((rev, idx) => (
                  <div
                    key={rev.id || idx}
                    className="min-w-[260px] bg-white rounded-3xl p-4 border border-slate-200 shadow-xs space-y-2 snap-start"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{rev.customerName || (isEn ? 'Valued Customer' : 'সম্মানিত গ্রাহক')}</span>
                      <span className="text-[11px] font-black text-amber-500">★ {rev.rating || 5}.0</span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-3">
                      "{rev.comment}"
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 8. App Quality Guarantees (Compact 2x2 Cards instead of Website Footer) */}
          <section className="grid grid-cols-2 gap-2.5">
            <div className="bg-white rounded-2xl p-3 border border-slate-200/80 flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-brand-blue shrink-0" />
              <div>
                <h4 className="text-[11px] font-black text-slate-900">
                  {isEn ? '100% NID Verified' : '১০০% NID ভেরিফাইড'}
                </h4>
                <p className="text-[10px] text-slate-500">
                  {isEn ? 'Trusted Service Team' : 'নিরাপদ সার্ভিস টিম'}
                </p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-3 border border-slate-200/80 flex items-center gap-2.5">
              <Clock className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <h4 className="text-[11px] font-black text-slate-900">
                  {isEn ? '30–45 Min Arrival' : '৩০-৪৫ মি. উপস্থিতি'}
                </h4>
                <p className="text-[10px] text-slate-500">
                  {isEn ? '24/7 Express Service' : '২৪/৭ এক্সপ্রেস সার্ভিস'}
                </p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-3 border border-slate-200/80 flex items-center gap-2.5">
              <Award className="w-5 h-5 text-amber-500 shrink-0" />
              <div>
                <h4 className="text-[11px] font-black text-slate-900">
                  {isEn ? '7-Day Warranty' : '৭ দিনের ওয়ারেন্টি'}
                </h4>
                <p className="text-[10px] text-slate-500">
                  {isEn ? 'Service Guarantee' : 'মানিব্যাক নিশ্চয়তা'}
                </p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-3 border border-slate-200/80 flex items-center gap-2.5">
              <PhoneCall className="w-5 h-5 text-rose-500 shrink-0" />
              <div>
                <h4 className="text-[11px] font-black text-slate-900">
                  {isEn ? 'Pay After Work' : 'কাজের পর পেমেন্ট'}
                </h4>
                <p className="text-[10px] text-slate-500">
                  {isEn ? 'bKash, Nagad & Cash' : 'বিকাশ, নগদ ও ক্যাশ'}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-slate-50 pb-24">
      {/* CLEAN COASTAL HERO SECTION (Client Mockup Lighthouse + Ocean Beach) */}
      <section className="relative w-full max-w-full overflow-hidden border-b border-slate-200/80 bg-sky-50">
        {/* Full-bleed crisp Cox's Bazar coastal ocean + green hill + lighthouse (same across mobile & desktop) */}
        <img
          src="/assets/coxsbazar-hero.jpg"
          alt="Cox's Bazar One Call Service"
          className="absolute inset-0 w-full h-full object-cover object-[80%_bottom] sm:object-[center_65%] pointer-events-none select-none"
        />
        {/* Gentle sky-white readability tint strictly on top-left so text is sharp while ocean & lighthouse stay bright & vivid */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/55 to-transparent sm:from-white/90 sm:via-sky-50/45 sm:to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/45 via-transparent to-transparent sm:from-white/25 pointer-events-none" />

        <div className="max-w-5xl mx-auto px-3.5 sm:px-6 pt-5 pb-6 sm:py-11 relative z-10 space-y-4 sm:space-y-5">
          {/* 2-Line Headline + Green Swoosh Underline */}
          <div className="max-w-md sm:max-w-lg space-y-2">
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08]">
              {siteHeadings?.heroHeading1 &&
              siteHeadings.heroHeading1 !== 'এক কলেই সমাধান!' &&
              siteHeadings.heroHeading1 !== 'এক কলেই সমাধান' ? (
                <span className="text-[#062E5D]">{siteHeadings.heroHeading1}</span>
              ) : isEn ? (
                <>
                  <span className="text-[#062E5D] block">Solved in</span>
                  <span className="text-[#0B63D6] inline-block relative">
                    One Call!
                    <svg viewBox="0 0 180 12" className="w-full h-2.5 -mt-0.5 text-emerald-500" fill="none">
                      <path d="M2 8.5C45 2.5 130 2.5 178 7" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                    </svg>
                  </span>
                </>
              ) : (
                <>
                  <span className="text-[#062E5D] block">এক কলেই</span>
                  <span className="text-[#0B63D6] inline-block relative">
                    সমাধান!
                    <svg viewBox="0 0 180 12" className="w-full h-2.5 -mt-0.5 text-emerald-500" fill="none">
                      <path d="M2 8.5C45 2.5 130 2.5 178 7" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                    </svg>
                  </span>
                </>
              )}
            </h1>
            <p className="text-xs sm:text-base text-slate-800 font-semibold leading-relaxed">
              {getSiteText(
                siteHeadings?.heroSubHeading,
                'ঘর মেরামত, ডেলিভারি, গাড়ি ও ভ্রমণ—সব সেবা এক জায়গায়।',
                'Home repair, delivery, transport & travel — all in one place.'
              )}
            </p>
          </div>

          {/* Integrated Clean Search Bar & CTAs */}
          <div className="max-w-md sm:max-w-lg space-y-3">
            <div
              onClick={openSearchModal}
              className="w-full bg-white rounded-full px-4 py-2.5 sm:py-3 shadow-md border border-slate-200/90 hover:border-brand-blue/50 flex items-center justify-between gap-2.5 cursor-pointer transition-all"
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <Search className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 shrink-0" />
                <span className="text-xs sm:text-sm text-slate-500 truncate">
                  {isEn
                    ? 'Search service (e.g. Electrician, Cleaning...)'
                    : 'কোন সেবা প্রয়োজন? খুঁজুন...'}
                </span>
              </div>
              <span className="w-8 h-8 rounded-full bg-sky-50 text-[#0B4F9E] flex items-center justify-center shrink-0">
                <SlidersHorizontal className="w-4 h-4" />
              </span>
            </div>

            {/* Primary Dual CTAs: Book Service + Direct Call */}
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3">
              <button
                type="button"
                onClick={() => openBookingModal(null)}
                className="px-4 sm:px-7 py-3 rounded-full bg-[#0B4F9E] hover:bg-[#062E5D] text-white font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <CalendarCheck className="w-4 h-4 shrink-0" />
                <span>{isEn ? 'Book Service' : 'সেবা বুক করুন'}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>

              <a
                href={`tel:${siteHeadings?.hotline || brandInfo.hotline}`}
                className="px-4 sm:px-7 py-3 rounded-full bg-white hover:bg-sky-50 text-[#0B4F9E] border-2 border-[#0B4F9E]/35 font-bold text-xs sm:text-sm shadow-xs flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <PhoneCall className="w-4 h-4 shrink-0" />
                <span>{isEn ? 'Call Now' : 'সরাসরি কল'}</span>
              </a>
            </div>
          </div>

          {/* Clean 3-Pillar Trust Strip */}
          <div className="max-w-md sm:max-w-lg bg-white/95 backdrop-blur-sm rounded-2xl px-3 py-2.5 sm:px-5 sm:py-3 border border-slate-200/80 shadow-xs grid grid-cols-3 divide-x divide-slate-200 text-center">
            <div className="flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-bold text-slate-800 px-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="truncate">{isEn ? 'Verified Staff' : 'বিশ্বস্ত কর্মী'}</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-bold text-slate-800 px-1">
              <Zap className="w-4 h-4 text-[#0B4F9E] shrink-0" />
              <span className="truncate">{isEn ? 'Fast Arrival' : 'দ্রুত সেবা'}</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-bold text-slate-800 px-1">
              <Headphones className="w-4 h-4 text-[#0B4F9E] shrink-0" />
              <span className="truncate">{isEn ? '24/7 Support' : '২৪/৭ সাপোর্ট'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH RESULTS (IF ACTIVE) */}
      {queryParam && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  {isEn ? 'Smart Search Results' : 'স্মার্ট সার্চ ইঞ্জিন ফলাফল'}
                </span>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">
                  {isEn
                    ? `Found ${filteredServices.length} relevant services for "${queryParam}"`
                    : `"${queryParam}" এর জন্য `}
                  {!isEn && <span className="text-brand-blue">{filteredServices.length}</span>}
                  {!isEn && ' টি প্রাসঙ্গিক সার্ভিস পাওয়া গেছে'}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={openSearchModal}
                  className="px-4 py-2 rounded-xl bg-sky-50 text-brand-blue hover:bg-sky-100 text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  <Search className="w-3.5 h-3.5" />
                  {isEn ? 'New Search' : 'নতুন সার্চ'}
                </button>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    navigate('/');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-600 hover:text-slate-900 text-xs font-semibold transition-colors"
                >
                  {isEn ? 'Clear' : 'মুছুন'}
                </button>
              </div>
            </div>

            {filteredServices.length === 0 ? (
              <div className="text-center py-10 space-y-3">
                <p className="text-sm text-slate-500">
                  {isEn ? 'Sorry, no exact package found with this name.' : 'দুঃখিত, এই নামে সরাসরি কোনো প্যাকেজ পাওয়া যায়নি।'}
                </p>
                <button
                  onClick={openCustomModal}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow hover:bg-emerald-700"
                >
                  {isEn ? 'Submit a Custom Request (Request Anything)' : 'আপনার চাহিদা অনুযায়ী কাস্টম রিকুয়েস্ট করুন'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredServices.map((service) => (
                  <div
                    key={service.id}
                    className="p-4 rounded-2xl border border-slate-200 hover:border-brand-blue hover:shadow-md transition-all bg-white flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 text-brand-darkBlue">
                          {service.categoryId}
                        </span>
                        {service.badge && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            {getBadgeLabel(service.badge)}
                          </span>
                        )}
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm">{getServiceName(service)}</h4>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{getServiceDesc(service)}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate-400 block">{isEn ? 'Price' : 'মূল্য'}</span>
                        <span className="font-black text-brand-darkBlue text-sm">
                          {service.priceType === 'quote' ? (isEn ? 'Quotation Applicable' : 'কোটেশন প্রযোজ্য') : `৳${service.price}`}
                        </span>
                      </div>
                      <button
                        onClick={() => openBookingModal(service)}
                        className="px-4 py-2 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white text-xs font-bold shadow transition-colors"
                      >
                        {t('services.bookNow')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* UNIFORM & CLEAN SERVICE CATEGORIES GRID */}
      <section className="max-w-5xl mx-auto px-3.5 sm:px-6 pt-5 pb-4 sm:py-10 space-y-5 sm:space-y-7">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
              {getSiteText(
                siteHeadings?.categoriesTitle,
                'আমাদের সেবাসমূহ',
                'Our Services'
              )}
            </h2>
            <p className="text-[11px] sm:text-sm text-slate-500 font-medium">
              {getSiteText(
                siteHeadings?.categoriesSubtitle,
                'প্রয়োজনীয় ক্যাটাগরি বেছে সহজেই বুক করুন',
                'Select a category to book cleanly in minutes'
              )}
            </p>
          </div>
          <span className="text-[11px] font-bold text-[#0B4F9E] bg-sky-50 px-2.5 py-1 rounded-full border border-sky-200/80 shrink-0">
            {categories.length + 1} {isEn ? 'Categories' : 'টি ক্যাটাগরি'}
          </span>
        </div>

        {/* Uniform-Height Clean White Cards (2-col mobile, 3-col desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4 items-stretch">
          {categories.map((cat) => {
            const style = CATEGORY_3D_STYLES[cat.id] || {
              softIcon: 'bg-sky-50 text-[#0B4F9E] border-sky-100',
            };

            return (
              <Link
                key={cat.id}
                to={`/category/${cat.id}`}
                className="group bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/90 hover:border-sky-300 shadow-xs hover:shadow-md active:scale-[0.98] transition-all flex items-center justify-between gap-2.5 sm:gap-3 h-full min-h-[76px] sm:min-h-[84px]"
              >
                <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
                  <div
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${style.softIcon}`}
                  >
                    <IconRenderer name={cat.iconName} className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h3 className="font-bold text-slate-900 text-[11.5px] sm:text-sm group-hover:text-[#0B4F9E] transition-colors leading-[1.38]">
                      {getCategoryName(cat)}
                    </h3>
                    <p className="text-[10px] sm:text-xs text-slate-500 font-medium line-clamp-1">
                      {isEn
                        ? `${cat.servicesCount} services`
                        : `${cat.servicesCount}টি সেবা`}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#0B4F9E] group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            );
          })}

          {/* 12th Card: Custom Request (Matches uniform height & 2x6 / 3x4 symmetry) */}
          <button
            type="button"
            onClick={openCustomModal}
            className="group text-left bg-sky-50/90 hover:bg-sky-50 rounded-2xl p-3 sm:p-4 border border-sky-200 hover:border-[#0B4F9E] shadow-xs hover:shadow-md active:scale-[0.98] transition-all flex items-center justify-between gap-2.5 sm:gap-3 h-full min-h-[76px] sm:min-h-[84px]"
          >
            <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-[#062E5D] to-[#0B4F9E] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <h3 className="font-bold text-[#062E5D] text-[11.5px] sm:text-sm leading-[1.38]">
                  {isEn ? 'Custom Request' : 'কাস্টম রিকুয়েস্ট'}
                </h3>
                <p className="text-[10px] sm:text-xs text-[#0B4F9E] font-medium line-clamp-1">
                  {isEn ? 'Any special request' : 'বিশেষ কাজের রিকুয়েস্ট'}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#0B4F9E] group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>
        </div>

        {/* Coastal Marine Drive Highlight Banner */}
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-md border border-sky-950/20 bg-[#011635] text-white min-h-[144px] sm:min-h-[172px] flex items-center">
          <div className="absolute inset-y-0 right-0 w-[68%] sm:w-[460px] md:w-[520px] pointer-events-none select-none overflow-hidden">
            <img
              src="/assets/coxsbazar-promo.jpg"
              alt="Cox's Bazar Marine Drive Service"
              className="w-full h-full object-cover object-right"
            />
            <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#011635] to-transparent pointer-events-none" />
          </div>
          <div className="relative z-10 p-5 sm:p-8 max-w-md space-y-2">
            <h3 className="text-base sm:text-2xl font-black leading-snug">
              {isEn ? "Easier Services in Cox's Bazar" : "কক্সবাজারে এখন আরও সহজ সেবা"}
            </h3>
            <p className="text-[11px] sm:text-xs text-sky-100 font-medium">
              {isEn ? 'One call away — Kolatoli to Teknaf, 24/7' : 'এক কলেই দক্ষ টিম — কলাতলী থেকে টেকনাফ পর্যন্ত'}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => openBookingModal(null)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 sm:px-5 sm:py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-md transition-all active:scale-95"
              >
                <span>{isEn ? 'Book Now' : 'এখনই বুক করুন'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Clean Horizontal 3-Step Guide ("কিভাবে কাজ করে?") */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200/90 shadow-xs space-y-3 sm:space-y-4">
          <h3 className="text-center text-sm sm:text-lg font-black text-[#06326B]">
            {isEn ? 'How It Works' : 'কিভাবে কাজ করে?'}
          </h3>
          <div className="grid grid-cols-3 gap-2 sm:gap-6 items-start">
            <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 text-center sm:text-left">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-sky-50 text-[#0B4F9E] border border-sky-100 flex items-center justify-center shrink-0">
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <span className="text-[10px] font-black text-[#0B4F9E] block">{isEn ? 'Step 1' : '১. সেবা বাছাই'}</span>
                <p className="text-[11px] sm:text-xs font-bold text-slate-800 leading-tight">
                  {isEn ? 'Pick Service' : 'সেবা বেছে নিন'}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 text-center sm:text-left">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-sky-50 text-[#0B4F9E] border border-sky-100 flex items-center justify-center shrink-0">
                <CalendarCheck className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <span className="text-[10px] font-black text-[#0B4F9E] block">{isEn ? 'Step 2' : '২. সহজ বুকিং'}</span>
                <p className="text-[11px] sm:text-xs font-bold text-slate-800 leading-tight">
                  {isEn ? 'Set Address & Time' : 'ঠিকানা ও সময় দিন'}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 text-center sm:text-left">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <span className="text-[10px] font-black text-emerald-700 block">{isEn ? 'Step 3' : '৩. দ্রুত সমাধান'}</span>
                <p className="text-[11px] sm:text-xs font-bold text-slate-800 leading-tight">
                  {isEn ? 'Get Service' : 'দ্রুত সেবা পান'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST STATS & LIVE INSTANT COST ESTIMATOR */}
      <section className="max-w-5xl mx-auto px-3.5 sm:px-6 py-4 sm:py-8">
        {/* Trust Counters Banner (Responsive 3-Col on Mobile) */}
        <div className="bg-gradient-to-r from-slate-900 via-brand-darkBlue to-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-8 text-white shadow-lg sm:shadow-xl mb-6 sm:mb-8 border border-slate-800 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="grid grid-cols-3 gap-2 sm:gap-6 divide-x divide-slate-800 text-center relative z-10">
            <div>
              <div className="inline-flex items-center justify-center w-8 h-8 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-sky-500/20 text-sky-400 mb-1.5 sm:mb-3 border border-sky-400/30">
                <CheckCircle className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <h4 className="text-base sm:text-3xl font-black text-white">{isEn ? '12.5k+' : '১২.৫হাজার+'}</h4>
              <p className="text-[10px] sm:text-sm text-slate-300 font-medium mt-0.5 sm:mt-1">
                {isEn ? 'Completed' : 'সম্পন্ন কাজ'}
              </p>
            </div>
            <div>
              <div className="inline-flex items-center justify-center w-8 h-8 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-amber-500/20 text-amber-400 mb-1.5 sm:mb-3 border border-amber-400/30">
                <Star className="w-4 h-4 sm:w-6 sm:h-6 fill-amber-400 text-amber-400" />
              </div>
              <h4 className="text-base sm:text-3xl font-black text-white flex items-center justify-center gap-1">
                {isEn ? '4.9 / 5' : '৪.৯ / ৫'}
              </h4>
              <p className="text-[10px] sm:text-sm text-slate-300 font-medium mt-0.5 sm:mt-1">
                {isEn ? 'Rating' : 'গ্রাহক সন্তুষ্টি'}
              </p>
            </div>
            <div>
              <div className="inline-flex items-center justify-center w-8 h-8 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-emerald-500/20 text-emerald-400 mb-1.5 sm:mb-3 border border-emerald-400/30">
                <ShieldCheck className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <h4 className="text-base sm:text-3xl font-black text-white">{isEn ? '350+' : '৩৫০+'}</h4>
              <p className="text-[10px] sm:text-sm text-slate-300 font-medium mt-0.5 sm:mt-1">
                {isEn ? 'Experts' : 'টেকনিশিয়ান'}
              </p>
            </div>
          </div>
        </div>

        {/* 2-Column: Cost Estimator Widget + Why Choose Us */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Instant Cost Estimator Widget */}
          <div className="lg:col-span-7 min-w-0">
            <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-sm border border-slate-200/90 space-y-4 sm:space-y-5 overflow-hidden">
                {/* Header of widget */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-[#0B4F9E] shrink-0">
                      <Calculator className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 text-base sm:text-lg">
                        {isEn ? 'Instant Cost Estimator' : 'তাৎক্ষণিক খরচের হিসাব'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {isEn ? 'Check estimated fee before booking' : 'বুকিংয়ের আগেই আনুমানিক খরচ দেখুন'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    {isEn ? 'Live' : 'লাইভ'}
                  </span>
                </div>

                {/* Estimator Selectors */}
                <div className={`grid grid-cols-1 ${isDeliveryCalc ? 'sm:grid-cols-2' : ''} gap-3.5 text-xs min-w-0`}>
                  <div className="min-w-0 overflow-hidden">
                    <label className="block font-bold text-slate-700 mb-1.5">
                      {isEn ? 'Select Service' : 'সার্ভিস নির্বাচন করুন'}
                    </label>
                    <select
                      value={calcServiceId}
                      onChange={(e) => setCalcServiceId(e.target.value)}
                      className="w-full min-w-0 max-w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/30 text-xs sm:text-sm text-ellipsis overflow-hidden"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {getServiceName(s)} — {s.priceType === 'quote' ? (isEn ? 'Quotation' : 'কোটেশন') : `৳${s.price}`}
                        </option>
                      ))}
                    </select>
                  </div>

                  {isDeliveryCalc && (
                    <div className="min-w-0 overflow-hidden">
                      <label className="block font-bold text-slate-700 mb-1.5">
                        {isEn ? "Cox's Bazar Delivery Zone" : 'কক্সবাজার ডেলিভারি এরিয়া'}
                      </label>
                      <select
                        value={selectedArea}
                        onChange={(e) => setSelectedArea(e.target.value)}
                        className="w-full min-w-0 max-w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/30 text-xs sm:text-sm text-ellipsis overflow-hidden"
                      >
                        {dhakaAreas.map((area) => (
                          <option key={area.id} value={area.id}>
                            {getAreaName(area)} ({t('nav.fee')} ৳{area.fee || area.deliveryCharge || 60})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Calculated Price Summary Box */}
                <div className="bg-[#062E5D] rounded-2xl p-4 sm:p-5 text-white space-y-2">
                  <div className="flex justify-between text-xs sm:text-sm text-sky-100">
                    <span>{isEn ? 'Base Service Fee' : 'মূল সার্ভিস ফি'}</span>
                    <span className="font-bold text-white">
                      {calculatedService?.priceType === 'quote'
                        ? (isEn ? 'Quotation' : 'কোটেশন সাপেক্ষ')
                        : `৳${calcBasePrice}`}
                    </span>
                  </div>
                  {isDeliveryCalc && (
                    <div className="flex justify-between text-xs sm:text-sm text-sky-100">
                      <span>
                        {isEn ? 'Delivery Area Charge' : 'ডেলিভারি এরিয়া চার্জ'} ({getAreaName(activeAreaObj)})
                      </span>
                      <span className="font-bold text-emerald-300">৳{areaCharge}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-2.5 border-t border-white/15 font-black">
                    <span className="text-xs sm:text-sm text-sky-100">
                      {isEn ? 'Estimated Total' : 'সর্বমোট আনুমানিক'}
                    </span>
                    <span className="text-lg sm:text-2xl text-emerald-300 font-black">
                      {calculatedService?.priceType === 'quote'
                        ? areaCharge > 0
                          ? (isEn ? `৳${areaCharge} (Delivery)` : `৳${areaCharge} (ডেলিভারি ফি)`)
                          : (isEn ? 'Quotation' : 'কোটেশন সাপেক্ষ')
                        : `৳${calcTotalPrice}`}
                    </span>
                  </div>
                </div>

                {/* Instant Book Button */}
                <button
                  onClick={() => openBookingModal(calculatedService)}
                  className="w-full py-3.5 rounded-2xl bg-[#0B4F9E] hover:bg-[#062E5D] text-white font-bold text-sm shadow-sm transition-all active:scale-[0.99] flex items-center justify-center gap-2"
                >
                  <span>{isEn ? 'Book This Service Now' : 'এই সার্ভিসটি বুক করুন'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Helpline micro-strip */}
                <div className="text-center">
                  <span className="text-xs text-slate-500">
                    {isEn ? 'Need help? Call: ' : 'সরাসরি অর্ডারের জন্য কল করুন: '}
                    <a
                      href={`tel:${brandInfo.hotline}`}
                      className="text-[#0B4F9E] font-bold hover:underline"
                    >
                      {brandInfo.hotline}
                    </a>
                  </span>
                </div>
            </div>
          </div>

          {/* Right: Why Choose One Call Service */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-sm border border-slate-200/90 space-y-4">
              <span className="text-[11px] font-bold text-[#0B4F9E] uppercase tracking-wider bg-sky-50 px-3 py-1 rounded-full border border-sky-100 inline-block">
                {isEn ? 'WHY ONE CALL SERVICE?' : 'কেন ওয়ান কল সার্ভিস?'}
              </span>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
                {isEn ? "Reliable Service Across Cox's Bazar" : 'কক্সবাজারের সব এলাকায় নির্ভরযোগ্য সেবা'}
              </h3>

              <div className="space-y-3 pt-1">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-50 text-[#0B4F9E] flex items-center justify-center shrink-0 border border-sky-100">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-xs sm:text-sm">
                      {isEn ? '30–45 Mins Fast Arrival' : '৩০–৪৫ মিনিটে দ্রুত সেবা'}
                    </h5>
                    <p className="text-[11px] sm:text-xs text-slate-500 leading-snug mt-0.5">
                      {isEn ? 'Active teams across Kolatoli, Sugandha, Laboni & Sadar.' : 'কলাতলী, সুগন্ধা, লাবণী ও সদর জোনে সক্রিয় টিম।'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-xs sm:text-sm">
                      {isEn ? 'Verified & Skilled Staff' : 'ভেরিফাইড ও দক্ষ কর্মী'}
                    </h5>
                    <p className="text-[11px] sm:text-xs text-slate-500 leading-snug mt-0.5">
                      {isEn ? 'NID & technical skill verified by company.' : 'সকল কর্মীর এনআইডি ও দক্ষতা যাচাইকৃত।'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-xs sm:text-sm">
                      {isEn ? 'Pay After Completion' : 'কাজের পর সহজ পেমেন্ট'}
                    </h5>
                    <p className="text-[11px] sm:text-xs text-slate-500 leading-snug mt-0.5">
                      {isEn ? 'Pay via bKash, Nagad or Cash after work.' : 'কাজ শেষে বিকাশ, নগদ বা ক্যাশে পেমেন্ট।'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Promo Banner inside */}
              <div className="bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200/80 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-200">
                    PROMO: ONECALL50
                  </span>
                  <p className="text-xs font-bold text-slate-800 mt-1">
                    {isEn ? '৳50 OFF on your 1st booking!' : 'প্রথম অর্ডারে ৫০৳ সরাসরি ছাড়!'}
                  </p>
                </div>
                <button
                  onClick={openCustomModal}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 transition-all"
                >
                  {isEn ? 'Apply' : 'ব্যবহার করুন'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 24/7 RAPID RESPONSE EMERGENCY SECTION */}
      <section className="max-w-5xl mx-auto px-3.5 sm:px-6 my-4 sm:my-6">
        <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-rose-950 rounded-3xl p-5 sm:p-8 text-white shadow-lg border border-rose-800/40">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/25 text-rose-200 border border-rose-400/30 text-xs font-bold">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                <span>{isEn ? '24/7 Emergency Support' : '২৪/৭ জরুরি সেবা'}</span>
              </div>
              <h3 className="text-xl sm:text-3xl font-black leading-snug">
                {getSiteText(
                  siteHeadings?.emergencyTitle,
                  'হঠাৎ জরুরি প্রয়োজনে এক কলেই সমাধান',
                  'Need Urgent Help? One Call Away!'
                )}
              </h3>
              <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed">
                {getSiteText(
                  siteHeadings?.emergencySubtitle,
                  'মধ্যরাতে জরুরি ওষুধ, রোডসাইড হেল্প বা ইলেকট্রিক সমস্যায় যেকোনো সময় কল করুন।',
                  'Emergency medicine delivery, roadside assistance, or electrical faults — call anytime 24/7.'
                )}
              </p>

              {/* Emergency highlights */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="bg-white/10 p-2 rounded-xl border border-white/10 text-[10px] sm:text-xs text-center font-semibold">
                  💊 {isEn ? 'Emergency Meds' : 'জরুরি ওষুধ'}
                </div>
                <div className="bg-white/10 p-2 rounded-xl border border-white/10 text-[10px] sm:text-xs text-center font-semibold">
                  🔧 {isEn ? 'Roadside Help' : 'রোডসাইড হেল্প'}
                </div>
                <div className="bg-white/10 p-2 rounded-xl border border-white/10 text-[10px] sm:text-xs text-center font-semibold">
                  ⚡ {isEn ? 'Electric Fault' : 'ইলেকট্রিক ফল্ট'}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full lg:w-auto shrink-0">
              <a
                href={`tel:${siteHeadings?.hotline || brandInfo.hotline}`}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white text-rose-950 hover:bg-rose-50 font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <PhoneCall className="w-4 h-4 text-rose-600" />
                <span>{isEn ? `Call: ${siteHeadings?.hotline || brandInfo.hotline}` : `কল: ${siteHeadings?.hotline || brandInfo.hotline}`}</span>
              </a>
              <Link
                to="/category/emergency-delivery"
                className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-rose-800/80 hover:bg-rose-800 text-white font-bold text-xs flex items-center justify-center gap-2 border border-rose-500/40 transition-colors"
              >
                {isEn ? 'Emergency Services' : 'জরুরি সেবাসমূহ'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR SERVICES LIST (Clean Uniform White Cards) */}
      <section className="max-w-5xl mx-auto px-3.5 sm:px-6 py-8 sm:py-12">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg sm:text-2xl font-black text-slate-900">
              {t('services.title')}
            </h2>
            <p className="text-[11px] sm:text-sm text-slate-500 mt-0.5">
              {t('services.subtitle')}
            </p>
          </div>
          <Link
            to="/category/home-repair"
            className="text-xs font-bold text-[#0B4F9E] hover:text-[#062E5D] flex items-center gap-1 shrink-0"
          >
            <span>{isEn ? 'View All' : 'সব দেখুন'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4 items-stretch">
          {popularServices.map((service) => {
            const isQuote = service.priceType === 'quote';
            return (
              <div
                key={service.id}
                className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-sky-300 transition-all flex flex-col justify-between h-full"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-[#0B4F9E] border border-sky-100">
                      {service.time || getDurationLabel(service.estimatedTime) || (isEn ? '30-45 mins' : '৩০-৪৫ মিনিট')}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] font-bold text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {service.rating || '4.9'}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug pt-0.5">
                    {getServiceName(service)}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {getServiceDesc(service)}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">
                      {isEn ? 'Estimated Fee' : 'শুরু মাত্র'}
                    </span>
                    <span className="text-base font-black text-[#062E5D]">
                      {isQuote ? (isEn ? 'Custom Quote' : 'কোটেশন সাপেক্ষ') : `৳${service.price}`}
                    </span>
                  </div>

                  <button
                    onClick={() => openBookingModal(service)}
                    className="px-4 py-2 rounded-xl bg-[#0B4F9E] hover:bg-[#062E5D] text-white font-bold text-xs shadow-xs transition-all active:scale-95 shrink-0"
                  >
                    {t('services.bookNow')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* VERIFIED CUSTOMER TESTIMONIALS */}
      <section className="max-w-5xl mx-auto px-3.5 sm:px-6 py-6 sm:py-10">
        <div className="text-center max-w-xl mx-auto mb-6 sm:mb-8 space-y-1.5">
          <span className="text-[11px] font-bold text-[#0B4F9E] uppercase tracking-widest bg-sky-50 px-3 py-1 rounded-full border border-sky-100">
            {t('reviews.badge')}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            {t('reviews.title')}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {isEn
                  ? '"Emergency medicine arrived at our Kolatoli home within 30 minutes at midnight. Truly reliable service!"'
                  : '"গভীর রাতে জরুরি ওষুধ শেষ হয়ে গিয়েছিল। ফোন করার ৩০ মিনিটের মধ্যেই সদর থেকে কলাতলী বাসায় পৌঁছে দিয়েছে!"'}
              </p>
            </div>
            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
              <div>
                <h5 className="font-bold text-slate-900 text-xs">
                  {isEn ? 'Dr. Redwan Ahmed' : 'ডা. রেদওয়ান আহমেদ'}
                </h5>
                <span className="text-[11px] text-slate-400">
                  {isEn ? "Kolatoli Road, Cox's Bazar" : 'কলাতলী রোড, কক্সবাজার'}
                </span>
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                {isEn ? 'Verified' : 'ভেরিফাইড'}
              </span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {isEn
                  ? '"Technician arrived on time for AC jet wash and gas check. Clean work with transparent pricing."'
                  : '"এসি জেট ওয়াশ ও গ্যাস চেকের জন্য ওদের টেকনিশিয়ান সময়মতো এসে নিখুঁতভাবে কাজ করে দিয়েছে। কোনো বাড়তি চার্জ নেয়নি।"'}
              </p>
            </div>
            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
              <div>
                <h5 className="font-bold text-slate-900 text-xs">
                  {isEn ? 'Nusrat Jahan' : 'নুসরাত জাহান'}
                </h5>
                <span className="text-[11px] text-slate-400">
                  {isEn ? "Sugandha Point, Cox's Bazar" : 'সুগন্ধা পয়েন্ট, কক্সবাজার'}
                </span>
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                {isEn ? 'Verified' : 'ভেরিফাইড'}
              </span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
                <Star className="w-4 h-4 fill-amber-400" />
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {isEn
                  ? '"Used custom request for urgent document pickup from Link Road to Laboni. Very smooth and fast!"'
                  : '"কাস্টম রিকুয়েস্টে লিংকরোড অফিস থেকে জরুরি কাগজপত্র লাবণী পয়েন্টে খুব দ্রুত ও নিরাপদে পৌঁছে দিয়েছে।"'}
              </p>
            </div>
            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
              <div>
                <h5 className="font-bold text-slate-900 text-xs">
                  {isEn ? 'Kamrul Hasan' : 'কামরুল হাসান'}
                </h5>
                <span className="text-[11px] text-slate-400">
                  {isEn ? "Laboni Beach, Cox's Bazar" : 'লাবণী বিচ রোড, কক্সবাজার'}
                </span>
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                {isEn ? 'Verified' : 'ভেরিফাইড'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION BANNER */}
      <section className="max-w-5xl mx-auto px-3.5 sm:px-6 mt-2">
        <div className="bg-gradient-to-r from-[#062E5D] via-[#0B4F9E] to-teal-800 rounded-3xl p-6 sm:p-10 text-white shadow-lg text-center space-y-4 border border-sky-400/20">
          <h2 className="text-xl sm:text-3xl font-black leading-snug">
            {isEn ? 'Need Any Service? Just One Call Away!' : 'যেকোনো সেবা প্রয়োজন? এক কলেই আমরা পাশে আছি!'}
          </h2>
          <p className="text-xs sm:text-sm text-sky-100 max-w-lg mx-auto">
            {isEn
              ? "24/7 home repair, delivery, and local assistance anywhere in Cox's Bazar."
              : 'কক্সবাজারের যেকোনো জরুরি মেরামত, ডেলিভারি ও সেবার জন্য ২৪/৭ সাথে আছি।'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <a
              href={`tel:${brandInfo.hotline}`}
              className="px-6 py-3 rounded-2xl bg-white text-[#062E5D] hover:bg-sky-50 font-black text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4 text-[#0B4F9E]" />
              <span>{isEn ? `Call: ${brandInfo.hotline}` : `কল: ${brandInfo.hotline}`}</span>
            </a>
            <button
              onClick={openCustomModal}
              className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isEn ? 'Custom Request' : 'কাস্টম রিকুয়েস্ট'}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
