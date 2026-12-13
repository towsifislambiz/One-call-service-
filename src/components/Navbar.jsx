import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import NotificationBell from './NotificationBell';
import {
  Phone,
  PhoneCall,
  MapPin,
  Search,
  Sparkles,
  ClipboardList,
  UserCheck,
  ShieldAlert,
  Menu,
  X,
  PlusCircle,
  ChevronDown,
  ArrowRight,
  Flame,
  Clock,
  ShieldCheck,
  HelpCircle,
  User,
  LogOut,
  Briefcase,
  Download,
  Smartphone,
  LocateFixed,
  Loader2,
} from 'lucide-react';

export default function Navbar() {
  const {
    brandInfo,
    lang,
    setLang,
    t,
    getAreaName,
    selectedArea,
    setSelectedArea,
    dhakaAreas,
    isDetectingLocation,
    detectCustomerLocation,
    searchQuery,
    setSearchQuery,
    services,
    categories,
    openBookingModal,
    openCustomModal,
    openSearchModal,
    openAdminControlModal,
    customerUser,
    logoutCustomer,
    addToast,
  } = useService();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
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

  const activeAreaObj = dhakaAreas.find((a) => a.id === selectedArea) || dhakaAreas[0];

  // Global Keyboard Shortcut (Ctrl+K or Cmd+K)
  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearchModal();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openSearchModal]);

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full max-w-full overflow-x-clip bg-white shadow-xs border-b border-slate-200/90 transition-all">
      {/* Slim Top Utility Strip: Android App Download + Cox's Bazar Location */}
      <div className="bg-[#062E5D] text-white py-1.5 px-2.5 sm:px-6 text-[11px] sm:text-xs w-full overflow-hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 min-w-0">
          <a
            href="/downloads/OneCallService.apk"
            download="OneCallService.apk"
            onClick={() =>
              addToast(
                lang === 'bn'
                  ? 'অ্যান্ড্রয়েড অ্যাপ (.apk) ডাউনলোড শুরু হয়েছে! ডাউনলোড শেষে ফাইলটিতে ট্যাপ করে Install করুন।'
                  : 'Downloading Android App (.apk)! Tap the file once downloaded to install.',
                'success'
              )
            }
            className="inline-flex items-center gap-1 sm:gap-1.5 text-sky-100 hover:text-white font-semibold transition-colors min-w-0 shrink-0"
          >
            <Smartphone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="sm:hidden">Android App</span>
            <span className="hidden sm:inline truncate">Download the Android App</span>
            <ArrowRight className="w-3 h-3 text-emerald-300 shrink-0" />
          </a>

          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <a
              href={`tel:${brandInfo.hotline}`}
              className="hidden md:inline-flex items-center gap-1.5 text-sky-200 hover:text-white font-semibold shrink-0"
            >
              <Phone className="w-3 h-3 text-emerald-400" />
              <span>{brandInfo.hotline}</span>
            </a>

            <span className="hidden md:inline text-white/25">|</span>

            <div className="flex items-center gap-1.5 bg-white/10 hover:bg-white/15 px-2.5 py-1 rounded-lg border border-white/15 transition-colors max-w-[205px] sm:max-w-[265px] min-w-0">
              <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <select
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                aria-label="Select Location"
                className="w-full min-w-0 max-w-full bg-transparent text-white font-bold text-[11px] sm:text-xs leading-normal py-0 focus:outline-none cursor-pointer truncate"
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
                title={lang === 'bn' ? 'অটো লোকেশন নিন' : 'Auto Detect GPS Location'}
                aria-label={lang === 'bn' ? 'অটো লোকেশন নিন' : 'Auto Detect GPS Location'}
                className="p-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-300 shrink-0 transition-colors disabled:opacity-50"
              >
                {isDetectingLocation ? <Loader2 className="w-3 h-3 animate-spin" /> : <LocateFixed className="w-3 h-3" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Clean Navbar */}
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 py-2 sm:py-2.5 w-full">
        <div className="flex items-center justify-between gap-1.5 sm:gap-4 min-w-0">
          {/* Logo & Brand Identity */}
          <Link to="/" onClick={handleSecretLogoClick} className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1 md:flex-initial group select-none">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl overflow-hidden shadow-xs border border-slate-200 bg-white p-0.5 shrink-0">
              <img
                src="/assets/logo.svg"
                alt="One Call Service Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1 min-w-0">
                <span className="font-black text-[13px] sm:text-lg tracking-tight truncate whitespace-nowrap">
                  <span className="text-[#0B4F9E]">One</span>{' '}
                  <span className="text-[#FF6B00]">Call Service</span>
                </span>
              </div>
              <span className="text-[9.5px] sm:text-[11px] font-medium text-slate-500 -mt-0.5 truncate">
                {lang === 'bn' ? 'আপনার বিশ্বস্ত সেবা পার্টনার' : 'Your Trusted Service Partner'}
              </span>
            </div>
          </Link>

          {/* Interactive Live Search Trigger (Desktop) */}
          <div
            onClick={openSearchModal}
            className="hidden md:block flex-1 max-w-md relative cursor-pointer group"
          >
            <div className="relative w-full">
              <input
                type="text"
                readOnly
                placeholder={t('nav.searchPlaceholder')}
                value={searchQuery}
                className="w-full pl-9 pr-24 py-2 bg-slate-50 hover:bg-white text-slate-800 text-xs sm:text-sm rounded-full border border-slate-200 group-hover:border-brand-blue/50 focus:outline-none transition-all cursor-pointer truncate"
              />
              <Search className="w-4 h-4 text-slate-400 group-hover:text-brand-blue absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-white px-2 py-0.5 rounded-full text-[11px] font-bold text-slate-500 border border-slate-200">
                <span>{t('nav.searchButton')}</span>
                <span className="hidden xl:inline text-[9px] font-mono text-slate-400">⌘K</span>
              </div>
            </div>
          </div>

          {/* Right Action Controls: Language Pill + Notifications + Account + Call & Menu (Single Line) */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            {/* Desktop Nav Links */}
            <div className="hidden lg:flex items-center gap-1.5">
              <button
                onClick={openCustomModal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/80 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                {t('nav.specialRequest')}
              </button>
              <Link
                to="/staff"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-orange-50 text-orange-700 hover:bg-orange-100 border border-orange-200/80 transition-all"
              >
                <Briefcase className="w-3.5 h-3.5 text-orange-600" />
                <span>
                  {customerUser?.role === 'staff'
                    ? (lang === 'bn' ? 'স্টাফ প্রোফাইল' : 'Staff Portal')
                    : (lang === 'bn' ? 'কর্মী হোন / লগইন' : 'Join / Staff Login')}
                </span>
              </Link>
            </div>

            {/* Clean Segmented Language Pill (বাংলা | EN) */}
            <div className="flex items-center bg-slate-100 rounded-full p-0.5 border border-slate-200 shrink-0">
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-1.5 sm:px-2 py-1 rounded-full text-[10px] sm:text-[11px] font-bold transition-all ${
                  lang === 'bn'
                    ? 'bg-[#0B4F9E] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-1.5 sm:px-2 py-1 rounded-full text-[10px] sm:text-[11px] font-bold transition-all ${
                  lang === 'en'
                    ? 'bg-[#0B4F9E] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                EN
              </button>
            </div>

            {/* Live Notification Bell (Desktop) */}
            <div className="hidden sm:block">
              <NotificationBell
                buttonClassName="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[#062E5D]"
                iconClassName="w-4 h-4"
              />
            </div>

            {/* Account Icon / Profile */}
            <Link
              to={customerUser?.role === 'staff' ? '/staff' : '/account'}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-100 hover:bg-sky-50 border border-slate-200 flex items-center justify-center text-[#062E5D] font-black text-xs transition-colors shrink-0"
              aria-label="Account"
              title={customerUser ? customerUser.name : lang === 'bn' ? 'অ্যাকাউন্ট' : 'Account'}
            >
              {customerUser?.name ? (
                <span>{customerUser.name.charAt(0).toUpperCase()}</span>
              ) : (
                <User className="w-4 h-4" />
              )}
            </Link>

            {/* Call CTA & Menu on Same Line */}
            <a
              href={`tel:${brandInfo.hotline}`}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0B4F9E] hover:bg-[#062E5D] text-white font-bold text-xs shadow-xs transition-all active:scale-95 shrink-0"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'কল করুন' : 'Call Now'}</span>
            </a>

            <div className="flex lg:hidden items-center gap-1 shrink-0">
              <a
                href={`tel:${brandInfo.hotline}`}
                className="sm:hidden w-8 h-8 rounded-full bg-[#0B4F9E] text-white flex items-center justify-center shadow-xs active:scale-95 shrink-0"
                aria-label="Call Hotline"
              >
                <PhoneCall className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full text-slate-800 bg-slate-100 hover:bg-slate-200 active:scale-95 transition-colors border border-slate-200 flex items-center justify-center"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-4 h-4 text-slate-900" /> : <Menu className="w-4 h-4 text-slate-900" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 animate-fade-in shadow-2xl">
          {/* Mobile Current Area & Language Selector */}
          <div className="flex items-center justify-between gap-2 p-3 bg-brand-ice rounded-2xl border border-brand-blue/20">
            <div className="flex items-center gap-2 text-xs text-brand-darkBlue font-bold">
              <MapPin className="w-4 h-4 text-brand-blue shrink-0" />
              <span>
                {t('nav.currentArea')}: <strong>{getAreaName(activeAreaObj)}</strong>
              </span>
            </div>
            {/* Language Switcher in Mobile Drawer */}
            <div className="flex items-center bg-white rounded-xl p-0.5 border border-brand-blue/30 shadow-sm shrink-0">
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all ${
                  lang === 'bn'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-all ${
                  lang === 'en'
                    ? 'bg-brand-blue text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                EN
              </button>
            </div>
          </div>

          {/* Mobile User Profile or Login CTA */}
          {customerUser ? (
            <div className="p-3 bg-slate-900 rounded-2xl text-white flex items-center justify-between gap-3 shadow-inner">
              <div className="flex items-center gap-2.5">
                {customerUser.photoURL ? (
                  <img
                    src={customerUser.photoURL}
                    alt={customerUser.name}
                    className="w-9 h-9 rounded-xl object-cover border border-white/20"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-xl bg-brand-blue flex items-center justify-center font-black text-sm">
                    {(customerUser.name || 'U').charAt(0)}
                  </div>
                )}
                <div>
                  <h4 className="font-bold text-xs">{customerUser.name}</h4>
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider ${
                      customerUser.role === 'staff'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {customerUser.role === 'staff'
                      ? lang === 'en'
                        ? 'Service Staff'
                        : 'সার্ভিস কর্মী'
                      : lang === 'en'
                      ? 'Verified Customer'
                      : 'ভেরিফাইড গ্রাহক'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={customerUser.role === 'staff' ? '/staff' : '/account'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-1.5 rounded-xl bg-brand-blue text-white font-bold text-xs"
                >
                  {lang === 'bn' ? 'ড্যাশবোর্ড' : 'Dashboard'}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logoutCustomer();
                    setMobileMenuOpen(false);
                  }}
                  className="p-1.5 rounded-xl bg-white/10 text-slate-300 hover:text-rose-400"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <Link
              to="/account"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-gradient-to-r from-brand-blue to-brand-darkBlue text-white font-black text-xs shadow-md"
            >
              <User className="w-4 h-4" />
              <span>{lang === 'bn' ? 'লগইন বা নতুন অ্যাকাউন্ট তৈরি' : 'Login / Create Account'}</span>
            </Link>
          )}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 text-xs font-bold hover:bg-slate-100"
            >
              {t('nav.home')}
            </Link>
            <Link
              to={customerUser?.role === 'staff' ? '/staff' : '/account'}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 text-xs font-bold hover:bg-slate-100"
            >
              <User className="w-4 h-4 text-brand-blue" />
              <span>{lang === 'bn' ? 'প্রোফাইল ও অর্ডার' : 'Profile & Orders'}</span>
            </Link>
            <Link
              to="/staff"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-orange-50 text-orange-800 border border-orange-200 text-xs font-bold hover:bg-orange-100 col-span-2"
            >
              <Briefcase className="w-4 h-4 text-orange-600" />
              <span>
                {customerUser?.role === 'staff'
                  ? (lang === 'bn' ? 'আমার স্টাফ প্রোফাইলে যান →' : 'Go to Staff Portal →')
                  : (lang === 'bn' ? 'কর্মী রেজিস্ট্রেশন ও স্টাফ লগইন' : 'Staff Registration & Login')}
              </span>
            </Link>
          </div>

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              openCustomModal();
            }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-black text-xs shadow-md glow-emerald active:scale-95 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            {t('nav.requestAnythingMobile')}
          </button>
        </div>
      )}
    </header>
  );
}
