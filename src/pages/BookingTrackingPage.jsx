import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import { getServiceRoleLabels } from '../utils/serviceRoles';
import {
  Search,
  CheckCircle2,
  Clock,
  User,
  Phone,
  MapPin,
  Calendar,
  AlertCircle,
  Truck,
  ShieldCheck,
  PhoneCall,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';

const getStatusSteps = (roleLabels) => [
  {
    key: 'pending',
    labelBn: 'বুকিং গৃহীত',
    labelEn: 'Booking Received',
    descBn: 'অর্ডার সিস্টেমে গ্রহণ করা হয়েছে',
    descEn: 'Order confirmed in system',
  },
  {
    key: 'assigned',
    labelBn: roleLabels.assignedLabelBn,
    labelEn: roleLabels.assignedLabelEn,
    descBn: roleLabels.assignedDescBn,
    descEn: roleLabels.assignedDescEn,
  },
  {
    key: 'in_progress',
    labelBn: roleLabels.inProgressLabelBn,
    labelEn: roleLabels.inProgressLabelEn,
    descBn: roleLabels.inProgressDescBn,
    descEn: roleLabels.inProgressDescEn,
  },
  {
    key: 'completed',
    labelBn: roleLabels.isDelivery ? 'ডেলিভারি সম্পন্ন' : 'কাজ সম্পন্ন',
    labelEn: 'Completed',
    descBn: roleLabels.isDelivery ? 'অর্ডার সফলভাবে ডেলিভারি সম্পন্ন হয়েছে' : 'Service successfully completed',
    descEn: roleLabels.isDelivery ? 'Order successfully delivered' : 'Service successfully completed',
  },
];

export default function BookingTrackingPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const {
    bookings,
    services,
    staff,
    brandInfo,
    customerUser,
    isAdminSessionActive,
    normalizePhoneKey,
    lang,
    t,
    getAreaName,
    getTimeSlotLabel,
  } = useService();

  const [searchInput, setSearchInput] = useState(bookingId || '');

  // Find booking
  const targetId = bookingId || searchInput.trim();
  const currentBooking = bookings.find(
    (b) => b.id.toLowerCase() === targetId.toLowerCase()
  );

  // Privacy guard: only show quick-track pills for the signed-in customer's own bookings (or Admin)
  const myRecentBookings = useMemo(() => {
    if (isAdminSessionActive) return bookings.slice(0, 3);
    if (!customerUser) return [];
    const phone = normalizePhoneKey(customerUser.phone);
    const email = customerUser.email ? customerUser.email.trim().toLowerCase() : '';
    const uid = customerUser.uid || customerUser.id || '';
    return bookings
      .filter((b) => {
        const bPhone = normalizePhoneKey(b.customerPhone);
        const bEmail = b.customerEmail ? b.customerEmail.trim().toLowerCase() : '';
        const bCid = b.customerId || b.customerUid || '';
        return Boolean(
          (phone && bPhone && phone === bPhone) ||
            (email && bEmail && email === bEmail) ||
            (uid && bCid && uid === bCid)
        );
      })
      .slice(0, 3);
  }, [bookings, customerUser, isAdminSessionActive, normalizePhoneKey]);

  const roleLabels = useMemo(
    () => getServiceRoleLabels(currentBooking, lang, services),
    [currentBooking, lang, services]
  );
  const STATUS_STEPS = useMemo(() => getStatusSteps(roleLabels), [roleLabels]);

  // Only show assigned staff details to the customer after Admin has approved the staff
  const isStaffApprovedForBooking = Boolean(
    currentBooking &&
      currentBooking.staffApprovedByAdmin !== false &&
      (currentBooking.assignedStaffDetails || currentBooking.assignedStaffId)
  );
  const liveAssignedMember =
    currentBooking?.assignedStaffId && Array.isArray(staff)
      ? staff.find((s) => s.id === currentBooking.assignedStaffId)
      : null;
  const assignedStaff = isStaffApprovedForBooking
    ? liveAssignedMember
      ? { ...(currentBooking.assignedStaffDetails || {}), ...liveAssignedMember }
      : currentBooking.assignedStaffDetails
    : null;

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      navigate(`/track/${searchInput.trim().toUpperCase()}`);
    }
  };

  const getStepIndex = (status) => {
    if (status === 'completed') return 3;
    if (status === 'in_progress') return 2;
    if (status === 'assigned') return 1;
    return 0; // pending
  };

  const currentStepIndex = currentBooking ? getStepIndex(currentBooking.status) : 0;

  return (
    <div className="min-h-screen bg-slate-50 py-4 sm:py-10 px-3 sm:px-6 pb-24">
      <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6">
        {/* Top Header & Search Bar */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-sm border border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-5 sm:mb-6">
            <div>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-blue hover:text-brand-darkBlue mb-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {lang === 'bn' ? 'হোমে ফিরুন' : 'Back to Home'}
              </Link>
              <h1 className="text-2xl font-black text-slate-900">{t('tracking.title', 'লাইভ সার্ভিস ট্র্যাকিং')}</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'bn' ? roleLabels.subtitleBn : roleLabels.subtitleEn}
              </p>
            </div>

            {/* Helpline quick dial */}
            <a
              href={`tel:${brandInfo.hotline}`}
              className="px-4 py-2 rounded-xl bg-sky-50 text-brand-darkBlue border border-sky-100 text-xs font-bold flex items-center gap-2 self-start sm:self-auto hover:bg-sky-100 transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 text-brand-blue" />
              <span>{lang === 'bn' ? 'সহায়তা:' : 'Help:'} {brandInfo.hotline}</span>
            </a>
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder={t('tracking.placeholder', 'বুকিং আইডি লিখুন (যেমন: OCS-8841)...')}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 text-slate-800 text-sm rounded-2xl border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
            <button
              type="submit"
              className="px-4 sm:px-6 py-3 rounded-2xl bg-brand-blue hover:bg-brand-darkBlue text-white font-bold text-xs sm:text-sm shadow transition-all shrink-0"
            >
              {t('tracking.button', 'ট্র্যাক করুন')}
            </button>
          </form>

          {/* Recent Bookings Quick Pills (Only shown for the logged-in user's own orders) */}
          {myRecentBookings.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <span className="text-xs text-slate-400">
                {lang === 'bn' ? 'আপনার সাম্প্রতিক বুকিং:' : 'Your recent bookings:'}
              </span>
              {myRecentBookings.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setSearchInput(b.id);
                    navigate(`/track/${b.id}`);
                  }}
                  className={`text-xs px-2.5 py-1 rounded-lg border font-semibold transition-colors ${
                    targetId.toUpperCase() === b.id.toUpperCase()
                      ? 'bg-brand-blue text-white border-brand-blue'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  #{b.id} ({b.customerName})
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Tracking Details (If Found) */}
        {currentBooking ? (
          <div className="space-y-6 animate-fade-in">
            {/* Status Progress Bar Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-blue">
                    {lang === 'bn' ? 'অর্ডার স্ট্যাটাস' : 'Order Status'}
                  </span>
                  <h3 className="text-xl font-black text-slate-900 mt-0.5">
                    {lang === 'bn' ? 'বুকিং' : 'Booking'} #{currentBooking.id}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {lang === 'bn' ? 'বুকিং সময়: ' : 'Booking Time: '}
                    {new Date(currentBooking.createdAt).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US')}
                  </p>
                </div>

                <div className="self-start sm:self-auto">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
                      currentBooking.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : currentBooking.status === 'in_progress'
                        ? 'bg-amber-100 text-amber-800'
                        : currentBooking.status === 'assigned'
                        ? 'bg-sky-100 text-sky-800'
                        : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-current animate-pulse"></span>
                    {lang === 'bn'
                      ? STATUS_STEPS[currentStepIndex].labelBn
                      : STATUS_STEPS[currentStepIndex].labelEn}
                  </span>
                </div>
              </div>

              {/* Stepper Timeline */}
              <div className="relative pt-4 pb-2">
                <div className="hidden sm:block absolute top-7 left-6 right-6 h-1 bg-slate-100 -z-0">
                  <div
                    className="h-full bg-brand-blue transition-all duration-500"
                    style={{
                      width: `${(currentStepIndex / (STATUS_STEPS.length - 1)) * 100}%`,
                    }}
                  ></div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 relative z-10">
                  {STATUS_STEPS.map((step, idx) => {
                    const isDone = idx <= currentStepIndex;
                    const isCurrent = idx === currentStepIndex;

                    return (
                      <div
                        key={step.key}
                        className={`flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2 p-3 sm:p-2 rounded-2xl sm:rounded-none transition-colors ${
                          isCurrent
                            ? 'bg-sky-50/70 sm:bg-transparent border sm:border-0 border-sky-100'
                            : ''
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-sm transition-all ${
                            isDone
                              ? 'bg-brand-blue text-white ring-4 ring-sky-100'
                              : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {isDone ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                        </div>
                        <div>
                          <h4
                            className={`text-xs font-bold ${
                              isDone ? 'text-slate-900' : 'text-slate-400'
                            }`}
                          >
                            {lang === 'bn' ? step.labelBn : step.labelEn}
                          </h4>
                          <p className="text-[11px] text-slate-500 leading-normal mt-0.5">
                            {lang === 'bn' ? step.descBn : step.descEn}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Assigned Staff Member Card */}
            {assignedStaff ? (() => {
              const eta = currentBooking.estimatedArrival || assignedStaff.estimatedArrival || '২০ - ৩০ মিনিট';
              return (
                <div className="bg-gradient-to-r from-brand-ice via-white to-sky-50 rounded-3xl p-5 sm:p-7 shadow-sm border-2 border-brand-blue/30 space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-sky-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] uppercase font-black text-emerald-800 bg-emerald-100/90 px-3 py-1 rounded-full border border-emerald-300 flex items-center gap-1.5 shadow-2xs">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        {lang === 'bn' ? roleLabels.verifiedBadgeBn : roleLabels.verifiedBadgeEn}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-900 font-bold text-xs border border-amber-300/80 shadow-2xs">
                      <Clock className="w-4 h-4 text-amber-600 animate-pulse shrink-0" />
                      <span>{lang === 'bn' ? 'পৌঁছাতে আনুমানিক সময়:' : 'Estimated Arrival:'} <strong>{eta}</strong></span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                      {assignedStaff.photo ? (
                        <img
                          src={assignedStaff.photo}
                          alt={assignedStaff.name}
                          className="w-16 h-16 rounded-2xl object-cover border-2 border-brand-blue shadow-md shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-blue to-sky-600 text-white font-black text-xl flex items-center justify-center shadow-md shrink-0">
                          {assignedStaff.name.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h4 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                          {assignedStaff.name}
                        </h4>
                        <p className="text-xs text-brand-blue font-bold truncate">
                          {assignedStaff.trade || assignedStaff.roleBn || assignedStaff.role}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-1">
                          <span className="font-semibold bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                            💼 {lang === 'bn' ? 'অভিজ্ঞতা:' : 'Exp:'} <strong>{assignedStaff.experience || '৪+ বছর'}</strong>
                          </span>
                          <span className="text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                            ★ {assignedStaff.rating || 4.9} ({assignedStaff.ratingCount || 12}+)
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto shrink-0">
                      {(currentBooking.locationUrl || (currentBooking.customerLat && currentBooking.customerLng)) && (
                        <a
                          href={currentBooking.locationUrl || `https://www.google.com/maps?q=${currentBooking.customerLat},${currentBooking.customerLng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-3 rounded-2xl bg-sky-50 hover:bg-sky-100 text-brand-blue border border-sky-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shrink-0"
                        >
                          <MapPin className="w-4 h-4 text-rose-500" />
                          <span>{lang === 'bn' ? 'ম্যাপ পিন' : 'Map Pin'}</span>
                        </a>
                      )}
                      <a
                        href={`tel:${assignedStaff.phone}`}
                        className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all active:scale-95 shrink-0"
                      >
                        <Phone className="w-4 h-4" />
                        <span>{lang === 'bn' ? `সরাসরি কল দিন (${assignedStaff.phone})` : `Call Directly (${assignedStaff.phone})`}</span>
                      </a>
                    </div>
                  </div>
                </div>
              );
            })() : (
                <div className="bg-amber-50 rounded-3xl p-5 border border-amber-200 text-amber-900 text-xs flex items-center gap-3">
                  <Clock className="w-5 h-5 text-amber-600 shrink-0" />
                  <div>
                    <strong>
                      {currentBooking.staffApprovalStatus === 'pending_admin'
                        ? (lang === 'bn' ? 'অ্যাডমিন স্টাফ অনুমোদন প্রক্রিয়াধীন:' : 'Admin staff approval in progress:')
                        : (lang === 'bn' ? roleLabels.pendingHeaderBn : roleLabels.pendingHeaderEn)}
                    </strong>{' '}
                    {lang === 'bn'
                      ? roleLabels.pendingDescBn
                      : roleLabels.pendingDescEn}
                  </div>
                </div>
            )}

            {/* Booking Details Breakdown */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-4">
              <h4 className="font-bold text-slate-900 text-sm border-b pb-3 border-slate-100">
                {lang === 'bn' ? 'বুকিংয়ের বিস্তারিত বিবরণ' : 'Booking Details'}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="text-slate-400 block">{lang === 'bn' ? 'সার্ভিসের নাম:' : 'Service Name:'}</span>
                  <span className="font-bold text-slate-800 text-sm">
                    {currentBooking.serviceName}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-slate-400 block">{lang === 'bn' ? 'তারিখ ও সময়:' : 'Date & Time:'}</span>
                  <span className="font-semibold text-slate-800">
                    {currentBooking.date} • {getTimeSlotLabel(currentBooking.timeSlot)}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-slate-400 block">{lang === 'bn' ? 'গ্রাহকের নাম ও ফোন:' : 'Customer Name & Phone:'}</span>
                  <span className="font-semibold text-slate-800">
                    {currentBooking.customerName} ({currentBooking.customerPhone})
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-slate-400 block">{lang === 'bn' ? 'ঠিকানা ও এরিয়া:' : 'Address & Area:'}</span>
                  <span className="font-semibold text-slate-800">
                    {currentBooking.customerAddress} ({getAreaName(currentBooking.area)})
                  </span>
                </div>

                {currentBooking.notes && (
                  <div className="sm:col-span-2 space-y-1 bg-slate-50 p-3 rounded-xl">
                    <span className="text-slate-400 block">{lang === 'bn' ? 'বিশেষ নির্দেশনা:' : 'Special Instructions:'}</span>
                    <span className="text-slate-700">{currentBooking.notes}</span>
                  </div>
                )}
              </div>

              {/* Bill Details */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-slate-400">{lang === 'bn' ? 'পেমেন্ট পদ্ধতি:' : 'Payment Method:'}</span>
                  <span className="text-xs font-bold text-slate-800 uppercase ml-2 bg-slate-100 px-2 py-0.5 rounded">
                    {currentBooking.paymentMethod}
                  </span>
                  <span className="text-xs text-slate-400 ml-3">{lang === 'bn' ? 'স্ট্যাটাস:' : 'Status:'}</span>
                  <span
                    className={`text-xs font-bold ml-1 ${
                      currentBooking.paymentStatus === 'paid'
                        ? 'text-emerald-600'
                        : 'text-amber-600'
                    }`}
                  >
                    {currentBooking.paymentStatus === 'paid'
                      ? (lang === 'bn' ? 'পরিশোধিত' : 'Paid')
                      : (lang === 'bn' ? 'অপরিশোধিত' : 'Unpaid')}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-400 block">{lang === 'bn' ? 'মোট বিল' : 'Total Bill'}</span>
                  <span className="text-xl font-black text-brand-darkBlue">
                    ৳{currentBooking.total}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
            <AlertCircle className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-lg font-bold text-slate-800">
              {lang === 'bn' ? 'কোনো বুকিং খুঁজে পাওয়া যায়নি' : 'No Booking Found'}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {lang === 'bn'
                ? 'সঠিক বুকিং আইডি দিন (যেমন: OCS-8841) অথবা আপনার কোনো সার্ভিস বুকিং করা না থাকলে এখনই বুক করুন।'
                : 'Please enter a valid booking ID (e.g. OCS-8841) or book a service if you have not booked yet.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/"
                className="inline-block px-5 py-2.5 rounded-xl bg-brand-blue text-white text-xs font-bold shadow hover:bg-brand-darkBlue transition-colors"
              >
                {lang === 'bn' ? 'নতুন সার্ভিস বুক করুন' : 'Book a New Service'}
              </Link>
              <Link
                to="/account"
                className="inline-block px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition-colors"
              >
                {lang === 'bn' ? 'আমার অ্যাকাউন্ট ও বুকিং হিস্ট্রি' : 'My Account & Booking History'}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
