import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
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
    searchQuery,
    setSearchQuery,
    services,
    categories,
    openBookingModal,
    openCustomModal,
    openSearchModal,
    customerUser,
    logoutCustomer,
  } = useService();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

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
    <header className="sticky top-0 z-40 w-full bg-white shadow-md border-b border-slate-200 transition-all">
      {/* Top Bar: Emergency Hotline, Area Selector, Role Switcher & Language Switcher */}
      <div className="bg-slate-950 text-slate-200 text-xs py-1.5 px-3 sm:px-4 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          {/* Hotline & 24/7 Notice */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30 text-[11px] pulse-ring">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              {t('brand.emergencyResponse')}
            </span>
            <a
              href={`tel:${brandInfo.hotline}`}
              className="flex items-center gap-1 sm:gap-1.5 text-slate-300 hover:text-white font-medium transition-colors group"
            >
              <Phone className="w-3.5 h-3.5 text-brand-blue group-hover:rotate-12 transition-transform shrink-0" />
              <span className="text-[11px] sm:text-xs">
                <span className="hidden md:inline">{t('brand.hotlineLabel')}: </span>
                <strong className="text-white font-bold">{brandInfo.hotline}</strong>
              </span>
            </a>
            <span className="hidden lg:inline text-slate-700">|</span>
            <span className="hidden lg:inline text-slate-400 text-[11px]">
              {t('brand.cityCoverage')}
            </span>
          </div>

          {/* Area Selector, Role Switcher & Language Switcher */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 ml-auto shrink-0">
            {/* Area Dropdown */}
            <div className="flex items-center gap-1 bg-slate-900/90 hover:bg-slate-800 px-2 py-0.5 sm:py-1 rounded-xl border border-slate-700/80 transition-colors shadow-inner">
              <MapPin className="w-3 h-3 text-brand-blue shrink-0" />
              <select
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="bg-transparent text-white font-bold text-[10px] sm:text-xs focus:outline-none cursor-pointer pr-1 max-w-[85px] sm:max-w-[170px] md:max-w-none truncate"
              >
                {dhakaAreas.map((area) => (
                  <option key={area.id} value={area.id} className="bg-slate-900 text-white">
                    {getAreaName(area)} (৳{area.fee || 40})
                  </option>
                ))}
              </select>
            </div>

            {/* Language Switcher Pill */}
            <div className="flex items-center bg-slate-900 rounded-xl p-0.5 border border-slate-700/80 shadow-inner">
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-1.5 sm:px-2 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-bold transition-all ${
                  lang === 'bn'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="বাংলা নির্বাচন করুন"
              >
                বাং
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-1.5 sm:px-2 py-0.5 rounded-lg text-[10px] sm:text-[11px] font-bold transition-all ${
                  lang === 'en'
                    ? 'bg-brand-blue text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Switch to English"
              >
                EN
              </button>
            </div>

            {/* User Auth State Pill (Dynamic Profile / Login Button) */}
            {customerUser ? (
              <div className="flex items-center gap-1 bg-slate-900 px-2 py-0.5 sm:py-1 rounded-xl border border-slate-700/80 shadow-inner">
                <Link
                  to={
                    customerUser.role === 'admin'
                      ? '/admin'
                      : customerUser.role === 'staff'
                      ? '/staff'
                      : '/account'
                  }
                  className="flex items-center gap-1 text-xs text-white hover:text-sky-300 font-bold transition-colors"
                >
                  <div className="w-4 h-4 rounded-full bg-brand-blue text-white flex items-center justify-center text-[9px] font-black shrink-0">
                    {(customerUser.name || 'U').charAt(0).toUpperCase()}
                  </div>
                  <span className="max-w-[55px] sm:max-w-[120px] truncate text-[10px] sm:text-[11px] font-bold">
                    {customerUser.name?.split(' ')[0] || 'প্রোফাইল'}
                  </span>
                  <span
                    className={`hidden sm:inline-block text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                      customerUser.role === 'admin'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : customerUser.role === 'staff'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    {customerUser.role === 'admin'
                      ? 'অ্যাডমিন'
                      : customerUser.role === 'staff'
                      ? 'স্টাফ'
                      : 'গ্রাহক'}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={logoutCustomer}
                  className="hidden sm:inline-flex p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-white/10 transition-colors ml-0.5"
                  title={lang === 'bn' ? 'লগআউট' : 'Logout'}
                >
                  <LogOut className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <Link
                to="/account"
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-xl bg-gradient-to-r from-brand-blue to-brand-darkBlue hover:from-brand-darkBlue hover:to-slate-900 text-white font-bold text-[11px] shadow-sm transition-all active:scale-95 whitespace-nowrap shrink-0"
              >
                <User className="w-3 h-3 shrink-0" />
                <span>{lang === 'bn' ? 'লগইন' : 'Login'}</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Logo & Brand Identity */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <div className="relative w-11 h-11 rounded-2xl overflow-hidden shadow-md group-hover:scale-105 transition-all p-1 bg-gradient-to-tr from-brand-ice to-white border border-brand-blue/20">
              <img
                src="/assets/logo.svg"
                alt="One Call Service Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-xl tracking-tight text-slate-900 group-hover:text-brand-blue transition-colors">
                  One Call <span className="text-brand-blue">Service</span>
                </span>
                <span className="bg-emerald-500/10 text-emerald-700 text-[10px] font-black px-1.5 py-0.5 rounded border border-emerald-500/30 uppercase">
                  BD
                </span>
              </div>
              <span className="text-[11px] font-semibold text-slate-500 -mt-0.5 tracking-tight flex items-center gap-1">
                {t('brand.subTagline')}
              </span>
            </div>
          </Link>

          {/* Interactive Live Search Trigger (Desktop) */}
          <div
            onClick={openSearchModal}
            className="hidden md:block flex-1 max-w-lg relative cursor-pointer group"
          >
            <div className="relative w-full">
              <input
                type="text"
                readOnly
                placeholder={t('nav.searchPlaceholder')}
                value={searchQuery}
                className="w-full pl-10 pr-32 py-2.5 bg-slate-50 hover:bg-white text-slate-800 text-sm rounded-2xl border border-slate-200/90 group-hover:border-brand-blue/50 focus:outline-none transition-all shadow-inner cursor-pointer truncate"
              />
              <Search className="w-4 h-4 text-slate-400 group-hover:text-brand-blue absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 bg-slate-100 group-hover:bg-sky-50 px-2 py-1 rounded-xl text-[11px] font-bold text-slate-500 group-hover:text-brand-blue border border-slate-200/60 transition-colors">
                <span>{t('nav.searchButton')}</span>
                <span className="hidden xl:inline text-[9px] bg-white px-1.5 py-0.5 rounded-md font-mono border border-slate-200">
                  ⌘K
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Links & Actions (Desktop) */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/track"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                isActive('/track')
                  ? 'bg-sky-50 text-brand-blue shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-brand-blue'
              }`}
            >
              <ClipboardList className="w-4 h-4 text-brand-blue" />
              {t('nav.trackOrder')}
            </Link>

            {/* Account / Role-Based Dashboard Link */}
            <Link
              to={
                customerUser
                  ? customerUser.role === 'admin'
                    ? '/admin'
                    : customerUser.role === 'staff'
                    ? '/staff'
                    : '/account'
                  : '/account'
              }
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                isActive('/account') || isActive('/customer') || isActive('/staff') || isActive('/admin')
                  ? 'bg-sky-50 text-brand-blue shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-brand-blue'
              }`}
            >
              <User className="w-4 h-4 text-brand-blue" />
              <span>
                {customerUser
                  ? customerUser.role === 'admin'
                    ? (lang === 'bn' ? 'অ্যাডমিন ড্যাশবোর্ড' : 'Admin Panel')
                    : customerUser.role === 'staff'
                    ? (lang === 'bn' ? 'স্টাফ পোর্টাল' : 'Staff Portal')
                    : (lang === 'bn' ? 'আমার প্রোফাইল' : 'My Account')
                  : (lang === 'bn' ? 'অ্যাকাউন্ট' : 'Account')}
              </span>
            </Link>

            {/* Custom Request Button */}
            <button
              onClick={openCustomModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/80 shadow-sm transition-all hover:scale-[1.02]"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              {t('nav.specialRequest')}
            </button>

            {/* Direct Instant Call CTA */}
            <a
              href={`tel:${brandInfo.hotline}`}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-blue via-brand-darkBlue to-sky-700 text-white font-black text-xs shadow-md glow-blue hover:scale-[1.02] active:scale-95 transition-all"
            >
              <PhoneCall className="w-3.5 h-3.5 animate-bounce" />
              <span>{t('brand.callNow')}</span>
            </a>
          </div>

          {/* Mobile Actions: Call & Hamburger */}
          <div className="flex lg:hidden items-center gap-2">
            <a
              href={`tel:${brandInfo.hotline}`}
              className="p-2.5 rounded-xl bg-gradient-to-r from-brand-blue to-brand-darkBlue text-white shadow-sm glow-blue active:scale-95"
              title={t('brand.call')}
            >
              <PhoneCall className="w-4 h-4" />
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-xl text-slate-700 bg-slate-100 hover:bg-slate-200 active:scale-95 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar Trigger */}
        <div onClick={openSearchModal} className="mt-2.5 md:hidden cursor-pointer">
          <div className="relative w-full">
            <input
              type="text"
              readOnly
              placeholder={t('nav.searchMobilePlaceholder')}
              value={searchQuery}
              className="w-full pl-9 pr-16 py-2 bg-slate-50 text-slate-800 text-sm rounded-xl border border-slate-200 focus:outline-none cursor-pointer"
            />
            <Search className="w-4 h-4 text-brand-blue absolute left-3 top-1/2 -translate-y-1/2" />
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-bold text-brand-blue bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-100 flex items-center gap-1">
              {t('nav.searchAction')}
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white/98 backdrop-blur-md px-4 py-4 space-y-3 animate-fade-in shadow-2xl">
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
                      customerUser.role === 'admin'
                        ? 'bg-rose-500/20 text-rose-300'
                        : customerUser.role === 'staff'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {customerUser.role === 'admin'
                      ? 'মাস্টার অ্যাডমিন'
                      : customerUser.role === 'staff'
                      ? 'সার্ভিস কর্মী'
                      : 'ভেরিফাইড গ্রাহক'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={
                    customerUser.role === 'admin'
                      ? '/admin'
                      : customerUser.role === 'staff'
                      ? '/staff'
                      : '/account'
                  }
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
              to="/track"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 text-xs font-bold hover:bg-slate-100"
            >
              <ClipboardList className="w-4 h-4 text-brand-blue" />
              {t('nav.trackBooking')}
            </Link>
            <Link
              to="/staff"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-slate-800 text-xs font-bold hover:bg-slate-100 col-span-2"
            >
              <Briefcase className="w-4 h-4 text-amber-600" />
              <span>{lang === 'bn' ? 'সার্ভিস কর্মী হতে আবেদন করুন (স্টাফ রেজিস্ট্রেশন)' : 'Join as Service Partner'}</span>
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
