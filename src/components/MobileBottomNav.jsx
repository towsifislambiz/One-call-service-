import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import { Home, ClipboardList, Sparkles, User, PhoneCall } from 'lucide-react';

export default function MobileBottomNav() {
  const location = useLocation();
  const { openCustomModal, brandInfo, t, lang } = useService();

  // Hide on Admin, Staff, and App Update screens so bottom controls don't overlap
  if (
    location.pathname.startsWith('/ocs-hq-portal-2026') ||
    location.pathname.startsWith('/staff') ||
    location.pathname.startsWith('/app-update')
  ) {
    return null;
  }

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] px-2 pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-5 items-center h-16">
        <Link
          to="/"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
            isActive('/') ? 'text-brand-blue' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Home className={`w-5 h-5 ${isActive('/') ? 'stroke-[2.5]' : ''}`} />
          <span>{t('nav.home', 'হোম')}</span>
        </Link>

        <Link
          to="/track"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
            isActive('/track') ? 'text-brand-blue' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <ClipboardList className={`w-5 h-5 ${isActive('/track') ? 'stroke-[2.5]' : ''}`} />
          <span>{t('nav.trackOrder', 'ট্র্যাকিং')}</span>
        </Link>

        {/* Center Raised Action Button: Request Anything */}
        <div className="flex flex-col items-center justify-center -mt-5">
          <button
            onClick={openCustomModal}
            className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-lg glow-emerald flex items-center justify-center active:scale-90 transition-transform border-2 border-white"
            aria-label={lang === 'bn' ? 'যেকোনো কিছু চেয়ে নিন' : 'Request Anything'}
          >
            <Sparkles className="w-5 h-5 text-amber-200" />
          </button>
          <span className="text-[10px] font-black text-emerald-700 mt-0.5 whitespace-nowrap">
            {lang === 'bn' ? 'যেকোনো কিছু' : 'Custom'}
          </span>
        </div>

        <Link
          to="/account"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
            isActive('/account') ? 'text-brand-blue' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <User className={`w-5 h-5 ${isActive('/account') ? 'stroke-[2.5]' : ''}`} />
          <span>{lang === 'bn' ? 'অ্যাকাউন্ট' : 'Account'}</span>
        </Link>

        <a
          href={`tel:${brandInfo.hotline}`}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-rose-600 hover:text-rose-700"
        >
          <PhoneCall className="w-5 h-5 animate-pulse" />
          <span>{lang === 'bn' ? 'কল দিন' : 'Call'}</span>
        </a>
      </div>
    </nav>
  );
}
