import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import { Home, LayoutGrid, ClipboardList, User, PhoneCall } from 'lucide-react';

export default function MobileBottomNav() {
  const location = useLocation();
  const { customerUser, brandInfo, lang } = useService();
  const isStaffUser = customerUser?.role === 'staff';
  const isEn = lang === 'en';

  // Hide on Admin, Staff, and App Update screens so bottom controls don't overlap
  if (
    location.pathname.startsWith('/ocs-hq-portal-2026') ||
    location.pathname.startsWith('/staff') ||
    location.pathname.startsWith('/app-update')
  ) {
    return null;
  }

  const searchParams = new URLSearchParams(location.search);
  const currentTab = searchParams.get('tab') || '';

  const isHomeActive = location.pathname === '/';
  const isServicesActive =
    location.pathname.startsWith('/services') || location.pathname.startsWith('/category');
  const isOrdersActive =
    location.pathname.startsWith('/track') ||
    (location.pathname.startsWith('/account') && currentTab !== 'profile');
  const isProfileActive =
    location.pathname.startsWith('/profile') ||
    (location.pathname.startsWith('/account') && currentTab === 'profile') ||
    (isStaffUser && location.pathname.startsWith('/staff'));

  return (
    <>
      {/* Floating Quick Call Button (accessible across Website + App, clears bottom nav safe-area) */}
      <a
        href={`tel:${brandInfo.hotline}`}
        aria-label={isEn ? 'Call One Call Service Hotline' : 'সরাসরি কল দিন'}
        title={`${isEn ? 'Call:' : 'কল:'} ${brandInfo.hotline}`}
        className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-3.5 md:bottom-6 md:right-6 z-[45] inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-gradient-to-r from-[#062E5D] to-[#0B4F9E] text-white shadow-lg shadow-sky-900/30 border border-white/25 hover:scale-105 active:scale-95 transition-all"
      >
        <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">
          <PhoneCall className="w-4 h-4 text-emerald-300" />
        </span>
        <span className="text-[11px] sm:text-xs font-black tracking-wide">
          {isEn ? 'Call Now' : 'সরাসরি কল'}
        </span>
      </a>

      {/* Clean 4-Tab Bottom Navigation: Home | Services | My Orders | Profile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(6,46,93,0.08)] px-2 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-4 items-center h-16">
          <Link
            to="/"
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
              isHomeActive ? 'text-[#0B4F9E]' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Home className={`w-5 h-5 ${isHomeActive ? 'stroke-[2.5]' : ''}`} />
            <span>{isEn ? 'Home' : 'হোম'}</span>
          </Link>

          <Link
            to="/services"
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
              isServicesActive ? 'text-[#0B4F9E]' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <LayoutGrid className={`w-5 h-5 ${isServicesActive ? 'stroke-[2.5]' : ''}`} />
            <span>{isEn ? 'Services' : 'সার্ভিস'}</span>
          </Link>

          <Link
            to="/account?tab=bookings"
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
              isOrdersActive ? 'text-[#0B4F9E]' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <ClipboardList className={`w-5 h-5 ${isOrdersActive ? 'stroke-[2.5]' : ''}`} />
            <span>{isEn ? 'My Orders' : 'অর্ডার'}</span>
          </Link>

          <Link
            to={isStaffUser ? '/staff' : '/account?tab=profile'}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
              isProfileActive ? 'text-[#0B4F9E]' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <User className={`w-5 h-5 ${isProfileActive ? 'stroke-[2.5]' : ''}`} />
            <span>{isEn ? 'Profile' : 'প্রোফাইল'}</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
