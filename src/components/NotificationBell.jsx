import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useService, normalizePhoneKey } from '../context/ServiceContext';
import { useModalScrollLock } from '../utils/useModalScrollLock';
import {
  Bell,
  X,
  CheckCheck,
  Package,
  Briefcase,
  Sparkles,
  Megaphone,
  ArrowRight,
  Clock,
} from 'lucide-react';

export function useFilteredNotifications(explicitRole = 'auto', explicitPhone = null) {
  const { notifications, customerUser, isAdminSessionActive } = useService();

  const isAuthenticatedSession =
    explicitRole === 'admin'
      ? isAdminSessionActive
      : explicitRole === 'staff'
      ? Boolean(customerUser?.role === 'staff' || explicitPhone)
      : explicitRole === 'user'
      ? Boolean(customerUser)
      : Boolean(isAdminSessionActive || customerUser);

  const effectiveRole =
    explicitRole !== 'auto'
      ? explicitRole
      : isAdminSessionActive
      ? 'admin'
      : customerUser?.role === 'staff'
      ? 'staff'
      : 'user';

  const rawPhone = explicitPhone || customerUser?.phone || '';
  const effectivePhone = normalizePhoneKey(rawPhone);
  const readerKey = effectiveRole === 'admin' ? 'admin' : effectivePhone || effectiveRole;

  const visibleNotifications = useMemo(() => {
    // Do not expose broadcast or user notifications to unauthenticated visitors
    if (!isAuthenticatedSession) return [];

    return (notifications || []).filter((n) => {
      if (effectiveRole === 'admin') {
        return n.targetRole === 'admin' || n.targetRole === 'all';
      }
      const normTarget = normalizePhoneKey(n.targetPhone);
      const hasTargetPhone = Boolean(normTarget);
      if (effectiveRole === 'staff') {
        const matchesRole = n.targetRole === 'staff' || n.targetRole === 'all';
        const matchesPhone = !hasTargetPhone || (effectivePhone && normTarget === effectivePhone);
        return matchesRole && matchesPhone;
      }
      const matchesRole = n.targetRole === 'user' || n.targetRole === 'all';
      const matchesPhone = !hasTargetPhone || (effectivePhone && normTarget === effectivePhone);
      return matchesRole && matchesPhone;
    });
  }, [notifications, effectiveRole, effectivePhone, isAuthenticatedSession]);

  const unreadCount = useMemo(() => {
    if (!isAuthenticatedSession) return 0;
    return visibleNotifications.filter((n) => !(Array.isArray(n.readBy) && n.readBy.includes(readerKey))).length;
  }, [visibleNotifications, readerKey, isAuthenticatedSession]);

  return {
    isAuthenticatedSession,
    effectiveRole,
    readerKey,
    visibleNotifications,
    unreadCount,
  };
}

