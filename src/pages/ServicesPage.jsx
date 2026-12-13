import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import IconRenderer from '../components/IconRenderer';
import {
  Search,
  Sparkles,
  Star,
  Clock,
  ArrowRight,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react';

export default function ServicesPage() {
  const {
    categories,
    services,
    lang,
    brandInfo,
    openBookingModal,
    openCustomModal,
    getCategoryName,
    getCategoryTagline,
    getServiceName,
    getServiceDesc,
    getDurationLabel,
  } = useService();
  const isEn = lang === 'en';
  const [query, setQuery] = useState('');

  const filteredServices = query.trim()
    ? services.filter((s) => {
        if (s.active === false) return false;
        const q = query.toLowerCase();
        return (
          (s.name && s.name.toLowerCase().includes(q)) ||
          (s.nameBn && s.nameBn.toLowerCase().includes(q)) ||
          (s.shortDesc && s.shortDesc.toLowerCase().includes(q))
        );
      })
    : [];

  return (
    <div className="min-h-screen bg-slate-50 pb-32 sm:pb-24">
      {/* Blue & White Clean Header */}
      <div className="bg-gradient-to-br from-[#062E5D] via-[#0B4F9E] to-sky-800 text-white px-4 sm:px-6 py-6 sm:py-8">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-sky-100 border border-white/20">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                {isEn ? 'Verified All-in-One Directory' : 'ভেরিফাইড অল-ইন-ওয়ান সার্ভিস'}
              </span>
              <h1 className="text-xl sm:text-2xl font-black mt-1.5">
                {isEn ? 'All Services' : 'সকল সার্ভিস ক্যাটাগরি'}
              </h1>
            </div>
            <a
              href={`tel:${brandInfo.hotline}`}
              className="px-3.5 py-2 rounded-xl bg-white text-[#062E5D] font-black text-xs flex items-center gap-1.5 shadow-sm shrink-0 active:scale-95 transition-transform"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#0B4F9E]" />
              <span>{brandInfo.hotline}</span>
            </a>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isEn
                  ? 'Search any service (AC, Noah Car, Medicine, Parcel...)'
                  : 'যেকোনো সেবা খুঁজুন (এসি, নোয়া গাড়ি, ওষুধ, পার্সেল...)'
              }
              className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white text-slate-900 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-300 shadow-inner"
            />
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-3.5 sm:px-6 py-5 sm:py-8 space-y-6">
        {query.trim() ? (
          <div className="space-y-3">
            <h2 className="text-sm sm:text-base font-black text-slate-900">
              {isEn
                ? `Matching Services (${filteredServices.length})`
                : `খুঁজে পাওয়া সার্ভিস (${filteredServices.length}টি)`}
            </h2>
            {filteredServices.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 space-y-3">
                <p className="text-xs text-slate-500">
                  {isEn ? 'No exact match found. Submit a Custom Request!' : 'মিল পাওয়া যায়নি। কাস্টম রিকুয়েস্টে লিখে দিন!'}
                </p>
                <button
                  type="button"
                  onClick={openCustomModal}
                  className="px-5 py-2.5 rounded-xl bg-[#0B4F9E] text-white font-bold text-xs inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isEn ? 'Custom Request' : 'কাস্টম রিকুয়েস্ট'}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {filteredServices.map((service) => (
                  <div
                    key={service.id}
                    className="bg-white rounded-3xl p-4 border border-slate-200 shadow-xs flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-bold text-[#0B4F9E] bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-100 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {getDurationLabel(service.estimatedTime)}
                        </span>
                        <span className="font-bold text-amber-500 flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          {service.rating || '4.9'} ({service.reviewCount || 120})
                        </span>
                      </div>
                      <h3 className="font-black text-slate-900 text-sm">{getServiceName(service)}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2">{getServiceDesc(service)}</p>
                    </div>
                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                      <span className="font-black text-base text-[#062E5D]">
                        {service.priceType === 'quote'
                          ? isEn
                            ? `From ৳${service.price}`
                            : `শুরু ৳${service.price}`
                          : `৳${service.price}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => openBookingModal(service)}
                        className="px-4 py-2 rounded-full bg-[#0B4F9E] hover:bg-[#062E5D] text-white font-bold text-xs transition-colors"
                      >
                        {isEn ? 'Book Now' : 'বুক করুন'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.id}`}
                className="bg-white rounded-3xl p-3 sm:p-4 border border-slate-200/90 shadow-xs hover:border-[#0B4F9E] hover:shadow-md transition-all flex flex-col items-center text-center gap-2.5 active:scale-95"
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md"
                  style={{
                    background:
                      cat.id === 'emergency-delivery'
                        ? 'linear-gradient(135deg, #EF4444, #B91C1C)'
                        : 'linear-gradient(135deg, #0284C7, #062E5D)',
                  }}
                >
                  <IconRenderer name={cat.iconName} className="w-6 h-6 text-white" />
                </div>
                <div className="space-y-0.5 min-w-0 w-full">
                  <h3 className="text-[11px] sm:text-xs font-black text-slate-900 leading-tight line-clamp-2">
                    {getCategoryName(cat)}
                  </h3>
                  <p className="hidden sm:block text-[10px] text-slate-500 line-clamp-1">
                    {getCategoryTagline(cat)}
                  </p>
                </div>
              </Link>
            ))}

            <button
              type="button"
              onClick={openCustomModal}
              className="bg-gradient-to-br from-[#062E5D] to-[#0B4F9E] text-white rounded-3xl p-3 sm:p-4 shadow-md flex flex-col items-center text-center gap-2.5 active:scale-95 transition-transform"
            >
              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-sky-200" />
              </div>
              <span className="text-[11px] sm:text-xs font-black leading-tight">
                {isEn ? 'Custom Request' : 'কাস্টম রিকুয়েস্ট'}
              </span>
            </button>
          </div>
        )}

        {/* Quick Reassurance Footer Banner */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-sky-100 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <h3 className="font-black text-sm text-[#062E5D]">
              {isEn ? 'Need custom help or urgent booking?' : 'তালিকার বাইরে কোনো কাজ বা জরুরি সেবা লাগবে?'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEn
                ? 'Tap Custom Request or call our Cox’s Bazar 24/7 hotline directly.'
                : 'কাস্টম রিকুয়েস্ট করুন অথবা সরাসরি আমাদের ২৪/৭ হটলাইনে কল দিন।'}
            </p>
          </div>
          <button
            type="button"
            onClick={openCustomModal}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#0B4F9E] hover:bg-[#062E5D] text-white font-bold text-xs flex items-center justify-center gap-1.5 shrink-0"
          >
            <span>{isEn ? 'Open Custom Request' : 'কাস্টম রিকুয়েস্ট করুন'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
