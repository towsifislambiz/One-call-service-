import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useService, normalizePhoneKey } from '../context/ServiceContext';
import { compressImageToDataUrl } from '../utils/imageCompress';
import {
  User,
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  MapPin,
  Clock,
  CheckCircle2,
  Star,
  CreditCard,
  ClipboardList,
  LogOut,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  MessageSquarePlus,
  AlertCircle,
  Tag,
  Briefcase,
  FileText,
  UserCheck,
  Users,
  Copy,
  Check,
  Gift,
  Settings,
  Search,
  PackageSearch,
  PhoneCall,
  ChevronRight,
  Save,
  Calendar,
  ExternalLink,
  Printer,
  SlidersHorizontal,
  X,
  Camera,
  LocateFixed,
  Loader2,
  Wallet,
  MessageCircle,
  Headphones,
  RotateCcw,
} from 'lucide-react';
import StaffRegistrationModal from '../components/StaffRegistrationModal';
import AccountRecoveryModal from '../components/AccountRecoveryModal';
import { useModalScrollLock } from '../utils/useModalScrollLock';
import { getServiceRoleLabels } from '../utils/serviceRoles';

export default function CustomerAccountPage() {
  const {
    customerUser,
    brandInfo,
    updateCustomerProfile,
    updateCustomerAccountRealtime,
    loginStaffMember,
    logoutCustomer,
    loginWithGoogle,
    registerWithEmail,
    loginWithEmail,
    getAuthErrorMessage,
    bookings,
    staff,
    customRequests,
    services,
    dhakaAreas,
    isDetectingLocation,
    detectCustomerLocation,
    openBookingModal,
    openSearchModal,
    openCustomModal,
    addReview,
    submitCustomerReview,
    requestBookingRefund,
    cancelBookingByCustomer,
    addToast,
    lang,
    t,
    getAreaName,
    getTimeSlotLabel,
    getStatusLabel,
    reviews = [],
    pendingReviews = [],
  } = useService();

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Portal View Switcher: 'customer' | 'staff'
  const [userType, setUserType] = useState('customer');

  // Auth Card Mode for Customer: 'login' | 'signup'
  const [authMode, setAuthMode] = useState('login');

  // Customer Profile Edit States
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileArea, setProfileArea] = useState('kolatoli');
  const [profileAddress, setProfileAddress] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showProfilePw, setShowProfilePw] = useState(false);
  const [profileSaveError, setProfileSaveError] = useState('');
  const [profileSaveSuccess, setProfileSaveSuccess] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isCopiedPromo, setIsCopiedPromo] = useState(false);
  const [bookingFilterStatus, setBookingFilterStatus] = useState('all'); // 'all' | 'active' | 'completed'

  useEffect(() => {
    if (customerUser) {
      setProfileName(customerUser.name || '');
      setProfilePhone(customerUser.phone || '');
      setProfileArea(customerUser.area || 'kolatoli');
      setProfileAddress(customerUser.address || '');
      setProfilePhoto(customerUser.photoURL || '');
    }
  }, [customerUser]);

  // Sign In Form States
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Staff Sign In Form States
  const [staffPhone, setStaffPhone] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [showStaffPassword, setShowStaffPassword] = useState(false);

  // Sign Up Form States (from the 7-field table approved by user)
  const [signUpName, setSignUpName] = useState('');
  const [signUpPhone, setSignUpPhone] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpArea, setSignUpArea] = useState('kolatoli');
  const [signUpAddress, setSignUpAddress] = useState('');
  const [signUpPromo, setSignUpPromo] = useState('ONECALL50');

  // Loading & Error States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  // Forgot password / ID recovery modal ('customer' | 'staff')
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotRole, setForgotRole] = useState('customer');

  // Staff registration modal trigger
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);

  // Dashboard Tab state (bookings | reviews | payments | profile | offers | support | custom)
  const [activeTab, setActiveTab] = useState('bookings');
  const [walletFilter, setWalletFilter] = useState('all'); // 'all' | 'payments' | 'refunds'
  const [selectedTxModal, setSelectedTxModal] = useState(null);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (!tabParam) return;
    if (tabParam === 'wallet') setActiveTab('payments');
    else if (['bookings', 'reviews', 'payments', 'profile', 'offers', 'support', 'custom'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // Order Details Modal & Cancel Confirm state
  const [selectedOrderModal, setSelectedOrderModal] = useState(null);
  const [confirmCancelOrderId, setConfirmCancelOrderId] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedOrderModal(null);
        setReviewingBooking(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Inline review modal state (from booking cards)
  const [reviewingBooking, setReviewingBooking] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewStaffRating, setReviewStaffRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  useModalScrollLock(Boolean(selectedOrderModal || reviewingBooking || selectedTxModal));

  // Dedicated direct review submission modal (existing check)
  const [isWritingReview, setIsWritingReview] = useState(false);
  const [customReviewService, setCustomReviewService] = useState('যানবাহন ভাড়া ও বুকিং (সিএনজি/কার/বাইক/জিপ/অটো)');
  const [customReviewArea, setCustomReviewArea] = useState('kolatoli');
  const [customReviewRating, setCustomReviewRating] = useState(5);
  const [customReviewComment, setCustomReviewComment] = useState('');

  // 1-Click Google Sign-In
  const handleGoogleSignIn = async () => {
    setAuthError('');
    setIsSubmitting(true);
    try {
      const { profile } = await loginWithGoogle();
      if (updateCustomerProfile) {
        updateCustomerProfile(profile);
      }
      addToast(
        lang === 'bn'
          ? `স্বাগতম, ${profile.name}! গুগল সাইন-ইন সফল হয়েছে।`
          : `Welcome, ${profile.name}! Google sign-in successful.`,
        'success'
      );
    } catch (err) {
      console.error('Google Sign In error:', err);
      const msg = getAuthErrorMessage(err.code, lang);
      setAuthError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Direct Email & Password Sign In
  const handleEmailSignIn = async (e) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setAuthError(lang === 'bn' ? 'দয়া করে ইমেইল ও পাসওয়ার্ড প্রদান করুন।' : 'Please enter email and password.');
      return;
    }

    setAuthError('');
    setIsSubmitting(true);
    try {
      const { profile } = await loginWithEmail(loginEmail, loginPassword);
      if (updateCustomerProfile) {
        updateCustomerProfile(profile);
      }
      addToast(
        lang === 'bn'
          ? `স্বাগতম, ${profile.name}! লগইন সফল হয়েছে।`
          : `Welcome, ${profile.name}! Logged in successfully.`,
        'success'
      );
    } catch (err) {
      console.error('Email Sign In error:', err);
      const msg = getAuthErrorMessage(err.code, lang);
      setAuthError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Direct Email & Password Sign Up
  const handleEmailSignUp = async (e) => {
    e.preventDefault();
    if (!signUpName.trim() || !signUpPhone.trim() || !signUpEmail.trim() || !signUpPassword.trim()) {
      setAuthError(
        lang === 'bn'
          ? 'দয়া করে সকল বাধ্যতামূলক তথ্য (নাম, ফোন, ইমেইল, পাসওয়ার্ড) পূরণ করুন।'
          : 'Please fill in all required fields (Name, Phone, Email, Password).'
      );
      return;
    }

    if (signUpPassword.length < 6) {
      setAuthError(
        lang === 'bn'
          ? 'পাসওয়ার্ড অবশ্যই কমপক্ষে ৬ অক্ষরের হতে হবে।'
          : 'Password must be at least 6 characters long.'
      );
      return;
    }

    setAuthError('');
    setIsSubmitting(true);
    try {
      const { profile } = await registerWithEmail({
        email: signUpEmail,
        password: signUpPassword,
        fullName: signUpName,
        phone: signUpPhone,
        area: signUpArea,
        address: signUpAddress,
        promoCode: signUpPromo,
      });

      if (updateCustomerProfile) {
        updateCustomerProfile(profile);
      }

      addToast(
        lang === 'bn'
          ? `অভিনন্দন ${profile.name}! আপনার ওয়ান কল সার্ভিস অ্যাকাউন্ট তৈরি হয়েছে।`
          : `Congratulations ${profile.name}! Your account has been created.`,
        'success'
      );
    } catch (err) {
      console.error('Sign Up error:', err);
      const msg = getAuthErrorMessage(err.code, lang);
      setAuthError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Staff Login Handler
  const handleStaffLogin = (e) => {
    e.preventDefault();
    if (!staffPhone.trim()) {
      setAuthError(lang === 'bn' ? 'দয়া করে আপনার রেজিস্ট্রিকৃত মোবাইল নম্বর লিখুন।' : 'Please enter your staff phone number.');
      return;
    }
    setAuthError('');
    setIsSubmitting(true);
    try {
      if (loginStaffMember) {
        const res = loginStaffMember(staffPhone, staffPassword);
        if (!res.success) {
          setAuthError(res.error || 'লগইন ব্যর্থ হয়েছে।');
        } else {
          navigate('/staff');
        }
      }
    } catch (err) {
      setAuthError(err.message || 'স্টাফ লগইন সম্পন্ন হয়নি।');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter user's bookings strictly: ONLY REAL MATCHED USER ORDERS
  const myBookings = useMemo(() => {
    if (!customerUser) return [];
    const phone = normalizePhoneKey(customerUser.phone);
    const email = customerUser.email ? customerUser.email.trim().toLowerCase() : '';
    const uid = customerUser.uid || customerUser.id || '';

    return bookings.filter((b) => {
      const bPhone = normalizePhoneKey(b.customerPhone);
      const bEmail = b.customerEmail ? b.customerEmail.trim().toLowerCase() : '';
      const bCid = b.customerId || b.customerUid || '';
      if (phone && bPhone && phone === bPhone) return true;
      if (email && bEmail && email === bEmail) return true;
      if (uid && bCid && uid === bCid) return true;
      return false;
    });
  }, [customerUser, bookings]);

  // Filter user's custom requests strictly
  const myCustomRequests = useMemo(() => {
    if (!customerUser) return [];
    const phone = normalizePhoneKey(customerUser.phone);
    const email = customerUser.email ? customerUser.email.trim().toLowerCase() : '';

    return customRequests.filter((r) => {
      const rPhone = normalizePhoneKey(r.customerPhone);
      const rEmail = r.customerEmail ? r.customerEmail.trim().toLowerCase() : '';
      if (phone && rPhone && phone === rPhone) return true;
      if (email && rEmail && email === rEmail) return true;
      return false;
    });
  }, [customerUser, customRequests]);

  // Active bookings (pending, assigned, in_progress)
  const activeBookings = useMemo(() => {
    return myBookings.filter((b) => b.status === 'pending' || b.status === 'assigned' || b.status === 'in_progress');
  }, [myBookings]);

  // Completed / Previous bookings (completed or cancelled)
  const completedBookings = useMemo(() => {
    return myBookings.filter((b) => b.status === 'completed' || b.status === 'cancelled');
  }, [myBookings]);

  // Wallet calculations (Paid, Pending, Refunded)
  const totalRefunded = useMemo(() => {
    return myBookings
      .filter((b) => b.refundStatus === 'refunded' || b.paymentStatus === 'refunded')
      .reduce((sum, b) => sum + (Number(b.refundAmount ?? b.total) || 0), 0);
  }, [myBookings]);

  // Filtered bookings based on user selection in Bookings Tab
  const filteredBookings = useMemo(() => {
    if (bookingFilterStatus === 'active') return activeBookings;
    if (bookingFilterStatus === 'completed') return completedBookings;
    return myBookings;
  }, [myBookings, activeBookings, completedBookings, bookingFilterStatus]);

  // Total spent calculation (strictly from user's paid or completed bookings)
  const totalSpent = useMemo(() => {
    return myBookings
      .filter((b) => b.paymentStatus === 'paid' || b.status === 'completed')
      .reduce((sum, b) => sum + (b.total || 0), 0);
  }, [myBookings]);

  // Handle real-time customer photo selection
  const handleProfilePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 480, 0.72);
      setProfilePhoto(compressed);
      if (updateCustomerProfile) {
        updateCustomerProfile({ photoURL: compressed });
      }
    } catch {
      addToast(lang === 'bn' ? 'ছবি আপলোড করতে সমস্যা হয়েছে।' : 'Failed to upload image.', 'error');
    }
  };

  // Handle saving customer profile + optional real-time password change
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSaveError('');
    setProfileSaveSuccess('');
    if (!profileName.trim()) {
      setProfileSaveError(lang === 'bn' ? 'দয়া করে আপনার নাম লিখুন।' : 'Please enter your name.');
      return;
    }
    if (newPasswordInput) {
      if (newPasswordInput.length < 6) {
        setProfileSaveError(lang === 'bn' ? 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' : 'New password must be at least 6 characters.');
        return;
      }
      if (newPasswordInput !== confirmPasswordInput) {
        setProfileSaveError(lang === 'bn' ? 'নতুন পাসওয়ার্ড দুটো একরকম হয়নি।' : 'New passwords do not match.');
        return;
      }
    }

    setIsSavingProfile(true);
    try {
      const res = await updateCustomerAccountRealtime({
        name: profileName.trim(),
        phone: profilePhone.trim(),
        area: profileArea,
        address: profileAddress.trim(),
        photoURL: profilePhoto,
        currentPassword: currentPasswordInput,
        newPassword: newPasswordInput,
      });
      if (!res?.success) {
        setProfileSaveError(res?.error || (lang === 'bn' ? 'পরিবর্তন সেভ হয়নি।' : 'Failed to save changes.'));
        return;
      }
      setCurrentPasswordInput('');
      setNewPasswordInput('');
      setConfirmPasswordInput('');
      setProfileSaveSuccess(
        lang === 'bn' ? '✓ আপনার প্রোফাইল ও নিরাপত্তা তথ্য রিয়েল-টাইমে আপডেট হয়েছে!' : '✓ Profile updated in real time!'
      );
      setTimeout(() => setProfileSaveSuccess(''), 3500);
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Handle promo code copy
  const handleCopyPromo = (code) => {
    try {
      navigator.clipboard?.writeText(code);
      setIsCopiedPromo(true);
      addToast(lang === 'bn' ? `প্রোমোকোড "${code}" কপি হয়েছে!` : `Promo code copied!`, 'success');
      setTimeout(() => setIsCopiedPromo(false), 2000);
    } catch (e) {}
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewingBooking || !reviewComment.trim()) return;
    submitCustomerReview({
      bookingId: reviewingBooking.id,
      customerName: customerUser?.name || profileName || 'সম্মানিত গ্রাহক',
      customerPhone: customerUser?.phone || profilePhone || reviewingBooking.customerPhone,
      area: reviewingBooking.area || 'kolatoli',
      serviceId: reviewingBooking.serviceId || null,
      serviceName: reviewingBooking.serviceName,
      staffId: reviewingBooking.assignedStaffId || null,
      staffName: reviewingBooking.assignedStaffDetails?.name || null,
      rating: reviewRating,
      staffRating: reviewStaffRating,
      comment: reviewComment.trim(),
    });
    setReviewingBooking(null);
    setReviewComment('');
    setReviewRating(5);
    setReviewStaffRating(5);
  };

  // Dedicated direct review submission from customer profile
  const handleDirectReviewSubmit = (e) => {
    e.preventDefault();
    if (!customReviewComment.trim()) {
      addToast(lang === 'bn' ? 'দয়া করে আপনার রিভিউ বা মতামত লিখুন।' : 'Please enter your review.', 'error');
      return;
    }

    submitCustomerReview({
      customerName: customerUser?.name || profileName || 'সম্মানিত গ্রাহক',
      customerPhone: customerUser?.phone || profilePhone || '',
      area: customReviewArea || customerUser?.area || 'kolatoli',
      serviceName: customReviewService,
      rating: customReviewRating,
      comment: customReviewComment.trim(),
    });

    setIsWritingReview(false);
    setCustomReviewComment('');
    setCustomReviewRating(5);
  };

  // Customer's reviews (both pending admin approval and approved live)
  const myPendingReviews = useMemo(() => {
    return (pendingReviews || []).filter(
      (r) =>
        (customerUser?.phone && r.customerPhone === customerUser.phone) ||
        (customerUser?.name && r.customerName === customerUser.name)
    );
  }, [pendingReviews, customerUser]);

  const myApprovedReviews = useMemo(() => {
    return (reviews || []).filter(
      (r) =>
        (customerUser?.phone && r.customerPhone === customerUser.phone) ||
        (customerUser?.name && r.customerName === customerUser.name)
    );
  }, [reviews, customerUser]);

  const allMyReviews = useMemo(() => {
    return [...myPendingReviews, ...myApprovedReviews];
  }, [myPendingReviews, myApprovedReviews]);

  return (
    <div className="min-h-screen bg-slate-50 py-3 sm:py-10 px-3 sm:px-6 pb-24">
      <div className={`${customerUser ? 'max-w-4xl' : 'max-w-6xl'} mx-auto`}>
        {!customerUser ? (
          /* ============================================================== */
          /* DUAL-COLUMN HIGH-CONVERTING AUTHENTICATION SHOWCASE            */
          /* ============================================================== */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start animate-fade-in max-w-xl mx-auto lg:max-w-none">
            {/* ----------------------------------------------------------- */}
            {/* LEFT COLUMN: BRAND VALUE PROPOSITION (DESKTOP & LAPTOP ONLY)  */}
            {/* ----------------------------------------------------------- */}
            <div className="hidden lg:block lg:col-span-5 bg-gradient-to-br from-slate-900 via-brand-darkBlue to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-2xl border border-slate-800 space-y-6 relative overflow-hidden">
              {/* Decorative radial ambient lights */}
              <div className="absolute -top-24 -left-24 w-72 h-72 bg-brand-blue/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

              <div className="space-y-6 relative z-10">
                {/* Regional Live Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-bold text-sky-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>{lang === 'bn' ? 'কক্সবাজার জেলা ও পর্যটন জোন কভারেজ' : 'Cox\'s Bazar District & Tourist Coverage'}</span>
                </div>

                {/* Hero Headline */}
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black leading-snug">
                    {lang === 'bn' ? (
                      <>
                        কক্সবাজারের <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-teal-300 to-emerald-400">#১ অন-ডিমান্ড</span> হোম ও রিপেয়ার সার্ভিস
                      </>
                    ) : (
                      <>
                        Cox's Bazar's <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-teal-300 to-emerald-400">#1 On-Demand</span> Home & Repair Service
                      </>
                    )}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-300 mt-2.5 leading-relaxed font-normal">
                    {lang === 'bn'
                      ? 'এসি মেরামত, ইলেকট্রিশিয়ান, প্লাম্বার, হোম ক্লিনিং থেকে জরুরি পার্সেল ডেলিভারি—কক্সবাজারের যেকোনো হোটেল, রিসোর্ট বা বাসায় বিশ্বস্ত প্রফেশনাল সেবা।'
                      : 'From AC repair & wiring to plumbing and express delivery—trusted certified professionals at your doorstep in Cox\'s Bazar.'}
                  </p>
                </div>

                {/* 4 Trust Value Pillars */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-start gap-3.5 p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                    <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">
                        {lang === 'bn' ? '১০০% এনআইডি ও ব্যাকগ্রাউন্ড ভেরিফাইড' : '100% NID & Background Verified'}
                      </h4>
                      <p className="text-[11px] text-slate-300/80 mt-0.5">
                        {lang === 'bn'
                          ? 'আমাদের প্রত্যেক কর্মী ও টেকনিশিয়ানের পরিচয়পত্র ও দক্ষতা কোম্পানি কর্তৃক যাচাইকৃত।'
                          : 'Every staff member & technician identity is strictly vetted.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">
                        {lang === 'bn' ? 'গড়ে ৩০-৪৫ মিনিটে দ্রুততম উপস্থিতি' : 'Fast 30-45 Min Response Guarantee'}
                      </h4>
                      <p className="text-[11px] text-slate-300/80 mt-0.5">
                        {lang === 'bn'
                          ? 'কলাতলী, সুগন্ধা, লাবণী ও সদর জোন সহ ১২টি পয়েন্টে সার্বক্ষণিক নিয়োজিত টিম।'
                          : 'Dedicated squads stationed across all 12 Cox\'s Bazar coverage zones.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">
                        {lang === 'bn' ? 'কাজের পর পেমেন্ট ও মানিব্যাক নিশ্চয়তা' : 'Pay After Work & Satisfaction Guaranteed'}
                      </h4>
                      <p className="text-[11px] text-slate-300/80 mt-0.5">
                        {lang === 'bn'
                          ? 'কাজের মান সন্তুষ্ট হলে বিকাশ, নগদ বা ক্যাশ অন সার্ভিসে পেমেন্ট প্রদান করুন।'
                          : 'No advance required. Pay via Cash, bKash, or Nagad only after work is done.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-sm">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/30 text-emerald-300 flex items-center justify-center shrink-0">
                      <Tag className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-emerald-300">
                        {lang === 'bn' ? 'প্রথম অর্ডারে ৫০৳ ছাড় (প্রোমো: ONECALL50)' : 'Get 50 BDT Off (Promo: ONECALL50)'}
                      </h4>
                      <p className="text-[11px] text-emerald-200/80 mt-0.5">
                        {lang === 'bn'
                          ? 'নতুন গ্রাহক একাউন্ট খুলে প্রথম যেকোনো বুকিংয়ে সরাসরি ৫০ টাকা ছাড় উপভোগ করুন।'
                          : 'Create your account today and enjoy instant 50 BDT cashback on your first service.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Social Proof Quote */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm space-y-2">
                  <div className="flex items-center gap-1 text-amber-400 text-xs">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                    <span className="text-[11px] font-bold text-slate-300 ml-1">৪.৯/৫ (২,৪০০+ রিভিউ)</span>
                  </div>
                  <p className="text-[11px] text-slate-300 italic">
                    {lang === 'bn'
                      ? '"কলাতলীর হোটেলে মধ্যরাতে এসির পানি পড়ার সমস্যা হয়েছিল। ওয়ান কল সার্ভিস মাত্র ২০ মিনিটে এসে ঠিক করে দিয়েছে!"'
                      : '"AC broke down late night in our Kolatoli hotel. One Call Service fixed it in 20 minutes!"'}
                  </p>
                  <span className="text-[10px] text-sky-300 font-bold block">
                    — তানভীর আহমেদ, হোটেল-মোটেল জোন
                  </span>
                </div>
              </div>

              {/* Bottom Support Contact */}
              <div className="pt-5 border-t border-white/10 mt-6 flex items-center justify-between text-xs text-slate-400">
                <span>২৪/৭ হেল্পলাইন: <strong className="text-white">০১৮৬৯-৫৪৪৭২৪</strong></span>
                <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  সার্বক্ষণিক সক্রিয়
                </span>
              </div>
            </div>

            {/* ----------------------------------------------------------- */}
            {/* RIGHT COLUMN: MODERN AUTH CONTAINER (CUSTOMER & STAFF HUB)  */}
            {/* ----------------------------------------------------------- */}
            <div className="w-full lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-md sm:shadow-2xl border border-slate-200/90 relative overflow-hidden flex flex-col space-y-4 sm:space-y-5">
              {/* Top decorative gradient line */}
              <div className="absolute top-0 left-0 right-0 h-1.5 sm:h-2 bg-gradient-to-r from-brand-blue via-emerald-500 to-amber-500" />

              <div className="space-y-4 sm:space-y-6">
                {/* Role Switcher Header: Customer vs Staff Portal */}
                <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => {
                      setUserType('customer');
                      setAuthError('');
                    }}
                    className={`py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all ${
                      userType === 'customer'
                        ? 'bg-[#062E5D] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>{lang === 'bn' ? 'সাধারণ গ্রাহক' : 'Customer'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUserType('staff');
                      setAuthError('');
                    }}
                    className={`py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all ${
                      userType === 'staff'
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>{lang === 'bn' ? 'কর্মী / স্টাফ পোর্টাল' : 'Staff / Partner'}</span>
                  </button>
                </div>

                {/* Error Banner */}
                {authError && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5 animate-slide-up">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <div className="flex-1 font-medium">{authError}</div>
                  </div>
                )}

                {/* ========================================================= */}
                {/* VIEW 1: CUSTOMER PORTAL (GOOGLE + EMAIL LOGIN & SIGN UP)  */}
                {/* ========================================================= */}
                {userType === 'customer' && (
                  <div className="space-y-5 animate-fade-in">
                    {/* Primary Customer Sub-Tabs: Sign In vs Sign Up */}
                    <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('login');
                          setAuthError('');
                        }}
                        className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                          authMode === 'login'
                            ? 'bg-white text-brand-blue shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <User className="w-3.5 h-3.5" />
                        <span>{lang === 'bn' ? 'লগইন' : 'Sign In'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('signup');
                          setAuthError('');
                        }}
                        className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                          authMode === 'signup'
                            ? 'bg-white text-brand-blue shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        <span>{lang === 'bn' ? 'রেজিস্ট্রেশন' : 'Register'}</span>
                      </button>
                    </div>

                    {/* Header info */}
                    <div className="text-center space-y-1">
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                        {authMode === 'login'
                          ? (lang === 'bn' ? 'গ্রাহক অ্যাকাউন্টে লগইন' : 'Customer Sign In')
                          : (lang === 'bn' ? 'নতুন গ্রাহক অ্যাকাউন্ট তৈরি' : 'Create Customer Account')}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {authMode === 'login'
                          ? (lang === 'bn' ? 'আপনার সার্ভিস হিস্ট্রি ও দ্রুত বুকিং দেখতে প্রবেশ করুন।' : 'Access your service history and quick on-demand bookings.')
                          : (lang === 'bn' ? 'কক্সবাজারে দ্রুততম হোম সার্ভিস পেতে মাত্র ১ মিনিটে অ্যাকাউন্ট খুলুন।' : 'Join in 1 minute to order on-demand services in Cox\'s Bazar.')}
                      </p>
                    </div>

                    {/* 1-CLICK GOOGLE SIGN-IN BUTTON */}
                    <div>
                      <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        disabled={isSubmitting}
                        className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-800 font-bold text-xs sm:text-sm shadow-xs hover:shadow transition-all flex items-center justify-center gap-2.5 active:scale-[0.98] disabled:opacity-50"
                      >
                        {/* Official Google 'G' SVG Logo */}
                        <svg className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" viewBox="0 0 24 24">
                          <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                          />
                        </svg>
                        <span>
                          {isSubmitting
                            ? (lang === 'bn' ? 'সংযোগ হচ্ছে...' : 'Connecting...')
                            : (lang === 'bn' ? 'Google দিয়ে সরাসরি প্রবেশ' : 'Continue with Google')}
                        </span>
                      </button>
                    </div>

                    {/* Divider */}
                    <div className="relative py-1">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-200"></div>
                      </div>
                      <div className="relative flex justify-center text-xs">
                        <span className="bg-white px-3 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                          {lang === 'bn' ? 'অথবা ইমেইল ও পাসওয়ার্ড দিয়ে' : 'Or with Email & Password'}
                        </span>
                      </div>
                    </div>

                    {/* ---------------------------------------------------- */}
                    {/* CUSTOMER TAB A: SIGN IN FORM                         */}
                    {/* ---------------------------------------------------- */}
                    {authMode === 'login' && (
                      <form onSubmit={handleEmailSignIn} className="space-y-4 animate-fade-in">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            {lang === 'bn' ? 'ইমেইল অ্যাড্রেস' : 'Email Address'} <span className="text-rose-500">*</span>
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                            <input
                              type="email"
                              required
                              placeholder={lang === 'bn' ? 'yourname@gmail.com' : 'yourname@example.com'}
                              value={loginEmail}
                              onChange={(e) => setLoginEmail(e.target.value)}
                              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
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
                              onClick={() => {
                                setForgotRole('customer');
                                setIsForgotModalOpen(true);
                              }}
                              className="text-[11px] font-bold text-brand-blue hover:underline"
                            >
                              {lang === 'bn' ? 'আইডি / পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot ID / Password?'}
                            </button>
                          </div>
                          <div className="relative">
                            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                            <input
                              type={showLoginPassword ? 'text' : 'password'}
                              required
                              placeholder="••••••••"
                              value={loginPassword}
                              onChange={(e) => setLoginPassword(e.target.value)}
                              className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                            />
                            <button
                              type="button"
                              onClick={() => setShowLoginPassword(!showLoginPassword)}
                              className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
                            >
                              {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs text-slate-600">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={rememberMe}
                              onChange={(e) => setRememberMe(e.target.checked)}
                              className="w-4 h-4 rounded text-brand-blue focus:ring-brand-blue/30 border-slate-300"
                            />
                            <span>{lang === 'bn' ? 'আমাকে মনে রাখুন' : 'Remember me'}</span>
                          </label>
                        </div>

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-brand-blue to-brand-darkBlue hover:from-brand-darkBlue hover:to-slate-900 text-white font-black text-sm shadow-lg shadow-sky-500/20 transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50"
                        >
                          <span>
                            {isSubmitting
                              ? (lang === 'bn' ? 'যাচাই করা হচ্ছে...' : 'Verifying...')
                              : (lang === 'bn' ? 'লগইন করুন' : 'Sign In')}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </form>
                    )}

                    {/* ---------------------------------------------------- */}
                    {/* CUSTOMER TAB B: CREATE ACCOUNT (7-FIELD FORM)        */}
                    {/* ---------------------------------------------------- */}
                    {authMode === 'signup' && (
                      <form onSubmit={handleEmailSignUp} className="space-y-3.5 animate-fade-in text-xs">
                        <div className="p-2.5 rounded-xl bg-sky-50/70 border border-sky-100 text-sky-800 text-[11px] font-medium flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>
                            {lang === 'bn'
                              ? 'নিচের ৭টি তথ্য দিয়ে রেজিস্ট্রেশন সম্পন্ন করুন এবং ৫০৳ প্রোমো ডিসকাউন্ট নিন।'
                              : 'Fill in the 7 fields below to complete sign-up and claim 50 BDT voucher.'}
                          </span>
                        </div>

                        {/* 1. Full Name & 2. Phone Number (Responsive 2-cols) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* 1. Full Name */}
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              ১. {lang === 'bn' ? 'আপনার পূর্ণ নাম' : 'Full Name'} <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative">
                              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                              <input
                                type="text"
                                required
                                placeholder={lang === 'bn' ? 'যেমন: তানভীর আহমেদ' : 'e.g. Tanvir Ahmed'}
                                value={signUpName}
                                onChange={(e) => setSignUpName(e.target.value)}
                                className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                              />
                            </div>
                          </div>

                          {/* 2. Mobile Phone */}
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              ২. {lang === 'bn' ? 'মোবাইল নম্বর' : 'Phone'} <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative">
                              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                              <input
                                type="tel"
                                required
                                placeholder="018xxxxxxxx"
                                value={signUpPhone}
                                onChange={(e) => setSignUpPhone(e.target.value)}
                                className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 3. Password & 4. Email Address (Responsive 2-cols) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* 3. Password */}
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              ৩. {lang === 'bn' ? 'পাসওয়ার্ড (৬+ ডিজিট)' : 'Password (6+ chars)'} <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative">
                              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                              <input
                                type={showSignUpPassword ? 'text' : 'password'}
                                required
                                placeholder="••••••••"
                                value={signUpPassword}
                                onChange={(e) => setSignUpPassword(e.target.value)}
                                className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                              />
                              <button
                                type="button"
                                onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                                className="absolute right-2.5 top-3 text-slate-400 hover:text-slate-600"
                              >
                                {showSignUpPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>

                          {/* 4. Email Address */}
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              ৪. {lang === 'bn' ? 'ইমেইল অ্যাড্রেস' : 'Email Address'} <span className="text-rose-500">*</span>
                            </label>
                            <div className="relative">
                              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                              <input
                                type="email"
                                required
                                placeholder={lang === 'bn' ? 'yourname@gmail.com' : 'yourname@example.com'}
                                value={signUpEmail}
                                onChange={(e) => setSignUpEmail(e.target.value)}
                                className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                              />
                            </div>
                          </div>
                        </div>

                        {/* 5. Cox's Bazar Area (Required) */}
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            ৫. {lang === 'bn' ? 'আপনার এরিয়া (কক্সবাজার জোন)' : 'Your Area (Cox\'s Bazar Zone)'} <span className="text-rose-500">*</span>
                          </label>
                          <div className="relative">
                            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                            <select
                              value={signUpArea}
                              onChange={(e) => setSignUpArea(e.target.value)}
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                            >
                              {dhakaAreas.map((area) => (
                                <option key={area.id} value={area.id}>
                                  {area.name} (ফি: ৳{area.fee})
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* 6. Full Address (Optional) & 7. Referral Promo Code (Optional) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* 6. Full Address */}
                          <div>
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <label className="block font-bold text-slate-700">
                                ৬. {lang === 'bn' ? 'সম্পূর্ণ ঠিকানা' : 'Address'} <span className="text-slate-400 font-normal">(ঐচ্ছিক)</span>
                              </label>
                              <button
                                type="button"
                                disabled={isDetectingLocation}
                                onClick={async () => {
                                  const res = await detectCustomerLocation({ silent: false, autoSelectArea: true });
                                  if (res?.ok) {
                                    setSignUpAddress(res.address);
                                    if (res.areaId) setSignUpArea(res.areaId);
                                  }
                                }}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded-lg border border-emerald-200 disabled:opacity-50"
                              >
                                {isDetectingLocation ? <Loader2 className="w-3 h-3 animate-spin" /> : <LocateFixed className="w-3 h-3" />}
                                <span>{lang === 'bn' ? 'GPS নিন' : 'GPS'}</span>
                              </button>
                            </div>
                            <input
                              type="text"
                              placeholder={lang === 'bn' ? 'বাসা/হোটেল নম্বর বা রোড' : 'House/Hotel no, road'}
                              value={signUpAddress}
                              onChange={(e) => setSignUpAddress(e.target.value)}
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                            />
                          </div>

                          {/* 7. Referral / Promo Code */}
                          <div>
                            <label className="block font-bold text-slate-700 mb-1">
                              ৭. {lang === 'bn' ? 'প্রোমো কোড (৫০৳ ছাড়)' : 'Promo Code'} <span className="text-slate-400 font-normal">(ঐচ্ছিক)</span>
                            </label>
                            <div className="relative">
                              <Tag className="w-4 h-4 text-emerald-500 absolute left-3 top-3" />
                              <input
                                type="text"
                                placeholder="ONECALL50"
                                value={signUpPromo}
                                onChange={(e) => setSignUpPromo(e.target.value.toUpperCase())}
                                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50/40 text-xs font-mono font-bold text-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="pt-2">
                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-brand-blue hover:from-emerald-700 hover:to-brand-darkBlue text-white font-black text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50"
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>
                              {isSubmitting
                                ? (lang === 'bn' ? 'অ্যাকাউন্ট তৈরি হচ্ছে...' : 'Creating Account...')
                                : (lang === 'bn' ? 'অ্যাকাউন্ট তৈরি করুন' : 'Create Account')}
                            </span>
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Bottom Technician / Partner Access Link */}
                    <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="text-[11px] font-medium text-slate-600">
                        {lang === 'bn' ? 'সার্ভিস টেকনিশিয়ান হিসেবে কাজ করতে চান?' : 'Want to join as a Technician?'}
                      </span>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setIsStaffModalOpen(true)}
                          className="font-bold text-amber-600 hover:text-amber-700 hover:underline flex items-center gap-1 active:scale-95 text-xs"
                        >
                          <Sparkles className="w-3 h-3 text-amber-500" />
                          <span>{lang === 'bn' ? 'আবেদন করুন' : 'Apply Now'}</span>
                        </button>
                        <span className="text-slate-300">|</span>
                        <button
                          type="button"
                          onClick={() => {
                            setUserType('staff');
                            setAuthError('');
                          }}
                          className="font-bold text-slate-700 hover:text-slate-900 hover:underline flex items-center gap-1 active:scale-95 text-xs"
                        >
                          <Briefcase className="w-3 h-3 text-slate-500" />
                          <span>{lang === 'bn' ? 'স্টাফ লগইন' : 'Staff Login'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* ========================================================= */}
                {/* VIEW 2: STAFF & TECHNICIAN PORTAL LOGIN & REGISTRATION    */}
                {/* ========================================================= */}
                {userType === 'staff' && (
                  <div className="space-y-5 animate-fade-in">
                    <button
                      type="button"
                      onClick={() => {
                        setUserType('customer');
                        setAuthError('');
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-blue hover:text-brand-darkBlue hover:underline transition-colors active:scale-95"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>{lang === 'bn' ? '← সাধারণ গ্রাহক লগইনে ফিরুন' : '← Back to Customer Login'}</span>
                    </button>

                    <div className="text-center space-y-1">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-600 flex items-center justify-center mx-auto">
                        <Briefcase className="w-6 h-6" />
                      </div>
                      <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                        {lang === 'bn' ? 'সার্ভিস স্টাফ / পার্টনার লগইন' : 'Staff & Technician Portal'}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {lang === 'bn'
                          ? 'কক্সবাজারে আপনার নির্ধারিত অর্ডার, দৈনিক আয় ও কাজের স্ট্যাটাস আপডেট করুন।'
                          : 'Manage your assigned orders, daily earnings and update work status.'}
                      </p>
                    </div>

                    {/* Staff Sign-in Form */}
                    <form onSubmit={handleStaffLogin} className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          {lang === 'bn' ? 'স্টাফ মোবাইল নম্বর (লগইন আইডি)' : 'Staff Phone Number'} <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                          <input
                            type="tel"
                            required
                            placeholder="018xxxxxxxx"
                            value={staffPhone}
                            onChange={(e) => setStaffPhone(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs font-bold text-slate-700">
                            {lang === 'bn' ? 'স্টাফ পাসওয়ার্ড' : 'Password'} <span className="text-rose-500">*</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setForgotRole('staff');
                              setIsForgotModalOpen(true);
                            }}
                            className="text-[11px] font-bold text-amber-700 hover:underline"
                          >
                            {lang === 'bn' ? 'আইডি / পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot ID / Password?'}
                          </button>
                        </div>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                          <input
                            type={showStaffPassword ? 'text' : 'password'}
                            required
                            placeholder="••••••••"
                            value={staffPassword}
                            onChange={(e) => setStaffPassword(e.target.value)}
                            className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                          />
                          <button
                            type="button"
                            onClick={() => setShowStaffPassword(!showStaffPassword)}
                            className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
                          >
                            {showStaffPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-slate-900 text-white font-black text-sm shadow-lg shadow-amber-600/20 transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50"
                      >
                        <span>{lang === 'bn' ? 'স্টাফ একাউন্টে লগইন করুন' : 'Log In to Staff Portal'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>

                    {/* Staff Registration Callout */}
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-amber-500/15 border border-amber-300 text-center space-y-2.5">
                      <div className="flex items-center justify-center gap-2 text-amber-900 font-black text-xs">
                        <Users className="w-4 h-4 text-amber-600" />
                        <span>{lang === 'bn' ? 'নতুন টেকনিশিয়ান / রাইডার হতে চান?' : 'Want to join as a Technician or Rider?'}</span>
                      </div>
                      <p className="text-[11px] text-amber-900/80 leading-relaxed">
                        {lang === 'bn'
                          ? 'কক্সবাজারে কাজ পেতে মাত্র ৩টি সহজ ধাপে আপনার ট্রেড ও এনআইডি তথ্য দিয়ে আবেদন করুন এবং প্রতিদিন ক্যাশ আয় নিশ্চিত করুন।'
                          : 'Apply in 3 quick steps with your trade and NID details to earn daily cash in Cox\'s Bazar.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsStaffModalOpen(true)}
                        className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-md shadow-amber-600/20 transition-all inline-flex items-center gap-1.5"
                      >
                        <span>{lang === 'bn' ? 'স্টাফ রেজিস্ট্রেশন করুন (৩-ধাপের আবেদন)' : 'Register as Staff (3-Step Application)'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Security Assurance */}
              <div className="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>{lang === 'bn' ? 'নিরাপদ ও এনক্রিপ্টেড ডাটা সুরক্ষা' : 'Secure & Encrypted Protection'}</span>
              </div>
            </div>
          </div>
        ) : (
          /* ============================================================== */
          /* LOGGED-IN CUSTOMER DASHBOARD                                   */
          /* ============================================================== */
          <div className="space-y-6 animate-fade-in">
            {/* Staff Role Alert Banner if Staff is logged in */}
            {customerUser.role === 'staff' && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row items-center justify-between gap-3 text-amber-900">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold shrink-0">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900">
                      {lang === 'bn' ? 'আপনি স্টাফ অ্যাকাউন্ট হিসেবে লগইন আছেন' : 'Logged in as Staff Member'}
                    </h4>
                    <p className="text-xs text-slate-600">
                      {lang === 'bn'
                        ? 'আপনার নির্ধারিত অর্ডার গ্রহণ ও কাজের স্ট্যাটাস আপডেট করতে ফিল্ড স্টাফ পোর্টাল ব্যবহার করুন।'
                        : 'Access your assigned field jobs and daily earnings in the Staff Portal.'}
                    </p>
                  </div>
                </div>
                <Link
                  to="/staff"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow transition-colors shrink-0 flex items-center gap-1.5"
                >
                  <span>{lang === 'bn' ? 'স্টাফ পোর্টালে যান' : 'Go to Staff Portal'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {/* ============================================================== */}
            {/* 1. PROFILE HEADER CARD                                         */}
            {/* ============================================================== */}
            <div className="bg-gradient-to-r from-slate-900 via-brand-darkBlue to-slate-900 rounded-3xl p-5 sm:p-7 text-white shadow-xl relative overflow-hidden border border-slate-800">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                {/* User Info */}
                <div className="flex items-center gap-4">
                  {customerUser.photoURL ? (
                    <img
                      src={customerUser.photoURL}
                      alt={customerUser.name}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-white/20 shadow-inner"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-blue to-emerald-500 text-white flex items-center justify-center font-black text-2xl shadow-inner shrink-0">
                      {(customerUser.name || 'G').charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                        {lang === 'bn' ? 'ভেরিফাইড গ্রাহক' : 'Verified Customer'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('profile')}
                        className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-200 border border-sky-400/30 hover:bg-sky-500/30 transition-colors inline-flex items-center gap-1"
                        title={lang === 'bn' ? 'এলাকা পরিবর্তন করতে ক্লিক করুন' : 'Click to change area'}
                      >
                        <MapPin className="w-3 h-3" />
                        <span>{getAreaName(customerUser.area || 'kolatoli')}</span>
                      </button>
                    </div>

                    <h1 className="text-xl sm:text-2xl font-black text-white">{customerUser.name}</h1>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-sky-200/90 font-medium">
                      {customerUser.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-sky-400" />
                          {customerUser.email}
                        </span>
                      )}
                      {customerUser.phone ? (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-sky-400" />
                          {customerUser.phone}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveTab('profile')}
                          className="text-amber-300 hover:underline flex items-center gap-1"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>+ ফোন নম্বর যোগ করুন</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Stat Counters & Logout */}
                <div className="flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-end gap-2.5 sm:gap-3 pt-4 md:pt-0 border-t md:border-t-0 border-white/10">
                  <div className="bg-white/10 px-4 py-2 rounded-2xl border border-white/10 text-center flex-1 sm:flex-initial">
                    <span className="text-[10px] text-sky-200 block font-medium">
                      {lang === 'bn' ? 'মোট অর্ডার' : 'Total Orders'}
                    </span>
                    <strong className="text-lg font-black text-white">{myBookings.length}</strong>
                  </div>

                  <div className="bg-white/10 px-4 py-2 rounded-2xl border border-white/10 text-center flex-1 sm:flex-initial">
                    <span className="text-[10px] text-sky-200 block font-medium">
                      {lang === 'bn' ? 'সক্রিয় কাজ' : 'Active Jobs'}
                    </span>
                    <strong className="text-lg font-black text-amber-300">{activeBookings.length}</strong>
                  </div>

                  <div className="bg-white/10 px-4 py-2 rounded-2xl border border-white/10 text-center flex-1 sm:flex-initial">
                    <span className="text-[10px] text-sky-200 block font-medium">
                      {lang === 'bn' ? 'মোট খরচ' : 'Total Spent'}
                    </span>
                    <strong className="text-lg font-black text-emerald-300">৳{totalSpent}</strong>
                  </div>

                  <button
                    onClick={logoutCustomer}
                    className="p-3 rounded-2xl bg-white/10 hover:bg-rose-500/40 text-white transition-colors"
                    title={lang === 'bn' ? 'লগআউট করুন' : 'Log out'}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* ============================================================== */}
            {/* 2. QUICK UTILITY SHORTCUTS BAR                                 */}
            {/* ============================================================== */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <button
                type="button"
                onClick={() => openBookingModal(null)}
                className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-brand-blue/50 hover:shadow-md transition-all text-left flex items-center gap-3 group active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-brand-blue/10 text-brand-blue flex items-center justify-center shrink-0 group-hover:bg-brand-blue group-hover:text-white transition-colors">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-800">
                    {lang === 'bn' ? 'নতুন সার্ভিস বুকিং' : 'Book a Service'}
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    {lang === 'bn' ? '১ ক্লিকে অর্ডার করুন' : 'Instant Request'}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('bookings');
                  if (myBookings.length > 0) setSelectedOrderModal(myBookings[0]);
                }}
                className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500/50 hover:shadow-md transition-all text-left flex items-center gap-3 group active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-800">
                    {lang === 'bn' ? 'অর্ডার ট্র্যাকিং' : 'Order Tracking'}
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    {lang === 'bn' ? 'প্রতিটি অর্ডারের লাইভ অবস্থা' : 'Live per-order tracking'}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleCopyPromo('ONECALL50')}
                className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-amber-500/50 hover:shadow-md transition-all text-left flex items-center gap-3 group active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-800">
                    {lang === 'bn' ? '৫০৳ ছাড় ভাউচার' : '50 BDT Off Promo'}
                  </h4>
                  <span className="text-[10px] text-emerald-600 font-bold font-mono">
                    {isCopiedPromo ? 'কপি হয়েছে ✓' : 'ONECALL50'}
                  </span>
                </div>
              </button>

              <a
                href="tel:01869544724"
                className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-rose-500/50 hover:shadow-md transition-all text-left flex items-center gap-3 group active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 group-hover:bg-rose-500 group-hover:text-white transition-colors">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-800">
                    {lang === 'bn' ? '২৪/৭ সাপোর্ট কল' : '24/7 Helpline'}
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    ০১৮৬৯-৫৪৪৭২৪
                  </span>
                </div>
              </a>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('reviews');
                  setIsWritingReview(true);
                }}
                className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-300 hover:border-amber-500 hover:shadow-md transition-all text-left flex items-center gap-3 group active:scale-[0.98] col-span-2 lg:col-span-1"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-sm">
                  <Star className="w-5 h-5 fill-amber-200 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-amber-950">
                    {lang === 'bn' ? 'রিভিউ ও রেটিং দিন' : 'Rate & Review'}
                  </h4>
                  <span className="text-[10px] text-amber-700 font-bold">
                    {lang === 'bn' ? 'মতামত লিখুন ★' : 'Post feedback'}
                  </span>
                </div>
              </button>
            </div>

            {/* ============================================================== */}
            {/* 3. CLEAN DASHBOARD TABS (BOOKINGS, PAYMENTS, PROFILE, OFFERS)   */}
            {/* ============================================================== */}
            <div className="flex border-b border-slate-200 gap-1 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5 flex-nowrap scroll-smooth">
              <button
                onClick={() => setActiveTab('bookings')}
                className={`pb-3 px-2.5 sm:px-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  activeTab === 'bookings'
                    ? 'border-brand-blue text-brand-blue font-black'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <ClipboardList className="w-4 h-4 shrink-0" />
                <span>{lang === 'bn' ? `আমার অর্ডার (${myBookings.length})` : `Orders (${myBookings.length})`}</span>
              </button>

              <button
                onClick={() => setActiveTab('reviews')}
                className={`pb-3 px-2.5 sm:px-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  activeTab === 'reviews'
                    ? 'border-brand-blue text-brand-blue font-black'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Star className="w-4 h-4 shrink-0 text-amber-500 fill-amber-400" />
                <span>{lang === 'bn' ? `রিভিউ ও মতামত (${allMyReviews.length})` : `Reviews (${allMyReviews.length})`}</span>
              </button>

              <button
                onClick={() => setActiveTab('payments')}
                className={`pb-3 px-2.5 sm:px-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  activeTab === 'payments'
                    ? 'border-brand-blue text-brand-blue font-black'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Wallet className="w-4 h-4 shrink-0" />
                <span>{lang === 'bn' ? 'মাই ওয়ালেট ও পেমেন্ট' : 'My Wallet'}</span>
              </button>

              <button
                onClick={() => setActiveTab('profile')}
                className={`pb-3 px-2.5 sm:px-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  activeTab === 'profile'
                    ? 'border-brand-blue text-brand-blue font-black'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Settings className="w-4 h-4 shrink-0" />
                <span>{lang === 'bn' ? 'প্রোফাইল ও এলাকা' : 'Profile'}</span>
              </button>

              <button
                onClick={() => setActiveTab('support')}
                className={`pb-3 px-2.5 sm:px-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  activeTab === 'support'
                    ? 'border-brand-blue text-brand-blue font-black'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Headphones className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{lang === 'bn' ? 'হেল্প ও সাপোর্ট' : 'Help & Support'}</span>
              </button>

              <button
                onClick={() => setActiveTab('offers')}
                className={`pb-3 px-2.5 sm:px-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  activeTab === 'offers'
                    ? 'border-brand-blue text-brand-blue font-black'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Gift className="w-4 h-4 shrink-0" />
                <span>{lang === 'bn' ? 'অফার ও কুপন' : 'Offers'}</span>
              </button>

              <button
                onClick={() => setActiveTab('custom')}
                className={`pb-3 px-2.5 sm:px-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  activeTab === 'custom'
                    ? 'border-brand-blue text-brand-blue font-black'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{lang === 'bn' ? `কাস্টম কাজ (${myCustomRequests.length})` : `Custom (${myCustomRequests.length})`}</span>
              </button>
            </div>

            {/* ============================================================== */}
            {/* TAB 1: BOOKINGS & ORDERS                                       */}
            {/* ============================================================== */}
            {activeTab === 'bookings' && (
              <div className="space-y-4 animate-fade-in">
                {/* Sub-filter if has bookings */}
                {myBookings.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                    <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setBookingFilterStatus('all')}
                        className={`px-3 py-1 rounded-lg transition-colors ${
                          bookingFilterStatus === 'all'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {lang === 'bn' ? `সব (${myBookings.length})` : `All (${myBookings.length})`}
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookingFilterStatus('active')}
                        className={`px-3 py-1 rounded-lg transition-colors ${
                          bookingFilterStatus === 'active'
                            ? 'bg-white text-brand-blue shadow-sm'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {lang === 'bn' ? `চলমান (${activeBookings.length})` : `Current (${activeBookings.length})`}
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookingFilterStatus('completed')}
                        className={`px-3 py-1 rounded-lg transition-colors ${
                          bookingFilterStatus === 'completed'
                            ? 'bg-white text-emerald-700 shadow-sm'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {lang === 'bn' ? `আগের অর্ডার (${completedBookings.length})` : `Previous (${completedBookings.length})`}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => openBookingModal(null)}
                      className="px-3.5 py-1.5 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white font-bold text-xs shadow-sm transition-colors flex items-center gap-1.5"
                    >
                      <span>+ নতুন সার্ভিস</span>
                    </button>
                  </div>
                )}

                {/* EMPTY STATE: WHEN NO BOOKINGS EXIST FOR THIS USER */}
                {myBookings.length === 0 ? (
                  <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/90 shadow-sm text-center space-y-6 animate-fade-in">
                    <div className="w-16 h-16 rounded-3xl bg-sky-50 text-brand-blue flex items-center justify-center mx-auto shadow-inner">
                      <PackageSearch className="w-8 h-8" />
                    </div>

                    <div className="max-w-md mx-auto space-y-1.5">
                      <h3 className="text-xl font-black text-slate-900">
                        {lang === 'bn' ? 'আপনার কোনো সার্ভিস অর্ডার এখনো নেই' : 'No Service Orders Yet'}
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {lang === 'bn'
                          ? 'কক্সবাজারের যেকোনো প্রান্তে এসি মেরামত, ক্লিনিং, প্লাম্বিং, ইলেকট্রিশিয়ান বা জরুরি পার্সেল ডেলিভারির জন্য এখনই সার্ভিস বুক করুন।'
                          : 'Book certified on-demand services across Cox\'s Bazar district in just 1 click.'}
                      </p>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => openBookingModal(null)}
                        className="px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-blue to-brand-darkBlue hover:from-brand-darkBlue hover:to-slate-900 text-white font-bold text-xs shadow-lg shadow-sky-500/20 inline-flex items-center gap-2 active:scale-95 transition-all"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>{lang === 'bn' ? 'প্রথম সার্ভিস বুক করুন (৫০৳ ছাড়)' : 'Book First Service (50 BDT Off)'}</span>
                      </button>
                    </div>

                    {/* Quick Pick Popular Services in Cox's Bazar */}
                    <div className="pt-4 border-t border-slate-100">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-3">
                        {lang === 'bn' ? 'কক্সবাজারের জনপ্রিয় সার্ভিসসমূহ:' : 'Popular Services in Cox\'s Bazar:'}
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-left">
                        {services.slice(0, 4).map((srv) => (
                          <div
                            key={srv.id}
                            onClick={() => openBookingModal(srv)}
                            className="p-3 rounded-2xl bg-slate-50 hover:bg-sky-50/70 border border-slate-200/80 hover:border-brand-blue/40 cursor-pointer transition-all flex flex-col justify-between"
                          >
                            <div>
                              <h4 className="font-bold text-xs text-slate-800 leading-snug">{srv.name}</h4>
                              <span className="text-[10px] text-slate-400 block mt-0.5">{srv.time}</span>
                            </div>
                            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200/50">
                              <span className="font-black text-xs text-slate-900">৳{srv.price}</span>
                              <span className="text-[10px] font-bold text-brand-blue flex items-center">
                                বুক করুন →
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* LIST OF USER'S ACTUAL BOOKINGS */
                  <div className="space-y-4">
                    {filteredBookings.map((b) => {
                      const matchedSrv = services.find((s) => s.id === b.serviceId);
                      return (
                        <div
                          key={b.id}
                          className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-black text-brand-blue font-mono">#{b.id}</span>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                    b.status === 'completed'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : b.status === 'in_progress'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-sky-100 text-sky-800'
                                  }`}
                                >
                                  {getStatusLabel(b.status)}
                                </span>
                              </div>
                              <h3 className="font-bold text-slate-900 text-base mt-1">
                                {b.serviceName}
                              </h3>
                            </div>

                            <div className="text-left sm:text-right">
                              <span className="text-lg font-black text-slate-900">৳{b.total}</span>
                              <span className="text-[11px] text-slate-400 block">
                                {b.date} • {String(b.paymentMethod || 'cod').toUpperCase()}
                              </span>
                            </div>
                          </div>

                          <div className="text-xs text-slate-600 space-y-1">
                            <p className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              {b.customerAddress} ({getAreaName(b.area)})
                            </p>
                            <p className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              {getTimeSlotLabel(b.timeSlot)}
                            </p>
                          </div>

                          {/* Inline Compact Live Tracking Bar Inside Each Order Card */}
                          {b.status !== 'cancelled' && (() => {
                            const orderSteps = [
                              { key: 'pending', labelBn: 'গৃহীত', labelEn: 'Received' },
                              { key: 'assigned', labelBn: 'কর্মী নির্ধারিত', labelEn: 'Assigned' },
                              { key: 'in_progress', labelBn: 'চলমান', labelEn: 'Working' },
                              { key: 'completed', labelBn: 'সম্পন্ন', labelEn: 'Done' },
                            ];
                            const idx = Math.max(0, orderSteps.findIndex((s) => s.key === b.status));
                            return (
                              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/80">
                                <div className="grid grid-cols-4 gap-1.5 text-center">
                                  {orderSteps.map((st, sIdx) => {
                                    const isDone = sIdx <= idx;
                                    const isCurr = sIdx === idx && b.status !== 'completed';
                                    return (
                                      <div key={st.key} className="space-y-1">
                                        <div
                                          className={`h-1.5 rounded-full transition-all ${
                                            isCurr
                                              ? 'bg-brand-blue animate-pulse'
                                              : isDone
                                              ? 'bg-emerald-500'
                                              : 'bg-slate-200'
                                          }`}
                                        />
                                        <span
                                          className={`block text-[10px] font-bold truncate ${
                                            isDone ? 'text-slate-900' : 'text-slate-400'
                                          }`}
                                        >
                                          {lang === 'bn' ? st.labelBn : st.labelEn}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}

                          {/* ASSIGNED FIELD STAFF PROFILE CARD (USER SEES STAFF DETAILS ONLY AFTER ADMIN APPROVAL) */}
                          {(b.staffApprovedByAdmin !== false && (b.assignedStaffDetails || b.assignedStaffId)) ? (() => {
                            const liveMember = b.assignedStaffId && staff ? staff.find((s) => s.id === b.assignedStaffId) : null;
                            const staffMember = liveMember
                              ? { ...(b.assignedStaffDetails || {}), ...liveMember }
                              : b.assignedStaffDetails;
                            if (!staffMember) return null;
                            const eta = b.estimatedArrival || staffMember.estimatedArrival || '২০ - ৩০ মিনিট';
                            const bRoleLabels = getServiceRoleLabels(b, lang, services);
                            return (
                              <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-50 via-blue-50/60 to-indigo-50/50 border border-sky-300 shadow-xs space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5 text-xs font-bold text-sky-950">
                                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>{lang === 'bn' ? bRoleLabels.adminApprovedHeaderBn : bRoleLabels.adminApprovedHeaderEn}</span>
                                  </div>
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                                    ✓ অনুমোদিত • NID ভেরিফাইড
                                  </span>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/90 p-3 rounded-xl border border-sky-100 shadow-xs">
                                  <div className="flex items-center gap-3 min-w-0">
                                    {staffMember.photo ? (
                                      <img
                                        src={staffMember.photo}
                                        alt={staffMember.name}
                                        className="w-13 h-13 rounded-2xl object-cover border-2 border-brand-blue shadow-sm shrink-0"
                                      />
                                    ) : (
                                      <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-brand-blue to-sky-600 text-white font-black text-lg flex items-center justify-center shrink-0 shadow-sm">
                                        {staffMember.name?.charAt(0) || 'S'}
                                      </div>
                                    )}
                                    <div className="space-y-0.5 min-w-0">
                                      <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5 truncate">
                                        <span>{staffMember.name}</span>
                                      </h4>
                                      <p className="text-xs text-brand-blue font-bold truncate">
                                        {staffMember.trade || staffMember.roleBn || staffMember.role || 'সার্ভিস স্পেশালিস্ট'}
                                      </p>
                                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
                                        <span className="font-semibold bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                                          💼 অভিজ্ঞতা: <strong>{staffMember.experience || '৪+ বছর প্রফেশনাল'}</strong>
                                        </span>
                                        <span className="text-amber-600 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                          ★ {staffMember.rating || 4.9} ({staffMember.ratingCount || staffMember.completedJobs || 1}+)
                                        </span>
                                        {(staffMember.coverageArea || staffMember.assignedArea) && (
                                          <span className="bg-sky-50 text-sky-800 px-2 py-0.5 rounded border border-sky-200 font-medium">
                                            📍 {getAreaName(staffMember.coverageArea || staffMember.assignedArea)}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  {/* Arrival ETA & Direct Call */}
                                  <div className="flex flex-wrap sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 border-t sm:border-t-0 pt-2 sm:pt-0 border-sky-100 shrink-0">
                                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-900 font-bold text-xs border border-amber-300/60 shadow-2xs">
                                      <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                                      <span>উপস্থিতি: <strong>{eta}</strong></span>
                                    </div>

                                    <a
                                      href={`tel:${staffMember.phone}`}
                                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-transform active:scale-95"
                                      title="টেকনিশিয়ানকে সরাসরি কল করুন"
                                    >
                                      <PhoneCall className="w-3.5 h-3.5" />
                                      <span>কল দিন ({staffMember.phone})</span>
                                    </a>
                                  </div>
                                </div>
                              </div>
                            );
                          })() : b.staffApprovalStatus === 'pending_admin' ? (
                            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2.5">
                              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                              <span>
                                <strong>অ্যাডমিন স্টাফ অনুমোদন করছেন:</strong> অনুমোদনের সাথে সাথেই এখানে কর্মীর ছবি, নাম, মোবাইল নম্বর ও বিস্তারিত দেখতে পাবেন।
                              </span>
                            </div>
                          ) : null}

                          {/* Online Payment Verification Status Badge */}
                          {b.paymentMethod !== 'cod' && (
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-slate-400">পেমেন্ট অবস্থা:</span>
                              {b.paymentStatus === 'paid' ? (
                                <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200 flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                  ✓ পেমেন্ট কনফার্মড ({String(b.paymentMethod || '').toUpperCase()})
                                </span>
                              ) : (
                                <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200 flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                                  ⏳ পেমেন্ট ভেরিফিকেশন চলছে (অ্যাডমিন চেক করছেন)
                                </span>
                              )}
                            </div>
                          )}

                          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedOrderModal(b)}
                                className="px-4 py-2 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-colors"
                              >
                                <MapPin className="w-3.5 h-3.5" />
                                <span>{lang === 'bn' ? 'অর্ডার ট্র্যাকিং ও বিস্তারিত' : 'Track & Order Details'}</span>
                              </button>
                              {matchedSrv && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    openBookingModal(matchedSrv, {
                                      customerName: b.customerName,
                                      customerPhone: b.customerPhone,
                                      customerAddress: b.customerAddress,
                                      pickupAddress: b.pickupAddress,
                                      area: b.area,
                                    })
                                  }
                                  className="px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0B4F9E] border border-sky-200 font-bold text-xs flex items-center gap-1.5 transition-colors"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>{lang === 'bn' ? 'আবার বুক করুন' : 'Rebook'}</span>
                                </button>
                              )}
                            </div>

                            {b.status === 'completed' && !b.reviewed && (
                              <button
                                type="button"
                                onClick={() => setReviewingBooking(b)}
                                className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs flex items-center gap-1.5 transition-colors"
                              >
                                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                                <span>{lang === 'bn' ? 'রিভিউ ও রেটিং দিন' : 'Rate & Review'}</span>
                              </button>
                            )}
                            {b.reviewed && (
                              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{lang === 'bn' ? 'রিভিউ সম্পন্ন হয়েছে' : 'Reviewed'}</span>
                              </span>
                            )}
                          </div>

                          {/* Customer Order Cancel Control (Pending = Self Cancel | Staff Booked = Locked + WhatsApp Cancel) */}
                          {b.status !== 'completed' && b.status !== 'cancelled' && (() => {
                            const hasAssignedStaff = Boolean(
                              b.assignedStaffId ||
                                b.staffApprovalStatus === 'pending_admin' ||
                                b.status === 'assigned' ||
                                b.status === 'in_progress'
                            );
                            const waDigits = String(brandInfo?.whatsapp || brandInfo?.hotline || '01869544724')
                              .replace(/[^\d]/g, '')
                              .replace(/^88/, '');
                            const waText = encodeURIComponent(
                              `আসসালামু আলাইকুম, আমি আমার অর্ডার #${b.id} (${b.serviceName}) বাতিল করতে চাই। আমার নাম: ${b.customerName || ''}, মোবাইল: ${b.customerPhone || ''}।`
                            );
                            return (
                              <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                                {!hasAssignedStaff && b.status === 'pending' ? (
                                  confirmCancelOrderId === b.id ? (
                                    <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
                                      <span className="text-[11px] font-bold text-rose-800">
                                        {lang === 'bn' ? 'সত্যিই অর্ডারটি বাতিল করতে চান?' : 'Confirm cancelling this order?'}
                                      </span>
                                      <div className="flex items-center gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            cancelBookingByCustomer(b.id);
                                            setConfirmCancelOrderId(null);
                                          }}
                                          className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black"
                                        >
                                          {lang === 'bn' ? 'হ্যাঁ, বাতিল করুন' : 'Yes, Cancel'}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmCancelOrderId(null)}
                                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-[11px] font-bold"
                                        >
                                          {lang === 'bn' ? 'থাক' : 'Keep'}
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmCancelOrderId(b.id)}
                                      className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold transition-colors"
                                    >
                                      {lang === 'bn' ? 'অর্ডার বাতিল করুন' : 'Cancel Order'}
                                    </button>
                                  )
                                ) : (
                                  <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 p-2.5 rounded-xl">
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-black text-slate-700">
                                      <Lock className="w-3.5 h-3.5 text-amber-600" />
                                      <span>
                                        {lang === 'bn'
                                          ? 'স্টাফ বুকিং হওয়ায় সরাসরি বাতিল লকড'
                                          : 'Cancel Locked (Staff Assigned)'}
                                      </span>
                                    </span>
                                    <a
                                      href={`https://wa.me/88${waDigits}?text=${waText}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1.5 shadow-xs"
                                    >
                                      <MessageCircle className="w-3.5 h-3.5" />
                                      <span>{lang === 'bn' ? 'WhatsApp-এ বাতিলের অনুরোধ' : 'Request Cancel on WhatsApp'}</span>
                                    </a>
                                  </div>
                                )}
                              </div>
                            );
                          })()}

                          {/* Inline Review Form */}
                          {reviewingBooking?.id === b.id && (
                            <form
                              onSubmit={handleReviewSubmit}
                              className="mt-4 p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3 animate-slide-up"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <strong className="text-xs text-slate-800">
                                    {lang === 'bn' ? 'সার্ভিস রেটিং দিন:' : 'Rate Service:'}
                                  </strong>
                                  <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <button
                                        key={star}
                                        type="button"
                                        onClick={() => setReviewRating(star)}
                                        className="p-0.5"
                                      >
                                        <Star
                                          className={`w-5 h-5 ${
                                            star <= reviewRating
                                              ? 'text-amber-500 fill-amber-400'
                                              : 'text-slate-300'
                                          }`}
                                        />
                                      </button>
                                    ))}
                                  </div>
                                </div>
                                {b.assignedStaffId && (
                                  <div className="flex items-center justify-between">
                                    <strong className="text-xs text-slate-800">
                                      {lang === 'bn'
                                        ? `কর্মীর রেটিং (${b.assignedStaffDetails?.name || 'স্টাফ'}):`
                                        : `Rate Staff (${b.assignedStaffDetails?.name || 'Worker'}):`}
                                    </strong>
                                    <div className="flex items-center gap-1">
                                      {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                          key={star}
                                          type="button"
                                          onClick={() => setReviewStaffRating(star)}
                                          className="p-0.5"
                                        >
                                          <Star
                                            className={`w-5 h-5 ${
                                              star <= reviewStaffRating
                                                ? 'text-sky-500 fill-sky-400'
                                                : 'text-slate-300'
                                            }`}
                                          />
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                              <textarea
                                rows="2"
                                required
                                placeholder={lang === 'bn' ? 'সার্ভিসটি কেমন ছিল তা সংক্ষেপে লিখুন...' : 'Write briefly how the service was...'}
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-amber-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                              ></textarea>
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setReviewingBooking(null)}
                                  className="px-3 py-1.5 rounded-lg bg-white text-slate-600 text-xs font-semibold border border-slate-200"
                                >
                                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                                </button>
                                <button
                                  type="submit"
                                  className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow"
                                >
                                  {lang === 'bn' ? 'রিভিউ জমা দিন' : 'Submit Review'}
                                </button>
                              </div>
                            </form>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB: CUSTOMER REVIEWS & RATINGS (CLIENT SUBMISSION & HISTORY)  */}
            {/* ============================================================== */}
            {activeTab === 'reviews' && (
              <div className="space-y-6 animate-fade-in">
                {/* Header Card with Write Review Action */}
                <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 inline-block">
                      {lang === 'bn' ? 'গ্রাহক মতামত ও রেটিং' : 'Customer Feedback'}
                    </span>
                    <h3 className="text-lg sm:text-xl font-black text-slate-900">
                      {lang === 'bn' ? 'আপনার মূল্যবান রিভিউ ও অভিজ্ঞতা' : 'Your Reviews & Feedback'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {lang === 'bn'
                        ? 'আপনার রিভিউ আমাদের সার্ভিসের মান নিশ্চিত করতে ও অন্যদের সেরা সেবা বেছে নিতে সাহায্য করে।'
                        : 'Your ratings help us maintain service excellence and assist others.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsWritingReview(!isWritingReview)}
                    className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-black text-xs shadow-md glow-amber transition-all active:scale-95 flex items-center justify-center gap-2 shrink-0"
                  >
                    <Star className="w-4 h-4 fill-amber-200 text-amber-100" />
                    <span>
                      {isWritingReview
                        ? (lang === 'bn' ? 'ফরম বন্ধ করুন ✕' : 'Close Form ✕')
                        : (lang === 'bn' ? 'নতুন রিভিউ লিখুন ✍️' : 'Write a Review ✍️')}
                    </span>
                  </button>
                </div>

                {/* REVIEW SUBMISSION FORM CARD */}
                {isWritingReview && (
                  <form
                    onSubmit={handleDirectReviewSubmit}
                    className="bg-gradient-to-br from-amber-50/50 via-white to-sky-50/30 rounded-3xl p-5 sm:p-7 border-2 border-amber-300 shadow-lg space-y-4 sm:space-y-5 animate-slide-up"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-amber-200/60">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-black text-sm shadow-sm">
                          ★
                        </div>
                        <h4 className="font-black text-slate-900 text-sm sm:text-base">
                          {lang === 'bn' ? 'সার্ভিসের অভিজ্ঞতা রেটিং ও মতামত লিখুন' : 'Rate & Write Your Experience'}
                        </h4>
                      </div>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-100/80 px-2.5 py-0.5 rounded-full border border-amber-300">
                        {lang === 'bn' ? 'ভেরিফাইড রিভিউ' : 'Verified Review'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Select Service */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'কোন সার্ভিসটির ওপর রিভিউ দিচ্ছেন?' : 'Select Service:'} <span className="text-rose-500">*</span>
                        </label>
                        <select
                          value={customReviewService}
                          onChange={(e) => setCustomReviewService(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white font-bold text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400/50 shadow-xs"
                          required
                        >
                          {myBookings.length > 0 && (
                            <optgroup label={lang === 'bn' ? 'আমার সাম্প্রতিক অর্ডারসমূহ' : 'My Recent Orders'}>
                              {myBookings.map((b) => (
                                <option key={b.id} value={b.serviceName}>
                                  {b.serviceName} ({b.date || 'সাম্প্রতিক'})
                                </option>
                              ))}
                            </optgroup>
                          )}
                          <optgroup label={lang === 'bn' ? 'কক্সবাজারের প্রধান সেবাসমূহ' : 'All Services'}>
                            <option value="যানবাহন ভাড়া ও বুকিং (সিএনজি/কার/বাইক/জিপ/অটো)">যানবাহন ভাড়া ও বুকিং (সিএনজি/কার/বাইক/জিপ/অটো)</option>
                            <option value="এসি ও ইলেকট্রিক মেরামত সেবা">এসি ও ইলেকট্রিক মেরামত সেবা</option>
                            <option value="জরুরি প্রেসক্রিপশন ওষুধ ডেলিভারি">জরুরি প্রেসক্রিপশন ওষুধ ডেলিভারি</option>
                            <option value="টাটকা কাঁচাবাজার ও মাছ-মাংস বাজার">টাটকা কাঁচাবাজার ও মাছ-মাংস বাজার</option>
                            <option value="বাসা পরিবর্তন ও মালামাল পরিবহন">বাসা পরিবর্তন ও মালামাল পরিবহন</option>
                            <option value="খাবার ও পার্সেল হোম ডেলিভারি">খাবার ও পার্সেল হোম ডেলিভারি</option>
                            <option value="কক্সবাজার ভ্রমণ ও টিকেট বুকিং">কক্সবাজার ভ্রমণ ও টিকেট বুকিং</option>
                            <option value="সার্বিক অন-ডিমান্ড ওয়ান কল সার্ভিস">সার্বিক অন-ডিমান্ড ওয়ান কল সার্ভিস</option>
                          </optgroup>
                        </select>
                      </div>

                      {/* Select Area */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'আপনার সার্ভিস এরিয়া (কক্সবাজার জোন)' : 'Your Service Area:'}
                        </label>
                        <select
                          value={customReviewArea}
                          onChange={(e) => setCustomReviewArea(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white font-bold text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400/50 shadow-xs"
                        >
                          {dhakaAreas.map((a) => (
                            <option key={a.id} value={a.id}>
                              {getAreaName(a)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Interactive Star Rating */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {lang === 'bn' ? 'কাজের মান অনুযায়ী স্টার রেটিং দিন:' : 'Overall Star Rating:'} <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex flex-wrap items-center gap-2 bg-white p-3 rounded-2xl border border-amber-200/80 w-fit">
                        <div className="flex items-center">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setCustomReviewRating(star)}
                              className="p-1 hover:scale-125 transition-transform"
                              title={`${star} Star`}
                            >
                              <Star
                                className={`w-6 h-6 sm:w-7 sm:h-7 ${
                                  star <= customReviewRating
                                    ? 'text-amber-500 fill-amber-400 drop-shadow-xs'
                                    : 'text-slate-200'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                        <span className="ml-1 font-black text-xs text-amber-700">
                          {customReviewRating === 5 && (lang === 'bn' ? '🌟 ৫/৫ অসাধারণ সার্ভিস!' : '5/5 Excellent')}
                          {customReviewRating === 4 && (lang === 'bn' ? '😊 ৪/৫ খুব ভালো' : '4/5 Very Good')}
                          {customReviewRating === 3 && (lang === 'bn' ? '🙂 ৩/৫ ভালো' : '3/5 Good')}
                          {customReviewRating === 2 && (lang === 'bn' ? '😐 ২/৫ মোটামুটি' : '2/5 Fair')}
                          {customReviewRating === 1 && (lang === 'bn' ? '😞 ১/৫ অসন্তুষ্ট' : '1/5 Poor')}
                        </span>
                      </div>
                    </div>

                    {/* Review Comments */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {lang === 'bn' ? 'আপনার মন্তব্য ও পরামর্শ বিস্তারিত লিখুন:' : 'Your Review & Comments:'} <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        rows="3"
                        required
                        value={customReviewComment}
                        onChange={(e) => setCustomReviewComment(e.target.value)}
                        placeholder={
                          lang === 'bn'
                            ? 'সার্ভিসটি আপনার কেমন লেগেছে? টেকনিশিয়ান সময়মতো এসেছিলেন কি না এবং অন্যদেরকে এই সার্ভিস নেওয়ার বিষয়ে আপনার পরামর্শ কী—তা বিস্তারিত লিখুন...'
                            : 'Describe your experience with the service, timing, and technician professionalism...'
                        }
                        className="w-full p-3.5 rounded-2xl border border-slate-200 bg-white text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400/50 shadow-inner resize-y leading-relaxed"
                      ></textarea>
                    </div>

                    {/* Submit Actions */}
                    <div className="flex items-center justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setIsWritingReview(false)}
                        className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                      >
                        {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                      </button>
                      <button
                        type="submit"
                        className="px-7 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-black text-xs shadow-md glow-amber flex items-center gap-2 transition-all active:scale-95"
                      >
                        <Sparkles className="w-4 h-4 text-amber-200" />
                        <span>{lang === 'bn' ? 'রিভিউ সাবমিট করুন' : 'Submit Review'}</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* MY SUBMITTED REVIEWS LIST */}
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <h4 className="font-black text-slate-900 text-xs sm:text-sm">
                      {lang === 'bn' ? `আমার সাবমিটকৃত রিভিউসমূহ (${allMyReviews.length})` : `My Submitted Reviews (${allMyReviews.length})`}
                    </h4>
                    <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium">
                      {lang === 'bn' ? 'অ্যাডমিন অনুমোদনের পর ওয়েবসাইটে লাইভ হবে' : 'Goes live after admin review'}
                    </span>
                  </div>

                  {allMyReviews.length === 0 ? (
                    <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-slate-200/90 shadow-sm space-y-3">
                      <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto">
                        <Star className="w-7 h-7 fill-amber-400 text-amber-500" />
                      </div>
                      <h4 className="font-black text-slate-900 text-base">
                        {lang === 'bn' ? 'এখনো কোনো রিভিউ দেননি' : 'No Reviews Posted Yet'}
                      </h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        {lang === 'bn'
                          ? 'আমাদের নেওয়া যেকোনো সার্ভিসের অভিজ্ঞতা ও রেটিং দিন। আপনার মতামত আমাদের জন্য অত্যন্ত মূল্যবান।'
                          : 'Share your service experience and rating with us today.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsWritingReview(true)}
                        className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-md transition-all inline-flex items-center gap-1.5"
                      >
                        <Star className="w-3.5 h-3.5 fill-amber-200 text-amber-100" />
                        <span>{lang === 'bn' ? 'প্রথম রিভিউটি লিখুন' : 'Write First Review'}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {allMyReviews.map((rev) => {
                        const isPending = rev.status === 'pending';

                        return (
                          <div
                            key={rev.id}
                            className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-2.5 hover:shadow-md transition-shadow"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
                              <div>
                                <span className="text-[10px] font-bold text-brand-blue uppercase tracking-wider block">
                                  {rev.serviceName || 'সার্ভিস অভিজ্ঞতা'}
                                </span>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <div className="flex items-center text-amber-500">
                                    {[...Array(5)].map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`w-3.5 h-3.5 ${
                                          i < (rev.rating || 5)
                                            ? 'fill-amber-400 text-amber-400'
                                            : 'text-slate-200'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                  <span className="text-xs font-black text-slate-800">
                                    {rev.rating || 5}.0
                                  </span>
                                  <span className="text-[11px] text-slate-400">
                                    • {rev.date || 'সাম্প্রতিক'}
                                  </span>
                                </div>
                              </div>

                              <span
                                className={`text-[10px] font-black px-2.5 py-1 rounded-full border self-start sm:self-auto flex items-center gap-1.5 ${
                                  isPending
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    isPending ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'
                                  }`}
                                ></span>
                                {isPending
                                  ? (lang === 'bn' ? 'অ্যাডমিন পর্যালোচনায় রয়েছে' : 'Pending Approval')
                                  : (lang === 'bn' ? 'অনুমোদিত ও ওয়েবসাইটে লাইভ' : 'Approved & Live')}
                              </span>
                            </div>

                            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                              "{rev.comment}"
                            </p>

                            <div className="text-[10px] sm:text-[11px] text-slate-400 flex items-center gap-2 pt-1">
                              <span>📍 {getAreaName(rev.area || 'kolatoli')}</span>
                              <span>•</span>
                              <span>{lang === 'bn' ? 'গ্রাহক:' : 'Customer:'} {rev.customerName || 'ভেরিফাইড ইউজার'}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 2: MY WALLET (PAYMENT HISTORY, REFUNDS & TX DETAILS)       */}
            {/* ============================================================== */}
            {activeTab === 'payments' && (() => {
              const walletTxList = myBookings.filter((b) => {
                if (walletFilter === 'refunds') {
                  return b.refundStatus || b.paymentStatus === 'refunded' || (b.status === 'cancelled' && b.paymentMethod !== 'cod');
                }
                if (walletFilter === 'payments') {
                  return b.paymentStatus === 'paid' || b.paymentStatus === 'pending_verification';
                }
                return true;
              });
              const pendingVerifyTotal = myBookings
                .filter((b) => b.paymentStatus === 'pending_verification')
                .reduce((s, b) => s + (Number(b.total) || 0), 0);

              return (
              <div className="space-y-4 animate-fade-in">
                {/* Blue & White Wallet Balance & Summary Banner */}
                <div className="bg-gradient-to-br from-[#062E5D] via-[#0B4F9E] to-sky-700 rounded-3xl p-5 sm:p-7 text-white shadow-lg space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                        <Wallet className="w-6 h-6 text-sky-200" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-sky-200 block">
                          {lang === 'bn' ? 'ওয়ান কল মাই ওয়ালেট' : 'One Call My Wallet'}
                        </span>
                        <h3 className="text-lg sm:text-xl font-black">
                          {lang === 'bn' ? 'পেমেন্ট হিস্ট্রি, রিফান্ড ও লেনদেন' : 'Payment History, Refunds & Transactions'}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="bg-white/10 border border-white/15 rounded-2xl p-3">
                      <span className="text-[10px] text-sky-200 block">
                        {lang === 'bn' ? 'মোট পরিশোধ' : 'Total Paid'}
                      </span>
                      <strong className="text-base sm:text-xl font-black">৳{totalSpent}</strong>
                    </div>
                    <div className="bg-white/10 border border-white/15 rounded-2xl p-3">
                      <span className="text-[10px] text-sky-200 block">
                        {lang === 'bn' ? 'রিফান্ড প্রাপ্ত' : 'Refunded'}
                      </span>
                      <strong className="text-base sm:text-xl font-black text-emerald-300">৳{totalRefunded}</strong>
                    </div>
                    <div className="bg-white/10 border border-white/15 rounded-2xl p-3">
                      <span className="text-[10px] text-sky-200 block">
                        {lang === 'bn' ? 'ভেরিফিকেশন বাকি' : 'Pending'}
                      </span>
                      <strong className="text-base sm:text-xl font-black text-amber-300">৳{pendingVerifyTotal}</strong>
                    </div>
                  </div>
                </div>

                {/* Wallet Filter Bar & Transaction List */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                      {[
                        { id: 'all', bn: 'সব লেনদেন', en: 'All Transactions' },
                        { id: 'payments', bn: 'পেমেন্ট হিস্ট্রি', en: 'Payment History' },
                        { id: 'refunds', bn: 'রিফান্ড ও আবেদন', en: 'Refunds' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setWalletFilter(tab.id)}
                          className={`px-3 py-1.5 rounded-lg transition-colors ${
                            walletFilter === tab.id ? 'bg-white text-[#062E5D] shadow-xs' : 'text-slate-500'
                          }`}
                        >
                          {lang === 'bn' ? tab.bn : tab.en}
                        </button>
                      ))}
                    </div>
                  </div>

                  {walletTxList.length === 0 ? (
                    <div className="text-center py-8 space-y-2">
                      <Wallet className="w-10 h-10 text-slate-300 mx-auto" />
                      <h4 className="text-sm font-bold text-slate-700">
                        {lang === 'bn' ? 'এই তালিকায় কোনো লেনদেন নেই' : 'No Wallet Transactions Found'}
                      </h4>
                      <p className="text-xs text-slate-400">
                        {lang === 'bn' ? 'আপনার সার্ভিস পেমেন্ট ও রিফান্ড এখানে দেখতে পাবেন।' : 'Your order payments and refunds appear here.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {walletTxList.map((b) => {
                        const isRefunded = b.refundStatus === 'refunded' || b.paymentStatus === 'refunded';
                        const isRefundReq = b.refundStatus === 'requested';
                        const canRequestRefund =
                          b.status === 'cancelled' &&
                          b.paymentMethod !== 'cod' &&
                          b.paymentStatus === 'paid' &&
                          !b.refundStatus;

                        return (
                          <div
                            key={b.id}
                            className="p-4 rounded-2xl bg-slate-50 hover:bg-sky-50/40 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-black text-xs text-[#0B4F9E] font-mono">#{b.id}</span>
                                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                                  {b.paymentMethod || 'cod'}
                                </span>
                                {isRefunded ? (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                    ✓ রিফান্ড সম্পন্ন (৳{b.refundAmount ?? b.total})
                                  </span>
                                ) : isRefundReq ? (
                                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                                    ⏳ রিফান্ড প্রক্রিয়াধীন
                                  </span>
                                ) : b.paymentStatus === 'paid' ? (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                    {lang === 'bn' ? '✓ পরিশোধিত' : '✓ Paid'}
                                  </span>
                                ) : b.paymentStatus === 'pending_verification' ? (
                                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                                    ⏳ ভেরিফিকেশন চলছে
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">
                                    {lang === 'bn' ? 'কাজ শেষে ক্যাশ (COD)' : 'Unpaid (COD)'}
                                  </span>
                                )}
                              </div>
                              <p className="font-bold text-slate-900 text-xs sm:text-sm truncate">{b.serviceName}</p>
                              <p className="text-[11px] text-slate-500">
                                {b.date} • {b.transactionId ? `TrxID: ${b.transactionId}` : `Sender: ${b.paymentSenderNumber || b.customerPhone || 'N/A'}`}
                              </p>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                              <strong className="text-base font-black text-slate-900">৳{b.total}</strong>
                              <button
                                type="button"
                                onClick={() => setSelectedTxModal(b)}
                                className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#0B4F9E] hover:text-white text-[#062E5D] border border-sky-200 font-bold text-[11px] transition-colors"
                              >
                                {lang === 'bn' ? 'বিস্তারিত' : 'Details'}
                              </button>
                              {canRequestRefund && (
                                <button
                                  type="button"
                                  onClick={() => requestBookingRefund(b.id)}
                                  className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[11px]"
                                >
                                  {lang === 'bn' ? 'রিফান্ড চান' : 'Refund'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
              );
            })()}

            {/* ============================================================== */}
            {/* TAB 3: PROFILE SETTINGS, REAL-TIME PHOTO & PASSWORD UPDATE     */}
            {/* ============================================================== */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6 animate-fade-in">
                <div>
                  <h3 className="font-black text-slate-900 text-base">
                    {lang === 'bn' ? 'প্রোফাইল, ছবি ও নিরাপত্তা সেটিংস' : 'Profile, Photo & Security Settings'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {lang === 'bn'
                      ? 'আপনার প্রোফাইল ছবি, নাম, মোবাইল নম্বর, ঠিকানা এবং পাসওয়ার্ড রিয়েল-টাইমে আপডেট করুন।'
                      : 'Update your profile photo, name, phone, address, and password in real time.'}
                  </p>
                </div>

                {profileSaveError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                    <span>{profileSaveError}</span>
                  </div>
                )}
                {profileSaveSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                    <span>{profileSaveSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleSaveProfile} className="space-y-4 max-w-lg text-xs">
                  {/* Profile Photo Real-Time Upload */}
                  <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    {profilePhoto ? (
                      <img
                        src={profilePhoto}
                        alt={profileName}
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-brand-blue shadow-sm shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-blue to-emerald-500 text-white font-black text-2xl flex items-center justify-center shrink-0">
                        {(profileName || customerUser.name || 'G').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="space-y-1.5">
                      <label className="px-4 py-2 rounded-xl bg-white hover:bg-sky-50 text-brand-blue border border-sky-200 font-bold cursor-pointer inline-flex items-center gap-2 shadow-2xs transition-colors">
                        <Camera className="w-4 h-4" />
                        <span>{lang === 'bn' ? 'প্রোফাইল ছবি পরিবর্তন করুন' : 'Change Profile Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleProfilePhotoChange}
                        />
                      </label>
                      <p className="text-[10px] text-slate-500">
                        {lang === 'bn' ? 'ছবি বাছাই করার সাথে সাথেই রিয়েল-টাইমে সেভ হবে' : 'Saves instantly when selected'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      {lang === 'bn' ? 'আপনার পূর্ণ নাম' : 'Full Name'}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      {lang === 'bn' ? 'ইমেইল অ্যাড্রেস (লগইন অ্যাকাউন্ট)' : 'Email Address'}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="email"
                        disabled
                        value={customerUser.email || ''}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50 text-slate-500 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      {lang === 'bn' ? 'মোবাইল নম্বর' : 'Phone Number'}
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="tel"
                        placeholder="018xxxxxxxx"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      {lang === 'bn' ? 'আপনার এরিয়া (কক্সবাজার জোন)' : 'Your Delivery Area (Cox\'s Bazar)'}
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <select
                        value={profileArea}
                        onChange={(e) => setProfileArea(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                      >
                        {dhakaAreas.map((area) => (
                          <option key={area.id} value={area.id}>
                            {area.name} (ফি: ৳{area.fee})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label className="block font-bold text-slate-700">
                        {lang === 'bn' ? 'সম্পূর্ণ ঠিকানা (বাসা/হোটেল ও রোড)' : 'Full Address (House/Hotel)'}
                      </label>
                      <button
                        type="button"
                        disabled={isDetectingLocation}
                        onClick={async () => {
                          const res = await detectCustomerLocation({ silent: false, autoSelectArea: true });
                          if (res?.ok) {
                            setProfileAddress(res.address);
                            if (res.areaId) setProfileArea(res.areaId);
                          }
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 disabled:opacity-50"
                      >
                        {isDetectingLocation ? <Loader2 className="w-3 h-3 animate-spin" /> : <LocateFixed className="w-3 h-3" />}
                        <span>{lang === 'bn' ? '📍 বর্তমান লোকেশন নিন' : 'Auto GPS'}</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="হোটেল/বাসা নম্বর, রোড বা ল্যান্ডমার্ক"
                      value={profileAddress}
                      onChange={(e) => setProfileAddress(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                    />
                  </div>

                  {/* Password Change Sub-section */}
                  <div className="pt-3 border-t border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="font-black text-slate-800 flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-brand-blue" />
                        <span>{lang === 'bn' ? 'পাসওয়ার্ড পরিবর্তন করুন (ঐচ্ছিক)' : 'Change Password (Optional)'}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowProfilePw((v) => !v)}
                        className="text-[11px] font-bold text-brand-blue hover:underline"
                      >
                        {showProfilePw ? (lang === 'bn' ? 'লুকান' : 'Hide') : (lang === 'bn' ? 'দেখুন' : 'Show')}
                      </button>
                    </div>

                    {customerUser.firebaseUser && (
                      <input
                        type={showProfilePw ? 'text' : 'password'}
                        placeholder={lang === 'bn' ? 'বর্তমান পাসওয়ার্ড (যদি ইমেইল দিয়ে খোলা হয়)' : 'Current password'}
                        value={currentPasswordInput}
                        onChange={(e) => setCurrentPasswordInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                      />
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type={showProfilePw ? 'text' : 'password'}
                        placeholder={lang === 'bn' ? 'নতুন পাসওয়ার্ড (৬+ অক্ষর)' : 'New password (6+ chars)'}
                        value={newPasswordInput}
                        onChange={(e) => setNewPasswordInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                      />
                      <input
                        type={showProfilePw ? 'text' : 'password'}
                        placeholder={lang === 'bn' ? 'নতুন পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm new password'}
                        value={confirmPasswordInput}
                        onChange={(e) => setConfirmPasswordInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="px-6 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white font-bold text-xs shadow-md shadow-sky-500/20 transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>
                        {isSavingProfile
                          ? (lang === 'bn' ? 'আপডেট হচ্ছে...' : 'Saving...')
                          : (lang === 'bn' ? 'পরিবর্তন সংরক্ষণ করুন (রিয়েল-টাইম)' : 'Save Changes')}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB: HELP & SUPPORT (WHATSAPP LIVE CHAT / COMPLAINT / HOTLINE) */}
            {/* ============================================================== */}
            {activeTab === 'support' && (
              <div className="space-y-4 animate-fade-in">
                <div className="bg-gradient-to-br from-[#062E5D] via-[#0B4F9E] to-sky-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25">
                    <Headphones className="w-3.5 h-3.5 text-emerald-300" />
                    24/7 One Call Help Desk
                  </span>
                  <h3 className="text-xl font-black">
                    {lang === 'bn' ? 'হেল্প, সাপোর্ট ও অভিযোগ কেন্দ্র' : 'Help, Support & Customer Complaint'}
                  </h3>
                  <p className="text-xs text-sky-100/90 max-w-xl leading-relaxed">
                    {lang === 'bn'
                      ? 'কোনো সার্ভিস বা অর্ডার নিয়ে অভিযোগ, রিফান্ড বা জরুরি সহায়তা লাগলে সরাসরি আমাদের WhatsApp-এ মেসেজ দিন অথবা হটলাইনে কল করুন।'
                      : 'Reach our support team instantly via WhatsApp Live Chat, Hotline Call, or Email.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <a
                    href={`https://wa.me/88${String(brandInfo.whatsapp || brandInfo.hotline || '01869544724').replace(/\D/g, '')}?text=${encodeURIComponent(
                      `আসসালামু আলাইকুম, আমি ${customerUser?.name || 'গ্রাহক'} (${customerUser?.phone || ''}) — ওয়ান কল সার্ভিস সাপোর্ট/অভিযোগ জানাতে চাই।`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white rounded-3xl p-5 border border-emerald-200 hover:border-emerald-400 shadow-xs hover:shadow-md transition-all space-y-2.5"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <MessageCircle className="w-6 h-6" />
                    </div>
                    <h4 className="font-black text-sm text-slate-900">
                      {lang === 'bn' ? 'WhatsApp লাইভ চ্যাট ও অভিযোগ' : 'WhatsApp Live Chat / Complaint'}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {brandInfo.whatsapp || brandInfo.hotline}
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-700">
                      {lang === 'bn' ? 'WhatsApp-এ মেসেজ দিন →' : 'Chat on WhatsApp →'}
                    </span>
                  </a>

                  <a
                    href={`tel:${brandInfo.hotline}`}
                    className="bg-white rounded-3xl p-5 border border-sky-200 hover:border-[#0B4F9E] shadow-xs hover:shadow-md transition-all space-y-2.5"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-sky-50 text-[#0B4F9E] flex items-center justify-center">
                      <PhoneCall className="w-6 h-6" />
                    </div>
                    <h4 className="font-black text-sm text-slate-900">
                      {lang === 'bn' ? '২৪/৭ সাপোর্ট হটলাইন' : '24/7 Support Number'}
                    </h4>
                    <p className="text-xs text-slate-500 font-mono font-bold">{brandInfo.hotline}</p>
                    <span className="inline-flex items-center gap-1 text-xs font-black text-[#0B4F9E]">
                      {lang === 'bn' ? 'সরাসরি কল করুন →' : 'Call Support Now →'}
                    </span>
                  </a>

                  <a
                    href={`mailto:${brandInfo.email}`}
                    className="bg-white rounded-3xl p-5 border border-slate-200 hover:border-[#0B4F9E] shadow-xs hover:shadow-md transition-all space-y-2.5"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center">
                      <Mail className="w-6 h-6" />
                    </div>
                    <h4 className="font-black text-sm text-slate-900">
                      {lang === 'bn' ? 'অফিসিয়াল সাপোর্ট ইমেইল' : 'Official Email'}
                    </h4>
                    <p className="text-xs text-slate-500 truncate">{brandInfo.email}</p>
                    <span className="inline-flex items-center gap-1 text-xs font-black text-slate-700">
                      {lang === 'bn' ? 'ইমেইল পাঠান →' : 'Send Email →'}
                    </span>
                  </a>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 4: OFFERS & CASHBACK VOUCHERS                              */}
            {/* ============================================================== */}
            {activeTab === 'offers' && (
              <div className="space-y-4 animate-fade-in">
                <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-brand-blue rounded-3xl p-6 sm:p-8 text-white shadow-lg space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20 text-white border border-white/30">
                        {lang === 'bn' ? 'গ্রাহক স্বাগতম গিফট' : 'Welcome Offer'}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black">
                        {lang === 'bn' ? 'যেকোনো সার্ভিসে সরাসরি ৫০৳ ছাড়!' : 'Get 50 BDT Off on Any Service!'}
                      </h3>
                      <p className="text-xs text-white/90">
                        {lang === 'bn'
                          ? 'কক্সবাজারের যেকোনো হোম সার্ভিস বা রিপেয়ার অর্ডারে প্রোমোকোডটি ব্যবহার করুন।'
                          : 'Use promo code at checkout on your service booking.'}
                      </p>
                    </div>

                    <div className="bg-white/10 p-3 rounded-2xl border border-white/20 text-center shrink-0">
                      <span className="text-[10px] text-white/80 block mb-1">কুপন কোড:</span>
                      <button
                        type="button"
                        onClick={() => handleCopyPromo('ONECALL50')}
                        className="px-4 py-2 rounded-xl bg-white text-emerald-800 font-mono font-black text-sm shadow hover:bg-slate-100 transition-colors flex items-center gap-2"
                      >
                        <span>ONECALL50</span>
                        <Copy className="w-3.5 h-3.5 text-emerald-600" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-5 rounded-3xl bg-white border border-slate-200 text-xs space-y-2">
                  <h4 className="font-bold text-slate-800">
                    {lang === 'bn' ? 'কুপন ব্যবহারের নিয়মাবলী:' : 'Terms & Conditions:'}
                  </h4>
                  <ul className="text-slate-500 space-y-1 text-[11px] list-disc list-inside">
                    <li>কক্সবাজারের ১২টি জোনের যেকোনো সার্ভিসে প্রযোজ্য।</li>
                    <li>বুকিং কনফার্ম করার সময় কুপন কোডটি প্রয়োগ করুন।</li>
                    <li>ন্যূনতম সার্ভিস মূল্যের কোনো বাধ্যবাধকতা নেই।</li>
                  </ul>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 5: CUSTOM SERVICE REQUESTS                                 */}
            {/* ============================================================== */}
            {activeTab === 'custom' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-between pb-1">
                  <div>
                    <h3 className="font-black text-slate-900 text-sm">
                      {lang === 'bn' ? 'আপনার কাস্টম রিকোয়েস্টসমূহ' : 'Custom Service Requests'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {lang === 'bn' ? 'বিশেষ বা কাস্টমাইজড কাজের কোটেশন ও অগ্রগতি।' : 'Special non-listed service requests.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={openCustomModal}
                    className="px-3.5 py-1.5 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white font-bold text-xs shadow-sm transition-colors flex items-center gap-1.5"
                  >
                    <span>+ নতুন রিকোয়েস্ট</span>
                  </button>
                </div>

                {myCustomRequests.length === 0 ? (
                  <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-4">
                    <Sparkles className="w-10 h-10 text-slate-300 mx-auto" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">
                        {lang === 'bn' ? 'কোনো কাস্টম রিকোয়েস্ট নেই' : 'No Custom Requests'}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                        {lang === 'bn'
                          ? 'তালিকায় না থাকা কোনো বিশেষ কাজের প্রয়োজন হলে কাস্টম রিকোয়েস্ট পাঠাতে পারেন।'
                          : 'Need a customized service? Send a request to get an instant quote.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openCustomModal}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow transition-colors"
                    >
                      {lang === 'bn' ? 'কাস্টম রিকোয়েস্ট পাঠান' : 'Create Custom Request'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {myCustomRequests.map((req) => (
                      <div
                        key={req.id}
                        className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 font-mono">
                            #{req.id}
                          </span>
                          <span className="text-[11px] font-bold text-amber-600 uppercase">
                            {req.status === 'pending'
                              ? (lang === 'bn' ? 'পর্যালোচনাধীন' : 'Under Review')
                              : req.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl">
                          "{req.description}"
                        </p>
                        <div className="text-xs text-slate-500 flex justify-between pt-1">
                          <span>{lang === 'bn' ? 'বাজেট:' : 'Budget:'} {req.estimatedBudget}</span>
                          <span>{lang === 'bn' ? 'জরুরিতা:' : 'Urgency:'} {req.urgency}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* UNIFIED FORGOT PASSWORD & ID RECOVERY MODAL (CUSTOMERS + STAFF) */}
        <AccountRecoveryModal
          isOpen={isForgotModalOpen}
          onClose={() => setIsForgotModalOpen(false)}
          initialRole={forgotRole}
          defaultEmail={loginEmail}
          defaultStaffPhone={staffPhone}
          onStaffRecovered={(recoveredPhone) => setStaffPhone(recoveredPhone)}
        />

        {/* ORDER DETAILS & BUILT-IN LIVE TRACKING MODAL */}
        {selectedOrderModal && (() => {
          const liveOrder = bookings.find((bk) => bk.id === selectedOrderModal.id) || selectedOrderModal;
          const modalRoleLabels = getServiceRoleLabels(liveOrder, lang, services);
          const trackingSteps = [
            {
              key: 'pending',
              titleBn: 'বুকিং গৃহীত হয়েছে',
              titleEn: 'Booking Received',
              descBn: 'অর্ডারটি সিস্টেমে সফলভাবে গ্রহণ করা হয়েছে',
              descEn: 'Order received and queued for dispatch',
            },
            {
              key: 'assigned',
              titleBn: modalRoleLabels.assignedLabelBn,
              titleEn: modalRoleLabels.assignedLabelEn,
              descBn: modalRoleLabels.assignedDescBn,
              descEn: modalRoleLabels.assignedDescEn,
            },
            {
              key: 'in_progress',
              titleBn: modalRoleLabels.inProgressLabelBn,
              titleEn: modalRoleLabels.inProgressLabelEn,
              descBn: modalRoleLabels.inProgressDescBn,
              descEn: modalRoleLabels.inProgressDescEn,
            },
            {
              key: 'completed',
              titleBn: modalRoleLabels.isDelivery ? 'ডেলিভারি সম্পন্ন হয়েছে' : 'সেবা সম্পন্ন হয়েছে',
              titleEn: 'Completed',
              descBn: modalRoleLabels.isDelivery ? 'অর্ডার সফলভাবে ডেলিভারি সম্পন্ন হয়েছে' : 'সার্ভিস সফলভাবে সম্পন্ন হয়েছে',
              descEn: 'Service completed cleanly',
            },
          ];
          const activeStepIdx = Math.max(0, trackingSteps.findIndex((s) => s.key === liveOrder.status));
          const isCancelled = liveOrder.status === 'cancelled';

          return (
          <div
            onClick={() => setSelectedOrderModal(null)}
            className="fixed inset-0 z-50 bg-slate-950/75 overscroll-none flex items-center justify-center p-3 sm:p-4 overflow-hidden animate-fade-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-lg w-full my-auto max-h-[90dvh] sm:max-h-[90vh] overflow-y-auto overscroll-contain touch-pan-y shadow-2xl border border-slate-200 animate-scale-up space-y-4 p-5 sm:p-6"
            >
              <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-black text-brand-blue bg-sky-50 px-2.5 py-1 rounded-xl border border-sky-200">
                    #{liveOrder.id}
                  </span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800">
                    {getStatusLabel(liveOrder.status)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrderModal(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* LIVE ORDER TRACKING TIMELINE RIGHT INSIDE ORDER DETAILS */}
              <div className="bg-sky-50/60 border border-sky-200/80 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-[#062E5D] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#0B4F9E]" />
                    {lang === 'bn' ? 'লাইভ অর্ডার ট্র্যাকিং' : 'Live Order Tracking'}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {lang === 'bn' ? 'রিয়েল-টাইম আপডেট' : 'Live Sync'}
                  </span>
                </div>

                {isCancelled ? (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800">
                    {lang === 'bn' ? 'এই অর্ডারটি বাতিল করা হয়েছে।' : 'This order has been cancelled.'}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {trackingSteps.map((step, sIdx) => {
                      const isDone = sIdx <= activeStepIdx;
                      const isCurr = sIdx === activeStepIdx && liveOrder.status !== 'completed';
                      return (
                        <div key={step.key} className="flex items-start gap-2.5">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-black border ${
                              isCurr
                                ? 'bg-brand-blue text-white border-brand-blue ring-4 ring-sky-200'
                                : isDone
                                ? 'bg-emerald-500 text-white border-emerald-500'
                                : 'bg-white text-slate-400 border-slate-300'
                            }`}
                          >
                            {isDone ? '✓' : sIdx + 1}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className={`text-xs font-bold ${isDone ? 'text-slate-900' : 'text-slate-400'}`}>
                              {lang === 'bn' ? step.titleBn : step.titleEn}
                            </p>
                            <p className={`text-[11px] leading-snug ${isDone ? 'text-slate-600' : 'text-slate-400'}`}>
                              {lang === 'bn' ? step.descBn : step.descEn}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Service & Price Summary */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between items-start gap-2">
                  <span className="text-slate-500 font-medium">সার্ভিস:</span>
                  <strong className="text-slate-900 font-bold text-right">{liveOrder.serviceName}</strong>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">তারিখ ও সময়সূচি:</span>
                  <span className="font-semibold text-slate-800">{liveOrder.date} ({getTimeSlotLabel(liveOrder.timeSlot)})</span>
                </div>
                <div className="flex justify-between items-start gap-2">
                  <span className="text-slate-500 font-medium">ঠিকানা ও জোন:</span>
                  <span className="font-semibold text-slate-800 text-right">{liveOrder.customerAddress || liveOrder.area}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                  <span className="text-slate-500 font-medium">মোট বিল ও পেমেন্ট:</span>
                  <div className="text-right">
                    <strong className="text-emerald-700 font-black text-sm">৳{liveOrder.total}</strong>
                    <span className="text-[10px] text-slate-500 block">({String(liveOrder.paymentMethod || 'cod').toUpperCase()} - {liveOrder.paymentStatus === 'paid' ? 'পরিশোধিত ✓' : 'কাজের পর পরিশোধ'})</span>
                  </div>
                </div>
              </div>

              {/* ASSIGNED FIELD STAFF / TECHNICIAN PROFILE (ONLY AFTER ADMIN APPROVAL) */}
              {(liveOrder.staffApprovedByAdmin !== false && (liveOrder.assignedStaffDetails || liveOrder.assignedStaffId)) ? (() => {
                const liveMember = liveOrder.assignedStaffId && staff ? staff.find((s) => s.id === liveOrder.assignedStaffId) : null;
                const staffMember = liveMember
                  ? { ...(liveOrder.assignedStaffDetails || {}), ...liveMember }
                  : liveOrder.assignedStaffDetails;
                if (!staffMember) return null;
                const eta = liveOrder.estimatedArrival || staffMember.estimatedArrival || '২০ - ৩০ মিনিট';
                return (
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-50 via-blue-50/60 to-indigo-50/50 border-2 border-sky-300 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-sky-950">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>অ্যাডমিন অনুমোদিত কর্মী</span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                        ✓ অনুমোদিত • NID ভেরিফাইড
                      </span>
                    </div>

                    <div className="flex items-center gap-3 bg-white/90 p-3 rounded-xl border border-sky-100">
                      {staffMember.photo ? (
                        <img
                          src={staffMember.photo}
                          alt={staffMember.name}
                          className="w-14 h-14 rounded-2xl object-cover border-2 border-brand-blue shadow-sm shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-blue to-sky-600 text-white font-black text-xl flex items-center justify-center shrink-0 shadow-sm">
                          {staffMember.name?.charAt(0) || 'S'}
                        </div>
                      )}
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5 truncate">
                          <span>{staffMember.name}</span>
                        </h4>
                        <p className="text-xs text-brand-blue font-bold truncate">
                          {staffMember.trade || staffMember.roleBn || staffMember.role || 'সার্ভিস স্পেশালিস্ট'}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
                          <span className="font-semibold bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                            💼 অভিজ্ঞতা: <strong>{staffMember.experience || '৪+ বছর প্রফেশনাল'}</strong>
                          </span>
                          <span className="text-amber-600 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                            ★ {staffMember.rating || 4.9}
                          </span>
                          {(staffMember.coverageArea || staffMember.assignedArea) && (
                            <span className="bg-sky-50 text-sky-800 px-2 py-0.5 rounded border border-sky-200 font-medium">
                              📍 {getAreaName(staffMember.coverageArea || staffMember.assignedArea)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-1">
                      <div className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 text-amber-900 font-bold text-xs border border-amber-300/60 shadow-2xs">
                        <Clock className="w-4 h-4 text-amber-600 animate-pulse shrink-0" />
                        <span>পৌঁছাতে আনুমানিক সময়: <strong>{eta}</strong></span>
                      </div>

                      <a
                        href={`tel:${staffMember.phone}`}
                        className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-transform active:scale-95"
                        title="টেকনিশিয়ানকে সরাসরি কল করুন"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>সরাসরি কল ({staffMember.phone})</span>
                      </a>
                    </div>
                  </div>
                );
              })() : (
                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-600" />
                    <span>
                      {liveOrder.staffApprovalStatus === 'pending_admin'
                        ? 'অ্যাডমিন স্টাফ অনুমোদন প্রক্রিয়াধীন রয়েছে'
                        : 'কর্মী নির্ধারণ ও অ্যাডমিন অনুমোদন চলছে'}
                    </span>
                  </div>
                  <p className="text-amber-800 text-[11px]">
                    অ্যাডমিন টিম স্টাফ অনুমোদন ও অ্যাসাইন করার সাথে সাথেই আপনি এখানে তার ছবি, ফোন নম্বর, অভিজ্ঞতা ও পৌঁছানোর সময় দেখতে পাবেন।
                  </p>
                </div>
              )}

              {/* Action Buttons (including WhatsApp Cancel Lock inside modal too) */}
              {liveOrder.status !== 'completed' && liveOrder.status !== 'cancelled' && (() => {
                const modalHasStaff = Boolean(
                  liveOrder.assignedStaffId ||
                    liveOrder.staffApprovalStatus === 'pending_admin' ||
                    liveOrder.status === 'assigned' ||
                    liveOrder.status === 'in_progress'
                );
                const waDigits = String(brandInfo?.whatsapp || brandInfo?.hotline || '01869544724')
                  .replace(/[^\d]/g, '')
                  .replace(/^88/, '');
                const waText = encodeURIComponent(
                  `আসসালামু আলাইকুম, আমি আমার অর্ডার #${liveOrder.id} (${liveOrder.serviceName}) বাতিল করতে চাই। আমার নাম: ${liveOrder.customerName || ''}, মোবাইল: ${liveOrder.customerPhone || ''}।`
                );
                return (
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    {!modalHasStaff && liveOrder.status === 'pending' ? (
                      <>
                        <span className="text-[11px] font-semibold text-slate-600">
                          {lang === 'bn' ? 'স্টাফ নির্ধারণের আগে বাতিল করতে পারেন:' : 'Cancel before staff assignment:'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            cancelBookingByCustomer(liveOrder.id);
                            setSelectedOrderModal(null);
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold"
                        >
                          {lang === 'bn' ? 'অর্ডার বাতিল করুন' : 'Cancel Order'}
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-black text-slate-700">
                          <Lock className="w-3.5 h-3.5 text-amber-600" />
                          <span>{lang === 'bn' ? 'সরাসরি বাতিল লকড — WhatsApp-এ যোগাযোগ করুন' : 'Cancel Locked — Contact WhatsApp'}</span>
                        </span>
                        <a
                          href={`https://wa.me/88${waDigits}?text=${waText}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      </>
                    )}
                  </div>
                );
              })()}

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <a
                  href={`tel:${brandInfo.hotline}`}
                  className="flex-1 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-brand-blue font-bold text-xs text-center border border-sky-200 transition-colors flex items-center justify-center gap-1.5"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'হেল্পলাইন কল' : 'Support Call'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedOrderModal(null)}
                  className="px-6 py-2.5 rounded-xl bg-[#062E5D] hover:bg-[#0B4F9E] text-white font-bold text-xs transition-colors"
                >
                  {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
                </button>
              </div>
            </div>
          </div>
          );
        })()}

        {/* WALLET TRANSACTION & REFUND DETAILS MODAL */}
        {selectedTxModal && (() => {
          const liveTx = bookings.find((bk) => bk.id === selectedTxModal.id) || selectedTxModal;
          const isPaid = liveTx.paymentStatus === 'paid';
          const isRefunded = liveTx.paymentStatus === 'refunded' || liveTx.refundStatus === 'refunded';
          const isRefundPending = liveTx.refundStatus === 'requested';
          return (
            <div
              onClick={() => setSelectedTxModal(null)}
              className="fixed inset-0 z-50 bg-slate-950/75 overscroll-none flex items-center justify-center p-3 sm:p-4 overflow-hidden animate-fade-in"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-3xl max-w-md w-full my-auto max-h-[90dvh] overflow-y-auto shadow-2xl border border-slate-200 animate-scale-up space-y-4 p-5 sm:p-6"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-brand-blue">
                      {lang === 'bn' ? 'লেনদেন বিবরণী' : 'Transaction Details'}
                    </span>
                    <h3 className="text-base font-black text-slate-900">
                      #{liveTx.id} — {liveTx.serviceName}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedTxModal(null)}
                    className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="bg-sky-50/70 border border-sky-200 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-500 block font-semibold">
                      {lang === 'bn' ? 'মোট পরিমাণ' : 'Total Amount'}
                    </span>
                    <span className="text-2xl font-black text-[#062E5D]">৳{liveTx.total || 0}</span>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                      isRefunded
                        ? 'bg-violet-100 text-violet-800 border border-violet-200'
                        : isRefundPending
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : isPaid
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {isRefunded
                      ? (lang === 'bn' ? 'রিফান্ড সম্পন্ন' : 'Refunded')
                      : isRefundPending
                      ? (lang === 'bn' ? 'রিফান্ড প্রক্রিয়াধীন' : 'Refund Pending')
                      : isPaid
                      ? (lang === 'bn' ? 'পরিশোধিত' : 'Paid')
                      : (lang === 'bn' ? 'বকেয়া / ক্যাশ' : 'Unpaid / COD')}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">{lang === 'bn' ? 'পেমেন্ট মেথড:' : 'Method:'}</span>
                    <span className="font-bold text-slate-900 uppercase">{liveTx.paymentMethod || 'cash'}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">{lang === 'bn' ? 'তারিখ ও সময়:' : 'Date:'}</span>
                    <span className="font-semibold text-slate-800">
                      {new Date(liveTx.paymentSubmittedAt || liveTx.createdAt || Date.now()).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US')}
                    </span>
                  </div>
                  {liveTx.paymentSenderNumber && (
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{lang === 'bn' ? 'প্রেরক নম্বর:' : 'Sender Number:'}</span>
                      <span className="font-mono font-bold text-slate-900">{liveTx.paymentSenderNumber}</span>
                    </div>
                  )}
                  {(liveTx.paymentTrxId || liveTx.trxId) && (
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">TrxID:</span>
                      <span className="font-mono font-black text-brand-blue">{liveTx.paymentTrxId || liveTx.trxId}</span>
                    </div>
                  )}
                  {(liveTx.refundAmount || liveTx.refundReason) && (
                    <div className="pt-2 border-t border-slate-200 space-y-1">
                      {liveTx.refundAmount > 0 && (
                        <div className="flex justify-between gap-2 text-violet-700 font-bold">
                          <span>{lang === 'bn' ? 'রিফান্ড পরিমাণ:' : 'Refund Amount:'}</span>
                          <span>৳{liveTx.refundAmount}</span>
                        </div>
                      )}
                      {liveTx.refundReason && (
                        <p className="text-[11px] text-slate-600">
                          <strong>{lang === 'bn' ? 'কারণ:' : 'Reason:'}</strong> {liveTx.refundReason}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {liveTx.paymentScreenshot && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-600 block">
                      {lang === 'bn' ? 'পেমেন্ট স্ক্রিনশট প্রমাণ:' : 'Payment Proof Screenshot:'}
                    </span>
                    <img
                      src={liveTx.paymentScreenshot}
                      alt="Payment proof"
                      className="w-full max-h-56 object-contain rounded-2xl border border-slate-200 bg-slate-50"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedTxModal(null)}
                  className="w-full py-2.5 rounded-xl bg-[#062E5D] hover:bg-[#0B4F9E] text-white font-bold text-xs transition-colors"
                >
                  {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
                </button>
              </div>
            </div>
          );
        })()}

        {/* STAFF 3-STEP REGISTRATION MODAL */}
        <StaffRegistrationModal
          isOpen={isStaffModalOpen}
          onClose={() => setIsStaffModalOpen(false)}
        />
      </div>
    </div>
  );
}