export default function NotificationBell({
  role = 'auto',
  targetPhone = null,
  buttonClassName = '',
  iconClassName = 'w-5 h-5',
  label = null,
}) {
  const { lang, markNotificationRead, markAllNotificationsRead } = useService();
  const [isOpen, setIsOpen] = useState(false);
  useModalScrollLock(isOpen);
  const { isAuthenticatedSession, effectiveRole, readerKey, visibleNotifications, unreadCount } = useFilteredNotifications(role, targetPhone);

  const getTypeIcon = (type) => {
    if (type === 'staff_alert') return <Briefcase className="w-4 h-4 text-amber-600" />;
    if (type === 'order') return <Package className="w-4 h-4 text-brand-blue" />;
    if (type === 'promo') return <Sparkles className="w-4 h-4 text-emerald-600" />;
    return <Megaphone className="w-4 h-4 text-indigo-600" />;
  };

  const getTypeBg = (type) => {
    if (type === 'staff_alert') return 'bg-amber-50 border-amber-200';
    if (type === 'order') return 'bg-sky-50 border-sky-200';
    if (type === 'promo') return 'bg-emerald-50 border-emerald-200';
    return 'bg-indigo-50 border-indigo-200';
  };

  const formatTime = (iso) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
        day: 'numeric',
        month: 'short',
      });
    } catch {
      return '';
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`relative flex items-center justify-center gap-1.5 transition-all active:scale-95 ${buttonClassName}`}
        aria-label="Notifications"
        title={lang === 'bn' ? 'নোটিফিকেশন দেখুন' : 'View Notifications'}
      >
        <Bell className={iconClassName} />
        {label && <span>{label}</span>}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center shadow ring-2 ring-white animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/75 overscroll-none flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[85dvh] sm:max-h-[85vh] flex flex-col animate-slide-up"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-900 via-brand-darkBlue to-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="font-black text-sm sm:text-base">
                    {lang === 'bn' ? 'নোটিফিকেশন ও লাইভ অ্যালার্ট' : 'Notifications & Alerts'}
                  </h3>
                  <span className="text-[10px] text-sky-200 block">
                    {effectiveRole === 'admin'
                      ? 'অ্যাডমিন কন্ট্রোল অ্যালার্ট'
                      : effectiveRole === 'staff'
                      ? 'স্টাফ ও কাজের অ্যালার্ট'
                      : 'অর্ডার ও অফার আপডেট'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      markAllNotificationsRead(
                        visibleNotifications.map((n) => n.id),
                        readerKey
                      )
                    }
                    className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold flex items-center gap-1 transition-colors"
                  >
                    <CheckCheck className="w-3.5 h-3.5 text-emerald-300" />
                    <span>{lang === 'bn' ? 'সব পড়া হয়েছে' : 'Mark Read'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Notification List */}
            <div className="p-4 overflow-y-auto overscroll-contain touch-pan-y space-y-2.5 flex-1 min-h-0 bg-slate-50/70">
              {!isAuthenticatedSession ? (
                <div className="py-10 px-4 text-center space-y-3">
                  <Bell className="w-10 h-10 mx-auto text-slate-300" />
                  <p className="text-sm font-black text-slate-800">
                    {lang === 'bn' ? 'অ্যাকাউন্টে লগইন করা নেই' : 'Sign in to view notifications'}
                  </p>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                    {lang === 'bn'
                      ? 'আপনার অর্ডার আপডেট, কুপন অফার ও জরুরি অ্যালার্ট পেতে অনুগ্রহ করে অ্যাকাউন্টে লগইন করুন।'
                      : 'Please log in to see your order updates, promo offers, and alerts.'}
                  </p>
                  <Link
                    to="/account"
                    onClick={() => setIsOpen(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white text-xs font-bold shadow-xs transition-colors"
                  >
                    <span>{lang === 'bn' ? 'লগইন / অ্যাকাউন্ট খুলুন' : 'Login / Sign Up'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : visibleNotifications.length === 0 ? (
                <div className="py-12 text-center space-y-2 text-slate-400">
                  <Bell className="w-10 h-10 mx-auto text-slate-300" />
                  <p className="text-xs font-bold text-slate-600">
                    {lang === 'bn' ? 'কোনো নতুন নোটিফিকেশন নেই' : 'No notifications yet'}
                  </p>
                </div>
              ) : (
                visibleNotifications.map((n) => {
                  const isRead = Array.isArray(n.readBy) && n.readBy.includes(readerKey);
                  return (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead(n.id, readerKey)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        isRead
                          ? 'bg-white border-slate-200/80 opacity-85'
                          : 'bg-white border-brand-blue/40 shadow-sm ring-1 ring-brand-blue/10'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${getTypeBg(n.type)}`}>
                          {getTypeIcon(n.type)}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className={`text-xs sm:text-sm leading-snug ${isRead ? 'font-bold text-slate-700' : 'font-black text-slate-900'}`}>
                              {n.title}
                            </h4>
                            {!isRead && (
                              <span className="w-2 h-2 rounded-full bg-brand-blue shrink-0 mt-1.5" />
                            )}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[10px] text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatTime(n.createdAt)}
                            </span>
                            {(n.id?.startsWith('NTF-UPD-') || n.route === '/app-update') ? (
                              <Link
                                to={n.route || '/app-update'}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  markNotificationRead(n.id, readerKey);
                                  setIsOpen(false);
                                }}
                                className="text-[11px] font-bold text-emerald-600 hover:underline flex items-center gap-1 py-1 px-1.5 rounded-lg hover:bg-emerald-50"
                              >
                                <span>{lang === 'bn' ? 'আপডেট পেজে যান' : 'Open Update'}</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            ) : (n.bookingId || n.route) ? (
                              <Link
                                to={n.route || `/track/${n.bookingId}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  markNotificationRead(n.id, readerKey);
                                  setIsOpen(false);
                                }}
                                className="text-[11px] font-bold text-brand-blue hover:underline flex items-center gap-1 py-1 px-1.5 rounded-lg hover:bg-sky-50"
                              >
                                <span>
                                  {n.type === 'promo'
                                    ? (lang === 'bn' ? 'অফার দেখুন' : 'View Offer')
                                    : n.route === '/staff'
                                    ? (lang === 'bn' ? 'স্টাফ পোর্টাল' : 'Staff Portal')
                                    : n.route === '/ocs-hq-portal-2026'
                                    ? (lang === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Panel')
                                    : (lang === 'bn' ? 'বিস্তারিত / ট্র্যাক' : 'Track')}
                                </span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
