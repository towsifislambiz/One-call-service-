import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import NotificationBell from './NotificationBell';
import {
  MapPin,
  Search,
  Sparkles,
  MoreVertical,
  X,
  PhoneCall,
  ClipboardList,
  Briefcase,
  LocateFixed,
  Loader2,
} from 'lucide-react';

export default function NativeAppHeader() {
  const {
    lang,
    setLang,
    getAreaName,
    selectedArea,
    setSelectedArea,
    dhakaAreas,
    isDetectingLocation,
    detectCustomerLocation,
    openSearchModal,
    openCustomModal,
    openAdminControlModal,
    customerUser,
    brandInfo,
  } = useService();

  const [menuOpen, setMenuOpen] = useState(false);
  const logoTapCountRef = useRef(0);
  const logoTapTimerRef = useRef(null);

  const handleSecretLogoClick = (e) => {
    if (logoTapTimerRef.current) clearTimeout(logoTapTimerRef.current);
    logoTapCountRef.current += 1;
    if (logoTapCountRef.current >= 5) {
      e.preventDefault();
      logoTapCountRef.current = 0;
      openAdminControlModal();
      return;
    }
    logoTapTimerRef.current = setTimeout(() => {
      logoTapCountRef.current = 0;
    }, 3000);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-gradient-to-br from-slate-950 via-brand-darkBlue to-sky-900 text-white rounded-b-[26px] shadow-lg shadow-slate-950/15 px-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3.5 border-b border-white/10">
      <div className="max-w-3xl mx-auto space-y-2.5">
        {/* Top App Bar Row: Brand (5-click secret admin gate) + Notifications Bell + Profile */}
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/"
            onClick={handleSecretLogoClick}
            className="flex items-center gap-2.5 min-w-0 select-none"
          >
            <div className="w-9 h-9 rounded-2xl bg-white p-0.5 border border-white/25 shadow shrink-0 overflow-hidden">
              <img
                src="/assets/logo.svg"
                alt="One Call Service"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-[15px] tracking-tight truncate">
                  <span className="text-sky-400">One</span>{' '}
                  <span className="text-orange-400">Call Service</span>
                </span>
                <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 shrink-0">
                  24/7
                </span>
              </div>
              <p className="text-[11px] text-sky-200/90 truncate">
                {customerUser?.name
                  ? lang === 'en'
                    ? `Welcome, ${customerUser.name.split(' ')[0]} 👋`
                    : `স্বাগতম, ${customerUser.name.split(' ')[0]} 👋`
                  : lang === 'bn'
                  ? 'কক্সবাজারের দ্রুততম অন-ডিমান্ড সেবা'
                  : 'Cox’s Bazar 24/7 Instant Service'}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Language Mini Toggle */}
            <button
              type="button"
              onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
              className="px-2 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-black text-white transition-colors"
            >
              {lang === 'bn' ? 'EN' : 'বাং'}
            </button>

            {/* Unified Live Notification Bell (User / Staff / Admin) */}
            <NotificationBell
              buttonClassName="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white shadow-sm"
              iconClassName="w-4 h-4 text-amber-300"
            />

            {/* 3-Dot Quick Options Menu (Call, My Orders, Custom, Join as Staff) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center shadow-sm active:scale-95 transition-transform"
                aria-label={lang === 'bn' ? 'আরও অপশন মেনু' : 'More options menu'}
                title={lang === 'bn' ? 'মেনু অপশন' : 'Menu Options'}
              >
                {menuOpen ? <X className="w-4 h-4" /> : <MoreVertical className="w-4 h-4" />}
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 p-2 space-y-1 z-50 animate-scale-up">
                    <a
                      href={`tel:${brandInfo?.hotline || '01869544724'}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-sky-50 transition-colors"
                    >
                      <div className="w-9 h-9 rounded-xl bg-sky-50 text-brand-blue flex items-center justify-center shrink-0">
                        <PhoneCall className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-slate-800">
                        {lang === 'bn' ? 'সরাসরি কল' : 'Call Now'}
                      </span>
                    </a>

                    <Link
                      to="/account"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-amber-50 transition-colors"
                    >
                      <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                        <ClipboardList className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-slate-800">
                        {lang === 'bn' ? 'আমার অর্ডার' : 'My Orders'}
                      </span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        openCustomModal();
                      }}
                      className="w-full text-left flex items-center gap-3 p-2.5 rounded-xl hover:bg-emerald-50 transition-colors"
                    >
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-slate-800">
                        {lang === 'bn' ? 'কাস্টম' : 'Custom Request'}
                      </span>
                    </button>

                    <Link
                      to="/staff"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-orange-50 transition-colors"
                    >
                      <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-slate-800">
                        {customerUser?.role === 'staff'
                          ? (lang === 'bn' ? 'আমার স্টাফ প্রোফাইল' : 'My Staff Portal')
                          : (lang === 'bn' ? 'কর্মী হোন / স্টাফ লগইন' : 'Join / Staff Login')}
                      </span>
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Location Pill & App Search Row */}
        <div className="flex items-center gap-2">
          {/* Compact Zone Selector + 1-Tap GPS */}
          <div className="flex items-center gap-1 bg-white/15 px-2 py-2 rounded-2xl border border-white/15 max-w-[162px] shrink-0">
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
            <button
              type="button"
              disabled={isDetectingLocation}
              onClick={() => detectCustomerLocation({ silent: false, autoSelectArea: true })}
              title={lang === 'bn' ? 'অটো লোকেশন নিন' : 'Auto Detect Location'}
              aria-label={lang === 'bn' ? 'অটো লোকেশন নিন' : 'Auto Detect Location'}
              className="p-1 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 text-emerald-200 shrink-0 active:scale-90 transition-transform disabled:opacity-50"
            >
              {isDetectingLocation ? <Loader2 className="w-3 h-3 animate-spin" /> : <LocateFixed className="w-3 h-3" />}
            </button>
          </div>

          {/* App Search Trigger */}
          <button
            type="button"
            onClick={openSearchModal}
            className="flex-1 flex items-center justify-between gap-2 bg-white text-slate-500 px-3 py-2 rounded-2xl shadow-inner text-xs font-medium active:scale-[0.98] transition-transform min-w-0"
          >
            <span className="flex items-center gap-1.5 truncate">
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
