import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useService } from '../../context/ServiceContext';
import { syncNativeDeviceRole } from '../../utils/nativeBridge';
import { getServiceRoleLabels } from '../../utils/serviceRoles';
import { compressImageToDataUrl } from '../../utils/imageCompress';
import {
  Phone,
  MapPin,
  Clock,
  CheckCircle,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Check,
  Briefcase,
  ShieldCheck,
  Lock,
  Unlock,
  LogOut,
  Search,
  AlertCircle,
  BellRing,
  Camera,
  User,
  Wallet,
  Award,
  ClipboardList,
  Settings,
  Eye,
  EyeOff,
  Save,
  Radio,
  ExternalLink,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import StaffRegistrationModal from '../../components/StaffRegistrationModal';
import AccountRecoveryModal from '../../components/AccountRecoveryModal';
import NotificationBell from '../../components/NotificationBell';

export default function StaffDashboard() {
  const {
    staff,
    staffApplications,
    services,
    bookings,
    dhakaAreas,
    getAreaName,
    customerUser,
    loginStaffMember,
    logoutCustomer,
    toggleStaffStatus,
    updateBookingStatus,
    computeBookingSplit,
    requestStaffClaim,
    remindAdminForStaffApproval,
    updateStaffProfileRealtime,
    normalizePhoneKey,
    sendNotification,
    addToast,
    lang,
  } = useService();

  // Identify live Staff & Application record for the currently logged-in staff user (strictly no Admin bypass & no fake demo staff)
  const isStaffSession = customerUser?.role === 'staff';
  const myPhoneKey = isStaffSession ? normalizePhoneKey(customerUser?.phone) : '';

  const matchedStaff = isStaffSession
    ? staff.find(
        (s) =>
          (customerUser?.id && s.id === customerUser.id) ||
          (myPhoneKey && normalizePhoneKey(s.phone) === myPhoneKey)
      )
    : null;

  const matchedApp = isStaffSession
    ? staffApplications.find(
        (a) =>
          (customerUser?.applicationId && a.id === customerUser.applicationId) ||
          (customerUser?.id && a.id === customerUser.id) ||
          (myPhoneKey && normalizePhoneKey(a.phone) === myPhoneKey)
      )
    : null;

  const isApprovedStaff = Boolean(matchedStaff) || matchedApp?.status === 'approved';
  const activeRecord = matchedStaff || matchedApp;

  // Visitor Auth UI states
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
  const [isStaffRegisterOpen, setIsStaffRegisterOpen] = useState(false);
  const [isRecoveryOpen, setIsRecoveryOpen] = useState(false);
  const [staffLoginPhone, setStaffLoginPhone] = useState('');
  const [staffLoginPassword, setStaffLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [staffLoginError, setStaffLoginError] = useState('');
  const [statusCheckPhone, setStatusCheckPhone] = useState('');

  // Pending Reminder cooldown
  const [remindCooldown, setRemindCooldown] = useState(0);

  // Approved Pro Staff Workspace Tabs
  const [proTab, setProTab] = useState('jobs'); // 'jobs' | 'earnings' | 'profile'

  // Staff Profile Edit States (available in both Locked/Pending and Approved states)
  const [editName, setEditName] = useState('');
  const [editWorkArea, setEditWorkArea] = useState('kolatoli');
  const [editPayoutNumber, setEditPayoutNumber] = useState('');
  const [editExperience, setEditExperience] = useState('');
  const [editPhoto, setEditPhoto] = useState('');
  const [editNewPassword, setEditNewPassword] = useState('');
  const [editConfirmPassword, setEditConfirmPassword] = useState('');
  const [showEditPw, setShowEditPw] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (isStaffSession && (activeRecord || customerUser)) {
      setEditName(matchedStaff?.name || matchedApp?.fullName || customerUser?.name || '');
      setEditWorkArea(
        matchedStaff?.coverageArea ||
          matchedStaff?.assignedArea ||
          matchedApp?.workArea ||
          customerUser?.workArea ||
          'kolatoli'
      );
      setEditPayoutNumber(matchedStaff?.payoutNumber || matchedApp?.payoutNumber || customerUser?.phone || '');
      setEditExperience(matchedStaff?.experience || matchedApp?.experience || '');
      setEditPhoto(matchedStaff?.photo || matchedApp?.profilePhotoUrl || customerUser?.photoURL || '');
    }
  }, [isStaffSession, matchedStaff, matchedApp, activeRecord, customerUser]);

  // Register this phone as a Staff receiver for real-time Android pocket alerts
  useEffect(() => {
    const phone = matchedStaff?.phone || matchedApp?.phone || customerUser?.phone;
    if (isStaffSession && phone) {
      syncNativeDeviceRole('staff', normalizePhoneKey(phone) || phone);
    }
  }, [isStaffSession, matchedStaff?.phone, matchedApp?.phone, customerUser?.phone, normalizePhoneKey]);

  // Cooldown timer for Remind Admin button
  useEffect(() => {
    if (remindCooldown <= 0) return;
    const t = setTimeout(() => setRemindCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [remindCooldown]);

  const handleStaffPortalLogin = (e) => {
    e.preventDefault();
    setStaffLoginError('');
    if (!staffLoginPhone.trim()) {
      setStaffLoginError(lang === 'bn' ? 'দয়া করে আপনার মোবাইল নম্বর লিখুন।' : 'Please enter your phone number.');
      return;
    }
    const res = loginStaffMember(staffLoginPhone, staffLoginPassword);
    if (!res?.success) {
      setStaffLoginError(res?.error || (lang === 'bn' ? 'লগইন সম্পন্ন হয়নি।' : 'Login failed.'));
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 480, 0.7);
      setEditPhoto(compressed);
    } catch {
      addToast('ছবি প্রসেস করতে সমস্যা হয়েছে।', 'error');
    }
  };

  const handleSaveStaffProfile = (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSaved(false);
    if (!editName.trim()) {
      setProfileError(lang === 'bn' ? 'দয়া করে আপনার নাম লিখুন।' : 'Please enter your name.');
      return;
    }
    if (editNewPassword) {
      if (editNewPassword.length < 6) {
        setProfileError(lang === 'bn' ? 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' : 'Password must be at least 6 characters.');
        return;
      }
      if (editNewPassword !== editConfirmPassword) {
        setProfileError(lang === 'bn' ? 'পাসওয়ার্ড দুটো একরকম হয়নি।' : 'Passwords do not match.');
        return;
      }
    }
    const res = updateStaffProfileRealtime({
      staffId: matchedStaff?.id || null,
      applicationId: matchedApp?.id || null,
      name: editName.trim(),
      workArea: editWorkArea,
      payoutNumber: editPayoutNumber.trim(),
      experience: editExperience.trim(),
      photoURL: editPhoto,
      newPassword: editNewPassword,
    });
    if (!res?.success) {
      setProfileError(res?.error || 'আপডেট সম্পন্ন হয়নি।');
      return;
    }
    setEditNewPassword('');
    setEditConfirmPassword('');
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleRemindAdmin = () => {
    if (remindCooldown > 0) return;
    remindAdminForStaffApproval({
      id: matchedApp?.id || customerUser?.id,
      fullName: matchedApp?.fullName || customerUser?.name,
      phone: matchedApp?.phone || customerUser?.phone,
      trade: matchedApp?.trade || customerUser?.trade,
    });
    setRemindCooldown(60);
  };

  // Application status lookup strictly by entered phone number
  const cleanStatusPhone = normalizePhoneKey(statusCheckPhone);
  const checkedApplication =
    cleanStatusPhone.length >= 10
      ? staffApplications.find((a) => normalizePhoneKey(a.phone) === cleanStatusPhone)
      : null;

  // =========================================================================
  // VIEW 1: VISITOR / LOGGED-OUT STAFF AUTH & REGISTRATION HUB (NO FAKE IDs)
  // =========================================================================
  if (!isStaffSession || !activeRecord) {
    return (
      <div className="min-h-screen bg-slate-50 pb-24 pt-4 sm:pt-8 px-3.5 sm:px-6">
        <div className="max-w-3xl mx-auto space-y-5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-blue hover:text-brand-darkBlue"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'হোম পেজে ফিরুন' : 'Back to Home'}</span>
          </Link>

          {/* Hero Banner */}
          <div className="bg-gradient-to-br from-slate-950 via-[#062E5D] to-sky-900 rounded-3xl p-5 sm:p-8 text-white shadow-xl space-y-4 border border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 border border-orange-400/30">
                <Briefcase className="w-3.5 h-3.5" />
                {lang === 'bn' ? 'ওয়ান কল সার্ভিস — কর্মী ও রাইডার পোর্টাল' : 'One Call Service Partner Portal'}
              </span>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                ৭০% কমিশন • ২৪/৭ কাজ
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black leading-snug">
              {lang === 'bn'
                ? 'সার্ভিস কর্মী ও রাইডার পোর্টাল — লগইন বা নতুন আবেদন করুন'
                : "Partner Portal — Sign In or Join One Call Service"}
            </h1>
            <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
              {lang === 'bn'
                ? 'আপনি আগে রেজিস্ট্রেশন করে থাকলে নিজের মোবাইল ও পাসওয়ার্ড দিয়ে স্টাফ প্রোফাইলে লগইন করুন। আর নতুন কর্মী/রাইডার হতে চাইলে ৩ ধাপে রেজিস্ট্রেশন করুন।'
                : 'Already registered? Sign in with your mobile number & password to view approval status or start receiving jobs. New here? Register in 3 steps.'}
            </p>

            {/* Primary Dual Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setAuthTab('login')}
                className={`py-3.5 px-4 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md ${
                  authTab === 'login'
                    ? 'bg-white text-[#062E5D] ring-2 ring-sky-300'
                    : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                }`}
              >
                <Lock className="w-4 h-4 text-[#0B4F9E]" />
                <span>{lang === 'bn' ? 'স্টাফ লগইন (আগে রেজিস্টার্ড)' : 'Staff Login'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setIsStaffRegisterOpen(true);
                }}
                className="py-3.5 px-4 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition-all active:scale-[0.98]"
              >
                <Sparkles className="w-4 h-4" />
                <span>{lang === 'bn' ? 'নতুন কর্মী রেজিস্ট্রেশন (৩ ধাপ)' : 'New Staff Registration (3 Steps)'}</span>
              </button>
            </div>
          </div>

          {/* Auth Tab Toggle Card */}
          <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs">
            <button
              type="button"
              onClick={() => setAuthTab('login')}
              className={`flex-1 py-2.5 rounded-xl font-black text-xs transition-all ${
                authTab === 'login'
                  ? 'bg-[#062E5D] text-white shadow'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lang === 'bn' ? '🔐 স্টাফ আইডি লগইন' : 'Staff ID Login'}
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('register')}
              className={`flex-1 py-2.5 rounded-xl font-black text-xs transition-all ${
                authTab === 'register'
                  ? 'bg-orange-500 text-white shadow'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lang === 'bn' ? '📝 নতুন আবেদন ও স্ট্যাটাস চেক' : 'Register & Check Status'}
            </button>
          </div>

          {authTab === 'login' ? (
            /* Staff Login Form */
            <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-sky-50 text-[#0B4F9E] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-slate-900">
                    {lang === 'bn' ? 'আপনার স্টাফ অ্যাকাউন্টে লগইন করুন' : 'Sign In to Your Staff Profile'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {lang === 'bn'
                      ? 'রেজিস্ট্রেশনের সময় দেওয়া মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে প্রবেশ করুন (পেন্ডিং বা অনুমোদিত উভয় অ্যাকাউন্টে কাজ করবে)'
                      : 'Use the phone number & password you set during staff registration'}
                  </p>
                </div>
              </div>

              {staffLoginError && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{staffLoginError}</span>
                </div>
              )}

              <form onSubmit={handleStaffPortalLogin} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {lang === 'bn' ? 'স্টাফ মোবাইল নম্বর' : 'Staff Mobile Number'} <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="tel"
                        required
                        placeholder="018xxxxxxxx"
                        value={staffLoginPhone}
                        onChange={(e) => setStaffLoginPhone(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-slate-700">
                        {lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'} <span className="text-rose-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsRecoveryOpen(true)}
                        className="text-[11px] font-bold text-amber-700 hover:underline"
                      >
                        {lang === 'bn' ? 'আইডি / পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot ID / Password?'}
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type={showLoginPw ? 'text' : 'password'}
                        required
                        placeholder="••••••••"
                        value={staffLoginPassword}
                        onChange={(e) => setStaffLoginPassword(e.target.value)}
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPw((v) => !v)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                      >
                        {showLoginPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl bg-[#0B4F9E] hover:bg-[#062E5D] text-white font-black text-xs sm:text-sm shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <span>{lang === 'bn' ? 'স্টাফ প্রোফাইলে প্রবেশ করুন' : 'Log In to Staff Profile'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 font-medium">
                  {lang === 'bn' ? 'এখনো কর্মী অ্যাকাউন্ট করেননি?' : "Don't have a staff account yet?"}
                </span>
                <button
                  type="button"
                  onClick={() => setIsStaffRegisterOpen(true)}
                  className="font-black text-orange-600 hover:text-orange-700 hover:underline flex items-center gap-1"
                >
                  <span>{lang === 'bn' ? 'এখনই ৩ ধাপে রেজিস্ট্রেশন করুন →' : 'Register in 3 Steps →'}</span>
                </button>
              </div>
            </div>
          ) : (
            /* New Registration Benefits + Application Status Lookup */
            <div className="space-y-4">
              <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  {lang === 'bn' ? 'ওয়ান কল সার্ভিস টিমে কেন যুক্ত হবেন?' : 'Why Join One Call Service?'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                    <strong className="text-emerald-900 block font-black text-sm">৭০% কমিশন শেয়ার</strong>
                    <span className="text-emerald-800/80 text-[11px]">প্রতিটি কাজে সরাসরি ৭০% আয় বিকাশ/নগদ বা ক্যাশে</span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
                    <strong className="text-sky-900 block font-black text-sm">ভেরিফাইড স্টাফ ব্যাজ</strong>
                    <span className="text-sky-800/80 text-[11px]">NID যাচাইকৃত প্রফেশনাল আইডি ও কাস্টমার রেটিং</span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-orange-50 border border-orange-200">
                    <strong className="text-orange-900 block font-black text-sm">সরাসরি জব অ্যালার্ট</strong>
                    <span className="text-orange-800/80 text-[11px]">অ্যাডমিন অনুমোদনের পর পকেটে তাৎক্ষণিক অ্যালার্ট</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsStaffRegisterOpen(true)}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 transition-all"
                >
                  <span>{lang === 'bn' ? '৩ ধাপে কর্মী আবেদন ফরম পূরণ করুন' : 'Open 3-Step Staff Registration Form'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Application Status Lookup */}
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-3">
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <Search className="w-4 h-4 text-brand-blue" />
                  <span>{lang === 'bn' ? 'আবেদনের অবস্থা যাচাই করুন' : 'Check Application Status'}</span>
                </h3>
                <input
                  type="tel"
                  placeholder={lang === 'bn' ? 'আবেদন করার সময় দেওয়া মোবাইল নম্বর লিখুন...' : 'Enter application phone number...'}
                  value={statusCheckPhone}
                  onChange={(e) => setStatusCheckPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                />
                {cleanStatusPhone.length >= 10 && (
                  checkedApplication ? (
                    <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-xs flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <strong className="text-slate-900 block">{checkedApplication.fullName}</strong>
                        <span className="text-slate-600">{checkedApplication.trade}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-full font-bold text-[11px] ${
                            checkedApplication.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : checkedApplication.status === 'rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {checkedApplication.status === 'approved'
                            ? '✓ অনুমোদিত'
                            : checkedApplication.status === 'rejected'
                            ? 'বাতিল হয়েছে'
                            : '⏳ অ্যাডমিন অনুমোদনের অপেক্ষায়'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setStaffLoginPhone(checkedApplication.phone || statusCheckPhone);
                            setAuthTab('login');
                          }}
                          className="px-3 py-1 rounded-lg bg-[#062E5D] text-white font-bold text-[11px]"
                        >
                          লগইন করুন
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      {lang === 'bn' ? 'এই নম্বরে কোনো আবেদন পাওয়া যায়নি।' : 'No application found for this number.'}
                    </p>
                  )
                )}
              </div>
            </div>
          )}
        </div>

        <StaffRegistrationModal
          isOpen={isStaffRegisterOpen}
          onClose={() => setIsStaffRegisterOpen(false)}
        />
        <AccountRecoveryModal
          isOpen={isRecoveryOpen}
          onClose={() => setIsRecoveryOpen(false)}
          initialRole="staff"
          defaultStaffPhone={staffLoginPhone}
          onStaffRecovered={(recoveredPhone) => setStaffLoginPhone(recoveredPhone)}
        />
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: LOGGED IN — PENDING APPROVAL (FEATURES LOCKED + REMIND ADMIN)
  // =========================================================================
  if (!isApprovedStaff) {
    const pendingName = matchedApp?.fullName || customerUser?.name || 'নতুন কর্মী';
    const pendingPhone = matchedApp?.phone || customerUser?.phone || '';
    const pendingPhoto = editPhoto || matchedApp?.profilePhotoUrl || customerUser?.photoURL || '';
    const pendingTrade = matchedApp?.trade || customerUser?.trade || 'সার্ভিস কর্মী';

    return (
      <div className="min-h-screen bg-slate-950/5 pb-24 pt-4 sm:pt-8 px-3.5 sm:px-6">
        <div className="max-w-3xl mx-auto space-y-5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-blue hover:text-brand-darkBlue"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'হোমে ফিরুন' : 'Back to Home'}</span>
          </Link>

          {/* Pending Staff Header Card */}
          <div className="bg-gradient-to-br from-slate-900 via-[#062E5D] to-slate-900 rounded-3xl p-5 sm:p-7 text-white shadow-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {pendingPhoto ? (
                <img
                  src={pendingPhoto}
                  alt={pendingName}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400/70 shadow-md shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-slate-950 font-black text-2xl flex items-center justify-center shadow-md shrink-0">
                  {pendingName.charAt(0)}
                </div>
              )}
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40">
                  <Lock className="w-3 h-3" />
                  অ্যাডমিন অনুমোদনের অপেক্ষায় (Pending Approval)
                </span>
                <h1 className="text-xl sm:text-2xl font-black mt-1">{pendingName}</h1>
                <p className="text-xs text-sky-200">
                  {pendingTrade} • 📞 {pendingPhone}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={logoutCustomer}
              className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-rose-500/25 border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-300" />
              <span>{lang === 'bn' ? 'লগআউট' : 'Logout'}</span>
            </button>
          </div>

          {/* Lock Notice + Remind Admin CTA */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-3xl p-5 sm:p-6 border-2 border-amber-300 shadow-sm space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  আপনার স্টাফ ড্যাশবোর্ডের ফিচারগুলো এখনো লক করা আছে
                </h2>
                <p className="text-xs text-slate-700 leading-relaxed">
                  নিরাপত্তার স্বার্থে অ্যাডমিন আপনার NID ও আবেদন যাচাই করে অনুমোদন না করা পর্যন্ত কাজের তালিকা, ওপেন জব ক্লেইম, এবং কমিশন ওয়ালেট লক থাকবে। অনুমোদন করার সাথে সাথেই রিয়েল-টাইমে সব ফিচার খুলে যাবে!
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRemindAdmin}
              disabled={remindCooldown > 0}
              className={`w-full py-3.5 px-5 rounded-2xl font-black text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition-all ${
                remindCooldown > 0
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 cursor-not-allowed'
                  : 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white active:scale-[0.98]'
              }`}
            >
              <BellRing className="w-4 h-4" />
              <span>
                {remindCooldown > 0
                  ? `✓ অ্যাডমিনকে রিমাইন্ডার পাঠানো হয়েছে (${remindCooldown} সেকেন্ড)`
                  : '🔔 অ্যাডমিনকে অনুমোদনের জন্য মনে করিয়ে দিন (Remind Admin)'}
              </span>
            </button>
          </div>

          {/* Locked Features Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 opacity-80">
            {[
              { title: 'অনলাইন / ডিউটি স্ট্যাটাস সুইচ', desc: 'কাজের জন্য অ্যাক্টিভ বা বিরতি নিয়ন্ত্রণ' },
              { title: 'রিয়েল-টাইম জব অ্যালার্ট ও অর্ডার ক্লেইম', desc: 'এলাকার নতুন অর্ডার দেখা ও কাজ নেওয়া' },
              { title: 'গ্রাহকের ঠিকানা ও লাইভ কল সাপোর্ট', desc: 'অর্ডার গ্রহণ করে কাজ শুরু ও সম্পন্ন করা' },
              { title: '৭০% কমিশন ওয়ালেট ও আয় হিস্ট্রি', desc: 'সম্পন্ন প্রতিটি কাজের আয় ও পেমেন্ট হিসাব' },
            ].map((feat, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between gap-3"
              >
                <div>
                  <h4 className="text-xs font-black text-slate-800">{feat.title}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">{feat.desc}</p>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-500 font-bold text-[10px] flex items-center gap-1 shrink-0">
                  <Lock className="w-3 h-3" /> লকড
                </span>
              </div>
            ))}
          </div>

          {/* Real-time Profile Edit (Allowed even while pending approval!) */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <Settings className="w-4 h-4 text-brand-blue" />
              <div>
                <h3 className="text-sm font-black text-slate-900">আপনার তথ্য ও পাসওয়ার্ড আপডেট করুন (রিয়েল-টাইম)</h3>
                <p className="text-[11px] text-slate-500">অনুমোদনের অপেক্ষায় থাকাকালীনও ছবি, নাম ও পাসওয়ার্ড পরিবর্তন করতে পারবেন</p>
              </div>
            </div>

            {profileError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {profileError}
              </div>
            )}
            {profileSaved && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                ✓ প্রোফাইল তথ্য রিয়েল-টাইমে সেভ হয়েছে!
              </div>
            )}

            <form onSubmit={handleSaveStaffProfile} className="space-y-3.5 text-xs">
              <div className="flex items-center gap-3">
                {editPhoto ? (
                  <img src={editPhoto} alt="Preview" className="w-14 h-14 rounded-2xl object-cover border border-slate-200" />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                    <User className="w-6 h-6" />
                  </div>
                )}
                <label className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer inline-flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5 text-brand-blue" />
                  <span>প্রোফাইল ছবি পরিবর্তন</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">পূর্ণ নাম</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">নতুন পাসওয়ার্ড (ঐচ্ছিক)</label>
                  <div className="relative">
                    <input
                      type={showEditPw ? 'text' : 'password'}
                      placeholder="পরিবর্তন করতে লিখুন (৬+ অক্ষর)"
                      value={editNewPassword}
                      onChange={(e) => setEditNewPassword(e.target.value)}
                      className="w-full pl-3.5 pr-9 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                    />
                    <button
                      type="button"
                      onClick={() => setShowEditPw((v) => !v)}
                      className="absolute right-2.5 top-2.5 text-slate-400"
                    >
                      {showEditPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {editNewPassword && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">নতুন পাসওয়ার্ড নিশ্চিত করুন</label>
                  <input
                    type={showEditPw ? 'text' : 'password'}
                    placeholder="আবার লিখুন"
                    value={editConfirmPassword}
                    onChange={(e) => setEditConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                  />
                </div>
              )}

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white font-bold inline-flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>তথ্য সেভ করুন</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 3: ADMIN APPROVED -> FULL PRO STAFF WORKSPACE (DISTINCT PRO UI)
  // =========================================================================
  const currentStaff = matchedStaff || {
    id: matchedApp.id,
    name: matchedApp.fullName,
    phone: matchedApp.phone,
    trade: matchedApp.trade,
    roleBn: matchedApp.trade,
    assignedArea: matchedApp.workArea,
    coverageArea: matchedApp.workArea,
    photo: matchedApp.profilePhotoUrl,
    experience: matchedApp.experience,
    payoutNumber: matchedApp.payoutNumber,
    status: 'available',
    rating: 5.0,
  };

  const myJobs = bookings.filter((b) => b.assignedStaffId === currentStaff.id);
  const pendingApprovalJobs = bookings.filter(
    (b) => b.pendingStaffId === currentStaff.id && b.staffApprovalStatus === 'pending_admin' && b.status === 'pending'
  );
  const activeJobs = myJobs.filter((b) => b.status === 'assigned' || b.status === 'in_progress');
  const completedJobs = myJobs.filter((b) => b.status === 'completed');
  const newJobAlerts = myJobs.filter((b) => b.status === 'assigned');
  const availableUnassignedJobs = bookings.filter((b) => !b.assignedStaffId && b.status === 'pending');
  const computedCompletedEarned = completedJobs.reduce((sum, b) => sum + computeBookingSplit(b).staffAmount, 0);
  const totalEarned = Math.max(Number(currentStaff.totalEarnings || 0), computedCompletedEarned);
  const codDueToAdmin = completedJobs
    .filter((b) => (b.paymentMethod || 'cod') === 'cod' && !b.cashCollected && !b.cashCollectLocked)
    .reduce((sum, b) => {
      const sp = computeBookingSplit(b);
      return sum + sp.adminAmount + sp.vatAmount;
    }, 0);
  const totalCompletedCount = Math.max(Number(currentStaff.completedJobs || 0), completedJobs.length);
  const isAvailable = currentStaff.status !== 'busy' && currentStaff.status !== 'offduty';

  const handleStatusChange = (bookingId, nextStatus) => {
    const job = bookings.find((b) => b.id === bookingId);
    if (!job || job.status === 'completed' || job.isStatusLocked) {
      addToast('এই কাজটি ইতিমধ্যেই সম্পন্ন ও লক করা হয়েছে — স্ট্যাটাস পরিবর্তন করা যাবে না।', 'warning');
      return;
    }
    const ok = updateBookingStatus(bookingId, nextStatus, {
      paymentStatus: nextStatus === 'completed' ? 'paid' : job.paymentStatus || 'unpaid',
    });
    if (!ok) return;

    if (nextStatus === 'in_progress') {
      sendNotification({
        targetRole: 'admin',
        bookingId,
        route: '/ocs-hq-portal-2026',
        title: `✅ স্টাফ কাজ গ্রহণ ও শুরু করেছেন (#${bookingId})`,
        message: `${currentStaff.name} (${currentStaff.phone}) "${job?.serviceName || 'সার্ভিস'}" অর্ডারটি গ্রহণ করে কাজ শুরু করেছেন।`,
        type: 'staff_alert',
        silent: true,
      });
      if (job?.customerPhone) {
        const jobRoleLabels = getServiceRoleLabels(job, lang, services);
        sendNotification({
          targetRole: 'user',
          targetPhone: job.customerPhone,
          bookingId,
          title: `${jobRoleLabels.dispatchEmoji} ${jobRoleLabels.workerBn} রওনা দিয়েছেন (#${bookingId})`,
          message: `${currentStaff.name} আপনার অর্ডারটি কনফার্ম করেছেন এবং শীঘ্রই পৌঁছে যাবেন!`,
          type: 'order',
          silent: true,
        });
      }
      addToast('কাজটি গ্রহণ ও শুরু করা হয়েছে! এখন পূর্বের অবস্থায় ফেরানো যাবে না।', 'success');
    }

    if (nextStatus === 'completed') {
      const splitInfo = computeBookingSplit(job);
      const earnedShare = splitInfo.staffAmount;
      sendNotification({
        targetRole: 'admin',
        bookingId,
        route: '/ocs-hq-portal-2026',
        title: `🔒 কাজ সম্পন্ন ও সাবমিট হয়েছে (#${bookingId})`,
        message: `${currentStaff.name} কাজটি সম্পন্ন করে সাবমিট করেছেন (মোট বিল ৳${job.total || 0}, স্টাফ আয় ৳${earnedShare})। স্ট্যাটাস স্থায়ীভাবে লক করা হয়েছে।`,
        type: 'staff_alert',
      });
      addToast(`সাবমিট সম্পন্ন! ৳${earnedShare} আপনার ড্যাশবোর্ড আয়ে যুক্ত হয়েছে এবং কাজটি লক করা হয়েছে।`, 'success');
      try {
        confetti({ particleCount: 55, spread: 65, origin: { y: 0.7 } });
      } catch {}
    }
  };

  const handleClaimJob = (bookingId) => {
    requestStaffClaim(bookingId, currentStaff.id);
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-24 pt-3 sm:pt-6 px-3 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-blue hover:text-brand-darkBlue"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{lang === 'bn' ? 'হোমে ফিরুন' : 'Back to Home'}</span>
          </Link>
          <span className="inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
            <Unlock className="w-3 h-3" /> প্রো স্টাফ অ্যাকাউন্ট আনলকড
          </span>
        </div>

        {/* DISTINCT PRO STAFF COMMAND HEADER */}
        <div className="bg-gradient-to-br from-slate-950 via-[#062E5D] to-slate-900 rounded-3xl p-5 sm:p-7 text-white shadow-2xl border border-sky-400/20 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {currentStaff.photo ? (
                <img
                  src={currentStaff.photo}
                  alt={currentStaff.name}
                  className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl object-cover border-2 border-emerald-400 shadow-lg shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white font-black text-2xl flex items-center justify-center shadow-lg border-2 border-white/25 shrink-0">
                  {currentStaff.name?.charAt(0) || 'S'}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> ভেরিফাইড প্রো স্টাফ
                  </span>
                  <span className="text-[10px] font-mono text-sky-300 bg-white/10 px-2 py-0.5 rounded-full">
                    ID: {currentStaff.id}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black mt-1 truncate">{currentStaff.name}</h1>
                <p className="text-xs text-sky-200 truncate">
                  {currentStaff.roleBn || currentStaff.trade || currentStaff.role} • 📍{' '}
                  {getAreaName(currentStaff.coverageArea || currentStaff.assignedArea || 'kolatoli')}
                </p>
                <p className="text-[11px] text-amber-300 mt-0.5">
                  💼 {currentStaff.experience || 'প্রফেশনাল'} • ★ {currentStaff.rating || 5.0} রেটিং • 📞 {currentStaff.phone}
                </p>
              </div>
            </div>

            {/* Live Availability Switch + Bell + Logout */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {matchedStaff && (
                <button
                  type="button"
                  onClick={() => toggleStaffStatus(currentStaff.id)}
                  className={`px-3.5 py-2.5 rounded-2xl font-black text-xs flex items-center gap-2 transition-all border shadow ${
                    isAvailable
                      ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-400/40'
                      : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-400/40'
                  }`}
                >
                  <Radio className={`w-3.5 h-3.5 ${isAvailable ? 'animate-pulse text-emerald-400' : 'text-amber-400'}`} />
                  <span>{isAvailable ? 'অনলাইন (কাজের জন্য প্রস্তুত)' : 'ব্যস্ত / বিরতি'}</span>
                </button>
              )}

              <NotificationBell
                role="staff"
                targetPhone={currentStaff.phone}
                buttonClassName="px-3 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-xs shrink-0"
                iconClassName="w-4 h-4 text-amber-300"
                label={lang === 'bn' ? 'অ্যালার্ট' : 'Alerts'}
              />

              <button
                type="button"
                onClick={logoutCustomer}
                className="px-3.5 py-2.5 rounded-2xl bg-white/10 hover:bg-rose-500/30 border border-white/15 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-300" />
                <span>{lang === 'bn' ? 'লগআউট' : 'Logout'}</span>
              </button>
            </div>
          </div>

          {/* Pro KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-white/10">
            <div className="bg-white/10 rounded-2xl p-3 text-center border border-white/10">
              <span className="text-[10px] text-sky-200 block">চলমান কাজ</span>
              <strong className="text-xl font-black text-white">{activeJobs.length}</strong>
            </div>
            <div className="bg-white/10 rounded-2xl p-3 text-center border border-white/10">
              <span className="text-[10px] text-sky-200 block">সম্পন্ন কাজ</span>
              <strong className="text-xl font-black text-emerald-300">{totalCompletedCount}</strong>
            </div>
            <div className="bg-white/10 rounded-2xl p-3 text-center border border-white/10">
              <span className="text-[10px] text-sky-200 block">কমিশন আয় (সার্ভিস ভিত্তিক)</span>
              <strong className="text-xl font-black text-amber-300">৳{Math.round(totalEarned)}</strong>
            </div>
            <div className="bg-white/10 rounded-2xl p-3 text-center border border-white/10">
              <span className="text-[10px] text-sky-200 block">ওপেন জব পুল</span>
              <strong className="text-xl font-black text-sky-300">{availableUnassignedJobs.length}</strong>
            </div>
          </div>
        </div>

        {/* Pro Staff Workspace Tabs */}
        <div className="grid grid-cols-3 gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs">
          <button
            type="button"
            onClick={() => setProTab('jobs')}
            className={`py-2.5 px-2 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all ${
              proTab === 'jobs' ? 'bg-[#062E5D] text-white shadow' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>কাজ ({activeJobs.length + availableUnassignedJobs.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setProTab('earnings')}
            className={`py-2.5 px-2 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all ${
              proTab === 'earnings' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>আয় ও হিস্ট্রি</span>
          </button>

          <button
            type="button"
            onClick={() => setProTab('profile')}
            className={`py-2.5 px-2 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all ${
              proTab === 'profile' ? 'bg-orange-500 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>প্রোফাইল এডিট</span>
          </button>
        </div>

        {/* TAB 1: JOBS & OPEN POOL */}
        {proTab === 'jobs' && (
          <div className="space-y-5 animate-fade-in">
            {newJobAlerts.length > 0 && (
              <div className="p-5 rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 shadow-xl space-y-3 border-2 border-amber-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-slate-950 text-amber-400 flex items-center justify-center font-black text-sm shadow">
                      🔔
                    </span>
                    <h3 className="font-black text-base">নতুন কাজের অ্যালার্ট! আপনার এলাকায় কাজ এসেছে।</h3>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-slate-950 text-white font-bold text-xs shadow">
                    {newJobAlerts.length} টি নতুন
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {newJobAlerts.map((alertJob) => (
                    <div key={alertJob.id} className="bg-white p-4 rounded-2xl text-slate-900 space-y-2 shadow-sm">
                      <div className="flex items-center justify-between">
                        <strong className="font-black text-brand-blue font-mono">#{alertJob.id}</strong>
                        <span className="font-bold text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                          বিল: ৳{alertJob.total}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-slate-900">{alertJob.serviceName}</h4>
                      <p className="text-xs text-slate-600">
                        👤 গ্রাহক: <strong>{alertJob.customerName}</strong>
                      </p>
                      <p className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg inline-block">
                        🔒 কাজ গ্রহণ করলে গ্রাহকের ফোন নম্বর ও কল বাটন দেখাবে
                      </p>
                      <p className="text-xs text-slate-600 flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                        <span>ঠিকানা: <strong>{alertJob.customerAddress}</strong></span>
                      </p>
                      {(alertJob.locationUrl || (alertJob.customerLat && alertJob.customerLng)) && (
                        <a
                          href={alertJob.locationUrl || `https://www.google.com/maps?q=${alertJob.customerLat},${alertJob.customerLng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-brand-blue border border-sky-200 text-[11px] font-bold transition-colors"
                        >
                          <MapPin className="w-3 h-3 text-rose-500" />
                          <span>Google Maps-এ কাস্টমার লোকেশন দেখুন</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      <div className="pt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(alertJob.id, 'in_progress')}
                          className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow flex items-center justify-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>✓ গ্রহণ ও শুরু করুন</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Active Assigned Tasks */}
            <div className="space-y-3">
              <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-brand-blue" />
                <span>আমার চলমান ও নির্ধারিত কাজ ({activeJobs.length})</span>
              </h2>

              {activeJobs.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 space-y-2">
                  <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
                  <h3 className="font-bold text-slate-800 text-sm">বর্তমানে কোনো চলমান কাজ নেই</h3>
                  <p className="text-xs text-slate-500">
                    নতুন অর্ডার অ্যাসাইন হলে এখানে দেখতে পাবেন অথবা নিচের ওপেন জব থেকে আবেদন করুন।
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeJobs.map((job) => {
                    const isAcceptedByStaff = job.status === 'in_progress' || job.status === 'completed';
                    const displayNotes = job.notes
                      ? isAcceptedByStaff
                        ? job.notes
                        : String(job.notes).replace(/(?:\+?88)?01\d{9}/g, '01XXX-XXXXXX')
                      : '';
                    return (
                    <div key={job.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-brand-blue font-mono">#{job.id}</span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                job.status === 'in_progress'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-sky-100 text-sky-800'
                              }`}
                            >
                              {job.status === 'in_progress' ? 'চলমান / পথে' : 'নতুন নির্ধারিত'}
                            </span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-base mt-1">{job.serviceName}</h4>
                        </div>
                        <div className="text-left sm:text-right">
                          {(() => {
                            const jSplit = computeBookingSplit(job);
                            return (
                              <>
                                <span className="text-[11px] text-slate-400 block">আপনার {jSplit.staffPct}% আয় / মোট বিল</span>
                                <span className="text-base font-black text-emerald-600">
                                  ৳{jSplit.staffAmount}
                                </span>{' '}
                                <span className="text-xs text-slate-500">(মোট ৳{job.total})</span>
                              </>
                            );
                          })()}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <div>
                          <span className="text-slate-400 block">গ্রাহকের নাম:</span>
                          <span className="font-bold text-slate-800">{job.customerName}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">মোবাইল নম্বর:</span>
                          {isAcceptedByStaff ? (
                            <a href={`tel:${job.customerPhone}`} className="font-bold text-brand-blue hover:underline font-mono">
                              {job.customerPhone}
                            </a>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-[11px]">
                              🔒 কাজ গ্রহণের পর দেখাবে
                            </span>
                          )}
                        </div>
                        {job.pickupAddress && (
                          <div className="sm:col-span-2 bg-indigo-50/70 p-2.5 rounded-xl border border-indigo-200/80">
                            <span className="text-indigo-700 font-bold block text-[11px]">📍 পিকআপ / কোথা থেকে (From):</span>
                            <span className="font-semibold text-slate-900">{job.pickupAddress}</span>
                            {job.pickupLandmark && <span className="text-[11px] text-slate-500 block">ল্যান্ডমার্ক: {job.pickupLandmark}</span>}
                          </div>
                        )}
                        <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <span className="text-slate-400 block">{job.pickupAddress ? '📍 গন্তব্য / কোথায় যাবেন (To):' : 'সম্পূর্ণ ঠিকানা:'}</span>
                            <span className="font-semibold text-slate-800">{job.customerAddress}</span>
                            {job.deliveryLandmark && <span className="text-[11px] text-slate-500 block">ল্যান্ডমার্ক: {job.deliveryLandmark}</span>}
                          </div>
                          {(job.locationUrl || (job.customerLat && job.customerLng)) && (
                            <a
                              href={job.locationUrl || `https://www.google.com/maps?q=${job.customerLat},${job.customerLng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-brand-blue border border-sky-200 font-bold text-xs shrink-0 self-start sm:self-center"
                            >
                              <MapPin className="w-3.5 h-3.5 text-rose-500" />
                              <span>ম্যাপে দেখুন</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                        {displayNotes && (
                          <div className="sm:col-span-2 text-slate-600 bg-white p-2.5 rounded-xl border border-slate-200">
                            <strong>নোট:</strong> {displayNotes}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        {isAcceptedByStaff ? (
                          <a
                            href={`tel:${job.customerPhone}`}
                            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5"
                          >
                            <Phone className="w-3.5 h-3.5 text-brand-blue" />
                            <span>গ্রাহককে কল দিন</span>
                          </a>
                        ) : (
                          <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
                            🔒 গ্রহণ করলে কল অপশন চালু হবে
                          </span>
                        )}
                        <div className="flex items-center gap-2">
                          {job.status === 'assigned' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(job.id, 'in_progress')}
                              className="px-5 py-2 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white text-xs font-bold shadow flex items-center gap-1"
                            >
                              <span>✓ কাজ গ্রহণ করে শুরু করুন</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {job.status === 'in_progress' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(job.id, 'completed')}
                              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md shadow-emerald-600/20 flex items-center gap-1.5"
                            >
                              <CheckCircle className="w-4 h-4" />
                              <span>✓ কাজ সম্পন্ন হয়েছে — সাবমিট করুন</span>
                            </button>
                          )}
                          {job.status === 'completed' && (
                            <span className="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-black inline-flex items-center gap-1.5">
                              <span>🔒 কাজ সম্পন্ন ও লকড</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );})}
                </div>
              )}
            </div>

            {/* Pending Admin Job Approvals */}
            {pendingApprovalJobs.length > 0 && (
              <div className="bg-amber-50 border border-amber-300 rounded-3xl p-4 sm:p-5 space-y-3">
                <h3 className="font-black text-sm text-amber-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>অ্যাডমিন অনুমোদনের অপেক্ষায় থাকা কাজ ({pendingApprovalJobs.length})</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {pendingApprovalJobs.map((pj) => (
                    <div key={pj.id} className="bg-white p-3.5 rounded-2xl border border-amber-200 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <span className="font-mono font-black text-brand-blue">#{pj.id}</span>
                        <p className="font-bold text-slate-900 truncate">{pj.serviceName}</p>
                        <span className="text-[11px] text-slate-500">{pj.customerAddress || pj.area}</span>
                      </div>
                      <span className="font-black text-slate-900 shrink-0">৳{pj.total}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Open Unassigned Jobs Pool */}
            {availableUnassignedJobs.length > 0 && (
              <div className="space-y-3 pt-2">
                <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>খোলা কাজসমূহ — আবেদন করুন ({availableUnassignedJobs.length})</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {availableUnassignedJobs.map((openJob) => {
                    const alreadyRequestedByMe =
                      openJob.pendingStaffId === currentStaff.id && openJob.staffApprovalStatus === 'pending_admin';
                    const claimedByAnother =
                      openJob.pendingStaffId && openJob.pendingStaffId !== currentStaff.id && openJob.staffApprovalStatus === 'pending_admin';
                    return (
                      <div key={openJob.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-brand-blue font-mono">#{openJob.id}</span>
                          <span className="text-sm font-black text-emerald-700">৳{openJob.total}</span>
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{openJob.serviceName}</h4>
                          <p className="text-xs text-slate-500 mt-0.5">📍 {getAreaName(openJob.area) || openJob.area}</p>
                        </div>
                        <button
                          type="button"
                          disabled={alreadyRequestedByMe || claimedByAnother}
                          onClick={() => handleClaimJob(openJob.id)}
                          className={`w-full py-2.5 rounded-xl text-xs font-bold shadow transition-colors flex items-center justify-center gap-1.5 ${
                            alreadyRequestedByMe
                              ? 'bg-amber-100 text-amber-900 cursor-not-allowed'
                              : claimedByAnother
                              ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                              : 'bg-slate-900 hover:bg-brand-blue text-white'
                          }`}
                        >
                          <span>
                            {alreadyRequestedByMe
                              ? '⏳ অ্যাডমিন অনুমোদনের অপেক্ষায়'
                              : claimedByAnother
                              ? 'অন্য কর্মী আবেদন করেছেন'
                              : 'কাজের জন্য আবেদন করুন'}
                          </span>
                          {!alreadyRequestedByMe && !claimedByAnother && <ArrowRight className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: EARNINGS & COMPLETED HISTORY */}
        {proTab === 'earnings' && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-3xl p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-white/20">
                  সার্ভিস অনুযায়ী স্টাফ কমিশন ওয়ালেট
                </span>
                <h3 className="text-3xl font-black mt-2">৳{Math.round(totalEarned)}</h3>
                <p className="text-xs text-emerald-100 mt-1">
                  পেআউট নম্বর: <strong>{currentStaff.payoutNumber || currentStaff.phone}</strong> • সম্পন্ন কাজ: {totalCompletedCount}টি
                </p>
              </div>
              <div className="bg-white/15 rounded-2xl p-3.5 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <Award className="w-4 h-4 text-amber-300" />
                  <span>গড় রেটিং: ★ {currentStaff.rating || 5.0} ({currentStaff.ratingCount || 0} রিভিউ)</span>
                </div>
                <p className="text-[11px] text-emerald-100">১০০% NID ভেরিফাইড পার্টনার</p>
                <p className={`text-[11px] font-black px-2 py-0.5 rounded-lg inline-block ${codDueToAdmin > 0 ? 'bg-amber-400/30 text-amber-100' : 'bg-white/15 text-emerald-100'}`}>
                  {codDueToAdmin > 0 ? `⏳ অ্যাডমিনকে ক্যাশ জমা বাকি (Due): ৳${codDueToAdmin}` : '✓ সব COD ক্যাশ জমা সম্পন্ন'}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-3">
              <h3 className="font-black text-sm text-slate-900">সম্পন্ন কাজের ও আয়ের তালিকা ({completedJobs.length})</h3>
              {completedJobs.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  এখনো কোনো কাজ সম্পন্ন হয়নি। প্রথম কাজ সম্পন্ন হলেই সার্ভিস রেট অনুযায়ী আপনার আয় এখানে যুক্ত হবে।
                </p>
              ) : (
                <div className="space-y-2.5">
                  {completedJobs.map((cj) => {
                    const cjSplit = computeBookingSplit(cj);
                    const isCodJob = (cj.paymentMethod || 'cod') === 'cod';
                    const adminOwedAmt = cjSplit.adminAmount + cjSplit.vatAmount;
                    const isCashDone = Boolean(cj.cashCollected || cj.cashCollectLocked);
                    return (
                      <div key={cj.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <span className="font-mono font-black text-brand-blue">#{cj.id}</span>
                          <h4 className="font-bold text-slate-900 truncate">{cj.serviceName}</h4>
                          <span className="text-[11px] text-slate-500 block">
                            {cj.date} • {cj.customerName} • {isCodJob ? 'ক্যাশ (COD)' : 'অনলাইন পেমেন্ট'}
                          </span>
                          {isCodJob && (() => {
                            const methodTag =
                              cj.cashCollectMethod === 'bkash'
                                ? 'বিকাশ'
                                : cj.cashCollectMethod === 'nagad'
                                ? 'নগদ'
                                : 'ক্যাশ';
                            return (
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                <span className={`inline-block text-[10px] font-black px-2 py-0.5 rounded-full border ${isCashDone ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-amber-100 text-amber-800 border-amber-200'}`}>
                                  {isCashDone ? `🔒 অ্যাডমিন ৳${adminOwedAmt} জমা সম্পন্ন (${methodTag}) ✓` : `⏳ অ্যাডমিন প্রাপ্য ৳${adminOwedAmt} বাকি (Due)`}
                                </span>
                                {isCashDone && cj.cashCollectNote && (
                                  <span className="text-[10px] text-slate-500 font-semibold">
                                    • {cj.cashCollectNote}
                                  </span>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                        <div className="text-right shrink-0">
                          <strong className="text-sm font-black text-emerald-600 block">
                            +৳{cjSplit.staffAmount} ({cjSplit.staffPct}%)
                          </strong>
                          <span className="text-[10px] text-slate-400">মোট বিল ৳{cj.total}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: REAL-TIME STAFF PROFILE & PASSWORD EDIT */}
        {proTab === 'profile' && (
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs space-y-5 animate-fade-in">
            <div>
              <h3 className="font-black text-slate-900 text-base">স্টাফ প্রোফাইল ও নিরাপত্তা সেটিংস (রিয়েল-টাইম)</h3>
              <p className="text-xs text-slate-500">
                আপনার প্রোফাইল ছবি, নাম, কাজের এলাকা, পেমেন্ট নম্বর ও পাসওয়ার্ড সরাসরি আপডেট করুন।
              </p>
            </div>

            {profileError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {profileError}
              </div>
            )}
            {profileSaved && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                ✓ প্রোফাইলের সব পরিবর্তন রিয়েল-টাইমে সেভ হয়েছে!
              </div>
            )}

            <form onSubmit={handleSaveStaffProfile} className="space-y-4 text-xs">
              <div className="flex items-center gap-4">
                {editPhoto ? (
                  <img src={editPhoto} alt={editName} className="w-16 h-16 rounded-2xl object-cover border-2 border-brand-blue shadow-sm" />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                    <User className="w-7 h-7" />
                  </div>
                )}
                <label className="px-4 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-brand-blue font-bold cursor-pointer inline-flex items-center gap-2 border border-sky-200">
                  <Camera className="w-4 h-4" />
                  <span>প্রোফাইল ছবি পরিবর্তন করুন</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">আপনার পূর্ণ নাম *</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">কাজের এলাকা (Zone)</label>
                  <select
                    value={editWorkArea}
                    onChange={(e) => setEditWorkArea(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                  >
                    {dhakaAreas.map((a) => (
                      <option key={a.id} value={a.id}>
                        {getAreaName(a)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">পেআউট বিকাশ / নগদ নম্বর</label>
                  <input
                    type="tel"
                    value={editPayoutNumber}
                    onChange={(e) => setEditPayoutNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">কাজের অভিজ্ঞতা</label>
                  <input
                    type="text"
                    value={editExperience}
                    onChange={(e) => setEditExperience(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">নতুন পাসওয়ার্ড (পরিবর্তন করতে চাইলে)</label>
                  <div className="relative">
                    <input
                      type={showEditPw ? 'text' : 'password'}
                      placeholder="কমপক্ষে ৬ অক্ষর"
                      value={editNewPassword}
                      onChange={(e) => setEditNewPassword(e.target.value)}
                      className="w-full pl-3.5 pr-9 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                    />
                    <button
                      type="button"
                      onClick={() => setShowEditPw((v) => !v)}
                      className="absolute right-2.5 top-2.5 text-slate-400"
                    >
                      {showEditPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">পাসওয়ার্ড নিশ্চিত করুন</label>
                  <input
                    type={showEditPw ? 'text' : 'password'}
                    placeholder="আবার লিখুন"
                    value={editConfirmPassword}
                    onChange={(e) => setEditConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white font-black text-xs shadow-md inline-flex items-center gap-2 transition-all active:scale-95"
              >
                <Save className="w-4 h-4" />
                <span>পরিবর্তন সংরক্ষণ করুন (রিয়েল-টাইম)</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
