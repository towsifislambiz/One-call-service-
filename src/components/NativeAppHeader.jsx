import React from 'react';
import { Link } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import NotificationBell from './NotificationBell';
import { MapPin, Search, User, Sparkles } from 'lucide-react';

export default function NativeAppHeader() {
  const {
    lang,
    setLang,
    getAreaName,
    selectedArea,
    setSelectedArea,
    dhakaAreas,
    openSearchModal,
    customerUser,
  } = useService();

  return (
    <header className="sticky top-0 z-40 w-full bg-gradient-to-br from-slate-950 via-brand-darkBlue to-sky-900 text-white rounded-b-[28px] shadow-xl shadow-slate-950/15 px-4 pt-3 pb-4 border-b border-white/10">
      <div className="max-w-3xl mx-auto space-y-3">
        {/* Top App Bar Row: Brand + User Greeting + Notifications Bell */}
        <div className="flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-md p-1.5 border border-white/20 shadow shrink-0">
              <img
                src="/assets/logo.svg"
                alt="One Call Service App"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-base tracking-tight text-white truncate">
                  One Call <span className="text-emerald-300">App</span>
                </span>
                <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  24/7
                </span>
              </div>
              <p className="text-[11px] text-sky-200/90 truncate">
                {customerUser?.name
                  ? `স্বাগতম, ${customerUser.name.split(' ')[0]} 👋`
                  : lang === 'bn'
                  ? 'কক্সবাজারের দ্রুততম সেবা অ্যাপ'
                  : 'Cox’s Bazar Instant Service App'}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language Mini Toggle */}
            <button
              type="button"
              onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-black text-white transition-colors"
            >
              {lang === 'bn' ? 'EN' : 'বাংলা'}
            </button>

            {/* Unified Live Notification Bell (User / Staff / Admin) */}
            <NotificationBell
              buttonClassName="w-10 h-10 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 text-white shadow-sm"
              iconClassName="w-5 h-5 text-amber-300"
            />

            {/* Profile / Role Avatar */}
            <Link
              to={customerUser?.role === 'staff' ? '/staff' : '/account'}
              className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 font-black text-sm flex items-center justify-center shadow-md border border-white/30"
              aria-label="Account"
            >
              {customerUser?.name ? (
                customerUser.name.charAt(0).toUpperCase()
              ) : (
                <User className="w-5 h-5 text-slate-950" />
              )}
            </Link>
          </div>
        </div>

        {/* Location Pill & App Search Row */}
        <div className="flex items-center gap-2">
          {/* Compact Zone Selector */}
          <div className="flex items-center gap-1 bg-white/10 backdrop-blur-md px-2.5 py-2 rounded-2xl border border-white/15 max-w-[148px] shrink-0">
            <MapPin className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="bg-transparent text-white font-bold text-[11px] focus:outline-none truncate w-full cursor-pointer"
            >
              {dhakaAreas.map((area) => (
                <option key={area.id} value={area.id} className="bg-slate-900 text-white">
                  {getAreaName(area)}
                </option>
              ))}
            </select>
          </div>

          {/* App Search Trigger */}
          <button
            type="button"
            onClick={openSearchModal}
            className="flex-1 flex items-center justify-between gap-2 bg-white text-slate-500 px-3.5 py-2 rounded-2xl shadow-inner text-xs font-medium active:scale-[0.98] transition-transform min-w-0"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 text-brand-blue shrink-0" />
              <span className="truncate">
                {lang === 'bn' ? 'সার্ভিস খুঁজুন...' : 'Search services...'}
              </span>
            </span>
            <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          </button>
        </div>
      </div>
    </header>
  );
}
