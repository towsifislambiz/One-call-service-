import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import { useModalScrollLock } from '../utils/useModalScrollLock';
import { ShieldCheck, ArrowRight, X, Bell, LogOut, Lock } from 'lucide-react';

/**
 * Hidden 5-Tap Admin Entry Modal
 * Opens after 5 consecutive taps on any brand logo, showing the "Website Admin Control" option.
 */
export default function AdminAccessModal() {
  const {
    isAdminControlModalOpen,
    closeAdminControlModal,
    isAdminSessionActive,
    currentAdminProfile,
    logoutAdminSession,
    addToast,
    lang,
  } = useService();
  const navigate = useNavigate();
  const isEn = lang === 'en';
  useModalScrollLock(isAdminControlModalOpen);

  if (!isAdminControlModalOpen) return null;

  const handleOpenAdmin = () => {
    closeAdminControlModal();
    navigate('/ocs-hq-portal-2026');
  };

  const handleLogoutAdmin = () => {
    logoutAdminSession();
    closeAdminControlModal();
    addToast(
      isEn ? 'Logged out of Website Admin Control.' : 'অ্যাডমিন প্যানেল থেকে লগআউট সম্পন্ন হয়েছে।',
      'info'
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overscroll-none animate-fade-in"
      onClick={closeAdminControlModal}
    >
      <div
        className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Navy Header */}
        <div className="bg-gradient-to-r from-[#062E5D] via-[#0B4F9E] to-slate-900 p-5 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-200 block">
                {isEn ? 'Authorized Access' : 'অ্যাডমিন গেটওয়ে'}
              </span>
              <h3 className="text-base font-black text-white truncate">
                Website Admin Control
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={closeAdminControlModal}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {isAdminSessionActive ? (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
              <div className="flex items-center gap-2 text-xs font-black text-emerald-800">
                <Bell className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {isEn
                    ? 'Admin Logged In • Live Alerts Active'
                    : 'অ্যাডমিন লগইন চালু • রিয়েল-টাইম অ্যালার্ট সক্রিয়'}
                </span>
              </div>
              <p className="text-[11px] text-emerald-700 leading-relaxed">
                {isEn
                  ? `Signed in as ${currentAdminProfile?.name || 'Admin'}. All order & staff alerts stay active until Log Out.`
                  : `${currentAdminProfile?.name || 'অ্যাডমিন'} হিসেবে লগইন করা আছে। লগআউট না করা পর্যন্ত সব অর্ডার ও স্টাফ নোটিফিকেশন পাবেন।`}
              </p>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 space-y-1">
              <div className="flex items-center gap-2 text-xs font-black text-[#062E5D]">
                <Lock className="w-4 h-4 text-[#0B4F9E] shrink-0" />
                <span>
                  {isEn ? 'Login Required for Full Control' : 'লগইন করে পুরো সিস্টেম নিয়ন্ত্রণ করুন'}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {isEn
                  ? 'Click Website Admin Control below to sign in and keep receiving live alerts for orders & staff applications.'
                  : 'নিচের Website Admin Control অপশনে ক্লিক করে লগইন করুন। লগইন থাকলে অর্ডার ও স্টাফ রেজিস্ট্রেশনের রিয়েল-টাইম নোটিফিকেশন চালু থাকবে।'}
              </p>
            </div>
          )}

          {/* Primary Option Button */}
          <button
            type="button"
            onClick={handleOpenAdmin}
            className="w-full py-3.5 px-4 rounded-2xl bg-[#062E5D] hover:bg-[#0B4F9E] text-white font-black text-sm shadow-md flex items-center justify-between transition-all active:scale-[0.98]"
          >
            <span className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>Website Admin Control</span>
            </span>
            <ArrowRight className="w-4 h-4 text-sky-200" />
          </button>

          <div className="flex items-center gap-2">
            {isAdminSessionActive && (
              <button
                type="button"
                onClick={handleLogoutAdmin}
                className="flex-1 py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isEn ? 'Log Out' : 'লগআউট'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={closeAdminControlModal}
              className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
            >
              {isEn ? 'Cancel' : 'বাতিল করুন'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
