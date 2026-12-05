import React, { useState, useEffect } from 'react';
import { useService } from '../context/ServiceContext';
import { useModalScrollLock } from '../utils/useModalScrollLock';
import {
  X,
  Lock,
  Mail,
  Phone,
  Briefcase,
  User,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Search,
  Eye,
  EyeOff,
  PhoneCall,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

/**
 * Unified Account ID & Password Recovery Modal for both Normal Customers & Service Staff.
 */
export default function AccountRecoveryModal({
  isOpen,
  onClose,
  initialRole = 'customer', // 'customer' | 'staff'
  defaultEmail = '',
  defaultStaffPhone = '',
  onStaffRecovered = null,
}) {
  const {
    lang,
    brandInfo,
    sendResetPassword,
    findCustomerEmailByPhone,
    getAuthErrorMessage,
    verifyStaffRecovery,
    resetStaffPasswordRealtime,
    addToast,
  } = useService();
  const isBn = lang === 'bn';

  useModalScrollLock(isOpen);

  const [roleTab, setRoleTab] = useState(initialRole);
  const [customerMode, setCustomerMode] = useState('email'); // 'email' | 'find_id'
  const [staffMode, setStaffMode] = useState('reset_pw'); // 'reset_pw' | 'find_id'

  // Customer states
  const [emailInput, setEmailInput] = useState(defaultEmail || '');
  const [customerPhoneInput, setCustomerPhoneInput] = useState('');
  const [foundCustomerInfo, setFoundCustomerInfo] = useState(null);
  const [customerSent, setCustomerSent] = useState(false);

  // Staff states
  const [staffPhoneInput, setStaffPhoneInput] = useState(defaultStaffPhone || '');
  const [staffVerifyInput, setStaffVerifyInput] = useState('');
  const [verifiedStaffInfo, setVerifiedStaffInfo] = useState(null);
  const [newStaffPw, setNewStaffPw] = useState('');
  const [confirmStaffPw, setConfirmStaffPw] = useState('');
  const [showNewStaffPw, setShowNewStaffPw] = useState(false);
  const [staffResetDone, setStaffResetDone] = useState(false);

  // Shared UI states
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setRoleTab(initialRole);
    setCustomerMode('email');
    setStaffMode('reset_pw');
    setEmailInput(defaultEmail || '');
    setCustomerPhoneInput('');
    setFoundCustomerInfo(null);
    setCustomerSent(false);
    setStaffPhoneInput(defaultStaffPhone || '');
    setStaffVerifyInput('');
    setVerifiedStaffInfo(null);
    setNewStaffPw('');
    setConfirmStaffPw('');
    setStaffResetDone(false);
    setErrorMsg('');
    setBusy(false);
  }, [isOpen, initialRole, defaultEmail, defaultStaffPhone]);

  if (!isOpen) return null;

  const handleCustomerResetSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!emailInput.trim()) return;
    setBusy(true);
    try {
      await sendResetPassword(emailInput.trim());
      setCustomerSent(true);
      addToast(
        isBn
          ? 'পাসওয়ার্ড রিসেট লিংক আপনার ইমেইলে পাঠানো হয়েছে।'
          : 'Password reset link sent to your email.',
        'success'
      );
    } catch (err) {
      setErrorMsg(getAuthErrorMessage(err?.code, lang));
    } finally {
      setBusy(false);
    }
  };

  const handleFindCustomerByPhone = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setFoundCustomerInfo(null);
    if (!customerPhoneInput.trim()) return;
    setBusy(true);
    try {
      const res = await findCustomerEmailByPhone(customerPhoneInput);
      if (!res?.ok) {
        setErrorMsg(
          res?.errorCode === 'invalid_phone'
            ? isBn
              ? 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।'
              : 'Please enter a valid 11-digit phone number.'
            : isBn
            ? 'এই মোবাইল নম্বরে কোনো গ্রাহক অ্যাকাউন্ট খুঁজে পাওয়া যায়নি। চাইলে সরাসরি গুগল বা নতুন ইমেইল দিয়ে লগইন করতে পারেন।'
            : 'No customer account found with this phone number.'
        );
      } else {
        setFoundCustomerInfo(res);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSendResetToFoundEmail = async () => {
    if (!foundCustomerInfo?.email) return;
    setErrorMsg('');
    setBusy(true);
    try {
      await sendResetPassword(foundCustomerInfo.email);
      setEmailInput(foundCustomerInfo.email);
      setCustomerSent(true);
      addToast(
        isBn
          ? `${foundCustomerInfo.maskedEmail} ইমেইলে রিসেট লিংক পাঠানো হয়েছে!`
          : `Password reset link sent to ${foundCustomerInfo.maskedEmail}!`,
        'success'
      );
    } catch (err) {
      setErrorMsg(getAuthErrorMessage(err?.code, lang));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyStaffIdentity = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (staffMode === 'reset_pw' && !staffPhoneInput.trim()) {
      setErrorMsg(isBn ? 'আপনার স্টাফ মোবাইল নম্বর লিখুন।' : 'Please enter your staff phone number.');
      return;
    }
    const res = verifyStaffRecovery({
      phone: staffMode === 'reset_pw' ? staffPhoneInput : '',
      verification: staffVerifyInput,
    });
    if (!res?.success) {
      setErrorMsg(res?.error || (isBn ? 'তথ্য মেলেনি।' : 'Verification failed.'));
      return;
    }
    setVerifiedStaffInfo(res);
    setStaffPhoneInput(res.phone);
  };

  const handleSaveNewStaffPassword = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!newStaffPw || newStaffPw.length < 6) {
      setErrorMsg(isBn ? 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' : 'Password must be at least 6 characters.');
      return;
    }
    if (newStaffPw !== confirmStaffPw) {
      setErrorMsg(isBn ? 'পাসওয়ার্ড দুটো একরকম হয়নি।' : 'Passwords do not match.');
      return;
    }
    const res = resetStaffPasswordRealtime({
      phone: verifiedStaffInfo?.phone || staffPhoneInput,
      verification: staffVerifyInput,
      newPassword: newStaffPw,
    });
    if (!res?.success) {
      setErrorMsg(res?.error || (isBn ? 'পাসওয়ার্ড রিসেট করা যায়নি।' : 'Password reset failed.'));
      return;
    }
    setStaffResetDone(true);
    if (onStaffRecovered && res.phone) {
      onStaffRecovered(res.phone);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs overscroll-none flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-[90dvh] sm:max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-scale-up"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#062E5D] via-[#0B4F9E] to-slate-900 p-4 sm:p-5 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-sm sm:text-base truncate">
                {isBn ? 'আইডি ও পাসওয়ার্ড রিকভারি' : 'Account ID & Password Recovery'}
              </h3>
              <p className="text-[11px] text-sky-200 truncate">
                {isBn ? 'গ্রাহক ও স্টাফ — সবার জন্য রিসেট সুবিধা' : 'Reset access for Customers & Staff'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto overscroll-contain touch-pan-y flex-1 min-h-0">
          {/* Top Role Toggle: Normal Customer vs Staff */}
          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setRoleTab('customer');
                setErrorMsg('');
              }}
              className={`py-2 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
                roleTab === 'customer' ? 'bg-white text-[#062E5D] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5 text-brand-blue" />
              <span>{isBn ? 'সাধারণ গ্রাহক' : 'Customer'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRoleTab('staff');
                setErrorMsg('');
              }}
              className={`py-2 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
                roleTab === 'staff' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5 text-amber-600" />
              <span>{isBn ? 'স্টাফ / কর্মী' : 'Staff / Rider'}</span>
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* ============================================================== */}
          {/* CUSTOMER RECOVERY FLOW                                         */}
          {/* ============================================================== */}
          {roleTab === 'customer' && (
            <div className="space-y-4">
              {customerSent ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2.5">
                  <CheckCircle2 className="w-9 h-9 text-emerald-600 mx-auto" />
                  <h4 className="font-black text-sm text-emerald-950">
                    {isBn ? 'রিসেট লিংক পাঠানো হয়েছে!' : 'Reset Link Sent!'}
                  </h4>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    {isBn
                      ? 'আপনার ইমেইল ইনবক্স (বা Spam ফোল্ডার) চেক করে লিংকে ক্লিক করে নতুন পাসওয়ার্ড সেট করুন।'
                      : 'Check your email inbox (and Spam folder) and click the link to set a new password.'}
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                  >
                    {isBn ? 'ঠিক আছে' : 'Done'}
                  </button>
                </div>
              ) : (
                <>
                  {/* Sub-mode switch: Reset via Email vs Find Forgotten ID via Phone */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCustomerMode('email');
                        setErrorMsg('');
                      }}
                      className={`flex-1 py-2 px-2.5 rounded-xl text-[11px] font-bold border transition-all ${
                        customerMode === 'email'
                          ? 'bg-sky-50 border-[#0B4F9E] text-[#062E5D]'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {isBn ? 'পাসওয়ার্ড রিসেট (ইমেইল)' : 'Reset via Email'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomerMode('find_id');
                        setErrorMsg('');
                      }}
                      className={`flex-1 py-2 px-2.5 rounded-xl text-[11px] font-bold border transition-all ${
                        customerMode === 'find_id'
                          ? 'bg-sky-50 border-[#0B4F9E] text-[#062E5D]'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {isBn ? 'ইমেইল আইডি ভুলে গেছি' : 'Forgot Email ID'}
                    </button>
                  </div>

                  {customerMode === 'email' ? (
                    <form onSubmit={handleCustomerResetSubmit} className="space-y-3">
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {isBn
                          ? 'অ্যাকাউন্ট খোলার সময় দেওয়া ইমেইল লিখুন। আমরা আপনার ইমেইলে পাসওয়ার্ড রিসেট লিংক পাঠিয়ে দেব।'
                          : 'Enter the email address used for your account to receive a password reset link.'}
                      </p>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type="email"
                          required
                          placeholder="yourname@gmail.com"
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={busy}
                        className="w-full py-3 rounded-xl bg-[#0B4F9E] hover:bg-[#062E5D] text-white font-black text-xs shadow-md disabled:opacity-60"
                      >
                        {busy
                          ? isBn
                            ? 'পাঠানো হচ্ছে...'
                            : 'Sending...'
                          : isBn
                          ? 'রিসেট লিংক পাঠান'
                          : 'Send Reset Link'}
                      </button>
                    </form>
                  ) : (
                    <div className="space-y-3">
                      <form onSubmit={handleFindCustomerByPhone} className="space-y-3">
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {isBn
                            ? 'কোন ইমেইল দিয়ে অ্যাকাউন্ট খুলেছিলেন ভুলে গেলে আপনার ১১ ডিজিটের মোবাইল নম্বর দিয়ে খুঁজে নিন।'
                            : 'Enter your registered 11-digit phone number to find your account email ID.'}
                        </p>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            type="tel"
                            required
                            placeholder="018xxxxxxxx"
                            value={customerPhoneInput}
                            onChange={(e) => setCustomerPhoneInput(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={busy}
                          className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 disabled:opacity-60"
                        >
                          <Search className="w-3.5 h-3.5" />
                          <span>{busy ? (isBn ? 'খোঁজা হচ্ছে...' : 'Searching...') : isBn ? 'অ্যাকাউন্ট খুঁজুন' : 'Find My Account'}</span>
                        </button>
                      </form>

                      {foundCustomerInfo && (
                        <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 space-y-2.5">
                          <div className="text-xs text-slate-800">
                            <span className="font-bold block text-[#062E5D]">
                              {isBn ? 'আপনার অ্যাকাউন্ট পাওয়া গেছে:' : 'Account Found:'}
                            </span>
                            {foundCustomerInfo.name && (
                              <span className="block text-[11px] text-slate-600 mt-0.5">
                                {isBn ? 'নাম:' : 'Name:'} <strong>{foundCustomerInfo.name}</strong>
                              </span>
                            )}
                            <span className="block text-xs font-mono font-black text-brand-blue mt-0.5">
                              {foundCustomerInfo.maskedEmail}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={handleSendResetToFoundEmail}
                            className="w-full py-2.5 rounded-xl bg-[#0B4F9E] hover:bg-[#062E5D] text-white font-bold text-xs flex items-center justify-center gap-1.5"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>
                              {isBn
                                ? 'এই ইমেইলে পাসওয়ার্ড রিসেট লিংক পাঠান'
                                : 'Send Reset Link to This Email'}
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ============================================================== */}
          {/* STAFF RECOVERY FLOW (PASSWORD + PHONE ID)                      */}
          {/* ============================================================== */}
          {roleTab === 'staff' && (
            <div className="space-y-4">
              {staffResetDone ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2.5">
                  <CheckCircle2 className="w-9 h-9 text-emerald-600 mx-auto" />
                  <h4 className="font-black text-sm text-emerald-950">
                    {isBn ? 'স্টাফ পাসওয়ার্ড রিসেট সফল!' : 'Staff Password Reset Complete!'}
                  </h4>
                  <p className="text-xs text-emerald-800">
                    {isBn
                      ? `আইডি (${staffPhoneInput})-এ নতুন পাসওয়ার্ড সেট হয়েছে। এখন লগইন করতে পারেন।`
                      : `New password saved for ID (${staffPhoneInput}). You can log in now.`}
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                  >
                    {isBn ? 'লগইন করুন' : 'Back to Login'}
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStaffMode('reset_pw');
                        setVerifiedStaffInfo(null);
                        setErrorMsg('');
                      }}
                      className={`flex-1 py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                        staffMode === 'reset_pw'
                          ? 'bg-amber-50 border-amber-500 text-amber-900'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {isBn ? 'পাসওয়ার্ড রিসেট' : 'Reset Password'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStaffMode('find_id');
                        setVerifiedStaffInfo(null);
                        setErrorMsg('');
                      }}
                      className={`flex-1 py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                        staffMode === 'find_id'
                          ? 'bg-amber-50 border-amber-500 text-amber-900'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {isBn ? 'লগইন নম্বর ভুলে গেছি' : 'Forgot Staff ID'}
                    </button>
                  </div>

                  {!verifiedStaffInfo ? (
                    <form onSubmit={handleVerifyStaffIdentity} className="space-y-3">
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {staffMode === 'reset_pw'
                          ? isBn
                            ? 'স্টাফ মোবাইল নম্বর এবং রেজিস্ট্রেশনের সময় দেওয়া NID নম্বর (বা শেষ ৪+ ডিজিট) অথবা বিকাশ/নগদ নম্বর দিয়ে যাচাই করুন।'
                            : 'Enter your staff phone number and verify using your NID number (or last 4+ digits) or payout number.'
                          : isBn
                          ? 'আপনার NID নম্বর (বা শেষ ৪+ ডিজিট) অথবা রেজিস্ট্রিকৃত বিকাশ/নগদ নম্বর লিখলে আপনার স্টাফ লগইন নম্বর দেখাবে।'
                          : 'Enter your NID number (or last 4+ digits) or registered payout number to find your Staff Login ID.'}
                      </p>

                      {staffMode === 'reset_pw' && (
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            {isBn ? 'স্টাফ মোবাইল নম্বর (লগইন আইডি)' : 'Staff Mobile Number'}
                          </label>
                          <div className="relative">
                            <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                            <input
                              type="tel"
                              required
                              placeholder="018xxxxxxxx"
                              value={staffPhoneInput}
                              onChange={(e) => setStaffPhoneInput(e.target.value)}
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                            />
                          </div>
                        </div>
                      )}

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          {isBn ? 'NID নম্বর (বা শেষ ৪+ ডিজিট) / পেমেন্ট নম্বর' : 'NID Number (or last 4+ digits) / Payout Phone'}
                        </label>
                        <div className="relative">
                          <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            type="text"
                            required
                            placeholder={isBn ? 'যেমন: NID শেষ ৪ ডিজিট বা 018...' : 'e.g. NID digits or 018...'}
                            value={staffVerifyInput}
                            onChange={(e) => setStaffVerifyInput(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-md flex items-center justify-center gap-1.5"
                      >
                        <span>{isBn ? 'পরিচয় যাচাই করুন' : 'Verify & Continue'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleSaveNewStaffPassword} className="space-y-3">
                      <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                        <span className="font-bold text-emerald-900 block">
                          ✓ {isBn ? 'পরিচয় যাচাই সফল:' : 'Verified Staff Account:'} {verifiedStaffInfo.name}
                        </span>
                        <span className="text-emerald-800 block">
                          {isBn ? 'আপনার স্টাফ লগইন আইডি (মোবাইল):' : 'Staff Login ID (Phone):'}{' '}
                          <strong className="font-mono">{verifiedStaffInfo.phone}</strong>
                        </span>
                        {onStaffRecovered && staffMode === 'find_id' && (
                          <button
                            type="button"
                            onClick={() => {
                              onStaffRecovered(verifiedStaffInfo.phone);
                              onClose();
                            }}
                            className="mt-1 inline-flex items-center gap-1 text-[11px] font-black text-[#0B4F9E] hover:underline"
                          >
                            <span>{isBn ? 'এই নম্বর দিয়ে লগইন ফর্মে ফিরুন →' : 'Use this ID to Login →'}</span>
                          </button>
                        )}
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          {isBn ? 'নতুন পাসওয়ার্ড দিন (কমপক্ষে ৬ অক্ষর)' : 'New Password (min 6 chars)'}
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            type={showNewStaffPw ? 'text' : 'password'}
                            required
                            placeholder="••••••"
                            value={newStaffPw}
                            onChange={(e) => setNewStaffPw(e.target.value)}
                            className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewStaffPw((v) => !v)}
                            className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                          >
                            {showNewStaffPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          {isBn ? 'নতুন পাসওয়ার্ড পুনরায় দিন' : 'Confirm New Password'}
                        </label>
                        <input
                          type={showNewStaffPw ? 'text' : 'password'}
                          required
                          placeholder="••••••"
                          value={confirmStaffPw}
                          onChange={(e) => setConfirmStaffPw(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-md"
                      >
                        {isBn ? 'নতুন পাসওয়ার্ড সেট করুন' : 'Save New Password'}
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          )}

          {/* Helpline Fallback */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>{isBn ? 'তথ্য ভুলে গেলে সহায়তা নিন:' : 'Need manual recovery help?'}</span>
            <a
              href={`tel:${brandInfo?.hotline || '01869544724'}`}
              className="inline-flex items-center gap-1 font-bold text-brand-blue hover:underline shrink-0"
            >
              <PhoneCall className="w-3 h-3" />
              <span>{brandInfo?.hotline || '01869544724'}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
