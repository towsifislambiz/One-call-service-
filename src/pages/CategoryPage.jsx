import React, { useState } from 'react';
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
} from 'lucide-react';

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

  const currentCategory = categories.find((c) => c.id === categoryId) || categories[0];

  // Services in this category
  const categoryServices = services.filter((s) => s.categoryId === currentCategory.id);

  // Filtered by local search query and filter tab
  const filteredServices = categoryServices.filter((s) => {
    if (priceFilter !== 'all') {
      if (priceFilter === 'fixed' && s.priceType !== 'fixed') return false;
      if (priceFilter === 'quote' && s.priceType !== 'quote') return false;
    }
    if (!localSearch.trim()) return true;
    const q = localSearch.toLowerCase();
    return (
      (s.name && s.name.toLowerCase().includes(q)) ||
      (s.nameBn && s.nameBn.toLowerCase().includes(q)) ||
      (s.shortDesc && s.shortDesc.toLowerCase().includes(q))
    );
  });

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

      {/* Main Services List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              onClick={() => setPriceFilter('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                priceFilter === 'all'
                  ? 'bg-brand-blue text-white shadow-md'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {lang === 'bn' ? `সকল সেবা (${categoryServices.length})` : `All Services (${categoryServices.length})`}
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
                ? 'আপনার অনুসন্ধানের সাথে কোনো নির্দিষ্ট সার্ভিস মিল পাওয়া যায়নি।'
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

                    {/* Features checklist */}
                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{lang === 'bn' ? '১০০% ভেরিফাইড টেকনিশিয়ান' : '100% Verified Technician'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{lang === 'bn' ? '৭ দিনের সার্ভিস ওয়ারেন্টি গ্যারান্টি' : '7 Days Service Warranty Guarantee'}</span>
                      </div>
                    </div>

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
