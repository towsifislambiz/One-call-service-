import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import { Home, ClipboardList, Sparkles, User, PhoneCall } from 'lucide-react';

export default function MobileBottomNav() {
  const location = useLocation();
  const { openCustomModal, customerUser, brandInfo, t, lang } = useService();
  const isStaffUser = customerUser?.role === 'staff';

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
      <div className="grid grid-cols-4 items-center h-16">
        <Link
          to="/"
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
            isActive('/') ? 'text-brand-blue' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Home className={`w-5 h-5 ${isActive('/') ? 'stroke-[2.5]' : ''}`} />
          <span>{t('nav.home', 'হোম')}</span>
        </Link>

        <button
          onClick={openCustomModal}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-emerald-700 hover:text-emerald-800 active:scale-95 transition-transform"
          aria-label={lang === 'bn' ? 'যেকোনো কিছু চেয়ে নিন' : 'Request Anything'}
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-sm flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-amber-200" />
          </div>
          <span>{lang === 'bn' ? 'যেকোনো কিছু' : 'Custom'}</span>
        </button>

        <Link
          to={isStaffUser ? '/staff' : '/account'}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
            isActive(isStaffUser ? '/staff' : '/account') ? 'text-brand-blue' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <User className={`w-5 h-5 ${isActive(isStaffUser ? '/staff' : '/account') ? 'stroke-[2.5]' : ''}`} />
          <span>{isStaffUser ? (lang === 'bn' ? 'স্টাফ' : 'Staff') : (lang === 'bn' ? 'অ্যাকাউন্ট' : 'Account')}</span>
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
