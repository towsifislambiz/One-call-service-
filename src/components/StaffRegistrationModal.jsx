import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import { compressImageToDataUrl } from '../utils/imageCompress';
import { useModalScrollLock } from '../utils/useModalScrollLock';
import {
  X,
  User,
  Phone,
  Lock,
  Eye,
  EyeOff,
  MapPin,
  Briefcase,
  CreditCard,
  FileText,
  Upload,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Camera,
  HeartHandshake,
  Users,
  Check,
  Copy,
  Sparkles,
  PhoneCall,
  Clock,
  BadgeCheck,
  Award,
} from 'lucide-react';

const STAFF_TRADES = [
  { id: 'ac-repair', labelBn: 'এসি ও রেফ্রিজারেশন টেকনিশিয়ান', labelEn: 'AC & Cooling Technician' },
  { id: 'electrician', labelBn: 'ইলেকট্রিশিয়ান ও ওয়্যারিং এক্সপার্ট', labelEn: 'Electrician & Wiring Expert' },
  { id: 'plumber', labelBn: 'প্লাম্বার ও স্যানিটারি টেকনিশিয়ান', labelEn: 'Plumber & Sanitary Specialist' },
  { id: 'rider', labelBn: 'ডেলিভারি রাইডার ও মেসেঞ্জার', labelEn: 'Express Delivery Rider' },
  { id: 'cleaner', labelBn: 'হোম ও হোটেল ক্লিনিং এক্সপার্ট', labelEn: 'Home & Hotel Cleaning Expert' },
  { id: 'appliance', labelBn: 'টিভি, ওভেন ও হোম অ্যাপ্লায়েন্স মেরামত', labelEn: 'Appliance Repair Technician' },
  { id: 'carpenter', labelBn: 'ফার্নিচার ও কাঠমিস্ত্রি', labelEn: 'Furniture & Carpentry' },
  { id: 'mechanic', labelBn: 'মোটরসাইকেল ও কার মেকানিক', labelEn: 'Motorbike & Car Mechanic' },
];

