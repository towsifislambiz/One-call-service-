import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import IconRenderer from '../components/IconRenderer';
import { searchServices } from '../utils/searchEngine';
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
  } = useService();

  const isEn = lang === 'en';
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

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-50/70 via-white to-slate-50/50 pt-8 sm:pt-12 pb-16 border-b border-slate-200/80">
        {/* Subtle decorative glowing background shapes */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-sky-200/25 rounded-full blur-3xl pointer-events-none -z-0"></div>
        <div className="absolute top-20 right-10 w-96 h-96 bg-emerald-200/20 rounded-full blur-3xl pointer-events-none -z-0"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Headlines & Quick Action Pills */}
            <div className="lg:col-span-7 space-y-6">
              {/* Trust Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-brand-darkBlue border border-sky-200 text-xs font-bold shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="text-slate-700">
                  {isEn ? "Bangladesh's All-in-One On-Demand Platform" : 'বাংলাদেশের অল-ইন-ওয়ান অন-ডিমান্ড প্ল্যাটফর্ম'}
                </span>
              </div>

              {/* Title */}
              <div className="space-y-3">
                <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-black text-slate-900 tracking-tight leading-[1.15]">
                  {t('hero.mainHeadingPart1')}! <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-blue via-sky-600 to-emerald-600">
                    {t('hero.mainHeadingPart2')}
                  </span>
                </h1>
                <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-xl">
                  {t('hero.subHeading')}
                </p>
              </div>

              {/* Quick Action Service Pills */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  {isEn ? 'Direct Instant Booking:' : 'সরাসরি জনপ্রিয় সেবাসমূহ:'}
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => openBookingModal(services[0])}
                    className="px-3 py-1.5 rounded-xl bg-white hover:bg-sky-50 text-slate-800 hover:text-brand-blue text-xs font-bold border border-slate-200/80 shadow-sm transition-all flex items-center gap-1.5 active:scale-95"
                  >
                    <span>⚡ {isEn ? 'AC Jet Wash (৳990)' : 'এসি জেট ওয়াশ (৳৯৯০)'}</span>
                  </button>
                  <button
                    onClick={() =>
                      openBookingModal(
                        services.find((s) => s.id === 'emerg-medicine-express') || services[1]
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-800 text-xs font-bold border border-rose-200 shadow-sm hover:bg-rose-100 transition-all flex items-center gap-1.5 active:scale-95"
                  >
                    <span>💊 {isEn ? 'Emergency Meds (30m)' : 'জরুরি ওষুধ (৩০ মিনিট)'}</span>
                  </button>
                  <button
                    onClick={() =>
                      openBookingModal(
                        services.find((s) => s.id === 'groc-bazaar-shopper') || services[2]
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 shadow-sm hover:bg-emerald-100 transition-all flex items-center gap-1.5 active:scale-95"
                  >
                    <span>🧺 {isEn ? 'Fresh Daily Grocery' : 'টাটকা কাঁচাবাজার'}</span>
                  </button>
                  <button
                    onClick={() =>
                      openBookingModal(
                        services.find((s) => s.id === 'veh-bike-servicing') || services[3]
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-white hover:bg-sky-50 text-slate-800 text-xs font-bold border border-slate-200/80 shadow-sm transition-all flex items-center gap-1.5 active:scale-95"
                  >
                    <span>🔧 {isEn ? 'Bike Servicing' : 'বাইক সার্ভিসিং'}</span>
                  </button>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <a
                  href={`tel:${brandInfo.hotline}`}
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-brand-blue via-brand-darkBlue to-sky-700 hover:from-brand-darkBlue hover:to-brand-navy text-white font-black text-sm shadow-lg glow-blue hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2.5"
                >
                  <PhoneCall className="w-4 h-4 animate-bounce" />
                  <span>{isEn ? `Call Hotline: ${brandInfo.hotline}` : `সরাসরি কল দিন: ${brandInfo.hotline}`}</span>
                </a>

                <button
                  onClick={openCustomModal}
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-sm shadow-md glow-emerald hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>{t('hero.requestAnythingBtn')}</span>
                </button>
              </div>

              {/* Trust Counters */}
              <div className="pt-4 grid grid-cols-3 gap-2 sm:gap-3 border-t border-slate-200">
                <div>
                  <h4 className="text-lg sm:text-2xl font-black text-slate-900">{isEn ? '12,500+' : '১২,৫০০+'}</h4>
                  <p className="text-[10px] sm:text-xs text-slate-500 font-medium">
                    {isEn ? 'Jobs Completed' : 'সফল সেবা সম্পন্ন'}
                  </p>
                </div>
                <div>
                  <h4 className="text-lg sm:text-2xl font-black text-slate-900 flex items-center gap-1">
                    {isEn ? '4.9' : '৪.৯'} <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-amber-400 text-amber-400" />
                  </h4>
                  <p className="text-[10px] sm:text-xs text-slate-500 font-medium">
                    {isEn ? 'Customer Satisfaction' : 'গ্রাহক সন্তুষ্টি'}
                  </p>
                </div>
                <div>
                  <h4 className="text-lg sm:text-2xl font-black text-slate-900">{isEn ? '350+' : '৩৫০+'}</h4>
                  <p className="text-[10px] sm:text-xs text-slate-500 font-medium">
                    {isEn ? 'Verified Experts' : 'ভেরিফাইড এক্সপার্ট'}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Live Instant Cost Estimator & Quick Dispatch Widget */}
            <div className="lg:col-span-5">
              <div className="relative">
                {/* Subtle back glowing border */}
                <div className="absolute -inset-1.5 bg-gradient-to-r from-brand-blue to-emerald-500 rounded-3xl blur-lg opacity-40"></div>

                <div className="relative bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-100 space-y-5">
                  {/* Header of widget */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-brand-ice flex items-center justify-center text-brand-blue">
                        <Calculator className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-black text-slate-900 text-sm">
                          {isEn ? 'Instant Cost Estimator' : 'তাত্ক্ষণিক খরচের হিসাব'}
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          {isEn ? 'Check price breakdown & book directly' : 'অনলাইনে বিল দেখে সরাসরি বুকিং দিন'}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      {isEn ? 'Live Active' : 'লাইভ একটিভ'}
                    </span>
                  </div>

                  {/* Estimator Selectors */}
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        {isEn ? 'Select Service:' : 'সার্ভিস নির্বাচন করুন:'}
                      </label>
                      <select
                        value={calcServiceId}
                        onChange={(e) => setCalcServiceId(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                      >
                        {services.slice(0, 10).map((s) => (
                          <option key={s.id} value={s.id}>
                            {getServiceName(s)} — {s.priceType === 'quote' ? (isEn ? 'Quotation' : 'কোটেশন') : `৳${s.price}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        {isEn ? "Your Area (Cox's Bazar):" : 'আপনার এরিয়া (কক্সবাজার জোন):'}
                      </label>
                      <select
                        value={selectedArea}
                        onChange={(e) => setSelectedArea(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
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
                  <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-4 text-white space-y-2 shadow-inner">
                    <div className="flex justify-between text-xs text-slate-300">
                      <span>{isEn ? 'Service Fee:' : 'সার্ভিস ফি:'}</span>
                      <span className="font-semibold text-white">
                        {calculatedService?.priceType === 'quote'
                          ? (isEn ? 'Quotation Applicable' : 'কোটেশন সাপেক্ষ')
                          : `৳${calcBasePrice}`}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-300">
                      <span>
                        {isEn ? 'Area Charge' : 'এরিয়া চার্জ'} ({getAreaName(activeAreaObj)}):
                      </span>
                      <span className="font-semibold text-emerald-400">৳{areaCharge}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-slate-700/80 font-black">
                      <span className="text-xs text-slate-300">
                        {isEn ? 'Estimated Total:' : 'আনুমানিক মোট খরচ:'}
                      </span>
                      <span className="text-xl text-sky-400">
                        {calculatedService?.priceType === 'quote'
                          ? (isEn ? `৳${areaCharge} (Visit Fee)` : `৳${areaCharge} (ভিজিট ফি)`)
                          : `৳${calcTotalPrice}`}
                      </span>
                    </div>
                  </div>

                  {/* Instant Book Button */}
                  <button
                    onClick={() => openBookingModal(calculatedService)}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-brand-blue to-brand-darkBlue hover:from-brand-darkBlue hover:to-brand-navy text-white font-black text-xs shadow-md glow-blue transition-all active:scale-[0.99] flex items-center justify-center gap-1.5"
                  >
                    <span>{isEn ? 'Book This Service Instantly' : 'এই সার্ভিসটি সরাসরি বুক করুন'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  {/* Helpline micro-strip */}
                  <div className="text-center pt-1">
                    <span className="text-[11px] text-slate-500">
                      {isEn ? 'Or order directly by phone: ' : 'অথবা সরাসরি ফোনে অর্ডার দিন: '}
                      <a
                        href={`tel:${brandInfo.hotline}`}
                        className="text-brand-blue font-bold hover:underline"
                      >
                        {brandInfo.hotline}
                      </a>
                    </span>
                  </div>
                </div>
              </div>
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

      {/* 11 CORE SERVICE CATEGORIES (ELEVATED 3D-CARD DESIGN) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="text-xs font-bold text-brand-blue uppercase tracking-widest bg-sky-50 px-3.5 py-1 rounded-full border border-sky-100">
            {isEn ? 'SERVICE CATALOG • ON-DEMAND' : 'আমাদের সেবাসমূহ • SERVICE CATALOG'}
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900">
            {isEn ? '11 Core Service Categories' : '১১টি প্রধান সার্ভিস ক্যাটাগরি'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            {isEn ? 'Click any category to book a service or call our 24/7 hotline' : 'যেকোনো ক্যাটাগরিতে ক্লিক করে নির্দিষ্ট সেবা বুকিং করুন অথবা সরাসরি আমাদের কল দিন'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {categories.map((cat) => {
            const tags = categoryTags[cat.id] || (isEn ? ['Fast Delivery', 'Verified'] : ['দ্রুত ডেলিভারি', 'নিরাপদ সেবা']);

            return (
              <Link
                key={cat.id}
                to={`/category/${cat.id}`}
                className="group relative bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-sm hover:shadow-2xl hover:border-brand-blue/50 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                {/* Accent Top Gradient Line */}
                <div
                  className="absolute top-0 left-0 right-0 h-1.5 opacity-90 group-hover:h-2 transition-all"
                  style={{ backgroundColor: cat.color || '#0284C7' }}
                ></div>

                <div>
                  {/* Icon & Badge */}
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className="w-11 h-11 sm:w-13 sm:h-13 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 shadow-sm"
                      style={{
                        backgroundColor: `${cat.color}15`,
                        color: cat.color,
                      }}
                    >
                      <IconRenderer name={cat.iconName} className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>

                    {cat.badge && (
                      <span className="text-[9px] sm:text-[10px] font-black px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 group-hover:bg-brand-blue group-hover:text-white transition-colors whitespace-nowrap shrink-0 border border-slate-200/60 shadow-xs">
                        {getCategoryBadge(cat)}
                      </span>
                    )}
                  </div>

                  {/* Category Name */}
                  <h3 className="font-black text-slate-900 text-xs sm:text-base group-hover:text-brand-blue transition-colors leading-snug">
                    {getCategoryName(cat)}
                  </h3>
                  <p className="text-[10px] sm:text-[11px] text-slate-400 font-semibold mt-0.5 line-clamp-1 uppercase tracking-wider">
                    {isEn ? cat.name : cat.name}
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                    {getCategoryTagline(cat)}
                  </p>

                  {/* Sub-service Preview Pills */}
                  <div className="mt-3 hidden sm:flex flex-wrap gap-1">
                    {tags.map((tag, i) => (
                      <span
                        key={i}
                        className="text-[9px] font-medium bg-slate-100/90 text-slate-600 px-1.5 py-0.5 rounded-md"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer of Card */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs font-bold text-brand-blue">
                  <span>{cat.servicesCount} {t('categories.servicesCount')}</span>
                  <div className="w-6 h-6 rounded-full bg-slate-100 group-hover:bg-brand-blue group-hover:text-white flex items-center justify-center transition-all">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            );
          })}

          {/* 12th Card: HERO FEATURE — Request Anything */}
          <div
            onClick={openCustomModal}
            className="group relative bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 rounded-3xl p-4 sm:p-5 text-white shadow-xl glow-emerald hover:scale-[1.02] hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-2xl bg-white/20 flex items-center justify-center mb-3 backdrop-blur-sm border border-white/20">
                <Sparkles
                  className="w-5 h-5 sm:w-6 sm:h-6 text-amber-300 animate-spin"
                  style={{ animationDuration: '6s' }}
                />
              </div>
              <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-emerald-300 bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-400/30">
                {isEn ? 'Core Feature' : 'কোর সুবিধা'}
              </span>
              <h3 className="font-black text-sm sm:text-lg mt-2 leading-snug">
                {isEn ? <>Can't Find? <br />Request Anything</> : <>খুঁজে পাননি? <br />যেকোনো কিছু চেয়ে নিন</>}
              </h3>
              <p className="text-[11px] sm:text-xs text-emerald-100 mt-2 line-clamp-2 leading-relaxed">
                {isEn
                  ? 'Tell us your unique need, we will arrange it with an upfront transparent quotation.'
                  : 'আপনার বিশেষ কোনো কাজের কথা লিখুন, আমরা কোটেশনসহ ব্যবস্থা করে দেব।'}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between text-[11px] sm:text-xs font-black text-white">
              <span>{isEn ? 'Custom Request' : 'কাস্টম রিকুয়েস্ট'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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
                {isEn ? 'Sudden Emergency? Team Dispatched in One Call!' : 'হঠাৎ বিপদে পড়লে? এক কলেই টিম রেডি!'}
              </h3>
              <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed">
                {isEn
                  ? 'Midnight prescription medicine, roadside puncture or engine breakdown, or home electrical short circuit—call our 24/7 emergency hotline without delay.'
                  : 'মধ্যরাতে জরুরি প্রেসক্রিপশন ওষুধ, মাঝরাস্তায় বাইক/গাড়ির চাকা পাংচার কিংবা ঘরের মেইন সুইচের শর্ট সার্কিট—দেরি না করে সরাসরি আমাদের জরুরি হটলাইনে কল দিন।'}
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
                href={`tel:${brandInfo.hotline}`}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white text-rose-950 hover:bg-rose-50 font-black text-sm shadow-xl glow-rose flex items-center justify-center gap-2.5 transition-all active:scale-95"
              >
                <PhoneCall className="w-4 h-4 text-rose-600 animate-bounce" />
                <span>{isEn ? `Call: ${brandInfo.hotline}` : `কল দিন: ${brandInfo.hotline}`}</span>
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
