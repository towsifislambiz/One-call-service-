import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import IconRenderer from '../components/IconRenderer';
import { searchServices } from '../utils/searchEngine';
import { isNativeAndroidApp } from '../utils/platform';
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
  'travel-tourism': ['হোটেল বুকিং', 'বাস টিকেট', 'অভ্যন্তরীণ বিমান'],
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
  'travel-tourism': ['Hotel Booking', 'Bus Tickets', 'Domestic Flights'],
};

// 3D Vibrant Theme Palette for 11 Service Categories
const CATEGORY_3D_STYLES = {
  'home-repair': {
    gradient: 'from-sky-500 via-blue-600 to-indigo-700',
    shadow: 'shadow-sky-500/35',
    accent: 'bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-600',
    badgeBg: 'bg-sky-50 text-sky-800 border-sky-200',
    borderGlow: 'hover:border-sky-300',
  },
  'vehicle-repair': {
    gradient: 'from-blue-600 via-indigo-600 to-slate-800',
    shadow: 'shadow-blue-600/35',
    accent: 'bg-gradient-to-r from-blue-500 via-indigo-600 to-slate-700',
    badgeBg: 'bg-blue-50 text-blue-800 border-blue-200',
    borderGlow: 'hover:border-blue-300',
  },
  'grocery-shopping': {
    gradient: 'from-emerald-400 via-emerald-600 to-teal-700',
    shadow: 'shadow-emerald-500/35',
    accent: 'bg-gradient-to-r from-emerald-400 via-teal-500 to-emerald-700',
    badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    borderGlow: 'hover:border-emerald-300',
  },
  'food-delivery': {
    gradient: 'from-amber-400 via-orange-500 to-red-500',
    shadow: 'shadow-amber-500/35',
    accent: 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-600',
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
    borderGlow: 'hover:border-amber-300',
  },
  'emergency-delivery': {
    gradient: 'from-rose-500 via-red-600 to-pink-600',
    shadow: 'shadow-rose-500/35',
    accent: 'bg-gradient-to-r from-rose-400 via-red-500 to-rose-700',
    badgeBg: 'bg-rose-50 text-rose-800 border-rose-200',
    borderGlow: 'hover:border-rose-300',
  },
  'parcel-courier': {
    gradient: 'from-purple-500 via-violet-600 to-indigo-700',
    shadow: 'shadow-purple-500/35',
    accent: 'bg-gradient-to-r from-purple-400 via-violet-500 to-indigo-600',
    badgeBg: 'bg-purple-50 text-purple-800 border-purple-200',
    borderGlow: 'hover:border-purple-300',
  },
  'anything-delivery': {
    gradient: 'from-cyan-400 via-sky-500 to-blue-600',
    shadow: 'shadow-cyan-500/35',
    accent: 'bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600',
    badgeBg: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    borderGlow: 'hover:border-cyan-300',
  },
  'personal-assistance': {
    gradient: 'from-teal-400 via-emerald-500 to-cyan-700',
    shadow: 'shadow-teal-500/35',
    accent: 'bg-gradient-to-r from-teal-400 via-emerald-500 to-cyan-600',
    badgeBg: 'bg-teal-50 text-teal-800 border-teal-200',
    borderGlow: 'hover:border-teal-300',
  },
  'moving-services': {
    gradient: 'from-indigo-500 via-blue-600 to-slate-800',
    shadow: 'shadow-indigo-500/35',
    accent: 'bg-gradient-to-r from-indigo-400 via-blue-500 to-slate-700',
    badgeBg: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    borderGlow: 'hover:border-indigo-300',
  },
  'vehicle-rental': {
    gradient: 'from-blue-500 via-sky-600 to-indigo-700',
    shadow: 'shadow-blue-500/35',
    accent: 'bg-gradient-to-r from-blue-400 via-sky-500 to-indigo-600',
    badgeBg: 'bg-blue-50 text-blue-800 border-blue-200',
    borderGlow: 'hover:border-blue-300',
  },
  'travel-tourism': {
    gradient: 'from-sky-500 via-teal-600 to-emerald-600',
    shadow: 'shadow-sky-500/35',
    accent: 'bg-gradient-to-r from-sky-400 via-teal-500 to-emerald-600',
    badgeBg: 'bg-teal-50 text-teal-800 border-teal-200',
    borderGlow: 'hover:border-teal-300',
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
  const { visibleNotifications } = useFilteredNotifications('auto');
  const categoryTags = isEn ? CATEGORY_TAGS_EN : CATEGORY_TAGS_BN;

  const [searchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || searchQuery;
  const navigate = useNavigate();

  // Interactive Live Estimator State
  const [calcServiceId, setCalcServiceId] = useState(services[0]?.id || '');
  const activeAreaObj = dhakaAreas.find((a) => a.id === selectedArea) || dhakaAreas[0];
  const areaCharge = activeAreaObj.fee || activeAreaObj.deliveryCharge || 60;

  const calculatedService = services.find((s) => s.id === calcServiceId) || services[0];
  const calcBasePrice = calculatedService?.price || 0;
  const calcTotalPrice =
    calculatedService?.priceType === 'quote' ? areaCharge : calcBasePrice + areaCharge;

  // Filter services using our advanced scoring search engine
  const filteredServices = queryParam
    ? searchServices(services, queryParam, categories)
    : [];

  const popularServices = services.slice(0, 6);

  // Active ongoing order for Native App Home Banner
  const activeAppBooking = bookings.find(
    (b) =>
      (!customerUser?.phone || b.customerPhone === customerUser.phone) &&
      (b.status === 'assigned' || b.status === 'in_progress' || b.status === 'pending')
  );

  // =========================================================================
  // DISTINCT NATIVE ANDROID APP HOME DESIGN (ONLY IN ANDROID APP)
  // =========================================================================
  if (isNativeApp) {
    return (
      <div className="min-h-screen bg-slate-100 pb-24">
        <div className="max-w-3xl mx-auto px-4 pt-4 space-y-5">
          {/* 1. Live Active Order Card OR App Welcome Promo Card */}
          {activeAppBooking ? (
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
                    {activeAppBooking.assignedStaffDetails
                      ? `টেকনিশিয়ান: ${activeAppBooking.assignedStaffDetails.name} • ⏱️ ${activeAppBooking.estimatedArrival || activeAppBooking.assignedStaffDetails.estimatedArrival || '২০-৩০ মিনিট'}`
                      : 'নিকটতম টেকনিশিয়ান নির্ধারণ করা হচ্ছে...'}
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
          ) : (
            <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-700 text-white rounded-3xl p-4 shadow-lg flex items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-block text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-white/20 text-amber-200">
                  ⚡ প্রোমো: ONECALL50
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

          {/* 2. Quick 4-Tile Native App Action Strip */}
          <div className="grid grid-cols-4 gap-2">
            <a
              href={`tel:${brandInfo.hotline}`}
              className="bg-white rounded-2xl p-2.5 border border-slate-200/80 shadow-xs flex flex-col items-center gap-1.5 text-center active:scale-95 transition-transform"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-brand-blue flex items-center justify-center">
                <PhoneCall className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold text-slate-800 leading-tight">
                {isEn ? 'Call Now' : 'সরাসরি কল'}
              </span>
            </a>

            <Link
              to="/track"
              className="bg-white rounded-2xl p-2.5 border border-slate-200/80 shadow-xs flex flex-col items-center gap-1.5 text-center active:scale-95 transition-transform"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <ClipboardList className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold text-slate-800 leading-tight">
                {isEn ? 'Track' : 'ট্র্যাকিং'}
              </span>
            </Link>

            <button
              type="button"
              onClick={openCustomModal}
              className="bg-white rounded-2xl p-2.5 border border-slate-200/80 shadow-xs flex flex-col items-center gap-1.5 text-center active:scale-95 transition-transform"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold text-slate-800 leading-tight">
                {isEn ? 'Custom' : 'কাস্টম'}
              </span>
            </button>

            <Link
              to="/staff"
              className="bg-white rounded-2xl p-2.5 border border-slate-200/80 shadow-xs flex flex-col items-center gap-1.5 text-center active:scale-95 transition-transform"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold text-slate-800 leading-tight">
                {isEn ? 'Staff' : 'কর্মী হোন'}
              </span>
            </Link>
          </div>

          {/* 3. Native App 3-Column Launcher Grid for All Services */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-slate-900">
                {isEn ? 'All Services' : 'সব সার্ভিস ক্যাটাগরি'}
              </h2>
              <span className="text-[11px] font-bold text-brand-blue bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200">
                {categories.length}টি সেবা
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

              {/* 12th Tile: Anything Custom */}
              <button
                type="button"
                onClick={openCustomModal}
                className="bg-gradient-to-br from-slate-900 to-brand-darkBlue text-white rounded-3xl p-3 shadow-sm flex flex-col items-center text-center gap-2 active:scale-95 transition-transform"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-amber-300" />
                </div>
                <span className="text-[11px] font-bold leading-tight">
                  {isEn ? 'Request Anything' : 'যেকোনো কিছু'}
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
                <span className="text-[10px] text-slate-400 font-semibold">লাইভ</span>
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
                      {srv.priceType === 'quote' ? 'কোটেশন' : `৳${srv.price}`}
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
                className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 font-bold text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
              >
                {services.slice(0, 15).map((s) => (
                  <option key={s.id} value={s.id}>
                    {getServiceName(s)} — {s.priceType === 'quote' ? 'কোটেশন' : `৳${s.price}`}
                  </option>
                ))}
              </select>

              <div className="flex items-center justify-between bg-sky-50/80 border border-sky-200 rounded-2xl px-3.5 py-2.5">
                <div>
                  <span className="text-[10px] text-slate-500 block font-semibold">
                    {isEn ? 'Estimated Total (with Area Fee)' : 'সর্বমোট আনুমানিক খরচ (ভিজিট ফি সহ)'}
                  </span>
                  <strong className="text-base font-black text-brand-darkBlue">
                    {calculatedService?.priceType === 'quote'
                      ? `কোটেশন + ৳${areaCharge}`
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
                      <span className="text-xs font-bold text-slate-900">{rev.customerName || 'সম্মানিত গ্রাহক'}</span>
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
                <h4 className="text-[11px] font-black text-slate-900">১০০% NID ভেরিফাইড</h4>
                <p className="text-[10px] text-slate-500">নিরাপদ সার্ভিস টিম</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-3 border border-slate-200/80 flex items-center gap-2.5">
              <Clock className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <h4 className="text-[11px] font-black text-slate-900">৩০-৪৫ মি. উপস্থিতি</h4>
                <p className="text-[10px] text-slate-500">২৪/৭ এক্সপ্রেস সার্ভিস</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-3 border border-slate-200/80 flex items-center gap-2.5">
              <Award className="w-5 h-5 text-amber-500 shrink-0" />
              <div>
                <h4 className="text-[11px] font-black text-slate-900">৭ দিনের ওয়ারেন্টি</h4>
                <p className="text-[10px] text-slate-500">মানিব্যাক নিশ্চয়তা</p>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-3 border border-slate-200/80 flex items-center gap-2.5">
              <PhoneCall className="w-5 h-5 text-rose-500 shrink-0" />
              <div>
                <h4 className="text-[11px] font-black text-slate-900">কাজের পর পেমেন্ট</h4>
                <p className="text-[10px] text-slate-500">বিকাশ, নগদ ও ক্যাশ</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-50/70 via-white to-slate-50/50 pt-5 sm:pt-12 pb-6 sm:pb-16 border-b border-slate-200/80">
        {/* Subtle decorative glowing background shapes */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-sky-200/25 rounded-full blur-3xl pointer-events-none -z-0"></div>
        <div className="absolute top-20 right-10 w-96 h-96 bg-emerald-200/20 rounded-full blur-3xl pointer-events-none -z-0"></div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 text-center sm:text-left">
          <div className="space-y-4 sm:space-y-6">
              {/* Trust Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white text-brand-darkBlue border border-sky-200 text-[11px] sm:text-xs font-bold shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="text-slate-700">
                  {siteHeadings?.heroTrustBadge || (isEn ? "Bangladesh's All-in-One On-Demand Platform" : 'বাংলাদেশের অল-ইন-ওয়ান অন-ডিমান্ড প্ল্যাটফর্ম')}
                </span>
              </div>

              {/* Title */}
              <div className="space-y-2 sm:space-y-3">
                <h1 className="text-2xl sm:text-5xl lg:text-[54px] font-black text-slate-900 tracking-tight leading-tight sm:leading-[1.15]">
                  {siteHeadings?.heroHeading1 || (isEn ? 'Solved in One Call' : 'এক কলেই সমাধান')}! <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-blue via-sky-600 to-emerald-600">
                    {siteHeadings?.heroHeading2 || (isEn ? 'Any Repair, Any Delivery' : 'যেকোনো মেরামত, যেকোনো ডেলিভারি')}
                  </span>
                </h1>
                <p className="hidden sm:block text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-xl">
                  {siteHeadings?.heroSubHeading || t('hero.subHeading')}
                </p>
                <p className="sm:hidden text-xs text-slate-600 font-medium">
                  {isEn ? 'Emergency repairs, vehicles & delivery across Cox\'s Bazar' : 'কক্সবাজারের যেকোনো জরুরি মেরামত, গাড়ি ও হোম সার্ভিস এক কলেই পৌঁছে যাবে'}
                </p>
              </div>

              {/* Quick Action Service Pills */}
              <div className="space-y-1.5 sm:space-y-2 pt-1">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  {isEn ? 'Instant Booking:' : 'সরাসরি দ্রুত সেবা:'}
                </span>
                <div className="flex flex-wrap gap-1.5 sm:gap-2 justify-center sm:justify-start">
                  <button
                    onClick={() =>
                      openBookingModal(
                        services.find((s) => s.id === 'home-electric-repair') || services[1]
                      )
                    }
                    className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-sky-50 text-sky-900 text-[11px] sm:text-xs font-bold border border-sky-200 shadow-xs hover:bg-sky-100 transition-all flex items-center gap-1 active:scale-95"
                  >
                    <span>⚡ {isEn ? 'Electrician' : 'ইলেকট্রিশিয়ান'}</span>
                  </button>
                  <button
                    onClick={() =>
                      openBookingModal(
                        services.find((s) => s.id === 'emerg-medicine-express') || services[0]
                      )
                    }
                    className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-rose-50 text-rose-800 text-[11px] sm:text-xs font-bold border border-rose-200 shadow-xs hover:bg-rose-100 transition-all flex items-center gap-1 active:scale-95"
                  >
                    <span>💊 {isEn ? 'Medicine' : 'জরুরি ওষুধ'}</span>
                  </button>
                  <button
                    onClick={() =>
                      openBookingModal(
                        services.find((s) => s.id === 'groc-fresh-bazaar') ||
                          services.find((s) => s.categoryId === 'grocery-shopping') ||
                          services[2]
                      )
                    }
                    className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-emerald-50 text-emerald-800 text-[11px] sm:text-xs font-bold border border-emerald-200 shadow-xs hover:bg-emerald-100 transition-all flex items-center gap-1 active:scale-95"
                  >
                    <span>🧺 {isEn ? 'Grocery' : 'কাঁচাবাজার'}</span>
                  </button>
                  <button
                    onClick={() =>
                      openBookingModal(
                        services.find((s) => s.id === 'parcel-point-to-point') ||
                          services.find((s) => s.categoryId === 'parcel-courier') ||
                          services[4]
                      )
                    }
                    className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-purple-50 text-purple-800 text-[11px] sm:text-xs font-bold border border-purple-200 shadow-xs hover:bg-purple-100 transition-all flex items-center gap-1 active:scale-95"
                  >
                    <span>📦 {isEn ? 'Parcel' : 'পার্সেল'}</span>
                  </button>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1 sm:pt-2">
                <a
                  href={`tel:${siteHeadings?.hotline || brandInfo.hotline}`}
                  className="w-full sm:w-auto px-6 py-3 sm:py-3.5 rounded-2xl bg-gradient-to-r from-brand-blue via-brand-darkBlue to-sky-700 hover:from-brand-darkBlue hover:to-brand-navy text-white font-black text-xs sm:text-sm shadow-md glow-blue hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4 animate-bounce text-emerald-300" />
                  <span>{isEn ? `Call Hotline: ${siteHeadings?.hotline || brandInfo.hotline}` : `সরাসরি কল দিন: ${siteHeadings?.hotline || brandInfo.hotline}`}</span>
                </a>

                <button
                  onClick={openCustomModal}
                  className="hidden sm:flex px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-sm shadow-md glow-emerald hover:scale-[1.02] active:scale-95 transition-all items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>{t('hero.requestAnythingBtn')}</span>
                </button>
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

      {/* 11 CORE SERVICE CATEGORIES (MOVED UP - 3D VIBRANT REDESIGN) */}
      <section className="max-w-7xl mx-auto px-3.5 sm:px-6 py-6 sm:py-14">
        <div className="text-center max-w-2xl mx-auto mb-4 sm:mb-12 space-y-1.5 sm:space-y-2.5">
          <span className="text-[10px] sm:text-xs font-black text-brand-blue uppercase tracking-widest bg-sky-50 px-3 py-1 sm:px-4 sm:py-1.5 rounded-full border border-sky-200/80 shadow-xs inline-block">
            {isEn ? 'SERVICE CATALOG • 24/7 ON-DEMAND' : 'আমাদের সেবাসমূহ • SERVICE CATALOG'}
          </span>
          <h2 className="text-xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {siteHeadings?.categoriesTitle || (isEn ? '11 Core Service Categories' : '১১টি প্রধান সার্ভিস ক্যাটাগরি')}
          </h2>
          <p className="text-[11px] sm:text-sm text-slate-600 font-medium">
            {siteHeadings?.categoriesSubtitle || (isEn
              ? 'Click any category to book a service or call our 24/7 hotline'
              : 'যেকোনো ক্যাটাগরিতে ক্লিক করে নির্দিষ্ট সেবা বুকিং করুন অথবা সরাসরি আমাদের কল দিন')}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5">
          {categories.map((cat) => {
            const tags = categoryTags[cat.id] || (isEn ? ['Fast Delivery', 'Verified'] : ['দ্রুত ডেলিভারি', 'নিরাপদ সেবা']);
            const style = CATEGORY_3D_STYLES[cat.id] || {
              gradient: 'from-sky-500 via-blue-600 to-indigo-700',
              shadow: 'shadow-sky-500/35',
              accent: 'bg-gradient-to-r from-sky-400 to-blue-600',
              badgeBg: 'bg-sky-50 text-sky-800 border-sky-200',
              borderGlow: 'hover:border-sky-300',
            };

            return (
              <Link
                key={cat.id}
                to={`/category/${cat.id}`}
                className={`group relative bg-gradient-to-b from-white via-white to-slate-50/70 rounded-2xl sm:rounded-3xl p-3 sm:p-5 border border-slate-200/90 ${style.borderGlow} shadow-[0_4px_12px_-2px_rgba(15,23,42,0.05)] sm:shadow-[0_8px_20px_-4px_rgba(15,23,42,0.06)] hover:shadow-xl hover:-translate-y-1.5 active:scale-[0.98] transition-all duration-300 flex flex-col justify-between overflow-hidden`}
              >
                {/* Accent Top 3D Gradient Line */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1 sm:h-1.5 opacity-90 group-hover:h-2 transition-all ${style.accent}`}
                ></div>

                <div>
                  {/* 3D Embossed Icon & Badge */}
                  <div className="flex items-start justify-between gap-1.5 sm:gap-2 mb-2 sm:mb-3.5">
                    <div
                      className={`w-10 h-10 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-gradient-to-br ${style.gradient} ${style.shadow} shadow-md sm:shadow-lg ring-1 sm:ring-2 ring-white/70 ring-inset flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-2 shrink-0`}
                    >
                      <IconRenderer name={cat.iconName} className="w-5 h-5 sm:w-8 sm:h-8 text-white drop-shadow-md" />
                    </div>

                    {cat.badge && (
                      <span
                        className={`text-[8px] sm:text-[11px] font-black px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-full whitespace-nowrap shrink-0 border shadow-xs transition-transform group-hover:scale-105 ${style.badgeBg}`}
                      >
                        {getCategoryBadge(cat)}
                      </span>
                    )}
                  </div>

                  {/* Category Name - Larger, bold Bengali text */}
                  <h3 className="font-black text-slate-900 text-xs sm:text-base lg:text-lg group-hover:text-brand-blue transition-colors leading-snug">
                    {getCategoryName(cat)}
                  </h3>
                  <p className="hidden sm:block text-[10px] sm:text-xs text-slate-400 font-bold mt-0.5 uppercase tracking-wider line-clamp-1">
                    {isEn ? cat.name : cat.name}
                  </p>
                  <p className="hidden sm:block text-xs sm:text-[13px] text-slate-600 mt-2 line-clamp-2 leading-relaxed font-medium">
                    {getCategoryTagline(cat)}
                  </p>

                  {/* Sub-service Preview Pills */}
                  <div className="mt-3 hidden sm:flex flex-wrap gap-1.5">
                    {tags.map((tag, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-semibold bg-slate-100/90 text-slate-700 px-2 py-0.5 rounded-lg border border-slate-200/60 shadow-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer of Card */}
                <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] sm:text-sm font-black text-slate-700 group-hover:text-brand-blue transition-colors">
                  <span className="flex items-center gap-1 sm:gap-1.5">
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    {cat.servicesCount} {t('categories.servicesCount')}
                  </span>
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-slate-100 text-slate-600 group-hover:bg-gradient-to-r group-hover:from-brand-blue group-hover:to-brand-darkBlue group-hover:text-white shadow-xs group-hover:shadow-md flex items-center justify-center transition-all duration-300">
                    <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </Link>
            );
          })}

          {/* 12th Card: HERO FEATURE — Request Anything (3D Glow Card) */}
          <div
            onClick={openCustomModal}
            className="group relative bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 rounded-2xl sm:rounded-3xl p-3 sm:p-5 text-white shadow-md sm:shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden border border-emerald-400/30"
          >
            {/* Top 3D accent */}
            <div className="absolute top-0 left-0 right-0 h-1 sm:h-1.5 bg-gradient-to-r from-amber-300 via-emerald-300 to-teal-200"></div>

            <div>
              <div className="flex items-start justify-between gap-1.5 sm:gap-2 mb-2 sm:mb-3.5">
                <div className="w-10 h-10 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-white/20 backdrop-blur-md ring-1 sm:ring-2 ring-white/50 ring-inset shadow-md flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 shrink-0">
                  <Sparkles
                    className="w-5 h-5 sm:w-8 sm:h-8 text-amber-300 animate-spin"
                    style={{ animationDuration: '6s' }}
                  />
                </div>
                <span className="text-[8px] sm:text-[11px] font-black uppercase tracking-wider text-amber-200 bg-emerald-950/60 px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-full border border-amber-400/40 shadow-xs">
                  {isEn ? 'Core' : 'কোর'}
                </span>
              </div>

              <h3 className="font-black text-xs sm:text-base lg:text-lg leading-snug text-white">
                {isEn ? <>Can't Find? <br className="hidden sm:inline" />Request Anything</> : <>খুঁজে পাননি? <br className="hidden sm:inline" />যেকোনো কিছু চান</>}
              </h3>
              <p className="hidden sm:block text-[10px] sm:text-xs text-emerald-200/80 font-bold mt-0.5 uppercase tracking-wider">
                {isEn ? 'Custom On-Demand' : 'কাস্টম অন-ডিমান্ড'}
              </p>
              <p className="hidden sm:block text-xs sm:text-[13px] text-emerald-100 mt-2 line-clamp-2 leading-relaxed font-medium">
                {isEn
                  ? 'Tell us your unique need, we will arrange it with an upfront transparent quotation.'
                  : 'আপনার বিশেষ কোনো কাজের কথা লিখুন, আমরা কোটেশনসহ দ্রুত ব্যবস্থা করে দেব।'}
              </p>
            </div>

            <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-white/20 flex items-center justify-between text-[10px] sm:text-sm font-black text-amber-300">
              <span className="flex items-center gap-1 sm:gap-1.5">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-amber-400 animate-ping"></span>
                {isEn ? 'Custom' : 'কাস্টম'}
              </span>
              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-white/20 group-hover:bg-amber-400 group-hover:text-slate-900 text-white shadow-xs flex items-center justify-center transition-all duration-300">
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST STATS & LIVE INSTANT COST ESTIMATOR (MOVED BELOW 11 CATEGORIES - Problem 2 Solved) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-12">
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Instant Cost Estimator Widget */}
          <div className="lg:col-span-7">
            <div className="relative">
              <div className="absolute -inset-1.5 bg-gradient-to-r from-brand-blue to-emerald-500 rounded-3xl blur-lg opacity-30"></div>
              <div className="relative bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-5">
                {/* Header of widget */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-brand-ice flex items-center justify-center text-brand-blue shadow-xs">
                      <Calculator className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 text-base sm:text-lg">
                        {isEn ? 'Instant Cost Estimator' : 'তাত্ক্ষণিক খরচের হিসাব'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {isEn ? 'Check price breakdown & book directly online' : 'অনলাইনে বিল দেখে সরাসরি বুকিং দিন'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    {isEn ? 'Live Active' : 'লাইভ একটিভ'}
                  </span>
                </div>

                {/* Estimator Selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5">
                      {isEn ? 'Select Service:' : 'সার্ভিস নির্বাচন করুন:'}
                    </label>
                    <select
                      value={calcServiceId}
                      onChange={(e) => setCalcServiceId(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/30 text-xs sm:text-sm"
                    >
                      {services.slice(0, 15).map((s) => (
                        <option key={s.id} value={s.id}>
                          {getServiceName(s)} — {s.priceType === 'quote' ? (isEn ? 'Quotation' : 'কোটেশন') : `৳${s.price}`}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1.5">
                      {isEn ? "Your Area (Cox's Bazar):" : 'আপনার এরিয়া (কক্সবাজার জোন):'}
                    </label>
                    <select
                      value={selectedArea}
                      onChange={(e) => setSelectedArea(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/30 text-xs sm:text-sm"
                    >
                      {dhakaAreas.map((area) => (
                        <option key={area.id} value={area.id}>
                          {getAreaName(area)} ({t('nav.fee')} ৳{area.fee || area.deliveryCharge || 60})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Calculated Price Summary Box */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-5 text-white space-y-2.5 shadow-inner">
                  <div className="flex justify-between text-xs sm:text-sm text-slate-300">
                    <span>{isEn ? 'Base Service Fee:' : 'মূল সার্ভিস ফি:'}</span>
                    <span className="font-bold text-white">
                      {calculatedService?.priceType === 'quote'
                        ? (isEn ? 'Quotation Applicable' : 'কোটেশন সাপেক্ষ')
                        : `৳${calcBasePrice}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs sm:text-sm text-slate-300">
                    <span>
                      {isEn ? 'Area Dispatch Charge' : 'এরিয়া সার্ভিস চার্জ'} ({getAreaName(activeAreaObj)}):
                    </span>
                    <span className="font-bold text-emerald-400">৳{areaCharge}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-slate-700/80 font-black">
                    <span className="text-xs sm:text-sm text-slate-300">
                      {isEn ? 'Estimated Total Bill:' : 'আনুমানিক মোট খরচ:'}
                    </span>
                    <span className="text-xl sm:text-2xl text-sky-400 font-black">
                      {calculatedService?.priceType === 'quote'
                        ? (isEn ? `৳${areaCharge} (Inspection/Visit)` : `৳${areaCharge} (ভিজিট ফি)`)
                        : `৳${calcTotalPrice}`}
                    </span>
                  </div>
                </div>

                {/* Instant Book Button */}
                <button
                  onClick={() => openBookingModal(calculatedService)}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-brand-blue to-brand-darkBlue hover:from-brand-darkBlue hover:to-brand-navy text-white font-black text-sm shadow-lg glow-blue transition-all active:scale-[0.99] flex items-center justify-center gap-2"
                >
                  <span>{isEn ? 'Book This Service Instantly' : 'এই সার্ভিসটি সরাসরি বুক করুন'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Helpline micro-strip */}
                <div className="text-center pt-1">
                  <span className="text-xs text-slate-500">
                    {isEn ? 'Or order directly by phone: ' : 'অথবা সরাসরি ফোনে অর্ডার দিন: '}
                    <a
                      href={`tel:${brandInfo.hotline}`}
                      className="text-brand-blue font-black hover:underline"
                    >
                      {brandInfo.hotline}
                    </a>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Why Choose One Call Service */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-lg border border-slate-200/80 space-y-4">
              <span className="text-xs font-bold text-brand-blue uppercase tracking-wider bg-sky-50 px-3 py-1 rounded-full border border-sky-100 inline-block">
                {isEn ? 'WHY ONE CALL SERVICE?' : 'কেন ওয়ান কল সার্ভিস?'}
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                {isEn ? 'Trust & Security Assured at Every Step' : 'কক্সবাজারের প্রতিটি প্রান্তে নিশ্চিত ভরসা ও নিরাপত্তা'}
              </h3>

              <div className="space-y-3.5 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-50 text-brand-blue flex items-center justify-center shrink-0 mt-0.5 border border-sky-100">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-xs sm:text-sm">
                      {isEn ? 'Average 30-45 Mins Fast Arrival' : 'গড়ে ৩০-৪৫ মিনিটে দ্রুততম উপস্থিতি'}
                    </h5>
                    <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed mt-0.5">
                      {isEn ? 'Dedicated squads in Kolatoli, Sugandha, Laboni and Sadar zone.' : 'কলাতলী, সুগন্ধা, লাবণী ও সদর জোনসহ ১২টি পয়েন্টে সার্বক্ষণিক নিয়োজিত টিম।'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-100">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-xs sm:text-sm">
                      {isEn ? '100% NID & Background Verified' : '১০০% এনআইডি ও ব্যাকগ্রাউন্ড ভেরিফাইড'}
                    </h5>
                    <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed mt-0.5">
                      {isEn ? 'Our staff credentials and technical skills are company-checked.' : 'আমাদের প্রত্যেক কর্মী ও টেকনিশিয়ানের পরিচয়পত্র ও দক্ষতা কোম্পানি কর্তৃক যাচাইকৃত।'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5 border border-amber-100">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-xs sm:text-sm">
                      {isEn ? 'Pay After Work & Satisfaction' : 'কাজের পর পেমেন্ট ও মানিব্যাক নিশ্চয়তা'}
                    </h5>
                    <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed mt-0.5">
                      {isEn ? 'Pay via bKash, Nagad or cash only after quality is verified.' : 'কাজের মানে সন্তুষ্ট হলে বিকাশ, নগদ বা ক্যাশ অন সার্ভিসে পেমেন্ট প্রদান করুন।'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Promo Banner inside */}
              <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-sky-500/10 p-4 rounded-2xl border border-emerald-300/40 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                    PROMO: ONECALL50
                  </span>
                  <p className="text-xs font-bold text-slate-800 mt-1">
                    {isEn ? 'Get ৳50 OFF on your 1st booking!' : 'প্রথম যেকোনো অর্ডারে ৫০৳ সরাসরি ছাড়!'}
                  </p>
                </div>
                <button
                  onClick={openCustomModal}
                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 shadow-sm transition-all"
                >
                  {isEn ? 'Apply' : 'ব্যবহার করুন'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 24/7 RAPID RESPONSE EMERGENCY SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 my-6">
        <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-rose-950 rounded-3xl p-6 sm:p-10 text-white shadow-2xl relative overflow-hidden border border-rose-800/40">
          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/30 text-rose-300 border border-rose-400/40 text-xs font-bold">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                <span>{isEn ? '24/7 Emergency Dispatch Squad' : '২৪/৭ ইমারজেন্সি ডিসপ্যাচ স্কোয়াড'}</span>
              </div>
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black leading-snug">
                {siteHeadings?.emergencyTitle || (isEn ? 'Sudden Emergency? Team Dispatched in One Call!' : 'হঠাৎ বিপদে পড়লে? এক কলেই টিম রেডি!')}
              </h3>
              <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed">
                {siteHeadings?.emergencySubtitle || (isEn
                  ? 'Midnight prescription medicine, roadside puncture or engine breakdown, or home electrical short circuit—call our 24/7 emergency hotline without delay.'
                  : 'মধ্যরাতে জরুরি প্রেসক্রিপশন ওষুধ, মাঝরাস্তায় বাইক/গাড়ির চাকা পাংচার কিংবা ঘরের মেইন সুইচের শর্ট সার্কিট—দেরি না করে সরাসরি আমাদের জরুরি হটলাইনে কল দিন।')}
              </p>

              {/* Emergency highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                <div className="bg-white/10 p-2.5 rounded-xl border border-white/10 text-[11px]">
                  <strong>💊 {isEn ? 'Emergency Meds:' : 'জরুরি ওষুধ:'}</strong> {isEn ? '30-45 mins delivery' : '৩০-৪৫ মিনিটে ডেলিভারি'}
                </div>
                <div className="bg-white/10 p-2.5 rounded-xl border border-white/10 text-[11px]">
                  <strong>🔧 {isEn ? 'Roadside Assist:' : 'রোডসাইড অ্যাসিস্ট্যান্স:'}</strong> {isEn ? "Cox's Bazar District" : 'কক্সবাজার জেলা ও পর্যটন জোন'}
                </div>
                <div className="bg-white/10 p-2.5 rounded-xl border border-white/10 text-[11px]">
                  <strong>⚡ {isEn ? 'Electric Fault:' : 'ইলেকট্রিক ফল্ট:'}</strong> {isEn ? 'Round-the-clock tech' : 'সার্বক্ষণিক টেকনিশিয়ান'}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto shrink-0">
              <a
                href={`tel:${siteHeadings?.hotline || brandInfo.hotline}`}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white text-rose-950 hover:bg-rose-50 font-black text-sm shadow-xl glow-rose flex items-center justify-center gap-2.5 transition-all active:scale-95"
              >
                <PhoneCall className="w-4 h-4 text-rose-600 animate-bounce" />
                <span>{isEn ? `Call: ${siteHeadings?.hotline || brandInfo.hotline}` : `কল দিন: ${siteHeadings?.hotline || brandInfo.hotline}`}</span>
              </a>
              <Link
                to="/category/emergency-delivery"
                className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-rose-800/80 hover:bg-rose-800 text-white font-bold text-xs flex items-center justify-center gap-2 border border-rose-500/40 transition-colors"
              >
                {isEn ? 'View Emergency Services' : 'জরুরি সেবাসমূহ দেখুন'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR SERVICES LIST */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-brand-blue uppercase tracking-widest bg-sky-50 px-3 py-1 rounded-full border border-sky-100">
              {isEn ? 'Top In-Demand Services' : 'সর্বাধিক চাহিদাসম্পন্ন সেবা'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              {t('services.title')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              {t('services.subtitle')}
            </p>
          </div>
          <Link
            to="/category/home-repair"
            className="text-xs font-bold text-brand-blue hover:text-brand-darkBlue flex items-center gap-1 self-start sm:self-auto"
          >
            <span>{isEn ? 'View All Services' : 'সব সেবা দেখুন'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {popularServices.map((service) => {
            const isQuote = service.priceType === 'quote';
            return (
              <div
                key={service.id}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-brand-blue/40 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-brand-ice text-brand-darkBlue">
                      {service.categoryId}
                    </span>
                    {service.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {getBadgeLabel(service.badge)}
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-brand-blue transition-colors">
                    {getServiceName(service)}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5 uppercase tracking-wider font-semibold">
                    {isEn ? service.name : service.name}
                  </p>
                  <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">
                    {getServiceDesc(service)}
                  </p>

                  <div className="flex items-center gap-3 mt-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1 text-amber-500 font-bold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {service.rating || '4.9'} ({service.reviewCount || 100}+)
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {getDurationLabel(service.estimatedTime)}
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      {isEn ? 'Service Fee' : 'সার্ভিস ফি'}
                    </span>
                    <span className="text-lg font-black text-brand-darkBlue">
                      {isQuote ? (isEn ? 'Quotation Applicable' : 'কোটেশন প্রযোজ্য') : `৳${service.price}`}
                    </span>
                    {service.unit && (
                      <span className="text-[10px] text-slate-400 block">{getUnitLabel(service.unit)}</span>
                    )}
                  </div>

                  <button
                    onClick={() => openBookingModal(service)}
                    className="px-5 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white font-bold text-xs shadow-md transition-all active:scale-95"
                  >
                    {t('services.bookNow')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="bg-white py-16 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
              {isEn ? 'Simple 3 Steps' : 'সহজ ৩ ধাপ'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              {isEn ? 'How One Call Service Works?' : 'কীভাবে ওয়ান কল সার্ভিস কাজ করে?'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              {isEn ? 'Hassle-free professional assistance without complexity' : 'কোনো জটিলতা ছাড়াই ঝামেলাহীন সেবা'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 text-center space-y-3 relative group hover:bg-sky-50/50 transition-colors">
              <div className="w-14 h-14 rounded-2xl bg-brand-blue text-white font-black text-xl flex items-center justify-center mx-auto shadow-md group-hover:scale-110 transition-transform">
                1
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                {isEn ? 'Book Service or Call Directly' : 'সার্ভিস বুক বা সরাসরি কল করুন'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isEn
                  ? `Select your preferred service to book online in 1 minute, or directly call our 24/7 hotline (${brandInfo.hotline}).`
                  : `পছন্দের সেবা সিলেক্ট করে অনলাইনে মাত্র ১ মিনিটে বুকিং দিন অথবা আমাদের হটলাইনে (${brandInfo.hotline}) সরাসরি কল করে রিকুয়েস্ট জানান।`}
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 text-center space-y-3 relative group hover:bg-sky-50/50 transition-colors">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500 text-white font-black text-xl flex items-center justify-center mx-auto shadow-md group-hover:scale-110 transition-transform">
                2
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                {isEn ? 'Expert Arrives in 30-45 Mins' : 'এক্সপার্ট পৌঁছাবে ৩০-৪৫ মিনিটে'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isEn
                  ? 'Our nearest vetted technician or express courier rider dispatches immediately to your doorstep.'
                  : 'আমাদের ব্যাকএন্ড থেকে নিকটস্থ ভেরিফাইড টেকনিশিয়ান বা ডেলিভারি রাইডার তৎক্ষণাৎ আপনার ঠিকানায় রওয়ানা হবে।'}
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/80 text-center space-y-3 relative group hover:bg-sky-50/50 transition-colors">
              <div className="w-14 h-14 rounded-2xl bg-brand-navy text-white font-black text-xl flex items-center justify-center mx-auto shadow-md group-hover:scale-110 transition-transform">
                3
              </div>
              <h3 className="font-bold text-slate-900 text-base">
                {isEn ? 'Inspect & Pay With Peace of Mind' : 'কাজ বুঝে নিয়ে নিশ্চিন্তে পেমেন্ট'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isEn
                  ? 'Verify work completion, then pay via Cash or bKash with 7 days free service warranty.'
                  : 'নিখুঁত কাজ সম্পন্ন হওয়ার পর কাজ বুঝে নিন। এরপর ক্যাশ, বিকাশ বা নগদে বিল পরিশোধ করুন এবং ৭ দিনের সার্ভিস ওয়ারেন্টি উপভোগ করুন।'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* VERIFIED CUSTOMER TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
          <span className="text-xs font-bold text-brand-blue uppercase tracking-widest bg-sky-50 px-3 py-1 rounded-full border border-sky-100">
            {t('reviews.badge')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            {t('reviews.title')}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-3">
            <div className="flex items-center gap-1 text-amber-400">
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {isEn
                ? '"Late at night my father\'s insulin ran out and pharmacies were closed. Within 35 minutes of calling One Call Service emergency dispatch, they bought and delivered it to our Uttara home! Truly life-saving service."'
                : '"গভীর রাতে বাবার ইনসুলিন শেষ হয়ে গিয়েছিল, ফার্মেসি বন্ধ। ওয়ান কল সার্ভিসের ইমারজেন্সি ডেলিভারিতে ফোন করার মাত্র ৩৫ মিনিটের মধ্যে উত্তরা থেকে ওষুধ এনে বাসায় দিল! সত্যি অসাধারণ সার্ভিস।"'}
            </p>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <div>
                <h5 className="font-bold text-slate-900 text-xs">
                  {isEn ? 'Dr. Redwan Ahmed' : 'ডা. রেদওয়ান আহমেদ'}
                </h5>
                <span className="text-[11px] text-slate-400">
                  {isEn ? "Kolatoli Road, Cox's Bazar" : 'কলাতলী রোড, কক্সবাজার'}
                </span>
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                {isEn ? 'Verified Client' : 'ভেরিফাইড ইউজার'}
              </span>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-3">
            <div className="flex items-center gap-1 text-amber-400">
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {isEn
                ? '"Our drawing room AC wasn\'t cooling. Their technician arrived on time with a jet wash pump, cleaned both units thoroughly and checked gas pressure. Transparent price with zero hidden fees."'
                : '"বাসার ড্রয়িংরুমের এসি ঠান্ডা করছিল না। ওদের টেকনিশিয়ান এসে জেট ওয়াশ করে গ্যাস লেভেল চেক করে দিল। নিখুঁত প্রফেশনাল কাজ এবং কোনো বাড়তি হিডেন চার্জ দাবি করেনি।"'}
            </p>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <div>
                <h5 className="font-bold text-slate-900 text-xs">
                  {isEn ? 'Nusrat Jahan' : 'নুসরাত জাহান'}
                </h5>
                <span className="text-[11px] text-slate-400">
                  {isEn ? "Sugandha Point, Cox's Bazar" : 'সুগন্ধা পয়েন্ট, কক্সবাজার'}
                </span>
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                {isEn ? 'Verified Client' : 'ভেরিফাইড ইউজার'}
              </span>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-3">
            <div className="flex items-center gap-1 text-amber-400">
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {isEn
                ? '"Submitted a custom request to pick up confidential legal papers from Motijheel office and deliver to Baridhara residence. Smooth tracking and live communication. Highly recommended!"'
                : '"কাস্টম রিকুয়েস্টে এক কলেই মতিঝিল অফিস থেকে গুরুত্বপূর্ণ পেপার বারিধারার বাসায় নিরাপদে এনে দিল। ট্র্যাকিং ও যোগাযোগ খুবই স্মুথ ছিল। বারবার এই সার্ভিস ব্যবহার করব।"'}
            </p>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <div>
                <h5 className="font-bold text-slate-900 text-xs">
                  {isEn ? 'Kamrul Hasan' : 'কামরুল হাসান'}
                </h5>
                <span className="text-[11px] text-slate-400">
                  {isEn ? "Laboni Beach, Cox's Bazar" : 'লাবণী বিচ রোড, কক্সবাজার'}
                </span>
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                {isEn ? 'Verified Client' : 'ভেরিফাইড ইউজার'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-4">
        <div className="bg-gradient-to-r from-brand-darkBlue via-brand-blue to-teal-800 rounded-3xl p-8 sm:p-14 text-white shadow-2xl text-center space-y-5 border border-sky-400/20 glow-blue">
          <h2 className="text-2xl sm:text-4xl font-black leading-snug">
            {isEn ? 'Need Any Service? We are Just One Call Away!' : 'যেকোনো সেবা প্রয়োজন? আমরা এক কলেই পাশে আছি!'}
          </h2>
          <p className="text-xs sm:text-sm text-sky-100 max-w-xl mx-auto">
            {isEn
              ? '24 Hours, 7 Days a week for any urgent repair, express delivery or personal assistance, One Call Service is your trusted partner.'
              : '২৪ ঘণ্টা, সপ্তাহের ৭ দিন যেকোনো জরুরি মেরামত, ডেলিভারি বা ব্যক্তিগত কাজে ওয়ান কল সার্ভিস আপনার বিশ্বস্ত সহযোগী।'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href={`tel:${brandInfo.hotline}`}
              className="px-8 py-4 rounded-2xl bg-white text-brand-darkBlue hover:bg-sky-50 font-black text-sm shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
            >
              <PhoneCall className="w-5 h-5 text-brand-blue" />
              <span>{isEn ? `Call Hotline: ${brandInfo.hotline}` : `কল দিন: ${brandInfo.hotline}`}</span>
            </a>
            <button
              onClick={openCustomModal}
              className="px-8 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm shadow-xl glow-emerald hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
            >
              <Sparkles className="w-5 h-5" />
              <span>{isEn ? 'Submit Custom Request' : 'কাস্টম রিকুয়েস্ট সাবমিট করুন'}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