export default function StaffRegistrationModal({ isOpen, onClose }) {
  const { lang, dhakaAreas, addStaffApplication, loginStaffMember, addToast } = useService();
  const navigate = useNavigate();
  useModalScrollLock(isOpen);

  // Multi-step form step: 1 | 2 | 3 | 4 (success screen)
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedAppId, setSubmittedAppId] = useState('');
  const [submittedAppRecord, setSubmittedAppRecord] = useState(null);

  // -------------------------------------------------------------
  // STEP 1: PERSONAL & TRADE INFO
  // -------------------------------------------------------------
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [trade, setTrade] = useState('ac-repair');
  const [experience, setExperience] = useState('৩-৫ বছর প্রফেশনাল অভিজ্ঞতা');
  const [workArea, setWorkArea] = useState('kolatoli');
  const [payoutNumber, setPayoutNumber] = useState('');
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState('');

  // -------------------------------------------------------------
  // STEP 2: STAFF NID & OPTIONAL DOCUMENTS
  // -------------------------------------------------------------
  const [staffNidNumber, setStaffNidNumber] = useState('');
  const [staffNidFront, setStaffNidFront] = useState(null);
  const [staffNidFrontPreview, setStaffNidFrontPreview] = useState('');
  const [staffNidBack, setStaffNidBack] = useState(null);
  const [staffNidBackPreview, setStaffNidBackPreview] = useState('');
  
  // Optional documents as requested by user
  const [drivingLicense, setDrivingLicense] = useState('');
  const [drivingLicensePhoto, setDrivingLicensePhoto] = useState(null);
  const [drivingLicensePreview, setDrivingLicensePreview] = useState('');
  const [utilityBill, setUtilityBill] = useState(null);
  const [utilityBillPreview, setUtilityBillPreview] = useState('');

  // -------------------------------------------------------------
  // STEP 3: GUARDIAN / PARENT / WIFE NID & DETAILS
  // -------------------------------------------------------------
  const [guardianRelation, setGuardianRelation] = useState('মা'); // মা | বাবা | স্ত্রী
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [guardianNidNumber, setGuardianNidNumber] = useState('');
  
  // Guardian NID photos are OPTIONAL as specifically requested ("aita optional rhaiko bujso")
  const [guardianNidFront, setGuardianNidFront] = useState(null);
  const [guardianNidFrontPreview, setGuardianNidFrontPreview] = useState('');
  const [guardianNidBack, setGuardianNidBack] = useState(null);
  const [guardianNidBackPreview, setGuardianNidBackPreview] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  // Compressed File to Base64 image preview helper (prevents Android WebView OOM/ANR & stays under 1MB Firestore limit)
  const handleFileChange = async (e, setFile, setPreview) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFile(file);
    try {
      const compressed = await compressImageToDataUrl(file, 720, 0.62);
      setPreview(compressed);
    } catch {}
  };

  // Step 1 Validation
  const validateStep1 = () => {
    if (!fullName.trim()) return lang === 'bn' ? 'আপনার পূর্ণ নাম লিখুন।' : 'Please enter your full name.';
    if (!phone.trim() || phone.length < 11) return lang === 'bn' ? 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।' : 'Enter a valid 11-digit phone number.';
    if (!password || password.length < 6) return lang === 'bn' ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' : 'Password must be at least 6 characters.';
    if (!payoutNumber.trim()) return lang === 'bn' ? 'দৈনিক পেমেন্টের জন্য বিকাশ বা নগদ নম্বর দিন।' : 'Enter your bKash or Nagad payout number.';
    return '';
  };

  // Step 2 Validation
  const validateStep2 = () => {
    if (!staffNidNumber.trim() || staffNidNumber.length < 10) {
      return lang === 'bn' ? 'আপনার সঠিক এনআইডি (NID) নম্বর লিখুন।' : 'Please enter your valid NID number.';
    }
    return '';
  };

  // Step 3 Validation
  const validateStep3 = () => {
    if (!guardianName.trim()) return lang === 'bn' ? 'অভিভাবকের নাম লিখুন।' : 'Enter guardian name.';
    if (!guardianPhone.trim() || guardianPhone.length < 11) return lang === 'bn' ? 'অভিভাবকের ১১ ডিজিট মোবাইল নম্বর দিন।' : 'Enter guardian 11-digit phone.';
    if (!guardianNidNumber.trim() || guardianNidNumber.length < 10) return lang === 'bn' ? 'অভিভাবকের NID কার্ডের নম্বর লিখুন।' : 'Enter guardian NID number.';
    return '';
  };

  // Next Step Action
  const handleNextStep = () => {
    setErrorMsg('');
    if (currentStep === 1) {
      const err = validateStep1();
      if (err) {
        setErrorMsg(err);
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      const err = validateStep2();
      if (err) {
        setErrorMsg(err);
        return;
      }
      setCurrentStep(3);
    }
  };

  // Final Submit Action
  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const err = validateStep3();
    if (err) {
      setErrorMsg(err);
      return;
    }

    setIsSubmitting(true);
    const appId = `STF-CXB-${Math.floor(1000 + Math.random() * 9000)}`;

    const applicationData = {
      id: appId,
      fullName: fullName.trim(),
      phone: phone.trim(),
      password: password,
      trade,
      experience,
      workArea,
      payoutNumber: payoutNumber.trim(),
      profilePhotoUrl: profilePhotoPreview || '',
      staffNidNumber: staffNidNumber.trim(),
      staffNidFrontUrl: staffNidFrontPreview || '',
      staffNidBackUrl: staffNidBackPreview || '',
      drivingLicense: drivingLicense.trim(),
      drivingLicenseUrl: drivingLicensePreview || '',
      utilityBillUrl: utilityBillPreview || '',
      guardian: {
        relation: guardianRelation,
        name: guardianName.trim(),
        phone: guardianPhone.trim(),
        nidNumber: guardianNidNumber.trim(),
        nidFrontUrl: guardianNidFrontPreview || '',
        nidBackUrl: guardianNidBackPreview || '',
      },
      status: 'pending', // pending | approved | rejected
      appliedAt: new Date().toISOString(),
    };

    try {
      if (addStaffApplication) {
        await addStaffApplication(applicationData);
      }
      setSubmittedAppRecord(applicationData);
      setSubmittedAppId(appId);
      setCurrentStep(4); // Success screen
      addToast(
        lang === 'bn'
          ? 'স্টাফ রেজিস্ট্রেশন আবেদন সফলভাবে গৃহীত হয়েছে!'
          : 'Staff application submitted successfully!',
        'success'
      );
    } catch (error) {
      console.error('Staff Application Submit Error:', error);
      setErrorMsg(
        lang === 'bn'
          ? 'আবেদন জমা দিতে সমস্যা হয়েছে। পুনরায় চেষ্টা করুন।'
          : 'Failed to submit application. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyAppId = () => {
    if (!submittedAppId) return;
    try {
      navigator.clipboard?.writeText(submittedAppId);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (e) {}
  };

  const handleResetAndClose = () => {
    setCurrentStep(1);
    setErrorMsg('');
    setSubmittedAppId('');
    setIsCopied(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 overscroll-none flex items-end sm:items-center justify-center p-0 sm:p-5">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full h-[90dvh] sm:h-auto max-h-[90dvh] sm:max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-scale-up relative">
        
        {/* Top Header */}
        <div className="bg-gradient-to-r from-slate-900 via-brand-darkBlue to-slate-950 text-white p-4 sm:p-7 relative overflow-hidden shrink-0">
          {/* Subtle background glow */}
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-amber-500/15 rounded-full blur-2xl pointer-events-none" />

          <button
            type="button"
            onClick={handleResetAndClose}
            className="absolute right-4 top-4 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors z-20 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3.5 relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-400 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-amber-500/25">
              <Briefcase className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  {lang === 'bn' ? 'কক্সবাজার পার্টনার নেটওয়ার্ক' : 'Cox\'s Bazar Partner Network'}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">● ওয়ান কল সার্ভিস</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black mt-1">
                {lang === 'bn' ? 'স্টাফ / কর্মী রেজিস্ট্রেশন ফরম' : 'Staff & Technician Registration'}
              </h2>
              <p className="text-xs text-sky-200/80 mt-0.5">
                {lang === 'bn'
                  ? '৩টি সহজ ধাপে আবেদন সম্পন্ন করে কক্সবাজারে প্রতিদিন সার্ভিস কাজ ও ক্যাশ আয় করুন।'
                  : 'Complete application in 3 simple steps to start earning daily.'}
              </p>
            </div>
          </div>

          {/* Stepped Progress Bar (Steps 1-3) */}
          {currentStep <= 3 && (
            <div className="mt-6 space-y-2.5 relative z-10">
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2 text-center text-[10px] sm:text-xs font-bold">
                <div
                  className={`py-1 px-1.5 sm:px-2 rounded-xl transition-all flex items-center justify-center gap-1 min-w-0 ${
                    currentStep >= 1 ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30' : 'text-slate-400'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center text-[10px] font-black shrink-0">
                    ১
                  </span>
                  <span className="truncate">{lang === 'bn' ? 'ব্যক্তিগত ও ট্রেড' : 'Personal'}</span>
                </div>

                <div
                  className={`py-1 px-1.5 sm:px-2 rounded-xl transition-all flex items-center justify-center gap-1 min-w-0 ${
                    currentStep >= 2 ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30' : 'text-slate-400'
                  }`}
                >
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                    currentStep >= 2 ? 'bg-amber-400 text-slate-950' : 'bg-slate-700 text-slate-300'
                  }`}>
                    ২
                  </span>
                  <span className="truncate">{lang === 'bn' ? 'স্টাফ এনআইডি' : 'Staff NID'}</span>
                </div>

                <div
                  className={`py-1 px-1.5 sm:px-2 rounded-xl transition-all flex items-center justify-center gap-1 min-w-0 ${
                    currentStep >= 3 ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30' : 'text-slate-400'
                  }`}
                >
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                    currentStep >= 3 ? 'bg-amber-400 text-slate-950' : 'bg-slate-700 text-slate-300'
                  }`}>
                    ৩
                  </span>
                  <span className="truncate">{lang === 'bn' ? 'অভিভাবকের তথ্য' : 'Guardian'}</span>
                </div>
              </div>

              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden p-0.5">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 via-emerald-400 to-sky-400 rounded-full transition-all duration-300"
                  style={{ width: `${(currentStep / 3) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-8 flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y">
          {errorMsg && (
            <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5 animate-slide-up">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span className="font-medium">{errorMsg}</span>
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* STEP 1: PERSONAL & TRADE INFORMATION                          */}
          {/* ------------------------------------------------------------- */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-fade-in text-xs">
              <div className="p-3.5 rounded-2xl bg-sky-50/80 border border-sky-100 flex items-center gap-2.5 text-sky-900 font-medium">
                <ShieldCheck className="w-5 h-5 text-brand-blue shrink-0" />
                <span>
                  {lang === 'bn'
                    ? 'ধাপ ১: আপনার ব্যক্তিগত ও কাজের ট্রেড তথ্য পূরণ করুন।'
                    : 'Step 1: Enter your personal and trade specialty details.'}
                </span>
              </div>

              {/* Full Name */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  আপনার পূর্ণ নাম <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="যেমন: মোঃ কামরুল ইসলাম"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                  />
                </div>
              </div>

              {/* Mobile Phone & Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    মোবাইল নম্বর (লগইন আইডি) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="tel"
                      required
                      placeholder="018xxxxxxxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    পাসওয়ার্ড <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="৬+ ডিজিট পাসওয়ার্ড"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Trade & Work Area in Cox's Bazar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    কাজের ক্যাটাগরি / ট্রেড <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={trade}
                    onChange={(e) => setTrade(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                  >
                    {STAFF_TRADES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {lang === 'bn' ? t.labelBn : t.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    কাজের এরিয়া (কক্সবাজার জোন) <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={workArea}
                    onChange={(e) => setWorkArea(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                  >
                    {dhakaAreas.map((area) => (
                      <option key={area.id} value={area.id}>
                        {area.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Work Experience */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  এই কাজের অভিজ্ঞতা (Years of Experience) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Award className="w-4 h-4 text-brand-blue absolute left-3.5 top-3" />
                  <select
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                  >
                    <option value="১-২ বছর প্রফেশনাল অভিজ্ঞতা">১-২ বছর প্রফেশনাল অভিজ্ঞতা</option>
                    <option value="৩-৫ বছর প্রফেশনাল অভিজ্ঞতা">৩-৫ বছর প্রফেশনাল অভিজ্ঞতা</option>
                    <option value="৫-৭ বছর প্রফেশনাল অভিজ্ঞতা">৫-৭ বছর প্রফেশনাল অভিজ্ঞতা</option>
                    <option value="৮+ বছর সিনিয়র এক্সপার্ট">৮+ বছর সিনিয়র এক্সপার্ট</option>
                    <option value="১ বছরের কম (নতুন প্রশিক্ষণপ্রাপ্ত)">১ বছরের কম (নতুন প্রশিক্ষণপ্রাপ্ত)</option>
                  </select>
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  ✓ গ্রাহক অর্ডার দিলে আপনার এই অভিজ্ঞতা ও প্রোফাইল কার্ড গ্রাহকের কাছে প্রদর্শিত হবে।
                </span>
              </div>

              {/* bKash / Nagad Payout Number */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  দৈনিক আয় উত্তোলনের জন্য বিকাশ বা নগদ নম্বর <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <CreditCard className="w-4 h-4 text-emerald-500 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    required
                    placeholder="018xxxxxxxx (বিকাশ / নগদ পার্সোনাল)"
                    value={payoutNumber}
                    onChange={(e) => setPayoutNumber(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                  />
                </div>
                <span className="text-[10px] text-emerald-600 font-medium mt-1 block">
                  ✓ কাজ সমাপ্ত হওয়ার পর সরাসরি আপনার নম্বরে পেমেন্ট পাঠিয়ে দেওয়া হবে।
                </span>
              </div>

              {/* Profile Photo Upload */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="block font-bold text-slate-700 mb-2">
                  আপনার ছবি (পাসপোর্ট সাইজ বা সেলফি) <span className="text-slate-400 font-normal">(ঐচ্ছিক)</span>
                </label>
                <div className="flex items-center gap-4">
                  {profilePhotoPreview ? (
                    <img
                      src={profilePhotoPreview}
                      alt="Preview"
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-brand-blue shadow"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 shadow-sm">
                      <Camera className="w-6 h-6" />
                    </div>
                  )}
                  <div>
                    <label className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer border border-slate-200 inline-flex items-center gap-2 shadow-sm transition-colors">
                      <Upload className="w-3.5 h-3.5 text-brand-blue" />
                      <span>{profilePhotoPreview ? 'ছবি পরিবর্তন করুন' : 'ছবি আপলোড করুন'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileChange(e, setProfilePhoto, setProfilePhotoPreview)}
                      />
                    </label>
                    <p className="text-[10px] text-slate-400 mt-1">কাস্টমার প্রোফাইল কার্ডে প্রদর্শিত হবে।</p>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-brand-blue to-brand-darkBlue hover:from-brand-darkBlue hover:to-slate-900 text-white font-black text-sm shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                >
                  <span>পরবর্তী ধাপ: স্টাফ এনআইডি ও ডকুমেন্টস</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* STEP 2: STAFF OWN NID & OPTIONAL DOCUMENTS                    */}
          {/* ------------------------------------------------------------- */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-fade-in text-xs">
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-2.5 text-amber-900 font-medium">
                <FileText className="w-5 h-5 text-amber-600 shrink-0" />
                <span>
                  {lang === 'bn'
                    ? 'ধাপ ২: আপনার জাতীয় পরিচয়পত্র (NID) ও প্রয়োজনীয় ডকুমেন্ট আপলোড করুন।'
                    : 'Step 2: Upload your own NID card and optional licenses/bills.'}
                </span>
              </div>

              {/* Staff NID Number */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  আপনার জাতীয় পরিচয়পত্র (NID) নম্বর <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="১০ বা ১৭ ডিজিটের NID নম্বর"
                  value={staffNidNumber}
                  onChange={(e) => setStaffNidNumber(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-blue/30 focus:outline-none font-mono"
                />
              </div>

              {/* Staff NID Photo (Front & Back) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Front Photo */}
                <div className="border border-dashed border-slate-300 rounded-2xl p-3.5 text-center bg-slate-50/70">
                  <span className="block font-bold text-slate-700 mb-1.5">NID কার্ডের সামনের ছবি</span>
                  {staffNidFrontPreview ? (
                    <img
                      src={staffNidFrontPreview}
                      alt="NID Front"
                      className="w-full h-24 rounded-xl object-cover mb-2 border border-slate-200 shadow-sm"
                    />
                  ) : (
                    <div className="w-full h-20 rounded-xl bg-white border border-slate-200 flex flex-col items-center justify-center text-slate-400 mb-2">
                      <Camera className="w-5 h-5 mb-1" />
                      <span className="text-[10px]">সামনের অংশ</span>
                    </div>
                  )}
                  <label className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-[11px] cursor-pointer inline-flex items-center gap-1.5 hover:bg-slate-50 shadow-sm">
                    <Upload className="w-3 h-3 text-brand-blue" />
                    <span>{staffNidFrontPreview ? 'ছবি পরিবর্তন করুন' : 'সামনের ছবি আপলোড'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(e, setStaffNidFront, setStaffNidFrontPreview)}
                    />
                  </label>
                </div>

                {/* Back Photo */}
                <div className="border border-dashed border-slate-300 rounded-2xl p-3.5 text-center bg-slate-50/70">
                  <span className="block font-bold text-slate-700 mb-1.5">NID কার্ডের পেছনের ছবি</span>
                  {staffNidBackPreview ? (
                    <img
                      src={staffNidBackPreview}
                      alt="NID Back"
                      className="w-full h-24 rounded-xl object-cover mb-2 border border-slate-200 shadow-sm"
                    />
                  ) : (
                    <div className="w-full h-20 rounded-xl bg-white border border-slate-200 flex flex-col items-center justify-center text-slate-400 mb-2">
                      <Camera className="w-5 h-5 mb-1" />
                      <span className="text-[10px]">পেছনের অংশ</span>
                    </div>
                  )}
                  <label className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-[11px] cursor-pointer inline-flex items-center gap-1.5 hover:bg-slate-50 shadow-sm">
                    <Upload className="w-3 h-3 text-brand-blue" />
                    <span>{staffNidBackPreview ? 'ছবি পরিবর্তন করুন' : 'পেছনের ছবি আপলোড'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(e, setStaffNidBack, setStaffNidBackPreview)}
                    />
                  </label>
                </div>
              </div>

              {/* Optional: Driving License */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 flex items-center gap-1.5">
                    <span>১. ড্রাইভিং লাইসেন্স</span>
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      ঐচ্ছিক / Optional
                    </span>
                  </label>
                  <span className="text-[10px] text-slate-400">
                    রাইডারদের জন্য প্রস্তাবিত
                  </span>
                </div>
                <input
                  type="text"
                  placeholder="ড্রাইভিং লাইসেন্স নম্বর (যদি থাকে)"
                  value={drivingLicense}
                  onChange={(e) => setDrivingLicense(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none"
                />
                <label className="text-[11px] text-brand-blue font-bold cursor-pointer inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm hover:bg-slate-50">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{drivingLicensePreview ? 'লাইসেন্স ফটো আপলোড হয়েছে ✓' : 'লাইসেন্স কপি আপলোড (ঐচ্ছিক)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileChange(e, setDrivingLicensePhoto, setDrivingLicensePreview)}
                  />
                </label>
              </div>

              {/* Optional: Utility / Holding Tax Bill */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 flex items-center gap-1.5">
                    <span>২. বাসা হোল্ডিং / বিদ্যুৎ বিলের কপি</span>
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      ঐচ্ছিক / Optional
                    </span>
                  </label>
                  <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    ঠিকানা ভেরিফিকেশন
                  </span>
                </div>
                <label className="text-[11px] text-brand-blue font-bold cursor-pointer inline-flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm hover:bg-slate-50">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{utilityBillPreview ? 'বিল কপি আপলোড হয়েছে ✓' : 'বিদ্যুৎ বিল বা হোল্ডিং ট্যাক্স রিসিট আপলোড'}</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => handleFileChange(e, setUtilityBill, setUtilityBillPreview)}
                  />
                </label>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>পূর্ববর্তী ধাপ</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-brand-blue to-brand-darkBlue hover:from-brand-darkBlue text-white font-black text-xs shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2 transition-all"
                >
                  <span>পরবর্তী ধাপ: অভিভাবকের তথ্য</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* STEP 3: GUARDIAN (MA / BABA / WIFE) DETAILS & OPTIONAL PHOTOS */}
          {/* ------------------------------------------------------------- */}
          {currentStep === 3 && (
            <form onSubmit={handleSubmitApplication} className="space-y-4 animate-fade-in text-xs">
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-emerald-900 font-medium">
                <HeartHandshake className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>
                  {lang === 'bn'
                    ? 'ধাপ ৩: মা / বাবা / স্ত্রী এর এনআইডি ও গ্যারান্টার তথ্য'
                    : 'Step 3: Guardian (Mother / Father / Wife) guarantor details'}
                </span>
              </div>

              {/* Guardian Relation */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  অভিভাবকের সম্পর্ক (Relation) <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {['মা', 'বাবা', 'স্ত্রী'].map((rel) => (
                    <button
                      key={rel}
                      type="button"
                      onClick={() => setGuardianRelation(rel)}
                      className={`py-2.5 rounded-xl font-bold text-xs border text-center transition-all ${
                        guardianRelation === rel
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {rel === 'মা' && '👩 '}
                      {rel === 'বাবা' && '👨 '}
                      {rel === 'স্ত্রী' && '💍 '}
                      {rel}
                    </button>
                  ))}
                </div>
              </div>

              {/* Guardian Name */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  অভিভাবকের নাম (Name) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder={`অভিভাবকের (${guardianRelation}) পূর্ণ নাম`}
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                  />
                </div>
              </div>

              {/* Guardian Mobile Phone */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  অভিভাবকের মোবাইল নম্বর (Phone) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    required
                    placeholder="017xxxxxxxx"
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-blue/30 focus:outline-none"
                  />
                </div>
              </div>

              {/* Guardian NID Card Number */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  অভিভাবকের NID কার্ডের নম্বর <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="১০ বা ১৭ ডিজিটের NID নম্বর"
                    value={guardianNidNumber}
                    onChange={(e) => setGuardianNidNumber(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-brand-blue/30 focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Guardian NID Photos: OPTIONAL per explicit user instruction */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700">
                    অভিভাবকের NID কার্ডের ছবি (সামনে ও পেছনের পার্ট)
                  </label>
                  <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-300">
                    ঐচ্ছিক / Optional
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  অভিভাবকের এনআইডি ছবি থাকলে আপলোড করতে পারেন; ছবি না থাকলেও আবেদন সফলভাবে জমা নেওয়া হবে।
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <label className="p-3 rounded-xl bg-white border border-slate-200 text-center cursor-pointer hover:bg-slate-50 flex flex-col items-center justify-center shadow-sm">
                    <Camera className="w-4 h-4 text-slate-400 mb-1" />
                    <span className="text-[10px] text-slate-700 font-bold">
                      {guardianNidFrontPreview ? 'সামনের ছবি আপলোড হয়েছে ✓' : 'সামনের পার্ট আপলোড'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(e, setGuardianNidFront, setGuardianNidFrontPreview)}
                    />
                  </label>

                  <label className="p-3 rounded-xl bg-white border border-slate-200 text-center cursor-pointer hover:bg-slate-50 flex flex-col items-center justify-center shadow-sm">
                    <Camera className="w-4 h-4 text-slate-400 mb-1" />
                    <span className="text-[10px] text-slate-700 font-bold">
                      {guardianNidBackPreview ? 'পেছনের ছবি আপলোড হয়েছে ✓' : 'পেছনের পার্ট আপলোড'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileChange(e, setGuardianNidBack, setGuardianNidBackPreview)}
                    />
                  </label>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>পূর্ববর্তী ধাপ</span>
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-slate-900 text-white font-black text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>আবেদন জমা হচ্ছে...</span>
                  ) : (
                    <>
                      <span>রেজিস্ট্রেশন আবেদন জমা দিন</span>
                      <Check className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* ------------------------------------------------------------- */}
          {/* STEP 4: LUXURY SUCCESS CONFIRMATION SCREEN                    */}
          {/* ------------------------------------------------------------- */}
          {currentStep === 4 && (
            <div className="text-center py-4 sm:py-6 space-y-5 animate-scale-up">
              <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/25">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              
              <div>
                <span className="text-xs font-black text-emerald-700 uppercase tracking-wider bg-emerald-50 px-3.5 py-1 rounded-full border border-emerald-200 inline-flex items-center gap-1.5">
                  <BadgeCheck className="w-4 h-4 text-emerald-600" />
                  আবেদন সফলভাবে গৃহীত হয়েছে
                </span>
                <h3 className="text-2xl font-black text-slate-900 mt-2">
                  ধন্যবাদ, {fullName}!
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                  আপনার স্টাফ রেজিস্ট্রেশন আবেদন ওয়ান কল সার্ভিস অ্যাডমিন প্যানেলে পর্যালোচনার জন্য গৃহীত হয়েছে।
                </p>
              </div>

              {/* Tracking ID & Summary Card */}
              <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200 text-left max-w-sm mx-auto space-y-2.5 text-xs shadow-inner">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="text-slate-500 font-medium">আবেদন ট্র্যাকিং কোড:</span>
                  <div className="flex items-center gap-1.5">
                    <strong className="font-mono text-brand-blue font-black text-sm">{submittedAppId}</strong>
                    <button
                      type="button"
                      onClick={handleCopyAppId}
                      className="p-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
                      title="কপি করুন"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-500">নির্বাচিত ট্রেড:</span>
                  <span className="font-bold text-slate-800">
                    {STAFF_TRADES.find((t) => t.id === trade)?.labelBn || trade}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-500">কাজের এলাকা:</span>
                  <span className="font-bold text-slate-800">
                    {dhakaAreas.find((a) => a.id === workArea)?.name || workArea}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-500">কাজের অভিজ্ঞতা:</span>
                  <span className="font-bold text-slate-800">
                    {experience}
                  </span>
                </div>

                <div className="flex justify-between items-center pt-1">
                  <span className="text-slate-500">বর্তমান স্ট্যাটাস:</span>
                  <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] bg-amber-100 text-amber-800 border border-amber-200">
                    অপেক্ষমাণ (Pending Approval)
                  </span>
                </div>
              </div>

              {/* 3-Step Verification Timeline */}
              <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-100 text-left max-w-sm mx-auto space-y-2 text-xs">
                <h4 className="font-bold text-sky-950 flex items-center gap-1.5 text-[11px]">
                  <Clock className="w-3.5 h-3.5 text-brand-blue" />
                  পরবর্তী পদক্ষেপ ও সময়সূচি:
                </h4>
                <ul className="space-y-1.5 text-[11px] text-sky-900/80">
                  <li>১. <strong>আবেদন রিভিউ:</strong> অ্যাডমিন টিম ২-৪ ঘণ্টার মধ্যে এনআইডি তথ্য যাচাই করবে।</li>
                  <li>২. <strong>ফোন কনফার্মেশন:</strong> আপনার দেওয়া মোবাইল নম্বরে টিম থেকে কল দেওয়া হবে।</li>
                  <li>৩. <strong>আইডি অ্যাক্টিভেশন:</strong> অনুমোদন শেষে আপনার ফোনে এসএমএস যাবে এবং কাজ বরাদ্দ শুরু হবে।</li>
                </ul>
              </div>

              {/* Go to Staff Profile & Hotline Support */}
              <div className="space-y-2 max-w-sm mx-auto pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const appObj = submittedAppRecord;
                    const ph = phone.trim();
                    const pw = password;
                    handleResetAndClose();
                    if (loginStaffMember && appObj) {
                      loginStaffMember(ph, pw, appObj);
                    }
                    navigate('/staff');
                  }}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-brand-blue to-brand-darkBlue hover:from-brand-darkBlue hover:to-slate-900 text-white font-black text-xs shadow-lg flex items-center justify-center gap-2 transition-all"
                >
                  <span>আমার স্টাফ প্রোফাইলে প্রবেশ করুন →</span>
                </button>

                <a
                  href="tel:01869544724"
                  className="w-full py-2.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
                  <span>জরুরি প্রয়োজনে কল করুন: ০১৮৬৯-৫৪৪৭২৪</span>
                </a>

                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                >
                  বন্ধ করুন (Close)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
