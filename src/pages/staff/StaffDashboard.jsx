import React, { useState, useEffect } from 'react';
import { useService } from '../../context/ServiceContext';
import { syncNativeDeviceRole } from '../../utils/nativeBridge';
import { Link } from 'react-router-dom';
import {
  UserCheck,
  Phone,
  MapPin,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  DollarSign,
  ChevronRight,
  Shield,
  ArrowRight,
  Sparkles,
  PhoneCall,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import StaffRegistrationModal from '../../components/StaffRegistrationModal';
import NotificationBell from '../../components/NotificationBell';

export default function StaffDashboard() {
  const {
    staff,
    bookings,
    customerUser,
    updateBookingStatus,
    requestStaffClaim,
    normalizePhoneKey,
    sendNotification,
    addToast,
    lang,
  } = useService();
  const matchedLoggedStaff =
    customerUser?.role === 'staff'
      ? staff.find(
          (s) =>
            s.id === customerUser.id ||
            (customerUser.phone && normalizePhoneKey(s.phone) === normalizePhoneKey(customerUser.phone))
        )
      : null;
  const [selectedStaffId, setSelectedStaffId] = useState(
    matchedLoggedStaff?.id || staff[0]?.id || 'staff-01'
  );
  const [isStaffRegisterOpen, setIsStaffRegisterOpen] = useState(false);

  const currentStaff =
    staff.find((s) => s.id === selectedStaffId) ||
    matchedLoggedStaff ||
    staff[0] || {
      id: 'staff-01',
      name: 'মোঃ রফিকুল ইসলাম',
      role: 'প্রধান এসি ও ইলেকট্রিক টেকনিশিয়ান',
      assignedArea: 'কলাতলী ও হোটেল-মোটেল জোন',
      phone: '01711223344',
      experience: '৫+ বছর প্রফেশনাল অভিজ্ঞতা',
    };

  // Register this phone as a Staff receiver for background Android pocket alerts
  useEffect(() => {
    if (currentStaff?.phone) {
      syncNativeDeviceRole('staff', normalizePhoneKey(currentStaff.phone) || currentStaff.phone);
    }
  }, [currentStaff?.phone, normalizePhoneKey]);

  // Jobs assigned & approved for this staff member
  const myJobs = bookings.filter((b) => b.assignedStaffId === currentStaff.id);
  const pendingApprovalJobs = bookings.filter(
    (b) => b.pendingStaffId === currentStaff.id && b.staffApprovalStatus === 'pending_admin' && b.status === 'pending'
  );
  const activeJobs = myJobs.filter((b) => b.status === 'assigned' || b.status === 'in_progress');
  const completedJobs = myJobs.filter((b) => b.status === 'completed');
  const newJobAlerts = myJobs.filter((b) => b.status === 'assigned');

  // Unassigned jobs available for claim (not yet claimed/assigned)
  const availableUnassignedJobs = bookings.filter(
    (b) => !b.assignedStaffId && b.status === 'pending'
  );

  // Total earnings estimate (e.g. 70% commission of completed jobs)
  const totalEarned = completedJobs.reduce((sum, b) => sum + (b.total ? b.total * 0.7 : 0), 0);

  const handleStatusChange = (bookingId, nextStatus) => {
    const job = bookings.find((b) => b.id === bookingId);
    updateBookingStatus(bookingId, nextStatus, {
      paymentStatus: nextStatus === 'completed' ? 'paid' : 'unpaid',
    });

    if (nextStatus === 'in_progress') {
      sendNotification({
        targetRole: 'admin',
        bookingId,
        title: `✅ স্টাফ কাজ কনফার্ম করেছেন (#${bookingId})`,
        message: `${currentStaff.name} (${currentStaff.phone}) "${job?.serviceName || 'সার্ভিস'}" কাজটি গ্রহণ করে রওনা দিয়েছেন।`,
        type: 'staff_alert',
        silent: true,
      });
      if (job?.customerPhone) {
        sendNotification({
          targetRole: 'user',
          targetPhone: job.customerPhone,
          bookingId,
          title: `🛵 টেকনিশিয়ান রওনা দিয়েছেন (#${bookingId})`,
          message: `${currentStaff.name} আপনার কাজটি কনফার্ম করেছেন এবং শীঘ্রই পৌঁছে যাবেন!`,
          type: 'order',
          silent: true,
        });
      }
      addToast('কাজটি কনফার্ম করা হয়েছে! অ্যাডমিন ও গ্রাহককে নোটিফিকেশন পাঠানো হয়েছে।', 'success');
    }

    if (nextStatus === 'completed') {
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleClaimJob = (bookingId) => {
    requestStaffClaim(bookingId, currentStaff.id);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 pt-3 sm:pt-6 px-3 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6">
        {/* Portal Header & Staff Selector */}
        <div className="bg-gradient-to-r from-slate-900 via-brand-darkBlue to-slate-900 rounded-2xl sm:rounded-3xl p-4 sm:p-6 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          <div className="flex items-center gap-4">
            {currentStaff.photo ? (
              <img
                src={currentStaff.photo}
                alt={currentStaff.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-white/20 shadow-md"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-brand-blue flex items-center justify-center font-black text-2xl shadow-md border-2 border-white/20">
                {currentStaff.name.charAt(0)}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  {lang === 'bn' ? 'ফিল্ড স্টাফ পোর্টাল' : 'Field Staff Portal'}
                </span>
                <span className="text-[11px] text-slate-400 font-mono">ID: {currentStaff.id}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black mt-1">{currentStaff.name}</h1>
              <p className="text-xs text-slate-300">
                {currentStaff.roleBn || currentStaff.role} • 📍 {currentStaff.coverageArea || currentStaff.assignedArea || 'কক্সবাজার জেলা'}
              </p>
              <p className="text-[11px] text-amber-300 mt-0.5">
                💼 অভিজ্ঞতা: {currentStaff.experience || '৪+ বছর প্রফেশনাল'} • ★ {currentStaff.rating || 4.9} রেটিং
              </p>
            </div>
          </div>

          {/* Switch Staff Profile Mock & Live Notifications */}
          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            <NotificationBell
              role="staff"
              targetPhone={currentStaff?.phone}
              buttonClassName="px-3 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-xs shrink-0"
              iconClassName="w-4 h-4 text-amber-300"
              label={lang === 'bn' ? 'অ্যালার্ট' : 'Alerts'}
            />
            <div className="bg-white/10 backdrop-blur-md p-2.5 sm:p-3 rounded-2xl border border-white/10 space-y-1 flex-1 md:flex-initial min-w-0">
            <label className="text-[11px] text-slate-300 block font-semibold">
              {lang === 'bn' ? 'স্টাফ অ্যাকাউন্ট পরিবর্তন:' : 'Switch Staff Account:'}
            </label>
            <select
              value={selectedStaffId}
              onChange={(e) => setSelectedStaffId(e.target.value)}
              className="bg-slate-900 text-white text-xs px-3 py-2 rounded-xl border border-slate-700 w-full focus:outline-none"
            >
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.trade || s.role.split(' ')[0]})
                </option>
              ))}
            </select>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* NEW JOB ALERT BANNER (A-B-C POLICY DISPATCH NOTIFICATION)     */}
        {/* ============================================================== */}
        {newJobAlerts.length > 0 && (
          <div className="p-5 rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 shadow-xl space-y-3 border-2 border-amber-300 animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-slate-950 text-amber-400 flex items-center justify-center font-black text-sm shadow">
                  🔔
                </span>
                <h3 className="font-black text-base">
                  নতুন কাজের অ্যালার্ট! আপনার এলাকাতে একটি কাজ এসেছে।
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-slate-950 text-white font-bold text-xs shadow">
                {newJobAlerts.length} টি নতুন কাজ
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {newJobAlerts.map((alertJob) => (
                <div
                  key={alertJob.id}
                  className="bg-white/95 backdrop-blur-sm p-4 rounded-2xl border border-white text-slate-900 space-y-2 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <strong className="font-black text-brand-blue font-mono">#{alertJob.id}</strong>
                    <span className="font-bold text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                      বিল: ৳{alertJob.total}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900">{alertJob.serviceName}</h4>
                  <p className="text-xs text-slate-600">
                    👤 গ্রাহক: <strong>{alertJob.customerName}</strong> ({alertJob.customerPhone})
                  </p>
                  <p className="text-xs text-slate-600 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                    <span>ঠিকানা: <strong>{alertJob.customerAddress} ({alertJob.area})</strong></span>
                  </p>
                  {alertJob.notes && (
                    <p className="text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg border">
                      নোট: {alertJob.notes}
                    </p>
                  )}
                  <div className="pt-2 flex items-center gap-2">
                    <a
                      href={`tel:${alertJob.customerPhone}`}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-brand-blue" />
                      <span>কল দিন</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(alertJob.id, 'in_progress')}
                      className="flex-1 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow transition-colors flex items-center justify-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>✓ কাজ গ্রহণ ও শুরু করুন</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Staff Performance Metrics */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
            <span className="text-[11px] sm:text-xs text-slate-400 font-semibold block">
              {lang === 'bn' ? 'চলমান কাজ' : 'Active Jobs'}
            </span>
            <span className="text-xl sm:text-2xl font-black text-brand-blue">{activeJobs.length}</span>
          </div>

          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
            <span className="text-[11px] sm:text-xs text-slate-400 font-semibold block">
              {lang === 'bn' ? 'সম্পন্ন কাজ' : 'Completed Jobs'}
            </span>
            <span className="text-xl sm:text-2xl font-black text-emerald-600">{completedJobs.length}</span>
          </div>

          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
            <span className="text-[11px] sm:text-xs text-slate-400 font-semibold block">
              {lang === 'bn' ? 'কমিশন আয় (৭০%)' : 'Commission (70%)'}
            </span>
            <span className="text-xl sm:text-2xl font-black text-brand-darkBlue">৳{Math.round(totalEarned)}</span>
          </div>
        </div>

        {/* New Staff Registration Banner */}
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-2xl p-4 text-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
          <div>
            <h3 className="font-black text-sm">
              {lang === 'bn' ? 'কক্সবাজারে ওয়ান কল সার্ভিস কর্মী হতে চান?' : 'Want to join as Cox\'s Bazar Partner?'}
            </h3>
            <p className="text-xs text-slate-900/80">
              {lang === 'bn' ? 'এনআইডি ও অভিভাবক তথ্য দিয়ে ৩টি ধাপে আবেদন করুন।' : 'Apply in 3 easy steps with your NID & guarantor details.'}
            </p>
          </div>
          <button
            onClick={() => setIsStaffRegisterOpen(true)}
            className="px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-900 text-amber-400 font-bold text-xs shrink-0 flex items-center justify-center gap-1.5 shadow"
          >
            <span>{lang === 'bn' ? 'স্টাফ রেজিস্ট্রেশন ফরম (৩ ধাপ)' : 'Staff Registration Form'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Active Assigned Tasks */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-brand-blue" />
              {lang === 'bn'
                ? `আমার বর্তমান নির্ধারিত কাজসমূহ (${activeJobs.length})`
                : `My Assigned Tasks (${activeJobs.length})`}
            </h2>
          </div>

          {activeJobs.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 space-y-2">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
              <h3 className="font-bold text-slate-800 text-sm">
                {lang === 'bn' ? 'বর্তমানে কোনো পেন্ডিং কাজ নেই' : 'No pending tasks at this time'}
              </h3>
              <p className="text-xs text-slate-500">
                {lang === 'bn'
                  ? 'নতুন কোনো জব অ্যাসাইন হলে এখানে দেখতে পাবেন। অথবা নিচের তালিকা থেকে ওপেন জব ক্লেইম করুন।'
                  : 'New job assignments will appear here. Or claim an open job from the section below.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeJobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm hover:border-brand-blue/40 transition-all space-y-4"
                >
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
                          {job.status === 'in_progress'
                            ? (lang === 'bn' ? 'কাজে নিয়োজিত' : 'In Progress')
                            : (lang === 'bn' ? 'নতুন নির্ধারিত' : 'Newly Assigned')}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-base mt-1">{job.serviceName}</h4>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="text-xs text-slate-400 block">
                        {lang === 'bn' ? 'মোট বিল' : 'Total Bill'}
                      </span>
                      <span className="text-lg font-black text-slate-900">৳{job.total}</span>
                    </div>
                  </div>

                  {/* Customer Information Box */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div>
                      <span className="text-slate-400 block">
                        {lang === 'bn' ? 'গ্রাহকের নাম:' : 'Customer Name:'}
                      </span>
                      <span className="font-bold text-slate-800">{job.customerName}</span>
                    </div>

                    <div>
                      <span className="text-slate-400 block">
                        {lang === 'bn' ? 'মোবাইল নম্বর:' : 'Phone Number:'}
                      </span>
                      <a
                        href={`tel:${job.customerPhone}`}
                        className="font-bold text-brand-blue hover:underline flex items-center gap-1 font-mono"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {job.customerPhone}
                      </a>
                    </div>

                    <div className="sm:col-span-2">
                      <span className="text-slate-400 block">
                        {lang === 'bn' ? 'সম্পূর্ণ ঠিকানা:' : 'Full Address:'}
                      </span>
                      <span className="font-semibold text-slate-800 flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                        {job.customerAddress} ({job.area})
                      </span>
                    </div>

                    {job.notes && (
                      <div className="sm:col-span-2 text-slate-600 bg-white p-2.5 rounded-xl border border-slate-200">
                        <strong>{lang === 'bn' ? 'নোট:' : 'Note:'}</strong> {job.notes}
                      </div>
                    )}
                  </div>

                  {/* Field Staff Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${job.customerPhone}`}
                        className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-brand-blue" />
                        <span>{lang === 'bn' ? 'গ্রাহককে কল দিন' : 'Call Customer'}</span>
                      </a>
                    </div>

                    <div className="flex items-center gap-2">
                      {job.status === 'assigned' && (
                        <button
                          onClick={() => handleStatusChange(job.id, 'in_progress')}
                          className="px-5 py-2 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white text-xs font-bold shadow transition-colors flex items-center gap-1"
                        >
                          <span>{lang === 'bn' ? 'কাজ শুরু করেছি' : 'Start Job'}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {job.status === 'in_progress' && (
                        <button
                          onClick={() => handleStatusChange(job.id, 'completed')}
                          className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-colors flex items-center gap-1.5"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>{lang === 'bn' ? 'কাজ সম্পন্ন হয়েছে' : 'Mark Completed'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Admin Approval Requests */}
        {pendingApprovalJobs.length > 0 && (
          <div className="bg-amber-50 border border-amber-300 rounded-3xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-black text-sm text-amber-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>অ্যাডমিন অনুমোদনের অপেক্ষায় ({pendingApprovalJobs.length})</span>
              </h3>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900">
                অনুমোদন হলে কাজ শুরু করতে পারবেন
              </span>
            </div>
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

        {/* Unassigned / Open Jobs Pool */}
        {availableUnassignedJobs.length > 0 && (
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              {lang === 'bn'
                ? `খোলা কাজসমূহ — অনুমোদনের জন্য আবেদন করুন (${availableUnassignedJobs.length})`
                : `Open Available Jobs (${availableUnassignedJobs.length})`}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableUnassignedJobs.map((openJob) => {
                const alreadyRequestedByMe =
                  openJob.pendingStaffId === currentStaff.id && openJob.staffApprovalStatus === 'pending_admin';
                const claimedByAnother =
                  openJob.pendingStaffId && openJob.pendingStaffId !== currentStaff.id && openJob.staffApprovalStatus === 'pending_admin';
                return (
                  <div
                    key={openJob.id}
                    className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-brand-blue font-mono">#{openJob.id}</span>
                      <span className="text-sm font-black text-slate-900">৳{openJob.total}</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{openJob.serviceName}</h4>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {openJob.area}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={alreadyRequestedByMe || claimedByAnother}
                      onClick={() => handleClaimJob(openJob.id)}
                      className={`w-full py-2 rounded-xl text-xs font-bold shadow transition-colors flex items-center justify-center gap-1.5 ${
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
                          ? 'অন্য স্টাফ আবেদন করেছেন'
                          : lang === 'bn'
                          ? 'কাজের জন্য আবেদন করুন (অ্যাডমিন অনুমোদন)'
                          : 'Request Job (Admin Approval)'}
                      </span>
                      {!alreadyRequestedByMe && !claimedByAnother && <ArrowRight className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Staff Registration Modal */}
        <StaffRegistrationModal
          isOpen={isStaffRegisterOpen}
          onClose={() => setIsStaffRegisterOpen(false)}
        />
      </div>
    </div>
  );
}
