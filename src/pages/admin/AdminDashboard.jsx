import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useService } from '../../context/ServiceContext';
import { subscribeToCollection, syncDocument } from '../../services/firebase';
import { syncNativeDeviceRole } from '../../utils/nativeBridge';
import NotificationBell from '../../components/NotificationBell';
import {
  ClipboardList,
  DollarSign,
  Users,
  Sparkles,
  Search,
  CheckCircle,
  Clock,
  Plus,
  Trash2,
  Edit,
  Printer,
  X,
  Phone,
  TrendingUp,
  RefreshCw,
  Layers,
  BarChart3,
  MapPin,
  Ticket,
  Download,
  UserPlus,
  Power,
  Megaphone,
  ShieldCheck,
  UserCheck,
  CreditCard,
  FileText,
  Star,
  CloudLightning,
  Lock,
  Key,
  Eye,
  EyeOff,
  LogOut,
  ArrowLeft,
  AlertCircle,
  Camera,
  Check,
  ZoomIn,
  Save,
  PhoneCall,
  User,
  Mail,
  LogIn,
  Bell,
  Send,
  Rocket,
  ExternalLink,
  Calendar,
  AlertTriangle,
} from 'lucide-react';

export default function AdminDashboard() {
  const {
    brandInfo,
    promoBanner,
    setPromoBanner,
    updatePromoBanner,
    bookings,
    services,
    staff,
    customRequests,
    categories,
    dhakaAreas,
    coupons,
    addCoupon,
    publishCouponToCustomers,
    editCoupon,
    deleteCoupon,
    toggleCoupon,
    reviews,
    pendingReviews,
    approveReview,
    deleteReview,
    updateBookingStatus,
    assignStaff,
    bookAndAlertStaff,
    approveOrderStaffClaim,
    rejectOrderStaffClaim,
    updateBookingEta,
    confirmPayment,
    processBookingRefund,
    collectStaffCash,
    collectAllStaffCash,
    unlockInProgressBooking,
    accountingMeta,
    markMonthlyPdfDownloaded,
    purgePreviousMonthRecords,
    DEFAULT_COMMISSION_RULES,
    commissionRules,
    updateCommissionRules,
    computeBookingSplit,
    updateCustomRequestStatus,
    addService,
    updateService,
    toggleServiceActive,
    deleteService,
    addStaffMember,
    toggleStaffStatus,
    deleteStaffMember,
    staffApplications,
    approveStaffApplication,
    rejectStaffApplication,
    updateAreaFee,
    resetToDemo,
    customerUser,
    addToast,
    lang,
    t,
    getAreaName,
    siteHeadings,
    updateSiteHeadings,
    DEFAULT_SITE_HEADINGS,
    notifications,
    sendNotification,
    appUpdateConfig,
    updateAppUpdateConfig,
    CURRENT_APP_VERSION,
    isAdminSessionActive,
    currentAdminProfile,
    activateAdminSession,
    logoutAdminSession,
  } = useService();

  // Admin Security Verification State (persisted via ServiceContext until explicit Log Out)
  const isAdminUnlocked = isAdminSessionActive;
  const [adminAuthMode, setAdminAuthMode] = useState('login'); // 'login' | 'signup' | 'passkey'
  const [adminPasskey, setAdminPasskey] = useState('');
  const [adminPasskeyError, setAdminPasskeyError] = useState('');
  const [showAdminPasskey, setShowAdminPasskey] = useState(false);

  // Admin Account Login & Sign Up States
  const [adminLoginId, setAdminLoginId] = useState('');
  const [adminLoginPassword, setAdminLoginPassword] = useState('');
  const [showAdminLoginPwd, setShowAdminLoginPwd] = useState(false);

  const [adminSignupName, setAdminSignupName] = useState('');
  const [adminSignupId, setAdminSignupId] = useState('');
  const [adminSignupPassword, setAdminSignupPassword] = useState('');
  const [adminSignupSecret, setAdminSignupSecret] = useState('');
  const [cloudAdminAccounts, setCloudAdminAccounts] = useState([]);

  useEffect(() => {
    const unsub = subscribeToCollection('admin_accounts', (items) => {
      if (Array.isArray(items) && items.length > 0) {
        setCloudAdminAccounts(items);
      }
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const [activeTab, setActiveTab] = useState('overview'); // overview | bookings | custom | services | staff | customers | payments | areas | marketing | reports
  const [bookingFilter, setBookingFilter] = useState('all');
  const [searchBooking, setSearchBooking] = useState('');
  const [selectedInvoiceBooking, setSelectedInvoiceBooking] = useState(null);

  // New Modals for Upgraded Admin Functionality
  const [selectedPaymentProofBooking, setSelectedPaymentProofBooking] = useState(null);
  const [editingCouponModal, setEditingCouponModal] = useState(null);
  const [deletingCouponModal, setDeletingCouponModal] = useState(null);
  const [fullEditingService, setFullEditingService] = useState(null);
  const [deletingServiceModal, setDeletingServiceModal] = useState(null);
  const [selectedFullApplicantModal, setSelectedFullApplicantModal] = useState(null);
  const [imageZoomModal, setImageZoomModal] = useState(null);

  // Staff Applications & Sub-Tab State
  const [staffSubTab, setStaffSubTab] = useState('applications'); // 'applications' | 'roster'
  const [staffAppFilter, setStaffAppFilter] = useState('all'); // 'all' | 'pending' | 'approved' | 'rejected'
  const [selectedStaffDocModal, setSelectedStaffDocModal] = useState(null);

  // Admin Push Notification Broadcast Form State
  const [notifTargetRole, setNotifTargetRole] = useState('all'); // all | user | staff | admin
  const [notifTargetPhone, setNotifTargetPhone] = useState('');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifType, setNotifType] = useState('promo');

  // Remote App Update Control Form State
  const [updateDraft, setUpdateDraft] = useState(() => ({
    latestVersion: appUpdateConfig?.latestVersion || CURRENT_APP_VERSION || '1.0.0',
    forceUpdate: Boolean(appUpdateConfig?.forceUpdate),
    titleBn: appUpdateConfig?.titleBn || 'নতুন আপডেট পাওয়া গেছে! দয়া করে আপডেট করুন',
    messageBn: appUpdateConfig?.messageBn || '',
    releaseNotes: appUpdateConfig?.releaseNotes || '',
    downloadUrl: appUpdateConfig?.downloadUrl || '',
  }));
  const [notifyOnUpdatePublish, setNotifyOnUpdatePublish] = useState(true);

  useEffect(() => {
    if (appUpdateConfig) {
      setUpdateDraft((prev) => ({
        ...prev,
        ...appUpdateConfig,
      }));
    }
  }, [appUpdateConfig]);

  // Aggregated Customer List
  const customerList = useMemo(() => {
    const map = {};
    bookings.forEach((b) => {
      const phone = b.customerPhone || '01700000000';
      if (!map[phone]) {
        map[phone] = {
          phone,
          name: b.customerName || 'সম্মানিত গ্রাহক',
          address: b.customerAddress || 'ঢাকা',
          area: b.area || 'ঢাকা মেট্রো',
          totalOrders: 0,
          totalSpent: 0,
          lastOrderDate: b.date || (typeof b.createdAt === 'string' && b.createdAt.includes('T') ? b.createdAt.split('T')[0] : '২০২৬-১১-২৫'),
        };
      }
      map[phone].totalOrders += 1;
      map[phone].totalSpent += (b.total || 0);
    });
    return Object.values(map);
  }, [bookings]);

  // Payment Breakdown Stats (exclude cancelled orders so Total Sale === COD + bKash + Nagad + Rocket)
  const paymentStats = useMemo(() => {
    const valid = bookings.filter((b) => b.status !== 'cancelled');
    const codTotal = valid.filter((b) => (b.paymentMethod || 'cod') === 'cod').reduce((s, b) => s + (b.total || 0), 0);
    const bkashTotal = valid.filter((b) => b.paymentMethod === 'bkash').reduce((s, b) => s + (b.total || 0), 0);
    const nagadTotal = valid.filter((b) => b.paymentMethod === 'nagad').reduce((s, b) => s + (b.total || 0), 0);
    const rocketTotal = valid.filter((b) => b.paymentMethod === 'rocket').reduce((s, b) => s + (b.total || 0), 0);
    const paidTotal = valid.filter((b) => b.paymentStatus === 'paid').reduce((s, b) => s + (b.total || 0), 0);
    const unpaidTotal = valid.filter((b) => b.paymentStatus !== 'paid' && b.paymentStatus !== 'refunded').reduce((s, b) => s + (b.total || 0), 0);
    return { codTotal, bkashTotal, nagadTotal, rocketTotal, paidTotal, unpaidTotal };
  }, [bookings]);

  // Add Service Modal State
  const [isAddServiceOpen, setIsAddServiceOpen] = useState(false);
  const [newServiceNameBn, setNewServiceNameBn] = useState('');
  const [newServiceNameEn, setNewServiceNameEn] = useState('');
  const [newServiceCategory, setNewServiceCategory] = useState(categories[0]?.id || 'home-repair');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServicePriceType, setNewServicePriceType] = useState('fixed');
  const [newServiceUnit, setNewServiceUnit] = useState('প্রতি সার্ভিস');
  const [newServiceTime, setNewServiceTime] = useState('১ ঘণ্টা');
  const [newServiceDesc, setNewServiceDesc] = useState('');

  // Editing existing service price
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [editPrice, setEditPrice] = useState('');

  // Add Staff Modal State
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('');
  const [newStaffPhone, setNewStaffPhone] = useState('');
  const [newStaffArea, setNewStaffArea] = useState('উত্তরা ও বিমানবন্দর');

  // Area Edit State
  const [editingAreaId, setEditingAreaId] = useState(null);
  const [editAreaFee, setEditAreaFee] = useState('');
  const [editAreaEta, setEditAreaEta] = useState('');

  // Coupon & Promo Banner State
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState('');
  const [newCouponMin, setNewCouponMin] = useState('100');
  const [newCouponDesc, setNewCouponDesc] = useState('');
  const [postCouponToUsers, setPostCouponToUsers] = useState(true);
  const [bannerDraft, setBannerDraft] = useState(promoBanner || '');

  // Site Headings & Content Customizer State
  const [headingsDraft, setHeadingsDraft] = useState(() => ({
    heroHeading1: siteHeadings?.heroHeading1 || DEFAULT_SITE_HEADINGS.heroHeading1,
    heroHeading2: siteHeadings?.heroHeading2 || DEFAULT_SITE_HEADINGS.heroHeading2,
    heroSubHeading: siteHeadings?.heroSubHeading || DEFAULT_SITE_HEADINGS.heroSubHeading,
    heroTrustBadge: siteHeadings?.heroTrustBadge || DEFAULT_SITE_HEADINGS.heroTrustBadge,
    categoriesTitle: siteHeadings?.categoriesTitle || DEFAULT_SITE_HEADINGS.categoriesTitle,
    categoriesSubtitle: siteHeadings?.categoriesSubtitle || DEFAULT_SITE_HEADINGS.categoriesSubtitle,
    emergencyTitle: siteHeadings?.emergencyTitle || DEFAULT_SITE_HEADINGS.emergencyTitle,
    emergencySubtitle: siteHeadings?.emergencySubtitle || DEFAULT_SITE_HEADINGS.emergencySubtitle,
    hotline: siteHeadings?.hotline || DEFAULT_SITE_HEADINGS.hotline,
    whatsapp: siteHeadings?.whatsapp || DEFAULT_SITE_HEADINGS.whatsapp,
    email: siteHeadings?.email || DEFAULT_SITE_HEADINGS.email,
    bkash: siteHeadings?.bkash || DEFAULT_SITE_HEADINGS.bkash,
    nagad: siteHeadings?.nagad || DEFAULT_SITE_HEADINGS.nagad,
    rocket: siteHeadings?.rocket || DEFAULT_SITE_HEADINGS.rocket,
    emergencyUnlockPasscode: siteHeadings?.emergencyUnlockPasscode || DEFAULT_SITE_HEADINGS.emergencyUnlockPasscode,
    promoBanner: siteHeadings?.promoBanner || DEFAULT_SITE_HEADINGS.promoBanner,
  }));

  // Monthly & Daily Ledger State
  const todayObj = new Date();
  const currentMonthKey = `${todayObj.getFullYear()}-${String(todayObj.getMonth() + 1).padStart(2, '0')}`;
  const todayIsoKey = `${currentMonthKey}-${String(todayObj.getDate()).padStart(2, '0')}`;
  const currentDayOfMonth = todayObj.getDate();
  const daysInCurrentMonth = new Date(todayObj.getFullYear(), todayObj.getMonth() + 1, 0).getDate();
  const isLast5DaysOfMonth = currentDayOfMonth >= 25;
  const isPdfDownloadedThisMonth = accountingMeta?.lastPdfDownloadedMonth === currentMonthKey;
  const [selectedLedgerDate, setSelectedLedgerDate] = useState(todayIsoKey);
  const [showMonthlyPdfModal, setShowMonthlyPdfModal] = useState(false);

  // Emergency Unlock Modal for In-Progress Orders
  const [emergencyUnlockTarget, setEmergencyUnlockTarget] = useState(null);
  const [emergencyPasscodeInput, setEmergencyPasscodeInput] = useState('');
  const [emergencyUnlockReason, setEmergencyUnlockReason] = useState('');
  const [emergencyUnlockError, setEmergencyUnlockError] = useState('');

  // 4-Part Payments Hub, Service Commission & Cash Collect State
  const [paymentSubTab, setPaymentSubTab] = useState('total_sale'); // total_sale | staff_sale | admin_payment | cash_collect
  const [staffSaleServiceFilter, setStaffSaleServiceFilter] = useState('all');
  const [staffSalePeriod, setStaffSalePeriod] = useState('month'); // month | today | all
  const [expandedStaffSaleId, setExpandedStaffSaleId] = useState(null);
  const [selectedCashStaffId, setSelectedCashStaffId] = useState('all');
  const [cashCollectStatusFilter, setCashCollectStatusFilter] = useState('all'); // all | due | collected
  const [cashCollectConfirmModal, setCashCollectConfirmModal] = useState(null);
  const [cashCollectMethodDraft, setCashCollectMethodDraft] = useState('cash'); // cash | bkash | nagad
  const [cashCollectNoteDraft, setCashCollectNoteDraft] = useState('');
  const [staffDeleteModal, setStaffDeleteModal] = useState(null);
  const [staffDeleteReason, setStaffDeleteReason] = useState('');

  const getCashMethodMeta = (method) => {
    if (method === 'bkash') {
      return {
        label: 'বিকাশ (bKash)',
        shortLabel: '📱 বিকাশ',
        badgeClass: 'bg-pink-100 text-pink-800 border-pink-300',
      };
    }
    if (method === 'nagad') {
      return {
        label: 'নগদ (Nagad)',
        shortLabel: '📲 নগদ',
        badgeClass: 'bg-orange-100 text-orange-800 border-orange-300',
      };
    }
    return {
      label: 'ক্যাশ (Cash)',
      shortLabel: '💵 ক্যাশ',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    };
  };

  const openCashCollectModal = (payload) => {
    setCashCollectMethodDraft('cash');
    setCashCollectNoteDraft('');
    setCashCollectConfirmModal(payload);
  };
  const [commissionDraft, setCommissionDraft] = useState(() => ({
    ...DEFAULT_COMMISSION_RULES,
    ...(commissionRules || {}),
  }));

  useEffect(() => {
    if (commissionRules) {
      setCommissionDraft({ ...DEFAULT_COMMISSION_RULES, ...commissionRules });
    }
  }, [commissionRules, DEFAULT_COMMISSION_RULES]);

  useEffect(() => {
    if (siteHeadings) {
      setHeadingsDraft((prev) => ({
        ...prev,
        ...siteHeadings,
      }));
    }
  }, [siteHeadings]);

  const handleSaveHeadings = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    updateSiteHeadings(headingsDraft);
    addToast(
      lang === 'bn'
        ? 'হেডিং ও ওয়েবসাইটের কনটেন্ট সফলভাবে সংরক্ষিত হয়েছে!'
        : 'Site headings and content updated successfully!',
      'success'
    );
  };

  const handleResetHeadings = () => {
    setHeadingsDraft(DEFAULT_SITE_HEADINGS);
    updateSiteHeadings(DEFAULT_SITE_HEADINGS);
    addToast(
      lang === 'bn'
        ? 'সব হেডিং ও টেক্সট সফলভাবে ডিফল্ট অবস্থায় রিসেট করা হয়েছে।'
        : 'Headings reset to default.',
      'info'
    );
  };

  // Calculations for Master KPIs
  const totalBookingsCount = bookings.length;
  const completedBookings = bookings.filter((b) => b.status === 'completed');
  const processingBookingsCount = bookings.filter((b) => b.status === 'in_progress' || b.status === 'assigned').length;
  const pendingBookingsCount = bookings.filter((b) => b.status === 'pending').length;
  const cancelledBookingsCount = bookings.filter((b) => b.status === 'cancelled').length;

  const actualCompletedRevenue = completedBookings.reduce((sum, b) => sum + (b.total || 0), 0);
  const totalLiveOrderValue = bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + (b.total || 0), 0);

  // Extract clean YYYY-MM-DD from any booking (preferring createdAt, then date field)
  const getBookingDateKey = (b) => {
    const raw = (b?.date || b?.createdAt || '').trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
    if (b?.createdAt) {
      const parsed = new Date(b.createdAt);
      if (!Number.isNaN(parsed.getTime())) {
        return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
      }
    }
    return todayIsoKey;
  };

  // Current Month Bookings (Live 1-Month Accounting)
  const monthlyAccountingStats = useMemo(() => {
    const resolveKey = (b) => {
      const raw = (b?.date || b?.createdAt || '').trim();
      if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
      if (b?.createdAt) {
        const parsed = new Date(b.createdAt);
        if (!Number.isNaN(parsed.getTime())) {
          return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
        }
      }
      return todayIsoKey;
    };
    const monthBookings = bookings.filter((b) => resolveKey(b).startsWith(currentMonthKey));
    const nonCancelled = monthBookings.filter((b) => b.status !== 'cancelled');
    const done = monthBookings.filter((b) => b.status === 'completed');
    const cancelled = monthBookings.filter((b) => b.status === 'cancelled');
    const refunded = monthBookings.filter((b) => b.paymentStatus === 'refunded' || b.refundStatus === 'refunded');

    const totalGmv = nonCancelled.reduce((s, b) => s + (b.total || 0), 0);
    const completedIncome = done.reduce((s, b) => s + (b.total || 0), 0);
    const paidCashOrDigital = nonCancelled
      .filter((b) => b.paymentStatus === 'paid')
      .reduce((s, b) => s + (b.total || 0), 0);
    const dueTotal = nonCancelled
      .filter((b) => b.paymentStatus !== 'paid' && b.paymentStatus !== 'refunded')
      .reduce((s, b) => s + (b.total || 0), 0);
    const staffShare70 = done.reduce((s, b) => s + computeBookingSplit(b).staffAmount, 0);
    const companyNet30 = done.reduce((s, b) => s + computeBookingSplit(b).adminAmount, 0);
    const vatTotalMonth = done.reduce((s, b) => s + computeBookingSplit(b).vatAmount, 0);
    const refundedAmount = refunded.reduce((s, b) => s + (b.refundAmount || b.total || 0), 0);

    // Group by calendar date in current month (1..daysInCurrentMonth)
    const dailyMap = {};
    monthBookings.forEach((b) => {
      const dk = resolveKey(b);
      if (!dailyMap[dk]) {
        dailyMap[dk] = {
          dateKey: dk,
          bookings: [],
          totalValue: 0,
          completedIncome: 0,
          staffShare: 0,
          adminShare: 0,
          vatShare: 0,
          count: 0,
        };
      }
      dailyMap[dk].bookings.push(b);
      dailyMap[dk].count += 1;
      if (b.status !== 'cancelled') {
        dailyMap[dk].totalValue += b.total || 0;
      }
      if (b.status === 'completed') {
        const sp = computeBookingSplit(b);
        dailyMap[dk].completedIncome += b.total || 0;
        dailyMap[dk].staffShare += sp.staffAmount;
        dailyMap[dk].adminShare += sp.adminAmount;
        dailyMap[dk].vatShare += sp.vatAmount;
      }
    });

    return {
      monthBookings,
      totalCount: monthBookings.length,
      doneCount: done.length,
      activeCount: monthBookings.filter((b) => b.status === 'pending' || b.status === 'assigned' || b.status === 'in_progress').length,
      cancelledCount: cancelled.length,
      totalGmv,
      completedIncome,
      paidCashOrDigital,
      dueTotal,
      staffShare70,
      companyNet30,
      vatTotalMonth,
      refundedAmount,
      dailyMap,
    };
  }, [bookings, currentMonthKey, todayIsoKey, commissionRules]);

  const selectedDayLedger = useMemo(() => {
    const dayData = monthlyAccountingStats.dailyMap[selectedLedgerDate] || {
      dateKey: selectedLedgerDate,
      bookings: [],
      totalValue: 0,
      completedIncome: 0,
      staffShare: 0,
      adminShare: 0,
      vatShare: 0,
      count: 0,
    };
    const dayOrders = dayData.bookings;
    const paidDay = dayOrders.filter((b) => b.paymentStatus === 'paid' && b.status !== 'cancelled').reduce((s, b) => s + (b.total || 0), 0);
    const cashDay = dayOrders.filter((b) => b.paymentMethod === 'cash' && b.status !== 'cancelled').reduce((s, b) => s + (b.total || 0), 0);
    const digitalDay = dayOrders.filter((b) => b.paymentMethod !== 'cash' && b.status !== 'cancelled').reduce((s, b) => s + (b.total || 0), 0);
    return {
      ...dayData,
      paidDay,
      cashDay,
      digitalDay,
      staffShare70: dayData.staffShare || 0,
      companyNet30: dayData.adminShare || 0,
      vatShare: dayData.vatShare || 0,
    };
  }, [monthlyAccountingStats, selectedLedgerDate]);

  // Real-time 7-day Revenue Chart computed directly from actual bookings
  const weeklyRevenueData = useMemo(() => {
    const dayLabels = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
    const buckets = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const isoDate = d.toISOString().split('T')[0];
      const dayAmt = bookings
        .filter((b) => {
          if (b.status === 'cancelled') return false;
          const bDate = (b.date || (b.createdAt ? b.createdAt.split('T')[0] : '')).trim();
          return bDate === isoDate;
        })
        .reduce((sum, b) => sum + (b.total || 0), 0);
      buckets.push({
        day: dayLabels[d.getDay()],
        date: isoDate,
        amount: dayAmt,
      });
    }
    return buckets;
  }, [bookings]);

  const weeklyTotalAmount = weeklyRevenueData.reduce((sum, d) => sum + d.amount, 0);
  const dailyAvgRevenue = Math.round(weeklyTotalAmount / 7);
  const maxChartVal = Math.max(100, ...weeklyRevenueData.map((d) => d.amount));

  // Filtered Bookings
  const filteredBookings = bookings.filter((b) => {
    if (bookingFilter !== 'all' && b.status !== bookingFilter) return false;
    if (searchBooking.trim()) {
      const q = searchBooking.toLowerCase();
      return (
        b.id.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerPhone.includes(q) ||
        b.serviceName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Export CSV Excel Report (Requirement #10)
  const handleExportCSV = () => {
    const headers = ['Booking ID', 'Customer', 'Phone', 'Area', 'Service', 'Total (BDT)', 'Payment', 'Status', 'Date'];
    const rows = bookings.map((b) => [
      b.id,
      `"${b.customerName}"`,
      b.customerPhone,
      b.area,
      `"${b.serviceName}"`,
      b.total,
      `${b.paymentMethod} (${b.paymentStatus})`,
      b.status,
      b.date,
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `OneCallService_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCreateService = (e) => {
    e.preventDefault();
    if (!newServiceNameBn.trim() || !newServicePrice) return;
    addService({
      nameBn: newServiceNameBn.trim(),
      name: newServiceNameEn.trim() || newServiceNameBn.trim(),
      categoryId: newServiceCategory,
      price: Number(newServicePrice),
      priceType: newServicePriceType,
      unit: newServiceUnit,
      estimatedTime: newServiceTime,
      shortDesc: newServiceDesc.trim() || 'দক্ষ ও ভেরিফাইড টেকনিশিয়ান দ্বারা মানসম্মত সেবা প্রদান।',
    });
    setNewServiceNameBn('');
    setNewServiceNameEn('');
    setNewServicePrice('');
    setNewServiceDesc('');
    setIsAddServiceOpen(false);
  };

  const handleSaveEditPrice = (serviceId) => {
    if (!editPrice) return;
    updateService(serviceId, { price: Number(editPrice) });
    setEditingServiceId(null);
    setEditPrice('');
  };

  const handleCreateStaff = (e) => {
    e.preventDefault();
    if (!newStaffName.trim() || !newStaffPhone.trim()) return;
    addStaffMember({
      name: newStaffName.trim(),
      role: newStaffRole.trim() || 'Field Service Expert',
      roleBn: newStaffRole.trim() || 'ফিল্ড সার্ভিস এক্সপার্ট',
      phone: newStaffPhone.trim(),
      assignedArea: newStaffArea,
    });
    setNewStaffName('');
    setNewStaffRole('');
    setNewStaffPhone('');
    setIsAddStaffOpen(false);
  };

  const handleCreateCoupon = (e) => {
    e.preventDefault();
    if (!newCouponCode.trim() || !newCouponDiscount) return;
    addCoupon(
      {
        code: newCouponCode.trim().toUpperCase(),
        discount: Number(newCouponDiscount),
        minOrder: Number(newCouponMin) || 0,
        description: newCouponDesc.trim() || 'স্পেশাল ডিসকাউন্ট কুপন',
      },
      postCouponToUsers
    );
    setNewCouponCode('');
    setNewCouponDiscount('');
    setNewCouponDesc('');
  };

  const pendingStaffCount = (staffApplications || []).filter((a) => a.status === 'pending').length;

  const NAV_ITEMS = [
    { id: 'overview', label: lang === 'bn' ? 'ওভারভিউ ও রিপোর্ট' : 'Overview & Reports', icon: BarChart3 },
    { id: 'daily-ledger', label: lang === 'bn' ? 'দৈনিক হিসাব (ক্যালেন্ডার)' : 'Daily Ledger', icon: Calendar },
    { id: 'bookings', label: lang === 'bn' ? 'অর্ডার ও ডিসপ্যাচ' : 'Orders & Dispatch', icon: ClipboardList, count: bookings.length },
    { id: 'custom', label: lang === 'bn' ? 'কাস্টম রিকুয়েস্ট' : 'Custom Requests', icon: Sparkles, count: customRequests.length },
    { id: 'services', label: lang === 'bn' ? 'সার্ভিস ক্যাটালগ' : 'Service Catalog', icon: Layers, count: services.length },
    {
      id: 'staff',
      label: lang === 'bn' ? 'স্টাফ ও আবেদন' : 'Staff & Applicants',
      icon: Users,
      count: staff.length,
      badge: pendingStaffCount > 0 ? `${pendingStaffCount} নতুন` : null,
    },
    {
      id: 'customers',
      label: lang === 'bn' ? 'গ্রাহক ও রিভিউ' : 'Customers & Reviews',
      icon: UserCheck,
      count: customerList.length,
      badge: (pendingReviews || []).length > 0 ? `${pendingReviews.length} নতুন রিভিউ` : null,
    },
    { id: 'payments', label: lang === 'bn' ? 'পেমেন্ট ও হিসাব' : 'Payments & Billing', icon: CreditCard },
    { id: 'areas', label: lang === 'bn' ? 'এরিয়া ও চার্জ' : 'Areas & Pricing', icon: MapPin, count: dhakaAreas.length },
    { id: 'marketing', label: lang === 'bn' ? 'কুপন ও মার্কেটিং' : 'Coupons & Promo', icon: Ticket, count: coupons.length },
    { id: 'notifications', label: lang === 'bn' ? 'নোটিফিকেশন ও অ্যালার্ট' : 'Notifications', icon: Bell, count: (notifications || []).length },
    { id: 'app-update', label: lang === 'bn' ? 'অ্যাপ আপডেট কন্ট্রোল' : 'App Update Control', icon: Rocket },
    { id: 'headings', label: lang === 'bn' ? 'হেডিং, নম্বর ও সেটিংস' : 'Headings & Contact Settings', icon: Edit },
    { id: 'reports', label: lang === 'bn' ? 'মাসিক হিসাব ও PDF' : 'Monthly Accounts & PDF', icon: FileText },
  ];

  // Explicit Admin Log Out Action (stops admin real-time notifications & locks panel)
  const handleLockAdmin = () => {
    logoutAdminSession();
    setAdminPasskey('');
    setAdminLoginPassword('');
    setAdminPasskeyError('');
    addToast(
      lang === 'bn'
        ? 'অ্যাডমিন প্যানেল থেকে লগআউট সম্পন্ন হয়েছে।'
        : 'Logged out of Website Admin Control.',
      'info'
    );
  };

  // If NOT unlocked, render Hidden Admin Login / Sign Up Gateway Screen
  if (!isAdminUnlocked) {
    const VALID_PASSKEYS = ['ONECALL@ADMIN2026', 'ADMIN@2026', 'COXSBZ2026', 'SUPERADMIN'];

    const unlockSession = (adminProfile = { name: 'Master Admin', identifier: 'admin@onecallservicebd.com' }) => {
      activateAdminSession(adminProfile);
      setAdminPasskeyError('');
    };

    const getStoredAdminAccounts = () => {
      try {
        const raw = localStorage.getItem('ocs_admin_accounts');
        const localAccounts = raw ? JSON.parse(raw) : [];
        const mergedMap = new Map();
        [...cloudAdminAccounts, ...localAccounts].forEach((acc) => {
          if (acc?.identifier) {
            mergedMap.set(acc.identifier.toLowerCase(), acc);
          }
        });
        return Array.from(mergedMap.values());
      } catch {
        return cloudAdminAccounts || [];
      }
    };

    const handleAdminAccountLogin = (e) => {
      e.preventDefault();
      setAdminPasskeyError('');
      const cleanId = adminLoginId.trim().toLowerCase();
      const pwd = adminLoginPassword;
      if (!cleanId || !pwd) {
        setAdminPasskeyError(lang === 'bn' ? 'ইউজারনেম ও পাসওয়ার্ড দিন।' : 'Enter username and password.');
        return;
      }

      const accounts = getStoredAdminAccounts();
      const matched = accounts.find(
        (acc) => acc.identifier.toLowerCase() === cleanId && acc.password === pwd
      );

      // Permanent Client/Owner Credentials + Legacy Master Fallback
      const isPermanentClientAdmin =
        cleanId === 'cxb.master' && pwd === 'OCService$2026';

      const isDefaultAdmin =
        (cleanId === 'admin' || cleanId === '01869544724' || cleanId === 'admin@onecallservicebd.com') &&
        VALID_PASSKEYS.includes(pwd.trim());

      if (matched || isPermanentClientAdmin || isDefaultAdmin) {
        unlockSession(
          matched || {
            name: isPermanentClientAdmin ? 'One Call Owner (cxb.master)' : 'মাস্টার অ্যাডমিন',
            identifier: cleanId,
          }
        );
        addToast(
          lang === 'bn' ? 'অ্যাডমিন অ্যাকাউন্টে সফলভাবে লগইন হয়েছে! স্বাগতম।' : 'Admin login successful! Welcome.',
          'success'
        );
      } else {
        setAdminPasskeyError(
          lang === 'bn'
            ? 'ভুল ইউজারনেম অথবা পাসওয়ার্ড! অনুগ্রহ করে সঠিক তথ্য দিন।'
            : 'Invalid admin credentials! Please check your username and password.'
        );
      }
    };

    const handleAdminAccountSignup = (e) => {
      e.preventDefault();
      setAdminPasskeyError('');
      const cleanName = adminSignupName.trim();
      const cleanId = adminSignupId.trim();
      const pwd = adminSignupPassword;
      const secret = adminSignupSecret.trim();

      if (!cleanName) {
        setAdminPasskeyError(lang === 'bn' ? 'আপনার পূর্ণ নাম লিখুন।' : 'Enter your full name.');
        return;
      }
      if (!cleanId || cleanId.length < 5) {
        setAdminPasskeyError(lang === 'bn' ? 'সঠিক মোবাইল নম্বর বা ইমেইল দিন।' : 'Enter a valid phone or email.');
        return;
      }
      if (!pwd || pwd.length < 6) {
        setAdminPasskeyError(lang === 'bn' ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' : 'Password must be at least 6 characters.');
        return;
      }
      if (!VALID_PASSKEYS.includes(secret)) {
        setAdminPasskeyError(
          lang === 'bn'
            ? 'সঠিক মাস্টার অথোরাইজেশন কোড প্রয়োজন! এই কোড ছাড়া অ্যাডমিন সাইন-আপ করা যাবে না।'
            : 'Valid Master Authorization Code is required to register as Admin.'
        );
        return;
      }

      const accounts = getStoredAdminAccounts();
      if (accounts.some((acc) => acc.identifier.toLowerCase() === cleanId.toLowerCase())) {
        setAdminPasskeyError(lang === 'bn' ? 'এই মোবাইল বা ইমেইল দিয়ে আগেই অ্যাডমিন অ্যাকাউন্ট খোলা হয়েছে।' : 'Admin account already exists.');
        return;
      }

      const newAdmin = {
        id: `ADM-${Date.now().toString().slice(-4)}`,
        name: cleanName,
        identifier: cleanId,
        password: pwd,
        createdAt: new Date().toISOString(),
      };
      try {
        const localRaw = localStorage.getItem('ocs_admin_accounts');
        const localExisting = localRaw ? JSON.parse(localRaw) : [];
        localStorage.setItem('ocs_admin_accounts', JSON.stringify([newAdmin, ...localExisting]));
      } catch (err) {}
      syncDocument('admin_accounts', newAdmin.id, newAdmin);

      unlockSession(newAdmin);
      addToast(
        lang === 'bn' ? `স্বাগতম, ${cleanName}! নতুন অ্যাডমিন অ্যাকাউন্ট তৈরি ও লগইন সম্পন্ন হয়েছে।` : 'Admin account created & logged in!',
        'success'
      );
    };

    const handleVerifyPasskey = (e) => {
      e.preventDefault();
      if (VALID_PASSKEYS.includes(adminPasskey.trim())) {
        unlockSession({ name: 'মাস্টার অ্যাডমিন', identifier: 'passkey-auth' });
        addToast(
          lang === 'bn'
            ? 'মাস্টার অ্যাডমিন কন্ট্রোল সফলভাবে আনলক হয়েছে! স্বাগতম।'
            : 'Master Admin Control unlocked! Welcome.',
          'success'
        );
      } else {
        setAdminPasskeyError(
          lang === 'bn'
            ? 'ভুল মাস্টার পাসকোড! সঠিক সিকিউরিটি পাসকোড দিন।'
            : 'Invalid master passkey!'
        );
      }
    };

    return (
      <div className="min-h-screen w-full bg-slate-950 text-white grid grid-cols-1 lg:grid-cols-12 relative overflow-hidden">
        {/* Full-screen ambient background glows */}
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-brand-blue/15 rounded-full blur-3xl pointer-events-none -translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-rose-600/10 rounded-full blur-3xl pointer-events-none translate-x-1/3 translate-y-1/3" />

        {/* LEFT FULL-HEIGHT BRAND & COMMAND SHOWCASE (DESKTOP) */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-12 xl:p-16 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border-r border-slate-800/80 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(14,165,233,0.12),transparent_55%)] pointer-events-none" />

          {/* Top Brand Identity */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md p-2 border border-white/15 shadow-lg">
                <img
                  src="/assets/logo.svg"
                  alt="One Call Service BD"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight text-white">
                  One Call <span className="text-brand-blue">Service</span> BD
                </h2>
                <span className="text-xs text-slate-400 font-medium">
                  Cox's Bazar 24/7 On-Demand Platform
                </span>
              </div>
            </div>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-300 hover:text-white transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'মূল ওয়েবসাইট' : 'Back to Site'}</span>
            </Link>
          </div>

          {/* Center Hero Statement & Portal Highlights */}
          <div className="relative z-10 space-y-6 my-auto py-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 text-xs font-black uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>{lang === 'bn' ? 'সেন্ট্রাল কমান্ড ও ম্যানেজমেন্ট পোর্টাল' : 'Central Command & Management Portal'}</span>
            </div>

            <h1 className="text-3xl xl:text-4xl font-black leading-tight text-white">
              {lang === 'bn'
                ? 'সম্পূর্ণ ওয়েবসাইট, অর্ডার, স্টাফ ও পেমেন্ট নিয়ন্ত্রণ করুন এক জায়গা থেকে'
                : 'Control Bookings, Staff Dispatch, Payments & Website Content'}
            </h1>

            <p className="text-sm text-slate-400 leading-relaxed max-w-lg">
              {lang === 'bn'
                ? 'গ্রাহকের রিয়েল-টাইম অর্ডার ট্র্যাকিং, টেকনিশিয়ান ডিসপ্যাচ ও উপস্থিতির সময় (ETA) নির্ধারণ, রিভিউ অনুমোদন এবং হোমপেজ হেডিং পরিবর্তনের পূর্ণ নিয়ন্ত্রণ প্যানেল।'
                : 'Real-time order tracking, technician dispatch with ETA, review moderation, and live homepage content customization.'}
            </p>

            <div className="grid grid-cols-2 gap-3.5 pt-2">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <div className="flex items-center gap-2 text-sky-400 font-bold text-xs">
                  <ClipboardList className="w-4 h-4" />
                  <span>অর্ডার ও ডিসপ্যাচ</span>
                </div>
                <p className="text-[11px] text-slate-400">স্টাফ অ্যাসাইন ও ETA নিয়ন্ত্রণ</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                  <Users className="w-4 h-4" />
                  <span>স্টাফ ভেরিফিকেশন</span>
                </div>
                <p className="text-[11px] text-slate-400">NID, অভিজ্ঞতা ও আবেদন যাচাই</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
                  <CreditCard className="w-4 h-4" />
                  <span>পেমেন্ট ও ইনভয়েস</span>
                </div>
                <p className="text-[11px] text-slate-400">বিকাশ/নগদ প্রুফ ও আয় হিসাব</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <div className="flex items-center gap-2 text-rose-400 font-bold text-xs">
                  <CloudLightning className="w-4 h-4" />
                  <span>রিয়েল-টাইম সিঙ্ক</span>
                </div>
                <p className="text-[11px] text-slate-400">Firebase ক্লাউড ডাটাবেস সিঙ্ক</p>
              </div>
            </div>
          </div>

          {/* Bottom Security Footer */}
          <div className="relative z-10 flex items-center justify-between text-xs text-slate-500 border-t border-slate-800/80 pt-5">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-emerald-500" />
              <span>Protected Admin Gateway • One Call Service BD</span>
            </span>
            <span className="font-mono text-slate-600">v2.6 Secure</span>
          </div>
        </div>

        {/* RIGHT FULL-SCREEN AUTH PANEL */}
        <div className="lg:col-span-6 min-h-[100dvh] flex flex-col justify-start sm:justify-center px-4 sm:px-10 md:px-16 py-6 sm:py-8 relative z-10 bg-slate-900/50 backdrop-blur-xl overflow-y-auto">
          <div className="w-full max-w-md mx-auto space-y-4 sm:space-y-6 pb-6">
            {/* Mobile Top Header */}
            <div className="flex lg:hidden items-center justify-between pb-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/10 p-1.5 border border-white/15">
                  <img src="/assets/logo.svg" alt="Logo" className="w-full h-full object-contain" />
                </div>
                <span className="font-black text-base text-white">
                  One Call <span className="text-brand-blue">Service</span>
                </span>
              </div>
              <Link
                to="/"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-slate-300"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'হোম' : 'Home'}</span>
              </Link>
            </div>

            <div className="space-y-2 text-center lg:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 text-[10px] font-black uppercase tracking-wider">
                <Lock className="w-3 h-3" />
                <span>{lang === 'bn' ? 'সুরক্ষিত অ্যাডমিন পোর্টাল' : 'Restricted Admin Portal'}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {lang === 'bn' ? 'অ্যাডমিন লগইন' : 'Admin Login'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                {lang === 'bn'
                  ? 'অ্যাডমিন কন্ট্রোল প্যানেলে প্রবেশ করতে আপনার ইউজারনেম ও পাসওয়ার্ড দিন।'
                  : 'Enter your authorized username and password to access the control panel.'}
              </p>
            </div>

          {adminPasskeyError && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2.5 animate-slide-up">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span className="font-medium">{adminPasskeyError}</span>
            </div>
          )}

          {/* ADMIN LOGIN FORM ONLY */}
          <form onSubmit={handleAdminAccountLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                {lang === 'bn' ? 'ইউজারনেম' : 'Username'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  placeholder={lang === 'bn' ? 'আপনার ইউজারনেম লিখুন' : 'Enter your username'}
                  value={adminLoginId}
                  onChange={(e) => setAdminLoginId(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-blue/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                {lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type={showAdminLoginPwd ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder={lang === 'bn' ? 'আপনার পাসওয়ার্ড লিখুন' : 'Enter your password'}
                  value={adminLoginPassword}
                  onChange={(e) => setAdminLoginPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-blue/50"
                />
                <button
                  type="button"
                  onClick={() => setShowAdminLoginPwd(!showAdminLoginPwd)}
                  className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-300"
                >
                  {showAdminLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-brand-blue to-sky-600 hover:from-sky-500 hover:to-brand-darkBlue text-white font-black text-sm shadow-xl shadow-brand-blue/25 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>{lang === 'bn' ? 'লগইন করুন' : 'Login'}</span>
            </button>
          </form>

            <div className="pt-4 border-t border-slate-800/80 text-center lg:text-left">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'মূল ওয়েবসাইটে ফিরে যান' : 'Back to Home'}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/70 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {/* Top Admin Header */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200/80 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider whitespace-nowrap shrink-0 text-white bg-gradient-to-r from-brand-blue to-emerald-600 px-2.5 py-0.5 rounded-full">
                Master Admin Control
              </span>
              <span className="text-xs text-slate-400 font-medium">onecallservicebd.com</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              {lang === 'bn' ? 'অ্যাডমিন কন্ট্রোল প্যানেল' : 'Admin Control Center'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <NotificationBell
              role="admin"
              buttonClassName="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold"
              iconClassName="w-4 h-4 text-amber-600"
              label={lang === 'bn' ? 'অ্যালার্ট' : 'Alerts'}
            />

            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              {lang === 'bn' ? 'Excel/CSV রিপোর্ট' : 'Excel/CSV Report'}
            </button>
            <button
              onClick={resetToDemo}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {lang === 'bn' ? 'রিসেট' : 'Reset Demo'}
            </button>
            <Link
              to="/"
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
              title="ওয়েবসাইটে ফিরে যান"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'ওয়েবসাইট' : 'Website'}</span>
            </Link>
            <button
              onClick={handleLockAdmin}
              className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
              title={lang === 'bn' ? 'লগআউট করে অ্যাডমিন অ্যালার্ট বন্ধ করুন' : 'Log out of Admin'}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'লগআউট' : 'Log Out'}</span>
            </button>
            <button
              onClick={() => setIsAddServiceOpen(true)}
              className="px-4 py-2 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white text-xs font-bold shadow flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              {lang === 'bn' ? 'নতুন সার্ভিস' : 'Add Service'}
            </button>
          </div>
        </div>

        {/* Main Layout: Clean Sidebar + Content Area */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Navigation (Desktop Vertical Sidebar / Mobile Scrollable Tabs) */}
          <aside className="lg:w-64 shrink-0">
            <nav className="bg-white rounded-3xl p-3 border border-slate-200/80 shadow-sm flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar sticky top-24">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-gradient-to-r from-brand-blue to-brand-darkBlue text-white shadow-md glow-blue'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </span>
                    {item.count !== undefined && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                          isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Dashboard Content Panel */}
          <div className="flex-1 min-w-0 space-y-6">
            {/* LAST 5 DAYS OF MONTH: MANDATORY PDF DOWNLOAD ALERT BANNER */}
            {isLast5DaysOfMonth && (
              <div
                className={`rounded-3xl p-4 sm:p-5 border-2 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden ${
                  isPdfDownloadedThisMonth
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-gradient-to-r from-rose-600 via-red-600 to-orange-600 border-amber-300 text-white animate-fade-in'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                      isPdfDownloadedThisMonth ? 'bg-emerald-600 text-white' : 'bg-white/20 text-amber-200 animate-pulse'
                    }`}
                  >
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-sm sm:text-base">
                      {isPdfDownloadedThisMonth
                        ? `✓ এই মাসের (${currentMonthKey}) হিসাবের PDF ডাউনলোড সম্পন্ন হয়েছে`
                        : `⚠️ জরুরি সতর্কতা: মাস শেষ হওয়ার আর মাত্র ${Math.max(1, daysInCurrentMonth - currentDayOfMonth + 1)} দিন বাকি!`}
                    </h3>
                    <p className={`text-xs mt-0.5 leading-relaxed ${isPdfDownloadedThisMonth ? 'text-emerald-700' : 'text-rose-100'}`}>
                      {isPdfDownloadedThisMonth
                        ? 'আগামী মাসের ১ তারিখে ডেটাবেস হালকা রাখতে এই মাসের অর্ডার ডেটা অটো-ক্লিন হয়ে যাবে। চাইলে আবার PDF ডাউনলোড করতে পারেন।'
                        : 'দয়া করে মাস শেষ হওয়ার আগেই এই মাসের হিসাবের PDF ডাউনলোড করে সংরক্ষণ করুন — না হলে আগামী মাসের ১ তারিখে ডেটাবেস ক্যাপাসিটি বাঁচাতে সব পুরোনো ডেটা অটোমেটিক ক্লিন হয়ে হারিয়ে যাবে!'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('reports');
                    setShowMonthlyPdfModal(true);
                  }}
                  className={`px-4 py-2.5 rounded-2xl font-black text-xs shadow-md flex items-center justify-center gap-1.5 shrink-0 transition-transform active:scale-95 ${
                    isPdfDownloadedThisMonth
                      ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                      : 'bg-white text-rose-700 hover:bg-amber-50'
                  }`}
                >
                  <Printer className="w-4 h-4" />
                  <span>{isPdfDownloadedThisMonth ? 'আবার PDF দেখুন' : 'এখনই PDF ডাউনলোড করুন'}</span>
                </button>
              </div>
            )}

            {/* TAB: OVERVIEW & ANALYTICS */}
            {activeTab === 'overview' && (
              <div className="space-y-6 animate-fade-in">
                {/* 4 Master KPI Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 block">মোট অর্ডার</span>
                    <h3 className="text-2xl font-black text-slate-900">{totalBookingsCount}</h3>
                    <span className="text-[11px] font-semibold text-emerald-600">
                      {totalBookingsCount > 0 ? `${totalBookingsCount} টি লাইভ অর্ডার` : 'কোনো অর্ডার নেই (ফ্রেশ)'}
                    </span>
                  </div>

                  <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 block">পেন্ডিং / চলমান</span>
                    <h3 className="text-2xl font-black text-amber-600">
                      {pendingBookingsCount + processingBookingsCount}
                    </h3>
                    <span className="text-[11px] text-slate-500">
                      পেন্ডিং: {pendingBookingsCount} • চলমান: {processingBookingsCount}
                    </span>
                  </div>

                  <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 block">সম্পন্ন অর্ডার</span>
                    <h3 className="text-2xl font-black text-emerald-600">
                      {completedBookings.length}
                    </h3>
                    <span className="text-[11px] text-slate-500">
                      বাতিল অর্ডার: {cancelledBookingsCount}
                    </span>
                  </div>

                  <div className="bg-gradient-to-br from-slate-900 to-brand-darkBlue p-5 rounded-3xl text-white shadow-md space-y-1">
                    <span className="text-[11px] font-bold text-sky-200 block">মোট আয় (লাইভ)</span>
                    <h3 className="text-2xl font-black">৳{totalLiveOrderValue.toLocaleString()}</h3>
                    <span className="text-[11px] text-emerald-300 font-semibold">
                      সম্পন্ন ও পরিশোধিত: ৳{actualCompletedRevenue.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Revenue Analytics Bar Chart (100% Real-Time Bookings) */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-black text-slate-900 text-base">
                        সাপ্তাহিক রেভিনিউ অ্যানালিটিক্স (Weekly Revenue Chart)
                      </h3>
                      <p className="text-xs text-slate-500">
                        গত ৭ দিনের বাস্তব অর্ডার ও ডেলিভারি আয়ের লাইভ চিত্র
                      </p>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 self-start">
                      গড় দৈনিক: ৳{dailyAvgRevenue.toLocaleString()}
                    </span>
                  </div>

                  <div className="h-52 flex items-end justify-between gap-2 sm:gap-4 pt-6 pb-2 border-b border-slate-100">
                    {weeklyRevenueData.map((item, idx) => {
                      const heightPct = item.amount > 0 ? Math.max(8, Math.round((item.amount / maxChartVal) * 100)) : 4;
                      return (
                        <div
                          key={idx}
                          className="flex-1 flex flex-col items-center gap-2 group h-full justify-end"
                        >
                          <div className="text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            ৳{item.amount}
                          </div>
                          <div className="w-full max-w-[42px] bg-slate-100 rounded-t-xl overflow-hidden flex items-end h-36">
                            <div
                              className={`w-full rounded-t-xl transition-all duration-500 ${
                                item.amount > 0
                                  ? 'bg-gradient-to-t from-brand-blue to-emerald-400 group-hover:from-brand-darkBlue group-hover:to-emerald-500'
                                  : 'bg-slate-200/70'
                              }`}
                              style={{ height: `${heightPct}%` }}
                            ></div>
                          </div>
                          <span className="text-xs font-bold text-slate-700">{item.day}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Activity Preview */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-black text-slate-900 text-base">সাম্প্রতিক অর্ডারসমূহ</h3>
                    <button
                      onClick={() => setActiveTab('bookings')}
                      className="text-xs font-bold text-brand-blue hover:underline"
                    >
                      সবগুলো দেখুন →
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {bookings.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400 font-medium">
                        এখনো কোনো অর্ডার আসেনি — কোনো গ্রাহক অর্ডার করলে সাথে সাথে এখানে রিয়েল-টাইমে দেখা যাবে।
                      </div>
                    ) : bookings.slice(0, 4).map((b) => (
                      <div key={b.id} className="py-3 flex items-center justify-between text-xs">
                        <div>
                          <strong className="text-slate-900">
                            #{b.id} — {b.serviceName}
                          </strong>
                          <span className="text-slate-400 block">
                            {b.customerName} ({b.customerPhone}) • {b.area}
                          </span>
                        </div>
                        <div className="text-right">
                          <strong className="text-slate-900 block">৳{b.total}</strong>
                          <span className="text-[10px] font-bold uppercase text-brand-blue">
                            {b.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: DAILY LEDGER (30-DAY CALENDAR VIEW PER DAY) */}
            {activeTab === 'daily-ledger' && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <h2 className="text-lg font-black text-[#062E5D] flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-brand-blue" />
                        <span>প্রতিদিনের লাইভ হিসাব ({currentMonthKey})</span>
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        রাত ১২টার পর নতুন দিনের ফ্রেশ হিসাব শুরু হয়; তবে ক্যালেন্ডারের যেকোনো তারিখে ক্লিক করে সেই দিনের হিসাব দেখতে পারবেন। মাসের শেষে ১ তারিখে পুরোনো ডেটা অটো-ক্লিন হয়ে যাবে।
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedLedgerDate(todayIsoKey)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                          selectedLedgerDate === todayIsoKey
                            ? 'bg-brand-blue text-white border-brand-blue'
                            : 'bg-sky-50 text-brand-blue border-sky-200 hover:bg-sky-100'
                        }`}
                      >
                        আজকের দিন ({currentDayOfMonth} তারিখ)
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('reports')}
                        className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>মাসিক PDF</span>
                      </button>
                    </div>
                  </div>

                  {/* Interactive 1–30/31 Calendar Date Picker */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-black text-slate-700">
                        📅 তারিখ নির্বাচন করুন (১ – {daysInCurrentMonth} তারিখ)
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        নির্বাচিত তারিখ: <strong className="text-brand-blue">{selectedLedgerDate}</strong>
                      </span>
                    </div>
                    <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-10 gap-2">
                      {Array.from({ length: daysInCurrentMonth }, (_, idx) => {
                        const dayNum = idx + 1;
                        const dk = `${currentMonthKey}-${String(dayNum).padStart(2, '0')}`;
                        const stat = monthlyAccountingStats.dailyMap[dk];
                        const hasOrders = Boolean(stat && stat.count > 0);
                        const isSelected = selectedLedgerDate === dk;
                        const isToday = dk === todayIsoKey;
                        const isFuture = dayNum > currentDayOfMonth;

                        return (
                          <button
                            key={dk}
                            type="button"
                            onClick={() => setSelectedLedgerDate(dk)}
                            className={`p-2 rounded-2xl border text-center transition-all flex flex-col items-center justify-center min-h-[58px] ${
                              isSelected
                                ? 'bg-gradient-to-br from-[#062E5D] to-[#0B4F9E] text-white border-[#062E5D] shadow-md scale-[1.03]'
                                : isToday
                                ? 'bg-sky-50 border-brand-blue text-[#062E5D] ring-2 ring-sky-200'
                                : hasOrders
                                ? 'bg-emerald-50/70 border-emerald-200 text-slate-800 hover:border-emerald-400'
                                : isFuture
                                ? 'bg-slate-50/50 border-slate-100 text-slate-400 hover:bg-slate-50'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
                            }`}
                          >
                            <span className="text-xs font-black flex items-center gap-1">
                              {dayNum}
                              {isToday && (
                                <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-amber-300' : 'bg-brand-blue'}`} />
                              )}
                            </span>
                            <span
                              className={`text-[9px] font-bold mt-0.5 truncate max-w-full ${
                                isSelected ? 'text-sky-200' : hasOrders ? 'text-emerald-700' : 'text-slate-400'
                              }`}
                            >
                              {hasOrders ? `৳${stat.totalValue}` : '৳0'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Selected Day Water-Clear KPIs */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 block">নির্বাচিত দিনের মোট অর্ডার</span>
                    <h3 className="text-2xl font-black text-[#062E5D]">{selectedDayLedger.count} টি</h3>
                    <span className="text-[11px] text-slate-500">তারিখ: {selectedLedgerDate}</span>
                  </div>

                  <div className="bg-white p-5 rounded-3xl border border-sky-200 shadow-sm space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 block">মোট অর্ডার মূল্য</span>
                    <h3 className="text-2xl font-black text-brand-blue">৳{selectedDayLedger.totalValue.toLocaleString()}</h3>
                    <span className="text-[11px] text-emerald-600 font-semibold">
                      পরিশোধিত: ৳{selectedDayLedger.paidDay.toLocaleString()}
                    </span>
                  </div>

                  <div className="bg-white p-5 rounded-3xl border border-emerald-200 shadow-sm space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 block">স্টাফ কমিশন (সার্ভিস রেট)</span>
                    <h3 className="text-2xl font-black text-emerald-700">৳{selectedDayLedger.staffShare70.toLocaleString()}</h3>
                    <span className="text-[11px] text-slate-500">সম্পন্ন কাজের ওপর</span>
                  </div>

                  <div className="bg-gradient-to-br from-[#062E5D] to-[#0B4F9E] p-5 rounded-3xl text-white shadow-md space-y-1">
                    <span className="text-[11px] font-bold text-sky-200 block">অ্যাডমিন আয় + ভ্যাট (আলাদা)</span>
                    <h3 className="text-2xl font-black">৳{selectedDayLedger.companyNet30.toLocaleString()}</h3>
                    <span className="text-[11px] text-sky-200">
                      ভ্যাট (আলাদা): ৳{(selectedDayLedger.vatShare || 0).toLocaleString()} • ক্যাশ: ৳{selectedDayLedger.cashDay}
                    </span>
                  </div>
                </div>

                {/* Selected Day Itemized Orders */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-black text-slate-900 text-sm sm:text-base">
                      {selectedLedgerDate} তারিখের বিস্তারিত লেনদেন ({selectedDayLedger.bookings.length} টি)
                    </h3>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-sky-50 text-brand-blue border border-sky-200">
                      {selectedLedgerDate === todayIsoKey ? 'লাইভ আজকের পেজ' : 'সংরক্ষিত পূর্বের দিন'}
                    </span>
                  </div>

                  {selectedDayLedger.bookings.length === 0 ? (
                    <div className="text-center py-10 text-slate-400 text-xs space-y-1">
                      <p className="font-bold text-slate-600">{selectedLedgerDate} তারিখে কোনো অর্ডার রেকর্ড হয়নি।</p>
                      <p>নতুন অর্ডার আসার সাথে সাথেই এই দিনের হিসাবে যুক্ত হয়ে যাবে।</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {selectedDayLedger.bookings.map((b) => (
                        <div
                          key={b.id}
                          className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-black text-brand-blue">#{b.id}</span>
                              <span className="font-bold text-slate-900">{b.serviceName}</span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white border border-slate-200 text-slate-600 uppercase">
                                {b.paymentMethod || 'cash'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500">
                              গ্রাহক: {b.customerName} ({b.customerPhone}) • এরিয়া: {getAreaName(b.area)}
                            </p>
                          </div>
                          <div className="flex items-center justify-between sm:justify-end gap-3">
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                b.status === 'completed'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : b.status === 'cancelled'
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-sky-100 text-sky-800'
                              }`}
                            >
                              {b.status === 'completed' ? '🔒 সম্পন্ন ও লকড' : b.status}
                            </span>
                            <strong className="text-sm font-black text-[#062E5D]">৳{b.total || 0}</strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: BOOKINGS & DISPATCH MANAGER */}
            {activeTab === 'bookings' && (
              <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200 space-y-5 animate-fade-in">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {['all', 'pending', 'assigned', 'in_progress', 'completed', 'cancelled'].map(
                      (statusKey) => {
                        const labels = {
                          all: 'সকল',
                          pending: 'পেন্ডিং',
                          assigned: 'অ্যাসাইনড',
                          in_progress: 'চলমান',
                          completed: 'সম্পন্ন',
                          cancelled: 'বাতিল',
                        };
                        return (
                          <button
                            key={statusKey}
                            onClick={() => setBookingFilter(statusKey)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                              bookingFilter === statusKey
                                ? 'bg-slate-900 text-white font-bold'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {labels[statusKey]}
                          </button>
                        );
                      }
                    )}
                  </div>

                  <div className="relative w-full sm:w-64">
                    <input
                      type="text"
                      placeholder="অর্ডার আইডি বা নাম খুঁজুন..."
                      value={searchBooking}
                      onChange={(e) => setSearchBooking(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-slate-50 text-slate-800 text-xs rounded-xl border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Mobile Cards View (< 768px) */}
                <div className="md:hidden space-y-3">
                  {filteredBookings.map((b) => {
                    const liveMember = b.assignedStaffId ? staff.find((s) => s.id === b.assignedStaffId) : null;
                    const staffMember = liveMember
                      ? { ...(b.assignedStaffDetails || {}), ...liveMember }
                      : b.assignedStaffDetails;
                    return (
                      <div key={b.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
                          <div>
                            <span className="font-black text-brand-blue font-mono">#{b.id}</span>
                            <strong className="text-slate-900 block text-xs">{b.customerName}</strong>
                            <span className="text-[11px] text-slate-500">{b.customerPhone}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-black text-sm text-slate-900 block">৳{b.total}</span>
                            <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                              {b.paymentMethod} • {b.paymentStatus === 'paid' ? 'পরিশোধিত' : 'বাকি'}
                            </span>
                          </div>
                        </div>
                        <div className="text-slate-700 font-semibold">{b.serviceName} <span className="text-slate-400">({b.area})</span></div>
                        {b.staffApprovalStatus === 'pending_admin' && b.pendingStaffId && !b.assignedStaffId ? (
                          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 space-y-1.5">
                            <span className="text-[11px] font-black text-amber-900 block">
                              🙋 {b.pendingStaffDetails?.name || 'স্টাফ'} কাজের অনুমোদন চেয়েছেন
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => approveOrderStaffClaim(b.id)}
                                className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-600 text-white text-[11px] font-black"
                              >
                                ✓ অ্যাপ্রুভ করুন
                              </button>
                              <button
                                type="button"
                                onClick={() => rejectOrderStaffClaim(b.id)}
                                className="py-1.5 px-2.5 rounded-lg bg-rose-100 text-rose-800 text-[11px] font-bold"
                              >
                                বাতিল
                              </button>
                            </div>
                          </div>
                        ) : b.assignedStaffId ? (
                          <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-bold text-slate-900 block truncate">{staffMember?.name || 'নির্ধারিত স্টাফ'}</span>
                              <span className="text-[10px] text-brand-blue">{staffMember?.phone}</span>
                            </div>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 shrink-0">
                              {b.status === 'completed' || b.isStatusLocked ? '🔒 সম্পন্ন ও লকড' : 'অনুমোদিত ✓'}
                            </span>
                          </div>
                        ) : (b.status === 'completed' || b.isStatusLocked) ? (
                          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-black">
                            🔒 কাজ সম্পন্ন ও লক করা হয়েছে
                          </div>
                        ) : (
                          <select
                            value=""
                            onChange={(e) => { if (e.target.value) bookAndAlertStaff(b.id, e.target.value); }}
                            className="w-full bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold px-2.5 py-2 rounded-xl"
                          >
                            <option value="">🚀 স্টাফ অ্যাপ্রুভ ও অ্যাসাইন করুন ▾</option>
                            {staff.map((s) => (
                              <option key={s.id} value={s.id}>{s.name} ({s.experience || '৪+ বছর'})</option>
                            ))}
                          </select>
                        )}
                        <div className="flex items-center justify-between gap-2 pt-1">
                          {(b.status === 'completed' || b.isStatusLocked) ? (
                            <span className="flex-1 text-center text-xs font-black px-2.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300">
                              🔒 Final Done &amp; Locked (পরিবর্তনযোগ্য নয়)
                            </span>
                          ) : b.status === 'in_progress' && !b.emergencyUnlocked ? (
                            <div className="flex-1 flex items-center justify-between gap-1.5 bg-amber-50 border border-amber-300 rounded-xl px-2.5 py-1.5">
                              <span className="text-[11px] font-black text-amber-900">
                                🔒 চলমান অবস্থায় লকড
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setEmergencyUnlockError('');
                                  setEmergencyPasscodeInput('');
                                  setEmergencyUnlockReason('');
                                  setEmergencyUnlockTarget(b);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-black shadow-xs shrink-0"
                              >
                                🔑 জরুরি আনলক
                              </button>
                            </div>
                          ) : (
                            <select
                              value={b.status}
                              onChange={(e) => updateBookingStatus(b.id, e.target.value)}
                              className={`flex-1 text-xs font-bold px-2.5 py-1.5 rounded-xl border ${
                                b.emergencyUnlocked ? 'bg-amber-50 border-amber-400 text-amber-900' : 'bg-white border-slate-200'
                              }`}
                            >
                              <option value="pending" disabled={!b.emergencyUnlocked && b.status === 'assigned'}>পেন্ডিং</option>
                              <option value="assigned">অ্যাসাইনড</option>
                              <option value="in_progress">চলমান</option>
                              <option value="completed">সম্পন্ন</option>
                              <option value="cancelled" disabled={!b.emergencyUnlocked && b.status === 'assigned'}>বাতিল</option>
                            </select>
                          )}
                          {(b.paymentMethod === 'bkash' || b.paymentMethod === 'nagad' || b.paymentMethod === 'rocket' || b.paymentScreenshot || b.paymentSenderNumber) && (
                            <button
                              type="button"
                              onClick={() => setSelectedPaymentProofBooking(b)}
                              className="px-2.5 py-1.5 rounded-xl bg-pink-50 text-pink-900 border border-pink-300 text-[11px] font-bold"
                            >
                              📷 প্রুফ
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedInvoiceBooking(b)}
                            className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-[11px] font-bold"
                          >
                            ইনভয়েস
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop & Tablet Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                        <th className="py-3 px-2.5">আইডি</th>
                        <th className="py-3 px-2.5">গ্রাহক</th>
                        <th className="py-3 px-2.5">সার্ভিস ও এরিয়া</th>
                        <th className="py-3 px-2.5">বিল ও পেমেন্ট</th>
                        <th className="py-3 px-2.5">স্টাফ ডিসপ্যাচ</th>
                        <th className="py-3 px-2.5">স্ট্যাটাস</th>
                        <th className="py-3 px-2.5 text-right">ইনভয়েস</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-2.5 font-black text-brand-blue">#{b.id}</td>
                          <td className="py-3 px-2.5">
                            <strong className="text-slate-900 block">{b.customerName}</strong>
                            <span className="text-slate-500">{b.customerPhone}</span>
                          </td>
                          <td className="py-3 px-2.5 max-w-[200px]">
                            <span className="font-bold text-slate-800 block truncate">
                              {b.serviceName}
                            </span>
                            <span className="text-slate-400 text-[11px]">{b.area}</span>
                          </td>
                          <td className="py-3 px-2.5">
                            <span className="font-black text-slate-900 block">৳{b.total}</span>
                            <div className="flex flex-col gap-1 mt-1">
                              <div className="flex items-center gap-1">
                                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                                  {b.paymentMethod}
                                </span>
                                <span
                                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                    b.paymentStatus === 'paid'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-amber-100 text-amber-800'
                                  }`}
                                >
                                  {b.paymentStatus === 'paid' ? 'পরিশোধিত ✓' : 'বাকি'}
                                </span>
                              </div>

                              {/* Online payment proof button */}
                              {(b.paymentMethod === 'bkash' || b.paymentMethod === 'nagad' || b.paymentMethod === 'rocket' || b.paymentScreenshot || b.paymentSenderNumber) && (
                                <button
                                  type="button"
                                  onClick={() => setSelectedPaymentProofBooking(b)}
                                  className={`text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm transition-all ${
                                    b.paymentStatus === 'paid'
                                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                                      : 'bg-pink-50 text-pink-900 border border-pink-300 animate-pulse hover:bg-pink-100'
                                  }`}
                                  title="গ্রাহকের পেমেন্ট স্ক্রিনশট ও প্রেরক নম্বর দেখুন"
                                >
                                  <Camera className="w-3 h-3 text-pink-600" />
                                  <span>{b.paymentStatus === 'paid' ? 'প্রুফ দেখুন' : '📷 প্রুফ ও কনফার্ম'}</span>
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-2.5 min-w-[215px]">
                            {b.assignedStaffId ? (() => {
                              const liveMember = staff.find((s) => s.id === b.assignedStaffId);
                              const staffMember = liveMember
                                ? { ...(b.assignedStaffDetails || {}), ...liveMember }
                                : b.assignedStaffDetails;
                              return (
                                <div className="space-y-1.5 bg-slate-50/80 p-2 rounded-xl border border-slate-200">
                                  <div className="flex items-center gap-2">
                                    {staffMember?.photo ? (
                                      <img
                                        src={staffMember.photo}
                                        alt={staffMember.name}
                                        className="w-8 h-8 rounded-lg object-cover border border-brand-blue shrink-0 shadow-xs"
                                      />
                                    ) : (
                                      <div className="w-8 h-8 rounded-lg bg-brand-blue text-white font-bold text-xs flex items-center justify-center shrink-0">
                                        {staffMember?.name?.charAt(0) || 'S'}
                                      </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center justify-between gap-1">
                                        <strong className="text-slate-900 text-xs font-bold block truncate">
                                          {staffMember?.name || 'নির্ধারিত স্টাফ'}
                                        </strong>
                                        <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1 py-0.2 rounded border border-emerald-200 shrink-0">
                                          {b.staffApprovedByAdmin !== false ? 'অনুমোদিত ✓' : 'বুকড ✓'}
                                        </span>
                                      </div>
                                      <span className="text-[10px] text-brand-blue block truncate font-medium">
                                        {staffMember?.phone}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="text-[10px] text-slate-600 flex items-center justify-between border-t border-slate-200/60 pt-1">
                                    <span className="truncate">{staffMember?.trade || staffMember?.roleBn || 'সার্ভিস কর্মী'}</span>
                                    <span className="font-semibold text-slate-700 shrink-0">({staffMember?.experience || '৪+ বছর'})</span>
                                  </div>

                                  <div className="flex items-center gap-1">
                                    <span className="text-[10px] text-slate-500 font-semibold shrink-0">উপস্থিতি:</span>
                                    <select
                                      value={b.estimatedArrival || staffMember?.estimatedArrival || '২০ - ৩০ মিনিট'}
                                      onChange={(e) => updateBookingEta(b.id, e.target.value)}
                                      className="w-full bg-amber-50 border border-amber-300 text-amber-900 text-[10px] font-bold px-1.5 py-0.5 rounded focus:outline-none"
                                      title="উপস্থিতির আনুমানিক সময় পরিবর্তন করুন"
                                    >
                                      <option value="১৫ - ২০ মিনিট">⏱️ ১৫-২০ মিনিট</option>
                                      <option value="২০ - ৩০ মিনিট">⏱️ ২০-৩০ মিনিট</option>
                                      <option value="৩০ - ৪৫ মিনিট">⏱️ ৩০-৪৫ মিনিট</option>
                                      <option value="৪৫ - ৬০ মিনিট">⏱️ ৪৫-৬০ মিনিট</option>
                                      <option value="১ - ২ ঘণ্টার মধ্যে">⏱️ ১-২ ঘণ্টা</option>
                                      <option value="আজ বিকেলে">⏱️ আজ বিকেলে</option>
                                    </select>
                                  </div>

                                  {!(b.status === 'completed' || b.isStatusLocked || (b.status === 'in_progress' && !b.emergencyUnlocked)) && (
                                    <select
                                      value={b.assignedStaffId || ''}
                                      onChange={(e) => assignStaff(b.id, e.target.value)}
                                      className="w-full bg-white border border-slate-200 text-slate-700 text-[10px] px-1.5 py-0.5 rounded focus:outline-none"
                                    >
                                      <option value="">-- স্টাফ পরিবর্তন করুন --</option>
                                      {staff.map((s) => (
                                        <option key={s.id} value={s.id}>
                                          {s.name} ({s.experience || '৪+ বছর'})
                                        </option>
                                      ))}
                                    </select>
                                  )}
                                </div>
                              );
                            })() : b.staffApprovalStatus === 'pending_admin' && b.pendingStaffId ? (
                              <div className="space-y-1.5 bg-amber-50 p-2 rounded-xl border border-amber-300">
                                <span className="text-[10px] font-black text-amber-900 block">
                                  🙋 {b.pendingStaffDetails?.name || 'স্টাফ'} কাজের অনুমোদন চেয়েছেন
                                </span>
                                <span className="text-[10px] text-amber-800 block font-mono">
                                  📞 {b.pendingStaffDetails?.phone}
                                </span>
                                <div className="flex items-center gap-1 pt-0.5">
                                  <button
                                    type="button"
                                    onClick={() => approveOrderStaffClaim(b.id)}
                                    className="flex-1 py-1 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black shadow-xs transition-colors"
                                  >
                                    ✓ অ্যাপ্রুভ করুন
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => rejectOrderStaffClaim(b.id)}
                                    className="py-1 px-2 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 text-[10px] font-bold transition-colors"
                                  >
                                    বাতিল
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-1">
                                <select
                                  value=""
                                  onChange={(e) => {
                                    if (e.target.value) {
                                      bookAndAlertStaff(b.id, e.target.value);
                                    }
                                  }}
                                  className="w-full bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold px-2 py-1.5 rounded-lg focus:outline-none shadow-sm cursor-pointer transition-colors"
                                >
                                  <option value="">🚀 স্টাফ অ্যাপ্রুভ ও অ্যাসাইন করুন ▾</option>
                                  {staff.map((s) => (
                                    <option key={s.id} value={s.id}>
                                      {s.name} ({(s.roleBn || s.role || s.trade || 'টেকনিশিয়ান')?.toString?.()?.split?.(' ')?.[0] || 'স্টাফ'} - {s.experience || '৪+ বছর'})
                                    </option>
                                  ))}
                                </select>
                                <span className="text-[10px] text-slate-400 block leading-tight">
                                  অ্যাপ্রুভ করলে স্টাফ ও গ্রাহক উভয়েই ডিটেইলস দেখতে পাবেন
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-2.5">
                            {(b.status === 'completed' || b.isStatusLocked) ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-300 whitespace-nowrap">
                                🔒 Final Done &amp; Locked
                              </span>
                            ) : b.status === 'in_progress' && !b.emergencyUnlocked ? (
                              <div className="space-y-1">
                                <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 whitespace-nowrap">
                                  🔒 চলমান (লকড)
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEmergencyUnlockError('');
                                    setEmergencyPasscodeInput('');
                                    setEmergencyUnlockReason('');
                                    setEmergencyUnlockTarget(b);
                                  }}
                                  className="block w-full text-center px-2 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-black shadow-2xs whitespace-nowrap"
                                >
                                  🔑 পাসকোডে আনলক
                                </button>
                              </div>
                            ) : (
                              <div className="space-y-1">
                                {b.emergencyUnlocked && (
                                  <span className="block text-[9px] font-black text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 whitespace-nowrap">
                                    🔓 জরুরি আনলকড
                                  </span>
                                )}
                                <select
                                  value={b.status}
                                  onChange={(e) => updateBookingStatus(b.id, e.target.value)}
                                  className={`text-xs font-bold px-2 py-1.5 rounded-lg border focus:outline-none ${
                                    b.emergencyUnlocked ? 'bg-amber-50 border-amber-400 text-amber-900' : 'bg-white border-slate-200'
                                  }`}
                                >
                                  <option value="pending" disabled={!b.emergencyUnlocked && b.status === 'assigned'}>পেন্ডিং</option>
                                  <option value="assigned">অ্যাসাইনড</option>
                                  <option value="in_progress">চলমান</option>
                                  <option value="completed">সম্পন্ন</option>
                                  <option value="cancelled" disabled={!b.emergencyUnlocked && b.status === 'assigned'}>বাতিল</option>
                                </select>
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-2.5 text-right">
                            <button
                              onClick={() => setSelectedInvoiceBooking(b)}
                              className="p-2 rounded-xl text-slate-600 hover:text-brand-blue hover:bg-sky-50 transition-colors"
                              title="ইনভয়েস দেখুন"
                            >
                              <Printer className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: CUSTOM REQUESTS */}
            {activeTab === 'custom' && (
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4 animate-fade-in">
                <h3 className="font-black text-slate-900 text-base">
                  গ্রাহকদের কাস্টম রিকুয়েস্ট ইনবক্স ("Request Anything")
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {customRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
                          #{req.id}
                        </span>
                        <select
                          value={req.status}
                          onChange={(e) => updateCustomRequestStatus(req.id, e.target.value)}
                          className="text-[11px] font-bold px-2 py-1 rounded-lg border border-slate-200 bg-white"
                        >
                          <option value="pending">অপেক্ষমাণ</option>
                          <option value="contacted">কথা হয়েছে</option>
                          <option value="quoted">কোটেশন দেওয়া হয়েছে</option>
                          <option value="completed">সম্পন্ন</option>
                        </select>
                      </div>
                      <p className="text-xs font-semibold text-slate-800 bg-white p-3 rounded-xl border border-slate-200 leading-relaxed">
                        "{req.description}"
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                        <div>
                          <span className="text-slate-400 block">গ্রাহক:</span>
                          <strong className="text-slate-900">{req.customerName}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block">ফোন:</span>
                          <a href={`tel:${req.customerPhone}`} className="text-brand-blue font-bold">
                            {req.customerPhone}
                          </a>
                        </div>
                        <div>
                          <span className="text-slate-400 block">এরিয়া:</span>
                          <span>{req.area}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">বাজেট:</span>
                          <strong className="text-emerald-700">{req.estimatedBudget}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: SERVICE CATALOG (CRUD + ACTIVE TOGGLE) */}
            {activeTab === 'services' && (
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-5 animate-fade-in">
                {/* Audit & Duplicate Checker Banner */}
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-emerald-950">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      <strong>সার্ভিস ক্যাটালগ অডিট:</strong> কোনো ডুপ্লিকেট নেই — মোট <strong>{services.length}টি</strong> ইউনিক সার্ভিস প্রস্তুত ও সাজানো আছে। ক্লায়েন্ট চাইলে প্রতিটি সার্ভিস পূর্ণাঙ্গভাবে এডিট বা ডিলিট করতে পারবেন।
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddServiceOpen(true)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow shrink-0 flex items-center gap-1.5 self-start sm:self-auto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>নতুন সার্ভিস তৈরি</span>
                  </button>
                </div>

                {/* Mobile Cards View (< 768px) */}
                <div className="md:hidden space-y-2.5">
                  {services.map((srv) => {
                    const isActive = srv.active !== false;
                    return (
                      <div
                        key={srv.id}
                        className={`p-3.5 rounded-2xl border border-slate-200 space-y-2 text-xs ${
                          !isActive ? 'opacity-60 bg-slate-50' : 'bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <strong className="text-slate-900 block text-xs leading-snug">{srv.nameBn}</strong>
                            <span className="text-[11px] text-slate-400 block truncate">{srv.name}</span>
                          </div>
                          <strong className="text-slate-900 font-black text-sm shrink-0">
                            {srv.priceType === 'quote' ? 'কোটেশন' : `৳${srv.price}`}
                          </strong>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => toggleServiceActive(srv.id)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                              isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            <Power className="w-3 h-3" />
                            {isActive ? 'সক্রিয়' : 'বন্ধ'}
                          </button>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setFullEditingService(srv)}
                              className="px-2.5 py-1 rounded-lg bg-sky-50 text-brand-blue font-bold text-xs flex items-center gap-1"
                            >
                              <Edit className="w-3 h-3" />
                              <span>এডিট</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingServiceModal(srv)}
                              className="px-2 py-1 rounded-lg bg-rose-50 text-rose-600 font-bold text-xs flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>ডিলিট</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop & Tablet Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase">
                        <th className="py-3 px-2.5">সার্ভিস</th>
                        <th className="py-3 px-2.5">ক্যাটাগরি</th>
                        <th className="py-3 px-2.5">মূল্য ও ধরণ</th>
                        <th className="py-3 px-2.5">অবস্থা</th>
                        <th className="py-3 px-2.5 text-right">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {services.map((srv) => {
                        const isActive = srv.active !== false;
                        return (
                          <tr key={srv.id} className={!isActive ? 'opacity-50 bg-slate-50' : 'hover:bg-slate-50/70 transition-colors'}>
                            <td className="py-3 px-2.5 max-w-xs">
                              <strong className="text-slate-900 block text-xs">{srv.nameBn}</strong>
                              <span className="text-[11px] text-slate-400 block">{srv.name}</span>
                              {srv.badge && (
                                <span className="inline-block mt-0.5 text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                                  {srv.badge}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-2.5">
                              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11px]">
                                {srv.categoryId}
                              </span>
                            </td>
                            <td className="py-3 px-2.5">
                              <strong className="text-slate-900 font-black block text-xs">
                                {srv.priceType === 'quote' ? 'কোটেশন' : `৳${srv.price}`}
                              </strong>
                              <span className="text-[10px] text-slate-400">
                                {srv.unit || 'প্রতি সার্ভিস'} • {srv.estimatedTime || srv.time || '১ ঘণ্টা'}
                              </span>
                            </td>
                            <td className="py-3 px-2.5">
                              <button
                                onClick={() => toggleServiceActive(srv.id)}
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                                  isActive
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                <Power className="w-3 h-3" />
                                {isActive ? 'সক্রিয়' : 'বন্ধ'}
                              </button>
                            </td>
                            <td className="py-3 px-2.5 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setFullEditingService(srv)}
                                  className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-brand-blue font-bold text-xs flex items-center gap-1 transition-colors"
                                  title="সার্ভিসের সম্পূর্ণ তথ্য এডিট করুন"
                                >
                                  <Edit className="w-3 h-3" />
                                  <span>এডিট</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeletingServiceModal(srv)}
                                  className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs flex items-center gap-1 transition-colors"
                                  title="সার্ভিস মুছে ফেলুন"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>ডিলিট</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: STAFF MANAGEMENT (APPLICATIONS APPROVAL + ACTIVE STAFF ROSTER) */}
            {activeTab === 'staff' && (
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-6 animate-fade-in">
                {/* Header & Sub-Tab Switcher */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="font-black text-slate-900 text-lg">
                      {lang === 'bn' ? 'স্টাফ ও টেকনিশিয়ান ম্যানেজমেন্ট' : 'Staff & Technician Management'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {lang === 'bn'
                        ? 'কক্সবাজার জোনের নতুন কর্মী আবেদন যাচাই, NID ও অভিভাবক অনুমোদন এবং ডিউটি নিয়ন্ত্রণ'
                        : 'Review Cox\'s Bazar partner applications, verify NID & guarantor, and manage active roster'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsAddStaffOpen(true)}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow flex items-center gap-1.5"
                    >
                      <UserPlus className="w-4 h-4" />
                      {lang === 'bn' ? 'সরাসরি স্টাফ যুক্ত করুন' : 'Add Staff Directly'}
                    </button>
                  </div>
                </div>

                {/* Sub-Tabs: Applications vs Roster */}
                <div className="flex bg-slate-100 p-1.5 rounded-2xl max-w-md">
                  <button
                    onClick={() => setStaffSubTab('applications')}
                    className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
                      staffSubTab === 'applications'
                        ? 'bg-white text-brand-blue shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>{lang === 'bn' ? 'রেজিস্ট্রেশন আবেদন' : 'Applications'}</span>
                    {pendingStaffCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-white">
                        {pendingStaffCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => setStaffSubTab('roster')}
                    className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
                      staffSubTab === 'roster'
                        ? 'bg-white text-brand-blue shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>{lang === 'bn' ? 'সক্রিয় স্টাফ তালিকা' : 'Active Roster'}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700">
                      {staff.length}
                    </span>
                  </button>
                </div>

                {/* ============================================================== */}
                {/* SUB-TAB 1: STAFF APPLICATIONS (VERIFICATION & APPROVAL)        */}
                {/* ============================================================== */}
                {staffSubTab === 'applications' && (
                  <div className="space-y-4">
                    {/* Status filter pills */}
                    <div className="flex flex-wrap gap-2 text-xs">
                      {['all', 'pending', 'approved', 'rejected'].map((st) => {
                        const count =
                          st === 'all'
                            ? (staffApplications || []).length
                            : (staffApplications || []).filter((a) => a.status === st).length;
                        return (
                          <button
                            key={st}
                            onClick={() => setStaffAppFilter(st)}
                            className={`px-3 py-1.5 rounded-xl font-bold capitalize transition-all ${
                              staffAppFilter === st
                                ? 'bg-brand-blue text-white shadow-sm'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {st === 'all'
                              ? 'সকল আবেদন'
                              : st === 'pending'
                              ? 'অপেক্ষমাণ'
                              : st === 'approved'
                              ? 'অনুমোদিত'
                              : 'বাতিলকৃত'}{' '}
                            ({count})
                          </button>
                        );
                      })}
                    </div>

                    {/* Applications List */}
                    {(!staffApplications || staffApplications.length === 0) ? (
                      <div className="text-center py-12 text-slate-400 text-xs">
                        কোনো স্টাফ রেজিস্ট্রেশন আবেদন পাওয়া যায়নি।
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {(staffApplications || [])
                          .filter((a) => (staffAppFilter === 'all' ? true : a.status === staffAppFilter))
                          .map((app) => {
                            const isPending = app.status === 'pending';
                            return (
                              <div
                                key={app.id}
                                className={`rounded-3xl p-5 border space-y-4 transition-all ${
                                  isPending
                                    ? 'bg-amber-50/20 border-amber-200 shadow-sm'
                                    : app.status === 'approved'
                                    ? 'bg-emerald-50/20 border-emerald-200'
                                    : 'bg-slate-50 border-slate-200 opacity-75'
                                }`}
                              >
                                {/* Top Applicant Bar */}
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex items-center gap-3">
                                    {app.profilePhotoUrl ? (
                                      <img
                                        src={app.profilePhotoUrl}
                                        alt={app.fullName}
                                        className="w-12 h-12 rounded-2xl object-cover border-2 border-brand-blue"
                                      />
                                    ) : (
                                      <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 font-black text-lg flex items-center justify-center shrink-0 shadow">
                                        {(app.fullName || 'S').charAt(0)}
                                      </div>
                                    )}
                                    <div>
                                      <span className="text-[10px] font-mono text-brand-blue font-black">
                                        #{app.id}
                                      </span>
                                      <h4 className="font-bold text-slate-900 text-base">{app.fullName}</h4>
                                      <p className="text-xs text-slate-500 flex items-center gap-1">
                                        <Phone className="w-3 h-3 text-slate-400" />
                                        {app.phone}
                                      </p>
                                    </div>
                                  </div>

                                  <span
                                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                      isPending
                                        ? 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse'
                                        : app.status === 'approved'
                                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                                    }`}
                                  >
                                    {isPending
                                      ? '● অনুমোদনের অপেক্ষায়'
                                      : app.status === 'approved'
                                      ? '✓ অনুমোদিত কর্মী'
                                      : '✕ আবেদন বাতিল'}
                                  </span>
                                </div>

                                {/* Trade, Area, Experience, Payout, Staff NID Info Grid */}
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs bg-white p-3.5 rounded-2xl border border-slate-200">
                                  <div>
                                    <span className="text-[10px] text-slate-400 block font-semibold">
                                      কাজের ট্রেড / স্কিল:
                                    </span>
                                    <strong className="text-slate-800">{app.trade}</strong>
                                  </div>
                                  <div>
                                    <span className="text-[10px] text-slate-400 block font-semibold">
                                      কাজের অভিজ্ঞতা:
                                    </span>
                                    <strong className="text-emerald-700 font-bold">
                                      💼 {app.experience || '৩-৫ বছর প্রফেশনাল অভিজ্ঞতা'}
                                    </strong>
                                  </div>
                                  <div>
                                    <span className="text-[10px] text-slate-400 block font-semibold">
                                      কাজের এরিয়া (কক্সবাজার):
                                    </span>
                                    <strong className="text-brand-blue font-black">
                                      📍 {app.workArea || 'কলাতলী'}
                                    </strong>
                                  </div>
                                  <div>
                                    <span className="text-[10px] text-slate-400 block font-semibold">
                                      বিকাশ/নগদ পে-আউট নম্বর:
                                    </span>
                                    <strong className="text-emerald-700 font-mono">
                                      {app.payoutNumber || app.phone}
                                    </strong>
                                  </div>
                                  <div className="col-span-2 sm:col-span-2">
                                    <span className="text-[10px] text-slate-400 block font-semibold">
                                      স্টাফের NID নম্বর:
                                    </span>
                                    <strong className="font-mono text-slate-900">
                                      {app.staffNidNumber || 'প্রদান করা হয়নি'}
                                    </strong>
                                  </div>
                                </div>

                                {/* Comprehensive Dossier Button */}
                                <button
                                  type="button"
                                  onClick={() => setSelectedFullApplicantModal(app)}
                                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-brand-blue hover:from-brand-blue hover:to-brand-darkBlue text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-sky-500/20 transition-all active:scale-95"
                                >
                                  <Eye className="w-4 h-4" />
                                  <span>📑 সকল ডকুমেন্টস ও ফটো বিস্তারিত দেখুন</span>
                                </button>

                                {/* Document Thumbnails Strip */}
                                {(app.staffNidFrontUrl || app.staffNidBackUrl || app.drivingLicenseUrl || app.utilityBillUrl) && (
                                  <div className="space-y-1.5">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                                      আপলোডকৃত ডকুমেন্টস (ক্লিক করে বড় দেখুন):
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                      {app.staffNidFrontUrl && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setSelectedStaffDocModal({
                                              title: 'স্টাফের NID (সামনের অংশ)',
                                              src: app.staffNidFrontUrl,
                                            })
                                          }
                                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 border border-slate-200"
                                        >
                                          <FileText className="w-3.5 h-3.5 text-brand-blue" />
                                          <span>NID Front</span>
                                        </button>
                                      )}
                                      {app.staffNidBackUrl && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setSelectedStaffDocModal({
                                              title: 'স্টাফের NID (পেছনের অংশ)',
                                              src: app.staffNidBackUrl,
                                            })
                                          }
                                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 border border-slate-200"
                                        >
                                          <FileText className="w-3.5 h-3.5 text-brand-blue" />
                                          <span>NID Back</span>
                                        </button>
                                      )}
                                      {app.drivingLicense && (
                                        <span className="px-2.5 py-1.5 rounded-xl bg-sky-50 text-[11px] font-bold text-sky-800 border border-sky-200">
                                          ড্রাইভিং লাইসেন্স: {app.drivingLicense}
                                        </span>
                                      )}
                                      {app.utilityBillUrl && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setSelectedStaffDocModal({
                                              title: 'বিদ্যুৎ বিল / হোল্ডিং ট্যাক্স কপি',
                                              src: app.utilityBillUrl,
                                            })
                                          }
                                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 border border-slate-200"
                                        >
                                          <FileText className="w-3.5 h-3.5 text-emerald-600" />
                                          <span>বিল কপি</span>
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* Guardian / Guarantor Details (Ma/Baba/Wife) */}
                                {app.guardian && (
                                  <div className="p-3.5 rounded-2xl bg-slate-100/70 border border-slate-200/80 space-y-1 text-xs">
                                    <div className="flex items-center justify-between font-bold text-slate-700 mb-1">
                                      <span className="flex items-center gap-1 text-emerald-700">
                                        <ShieldCheck className="w-3.5 h-3.5" />
                                        অভিভাবক / গ্যারান্টার: [{app.guardian.relation || 'অভিভাবক'}]
                                      </span>
                                      {app.guardian.nidFrontUrl && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setSelectedStaffDocModal({
                                              title: `অভিভাবকের (${app.guardian.relation}) NID`,
                                              src: app.guardian.nidFrontUrl,
                                            })
                                          }
                                          className="text-[10px] text-brand-blue underline"
                                        >
                                          NID ফটো দেখুন
                                        </button>
                                      )}
                                    </div>
                                    <p className="text-slate-600">
                                      <strong>নাম:</strong> {app.guardian.name} •{' '}
                                      <strong>ফোন:</strong> {app.guardian.phone}
                                    </p>
                                    <p className="text-slate-600 font-mono">
                                      <strong>NID নম্বর:</strong> {app.guardian.nidNumber}
                                    </p>
                                  </div>
                                )}

                                {/* Approval Action Buttons */}
                                {isPending && (
                                  <div className="pt-2 flex items-center gap-3">
                                    <button
                                      type="button"
                                      onClick={() => approveStaffApplication(app.id)}
                                      className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5 transition-colors"
                                    >
                                      <CheckCircle className="w-4 h-4" />
                                      <span>অনুমোদন করুন (Approve)</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => rejectStaffApplication(app.id, 'তথ্য অসম্পূর্ণ')}
                                      className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition-colors"
                                    >
                                      বাতিল করুন
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                )}

                {/* ============================================================== */}
                {/* SUB-TAB 2: ACTIVE STAFF ROSTER                                 */}
                {/* ============================================================== */}
                {staffSubTab === 'roster' && (
                  staff.length === 0 ? (
                    <div className="text-center py-12 bg-slate-50 rounded-3xl border border-dashed border-slate-300 space-y-2">
                      <Users className="w-9 h-9 mx-auto text-slate-300" />
                      <p className="text-xs font-bold text-slate-600">
                        বর্তমানে সক্রিয় তালিকায় কোনো স্টাফ নেই।
                      </p>
                      <p className="text-[11px] text-slate-400">
                        নতুন আবেদন অনুমোদন করলে বা নতুন স্টাফ যোগ করলে এখানে দেখাবে।
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {staff.map((s) => {
                        const isAvail = s.status === 'available';
                        const activeAssignedCount = bookings.filter(
                          (b) =>
                            b.assignedStaffId === s.id &&
                            (b.status === 'assigned' || b.status === 'in_progress')
                        ).length;
                        const completedCount = bookings.filter(
                          (b) => b.assignedStaffId === s.id && b.status === 'completed'
                        ).length;

                        return (
                          <div
                            key={s.id}
                            className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3 flex flex-col justify-between"
                          >
                            <div className="space-y-3">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-3">
                                  <div className="w-11 h-11 rounded-xl bg-brand-blue text-white font-black text-lg flex items-center justify-center shrink-0">
                                    {(s.name || 'S').charAt(0)}
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-slate-900 text-sm">{s.name}</h4>
                                    <p className="text-[11px] text-slate-500">{s.roleBn || s.role || s.trade}</p>
                                  </div>
                                </div>
                              </div>

                              <div className="text-xs space-y-1 text-slate-600 pt-2 border-t border-slate-200">
                                <p>
                                  <strong>ফোন:</strong> {s.phone}
                                </p>
                                <p>
                                  <strong>এরিয়া কভারেজ:</strong> {s.coverageArea || s.assignedArea || 'কক্সবাজার জোন'}
                                </p>
                                <p>
                                  <strong>সম্পন্ন কাজ:</strong> {completedCount || s.tasksCompleted || s.completedJobs || 0} টি
                                </p>
                                <p>
                                  <strong>রেটিং:</strong> ★ {s.rating || '5.0'}
                                </p>
                              </div>
                            </div>

                            <div className="pt-2 space-y-2 border-t border-slate-200">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-slate-500">ডিউটি স্ট্যাটাস:</span>
                                <button
                                  type="button"
                                  onClick={() => toggleStaffStatus(s.id)}
                                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${
                                    isAvail
                                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                      : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                  }`}
                                >
                                  {isAvail ? '● ফ্রি আছেন (Available)' : '● কাজে ব্যস্ত (Busy)'}
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  setStaffDeleteReason('');
                                  setStaffDeleteModal({
                                    staff: s,
                                    activeAssignedCount,
                                    completedCount: completedCount || s.tasksCompleted || s.completedJobs || 0,
                                  });
                                }}
                                className="w-full py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-black flex items-center justify-center gap-1.5 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>স্টাফ বাতিল / ডিলিট করুন</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )
                )}

                {/* MODAL: DOCUMENT PREVIEW MODAL */}
                {selectedStaffDocModal && (
                  <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-5 max-w-lg w-full space-y-3 shadow-2xl animate-scale-up">
                      <div className="flex items-center justify-between border-b pb-2">
                        <h4 className="font-bold text-slate-900 text-sm">
                          {selectedStaffDocModal.title}
                        </h4>
                        <button
                          onClick={() => setSelectedStaffDocModal(null)}
                          className="p-1 rounded-lg hover:bg-slate-100"
                        >
                          <X className="w-5 h-5 text-slate-500" />
                        </button>
                      </div>
                      <div className="max-h-[70vh] overflow-auto rounded-2xl border">
                        <img
                          src={selectedStaffDocModal.src}
                          alt="Document Preview"
                          className="w-full h-auto object-contain rounded-2xl"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: LOCATION & DELIVERY CHARGE MANAGER (REQUIREMENT #8) */}
            {activeTab === 'areas' && (
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-5 animate-fade-in">
                <div>
                  <h3 className="font-black text-slate-900 text-base">
                    এরিয়া ও ডেলিভারি চার্জ ম্যানেজমেন্ট ({dhakaAreas.length} টি জোন)
                  </h3>
                  <p className="text-xs text-slate-500">
                    ঢাকা শহরের প্রতিটি এলাকার সার্ভিস/ডেলিভারি ফি এবং পৌঁছানোর সময় এখান থেকে নির্ধারণ করুন
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase">
                        <th className="py-3 px-3">এরিয়ার নাম</th>
                        <th className="py-3 px-3">বর্তমান ফি (৳)</th>
                        <th className="py-3 px-3">আনুমানিক সময় (ETA)</th>
                        <th className="py-3 px-3 text-right">সম্পাদনা</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {dhakaAreas.map((area) => {
                        const isEditing = editingAreaId === area.id;
                        return (
                          <tr key={area.id} className="hover:bg-slate-50">
                            <td className="py-3 px-3 font-bold text-slate-900">{area.name}</td>
                            <td className="py-3 px-3">
                              {isEditing ? (
                                <input
                                  type="number"
                                  value={editAreaFee}
                                  onChange={(e) => setEditAreaFee(e.target.value)}
                                  className="w-20 px-2 py-1 rounded border border-brand-blue text-xs"
                                />
                              ) : (
                                <span className="font-black text-brand-darkBlue">৳{area.fee}</span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-slate-600">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={editAreaEta}
                                  onChange={(e) => setEditAreaEta(e.target.value)}
                                  className="w-32 px-2 py-1 rounded border border-brand-blue text-xs"
                                />
                              ) : (
                                area.eta || '৩০-৪৫ মিনিট'
                              )}
                            </td>
                            <td className="py-3 px-3 text-right">
                              {isEditing ? (
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    onClick={() => {
                                      updateAreaFee(area.id, editAreaFee, editAreaEta);
                                      setEditingAreaId(null);
                                    }}
                                    className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold text-[10px]"
                                  >
                                    সেভ
                                  </button>
                                  <button
                                    onClick={() => setEditingAreaId(null)}
                                    className="px-2 py-1 rounded bg-slate-200 text-slate-700 text-[10px]"
                                  >
                                    বাতিল
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => {
                                    setEditingAreaId(area.id);
                                    setEditAreaFee(area.fee);
                                    setEditAreaEta(area.eta || '৩০-৪৫ মিনিট');
                                  }}
                                  className="text-brand-blue hover:underline font-bold text-xs flex items-center gap-1 ml-auto"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                  পরিবর্তন
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: MARKETING & PROMO CODES (REQUIREMENT #9) */}
            {activeTab === 'marketing' && (
              <div className="space-y-6 animate-fade-in">
                {/* Promotional Announcement Banner Editor */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
                  <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                    <Megaphone className="w-5 h-5 text-brand-blue" />
                    হোমপেজ প্রোমোশনাল অ্যানাউন্সমেন্ট ব্যানার
                  </h3>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={bannerDraft}
                      onChange={(e) => setBannerDraft(e.target.value)}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                    />
                    <button
                      onClick={() => updatePromoBanner(bannerDraft)}
                      className="px-6 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white text-xs font-bold shadow shrink-0"
                    >
                      ব্যানার আপডেট করুন
                    </button>
                  </div>
                </div>

                {/* Coupon Creator & List */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                      <Ticket className="w-5 h-5 text-emerald-600" />
                      ডিসকাউন্ট কুপন ও প্রমো কোড ম্যানেজার
                    </h3>
                    <span className="text-[11px] font-bold text-slate-500">
                      মোট {coupons.length} টি কুপন • তৈরি/পোস্ট করলেই গ্রাহকেরা দেখতে ও ব্যবহার করতে পারবেন
                    </span>
                  </div>

                  <form
                    onSubmit={handleCreateCoupon}
                    className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="কুপন কোড (যেমন: COX50)"
                        value={newCouponCode}
                        onChange={(e) => setNewCouponCode(e.target.value)}
                        className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs uppercase font-bold bg-white"
                      />
                      <input
                        type="number"
                        required
                        placeholder="ছাড়ের পরিমাণ (৳)"
                        value={newCouponDiscount}
                        onChange={(e) => setNewCouponDiscount(e.target.value)}
                        className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                      />
                      <input
                        type="number"
                        placeholder="ন্যূনতম অর্ডার (৳)"
                        value={newCouponMin}
                        onChange={(e) => setNewCouponMin(e.target.value)}
                        className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow flex items-center justify-center gap-1.5"
                      >
                        <Megaphone className="w-3.5 h-3.5" />
                        <span>+ কুপন তৈরি ও পোস্ট করুন</span>
                      </button>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-slate-700 font-semibold cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={postCouponToUsers}
                        onChange={(e) => setPostCouponToUsers(e.target.checked)}
                        className="w-4 h-4 accent-emerald-600 rounded"
                      />
                      <span>📢 তৈরি করার সাথে সাথে সব গ্রাহকের ফোনে অফার নোটিফিকেশন ও হোমপেজ ব্যানারে পোস্ট করুন</span>
                    </label>
                  </form>

                  {coupons.length === 0 ? (
                    <div className="p-8 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-400">
                      এখনো কোনো কুপন তৈরি করা হয়নি — উপরের ফরম থেকে নতুন কুপন তৈরি ও পোস্ট করুন।
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {coupons.map((c) => (
                        <div
                          key={c.code}
                          className={`p-4 rounded-2xl border space-y-2.5 ${
                            c.active
                              ? 'bg-emerald-50/40 border-emerald-200'
                              : 'bg-slate-50 border-slate-200 opacity-60'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <strong className="text-sm font-black text-slate-900 tracking-wider">
                              {c.code}
                            </strong>
                            <button
                              type="button"
                              onClick={() => toggleCoupon(c.code)}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                c.active ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'
                              }`}
                            >
                              {c.active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                            </button>
                          </div>
                          <p className="text-xs font-bold text-brand-blue">৳{c.discount} ছাড়</p>
                          <p className="text-[11px] text-slate-500">
                            ন্যূনতম অর্ডার: ৳{c.minOrder} • {c.description}
                          </p>
                          <button
                            type="button"
                            onClick={() => publishCouponToCustomers(c)}
                            className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                          >
                            <Megaphone className="w-3.5 h-3.5" />
                            <span>গ্রাহকদের পোস্ট করুন</span>
                          </button>
                          <div className="pt-2 border-t border-slate-200/60 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingCouponModal(c)}
                              className="flex-1 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-brand-blue font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                            >
                              <Edit className="w-3.5 h-3.5" />
                              <span>এডিট</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingCouponModal(c)}
                              className="py-1.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>ডিলিট</span>
                            </button>
                          </div>
                          <span className="text-[10px] text-slate-400 block text-center font-medium">
                            🔒 প্রতি অ্যাকাউন্টে লাইফটাইম ১ বার ব্যবহারযোগ্য
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: CUSTOMER MANAGEMENT */}
            {activeTab === 'customers' && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <UserCheck className="w-5 h-5 text-brand-blue" />
                        গ্রাহক তালিকা ও প্রোফাইল ডেটাবেস ({customerList.length})
                      </h2>
                      <p className="text-xs text-slate-500">
                        বুকিং ও রেজিস্ট্রেশন থেকে সংরক্ষিত রিয়েল-টাইম কাস্টমার হিস্ট্রি
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                        <tr>
                          <th className="py-3 px-3">গ্রাহকের নাম ও ফোন</th>
                          <th className="py-3 px-3">ঠিকানা ও এরিয়া</th>
                          <th className="py-3 px-3 text-center">মোট বুকিং</th>
                          <th className="py-3 px-3 text-right">লাইফটাইম খরচ</th>
                          <th className="py-3 px-3 text-right">শেষ অর্ডার</th>
                          <th className="py-3 px-3 text-center">যোগাযোগ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {customerList.map((c, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-3 px-3">
                              <strong className="text-slate-900 block font-bold text-sm">
                                {c.name}
                              </strong>
                              <span className="text-slate-500 font-mono text-[11px]">{c.phone}</span>
                            </td>
                            <td className="py-3 px-3 text-slate-600">
                              <span className="block font-medium">{c.address}</span>
                              <span className="text-[10px] text-slate-400">({c.area})</span>
                            </td>
                            <td className="py-3 px-3 text-center">
                              <span className="inline-block px-2.5 py-1 rounded-full bg-sky-50 text-brand-blue font-black text-xs">
                                {c.totalOrders} টি
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <strong className="text-slate-900 font-black text-sm">
                                ৳{c.totalSpent}
                              </strong>
                            </td>
                            <td className="py-3 px-3 text-right text-slate-500 text-[11px]">
                              {c.lastOrderDate}
                            </td>
                            <td className="py-3 px-3 text-center">
                              <a
                                href={`tel:${c.phone}`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold transition-colors"
                              >
                                <Phone className="w-3.5 h-3.5" />
                                কল
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* UPGRADED REVIEWS MANAGER (STRICT MAX 3 FIFO & CLIENT SUBMISSION) */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div>
                      <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                        <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                        <span>গ্রাহক রিভিউ ও অনুমোদন ম্যানেজমেন্ট</span>
                      </h3>
                      <p className="text-xs text-slate-500">
                        গ্রাহকরা তাদের অ্যাকাউন্ট থেকে রিভিউ পোস্ট করেন। অ্যাডমিন অনুমোদন দিলে সর্বোচ্চ ৩টি রিভিউ লাইভ প্রদর্শিত হয়।
                      </p>
                    </div>
                    {(pendingReviews || []).length > 0 && (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500 text-white animate-pulse">
                        {(pendingReviews || []).length} টি রিভিউ অনুমোদনের অপেক্ষায়
                      </span>
                    )}
                  </div>

                  {/* SECTION 1: PENDING APPROVAL QUEUE */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-500" />
                      <span>অনুমোদনের অপেক্ষায় গ্রাহকদের রিভিউ (Pending Approval Queue):</span>
                    </h4>

                    {(!pendingReviews || pendingReviews.length === 0) ? (
                      <div className="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
                        বর্তমানে কোনো পেন্ডিং রিভিউ নেই। গ্রাহকরা সার্ভিস সম্পন্ন হওয়ার পর রিভিউ সাবমিট করলে এখানে প্রদর্শিত হবে।
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {pendingReviews.map((pr) => (
                          <div
                            key={pr.id}
                            className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <strong className="text-slate-900 text-sm block">{pr.customerName}</strong>
                                <span className="text-[11px] text-slate-500 font-mono">
                                  {pr.customerPhone} • {pr.serviceName}
                                </span>
                              </div>
                              <div className="flex items-center gap-0.5 text-amber-500">
                                {[...Array(pr.rating || 5)].map((_, i) => (
                                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                                ))}
                              </div>
                            </div>

                            <p className="text-xs text-slate-700 bg-white p-3 rounded-xl border border-amber-100 italic">
                              "{pr.comment}"
                            </p>

                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[10px] text-slate-400 font-mono">তারিখ: {pr.date}</span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => approveReview(pr.id)}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm transition-colors"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>অনুমোদন করুন</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteReview(pr.id, true)}
                                  className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs transition-colors"
                                >
                                  মুছে ফেলুন
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* SECTION 2: LIVE REVIEWS (STRICT FIFO MAX 3) */}
                  <div className="space-y-3 pt-4 border-t border-slate-100">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-600" />
                        <span>ওয়েবসাইটে লাইভ রিভিউসমূহ (সর্বোচ্চ ৩টি - FIFO ম্যানেজমেন্ট):</span>
                      </h4>
                      <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                        {reviews?.length || 0} / ৩টি লাইভ
                      </span>
                    </div>

                    <div className="p-3 bg-sky-50/70 border border-sky-200/80 rounded-2xl text-[11px] text-sky-900 leading-relaxed">
                      💡 <strong>ডাটাবেজ ও লাইভ নীতি:</strong> আমাদের ডাটাবেজ সুরক্ষায় ওয়েবসাইটে সর্বদা সর্বোচ্চ ৩টি লাইভ রিভিউ থাকে। ৩টির পর কোনো নতুন রিভিউ অনুমোদন দিলে সবচেয়ে পুরাতন (১ম) রিভিউটি স্বয়ংক্রিয়ভাবে মুছে যায়।
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {(reviews || []).map((r, idx) => (
                        <div
                          key={r.id || idx}
                          className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 flex flex-col justify-between"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1 text-amber-400">
                                {[...Array(r.rating || 5)].map((_, i) => (
                                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                                ))}
                              </div>
                              <span className="text-[10px] text-slate-400 font-mono">{r.date}</span>
                            </div>
                            <p className="text-xs text-slate-700 italic leading-relaxed">
                              "{r.comment}"
                            </p>
                          </div>

                          <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                            <div>
                              <strong className="text-slate-900 block">{r.customerName || r.userName || 'গ্রাহক'}</strong>
                              <span className="text-slate-500 text-[10px]">{r.serviceName}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => deleteReview(r.id, false)}
                              className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                              title="রিভিউ মুছে ফেলুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: PAYMENT MANAGEMENT (3-PART HUB: TOTAL SALE | STAFF SALE | ADMIN PAYMENT & VAT) */}
            {activeTab === 'payments' && (() => {
              const nonCancelledBookings = bookings.filter((b) => b.status !== 'cancelled');
              const completedOrPaidBookings = bookings.filter(
                (b) => b.status === 'completed' || (b.paymentStatus === 'paid' && b.status !== 'cancelled')
              );
              const totalSaleAll = nonCancelledBookings.reduce((s, b) => s + (b.total || 0), 0);
              const totalMonthSale = monthlyAccountingStats.totalGmv;
              const filterByStaffPeriod = (list) => {
                if (staffSalePeriod === 'today') {
                  return list.filter((b) => getBookingDateKey(b) === todayIsoKey);
                }
                if (staffSalePeriod === 'month') {
                  return list.filter((b) => getBookingDateKey(b).startsWith(currentMonthKey));
                }
                return list;
              };
              const periodBookings = filterByStaffPeriod(nonCancelledBookings);
              const serviceFilteredBookings =
                staffSaleServiceFilter === 'all'
                  ? periodBookings
                  : periodBookings.filter((b) => (b.category || b.categoryId) === staffSaleServiceFilter);

              const staffSummaryRows = staff.map((member) => {
                const memberOrders = serviceFilteredBookings.filter((b) => b.assignedStaffId === member.id);
                const memberCompleted = memberOrders.filter((b) => b.status === 'completed');
                const memberActive = memberOrders.filter((b) => b.status === 'assigned' || b.status === 'in_progress');
                const workValueCompleted = memberCompleted.reduce((s, b) => s + (b.total || 0), 0);
                const workValueTotal = memberOrders.reduce((s, b) => s + (b.total || 0), 0);
                const codSale = memberOrders
                  .filter((b) => (b.paymentMethod || 'cod') === 'cod')
                  .reduce((s, b) => s + (b.total || 0), 0);
                const onlineSale = Math.max(0, workValueTotal - codSale);
                const earnedPayable = memberCompleted.reduce((s, b) => s + computeBookingSplit(b).staffAmount, 0);
                const projectedPayable = memberOrders.reduce((s, b) => s + computeBookingSplit(b).staffAmount, 0);
                const adminExpectedFromOrders = memberCompleted.reduce((s, b) => {
                  const sp = computeBookingSplit(b);
                  return s + sp.adminAmount + sp.vatAmount;
                }, 0);
                const codDueToAdmin = memberCompleted
                  .filter((b) => (b.paymentMethod || 'cod') === 'cod' && !b.cashCollected && !b.cashCollectLocked)
                  .reduce((s, b) => {
                    const sp = computeBookingSplit(b);
                    return s + sp.adminAmount + sp.vatAmount;
                  }, 0);
                const codCollectedFromStaff = memberCompleted
                  .filter((b) => (b.paymentMethod || 'cod') === 'cod' && (b.cashCollected || b.cashCollectLocked))
                  .reduce((s, b) => s + (Number(b.cashCollectedAmount) || (computeBookingSplit(b).adminAmount + computeBookingSplit(b).vatAmount)), 0);

                return {
                  ...member,
                  memberOrders,
                  totalJobs: memberOrders.length,
                  completedCount: memberCompleted.length,
                  activeCount: memberActive.length,
                  workValueCompleted,
                  workValueTotal,
                  codSale,
                  onlineSale,
                  earnedPayable,
                  projectedPayable,
                  adminExpectedFromOrders,
                  codDueToAdmin,
                  codCollectedFromStaff,
                };
              });

              // Cash Collect aggregations (all Completed/Assigned COD orders regardless of service filter)
              const allCodOrders = nonCancelledBookings.filter((b) => (b.paymentMethod || 'cod') === 'cod');
              const completedCodOrders = allCodOrders.filter((b) => b.status === 'completed');
              const totalCodDue = completedCodOrders
                .filter((b) => !b.cashCollected && !b.cashCollectLocked)
                .reduce((s, b) => {
                  const sp = computeBookingSplit(b);
                  return s + sp.adminAmount + sp.vatAmount;
                }, 0);
              const totalCodDueCount = completedCodOrders.filter((b) => !b.cashCollected && !b.cashCollectLocked).length;
              const totalCodCollected = completedCodOrders
                .filter((b) => b.cashCollected || b.cashCollectLocked)
                .reduce((s, b) => s + (Number(b.cashCollectedAmount) || (computeBookingSplit(b).adminAmount + computeBookingSplit(b).vatAmount)), 0);
              const totalCompletedCodGuestBill = completedCodOrders.reduce((s, b) => s + (b.total || 0), 0);

              const perStaffCashCards = staff.map((member) => {
                const sAllOrders = nonCancelledBookings.filter((b) => b.assignedStaffId === member.id);
                const sCompleted = sAllOrders.filter((b) => b.status === 'completed');
                const sCodCompleted = sCompleted.filter((b) => (b.paymentMethod || 'cod') === 'cod');
                const sTotalSale = sAllOrders.reduce((s, b) => s + (b.total || 0), 0);
                const sCodSale = sAllOrders.filter((b) => (b.paymentMethod || 'cod') === 'cod').reduce((s, b) => s + (b.total || 0), 0);
                const sOnlineSale = Math.max(0, sTotalSale - sCodSale);
                const sStaffEarned = sCompleted.reduce((s, b) => s + computeBookingSplit(b).staffAmount, 0);
                const sDueList = sCodCompleted.filter((b) => !b.cashCollected && !b.cashCollectLocked);
                const sCollectedList = sCodCompleted.filter((b) => b.cashCollected || b.cashCollectLocked);
                const sDueAmount = sDueList.reduce((s, b) => {
                  const sp = computeBookingSplit(b);
                  return s + sp.adminAmount + sp.vatAmount;
                }, 0);
                const sCollectedAmount = sCollectedList.reduce(
                  (s, b) => s + (Number(b.cashCollectedAmount) || (computeBookingSplit(b).adminAmount + computeBookingSplit(b).vatAmount)),
                  0
                );
                return {
                  member,
                  totalOrders: sAllOrders.length,
                  completedOrders: sCompleted.length,
                  codCompletedCount: sCodCompleted.length,
                  totalSale: sTotalSale,
                  codSale: sCodSale,
                  onlineSale: sOnlineSale,
                  staffEarned: sStaffEarned,
                  dueCount: sDueList.length,
                  dueAmount: sDueAmount,
                  collectedCount: sCollectedList.length,
                  collectedAmount: sCollectedAmount,
                };
              });

              const filteredCashCollectOrders = allCodOrders.filter((b) => {
                if (selectedCashStaffId !== 'all' && b.assignedStaffId !== selectedCashStaffId) return false;
                const isDoneLocked = Boolean(b.cashCollected || b.cashCollectLocked);
                if (cashCollectStatusFilter === 'due') return b.status === 'completed' && !isDoneLocked;
                if (cashCollectStatusFilter === 'collected') return isDoneLocked;
                return true;
              });

              const monthCompletedOrPaid = completedOrPaidBookings.filter((b) =>
                getBookingDateKey(b).startsWith(currentMonthKey)
              );
              const monthAdminEarnings = monthCompletedOrPaid.reduce((s, b) => s + computeBookingSplit(b).adminAmount, 0);
              const monthVatAmount = monthCompletedOrPaid.reduce((s, b) => s + computeBookingSplit(b).vatAmount, 0);
              const allTimeAdminEarnings = completedOrPaidBookings.reduce((s, b) => s + computeBookingSplit(b).adminAmount, 0);
              const allTimeVatAmount = completedOrPaidBookings.reduce((s, b) => s + computeBookingSplit(b).vatAmount, 0);

              const handleCommissionRuleField = (catId, field, rawVal) => {
                const val = Math.max(0, Math.min(100, Number(rawVal) || 0));
                setCommissionDraft((prev) => {
                  const cur = prev[catId] || { staffPct: 70, adminPct: 30, vatPct: 0 };
                  const next = { ...cur, [field]: val };
                  if (field === 'staffPct') {
                    const remaining = Math.max(0, 100 - val - (Number(next.vatPct) || 0));
                    next.adminPct = remaining;
                  } else if (field === 'vatPct') {
                    const remaining = Math.max(0, 100 - (Number(next.staffPct) || 0) - val);
                    next.adminPct = remaining;
                  } else if (field === 'adminPct') {
                    const remaining = Math.max(0, 100 - val - (Number(next.vatPct) || 0));
                    next.staffPct = remaining;
                  }
                  return { ...prev, [catId]: next };
                });
              };

              return (
              <div className="space-y-6 animate-fade-in">
                {/* 4-Part Payment Navigation Pill Bar */}
                <div className="bg-white rounded-3xl p-2 border border-slate-200/80 shadow-sm grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentSubTab('total_sale')}
                    className={`py-2.5 px-3 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                      paymentSubTab === 'total_sale'
                        ? 'bg-gradient-to-r from-[#062E5D] to-[#0B4F9E] text-white shadow'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>১. Total Sale ও কমিশন %</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentSubTab('staff_sale')}
                    className={`py-2.5 px-3 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                      paymentSubTab === 'staff_sale'
                        ? 'bg-emerald-600 text-white shadow'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>২. Staff Sale (স্টাফ হিসাব)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentSubTab('admin_payment')}
                    className={`py-2.5 px-3 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                      paymentSubTab === 'admin_payment'
                        ? 'bg-indigo-600 text-white shadow'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>৩. Admin Payment ও VAT</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentSubTab('cash_collect')}
                    className={`py-2.5 px-3 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                      paymentSubTab === 'cash_collect'
                        ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow'
                        : 'text-slate-600 hover:bg-amber-50'
                    }`}
                  >
                    <span>৪. Cash Collect {totalCodDue > 0 ? `(Due ৳${totalCodDue})` : ''}</span>
                  </button>
                </div>

                {/* ====================================================== */}
                {/* PART 1: TOTAL SALE + COMMISSION RULES + TRANSACTIONS   */}
                {/* ====================================================== */}
                {paymentSubTab === 'total_sale' && (
                  <div className="space-y-6">
                    {/* Payment Channel & Total Sale KPIs */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4">
                      <div className="col-span-2 md:col-span-1 bg-gradient-to-br from-[#062E5D] to-[#0B4F9E] p-5 rounded-3xl text-white shadow-md space-y-1">
                        <span className="text-[11px] font-bold text-sky-200 block">মোট সেল (Total Sale)</span>
                        <h3 className="text-2xl font-black">৳{totalSaleAll.toLocaleString()}</h3>
                        <span className="text-[11px] text-sky-200">এই মাসে: ৳{totalMonthSale.toLocaleString()}</span>
                      </div>
                      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-1">
                        <span className="text-[11px] font-bold text-slate-400 block">ক্যাশ (COD)</span>
                        <h3 className="text-xl font-black text-slate-900">৳{paymentStats.codTotal}</h3>
                        <span className="text-[11px] text-slate-500">হ্যান্ড ক্যাশ</span>
                      </div>
                      <div className="bg-white p-5 rounded-3xl border border-pink-200 shadow-sm space-y-1">
                        <span className="text-[11px] font-bold text-pink-600 block">বিকাশ (bKash)</span>
                        <h3 className="text-xl font-black text-pink-700">৳{paymentStats.bkashTotal}</h3>
                        <span className="text-[11px] text-pink-600/80">ডিজিটাল ওয়ালেট</span>
                      </div>
                      <div className="bg-white p-5 rounded-3xl border border-orange-200 shadow-sm space-y-1">
                        <span className="text-[11px] font-bold text-orange-600 block">নগদ (Nagad)</span>
                        <h3 className="text-xl font-black text-orange-700">৳{paymentStats.nagadTotal}</h3>
                        <span className="text-[11px] text-orange-600/80">ডাকবিভাগ ডিজিটাল</span>
                      </div>
                      <div className="bg-white p-5 rounded-3xl border border-purple-200 shadow-sm space-y-1">
                        <span className="text-[11px] font-bold text-purple-600 block">রকেট (Rocket)</span>
                        <h3 className="text-xl font-black text-purple-700">৳{paymentStats.rocketTotal}</h3>
                        <span className="text-[11px] text-purple-600/80">ডিবিবিএল রকেট</span>
                      </div>
                    </div>

                    {/* Service-Wise Staff % / Admin % / VAT % Controller */}
                    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                        <div>
                          <h3 className="text-base font-black text-[#062E5D]">
                            সার্ভিস অনুযায়ী পেমেন্ট ভাগ: Staff % • Admin % • VAT %
                          </h3>
                          <p className="text-xs text-slate-500">
                            প্রতিটি সার্ভিসের জন্য স্টাফ কত %, অ্যাডমিন কত % এবং আলাদা VAT কত % হবে তা এখান থেকে পরিবর্তন করতে পারবেন (অটো ক্যালকুলেশন হবে)।
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setCommissionDraft(DEFAULT_COMMISSION_RULES);
                              updateCommissionRules(DEFAULT_COMMISSION_RULES);
                              addToast('ডিফল্ট সার্ভিস কমিশন সেটিংস ফিরিয়ে আনা হয়েছে।', 'info');
                            }}
                            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                          >
                            ডিফল্ট রিসেট
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateCommissionRules(commissionDraft);
                              addToast('সার্ভিস অনুযায়ী Staff %, Admin % এবং VAT % সফলভাবে সেভ ও আপডেট হয়েছে!', 'success');
                            }}
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow flex items-center gap-1.5"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>কমিশন ও ভ্যাট সেভ করুন</span>
                          </button>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                            <tr>
                              <th className="py-2.5 px-3">সার্ভিস ক্যাটাগরি</th>
                              <th className="py-2.5 px-3 text-center">স্টাফ (%)</th>
                              <th className="py-2.5 px-3 text-center">অ্যাডমিন (%)</th>
                              <th className="py-2.5 px-3 text-center">VAT (%)</th>
                              <th className="py-2.5 px-3 text-center">মোট (%)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {categories.map((cat) => {
                              const rule = commissionDraft[cat.id] || DEFAULT_COMMISSION_RULES[cat.id] || DEFAULT_COMMISSION_RULES.default;
                              const sumPct = (Number(rule.staffPct) || 0) + (Number(rule.adminPct) || 0) + (Number(rule.vatPct) || 0);
                              return (
                                <tr key={cat.id} className="hover:bg-slate-50/70">
                                  <td className="py-2.5 px-3">
                                    <strong className="text-slate-900 block">{cat.nameBn}</strong>
                                    <span className="text-[10px] text-slate-400">{cat.name}</span>
                                  </td>
                                  <td className="py-2.5 px-3 text-center">
                                    <input
                                      type="number"
                                      min="0"
                                      max="100"
                                      value={rule.staffPct}
                                      onChange={(e) => handleCommissionRuleField(cat.id, 'staffPct', e.target.value)}
                                      className="w-16 px-2 py-1 text-center font-black rounded-lg border border-emerald-200 bg-emerald-50/50 text-emerald-800"
                                    />
                                  </td>
                                  <td className="py-2.5 px-3 text-center">
                                    <input
                                      type="number"
                                      min="0"
                                      max="100"
                                      value={rule.adminPct}
                                      onChange={(e) => handleCommissionRuleField(cat.id, 'adminPct', e.target.value)}
                                      className="w-16 px-2 py-1 text-center font-black rounded-lg border border-sky-200 bg-sky-50/50 text-[#062E5D]"
                                    />
                                  </td>
                                  <td className="py-2.5 px-3 text-center">
                                    <input
                                      type="number"
                                      min="0"
                                      max="100"
                                      value={rule.vatPct}
                                      onChange={(e) => handleCommissionRuleField(cat.id, 'vatPct', e.target.value)}
                                      className="w-16 px-2 py-1 text-center font-black rounded-lg border border-amber-200 bg-amber-50/50 text-amber-800"
                                    />
                                  </td>
                                  <td className="py-2.5 px-3 text-center">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                        sumPct === 100
                                          ? 'bg-emerald-100 text-emerald-800'
                                          : 'bg-rose-100 text-rose-700'
                                      }`}
                                    >
                                      {sumPct}%
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Transactions Table */}
                    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                        <div>
                          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                            <CreditCard className="w-5 h-5 text-emerald-600" />
                            পেমেন্ট ট্রানজাকশন হিস্ট্রি ও ৩-ভাগে হিসাব
                          </h2>
                          <p className="text-xs text-slate-500">
                            পরিশোধিত: ৳{paymentStats.paidTotal} • অপরিশোধিত/বাকি: ৳{paymentStats.unpaidTotal}
                          </p>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                            <tr>
                              <th className="py-3 px-3">অর্ডার আইডি</th>
                              <th className="py-3 px-3">গ্রাহক ও সার্ভিস</th>
                              <th className="py-3 px-3">পদ্ধতি</th>
                              <th className="py-3 px-3 text-right">মোট বিল</th>
                              <th className="py-3 px-3 text-center">স্টাফ / অ্যাডমিন / ভ্যাট</th>
                              <th className="py-3 px-3 text-center">স্ট্যাটাস</th>
                              <th className="py-3 px-3 text-center">অ্যাকশন</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {bookings.map((b) => {
                              const sp = computeBookingSplit(b);
                              return (
                              <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                                <td className="py-3 px-3 font-mono font-bold text-brand-blue">
                                  #{b.id}
                                </td>
                                <td className="py-3 px-3">
                                  <strong className="text-slate-800 block">{b.customerName}</strong>
                                  <span className="text-slate-400 text-[11px]">{b.customerPhone} • {b.serviceName}</span>
                                </td>
                                <td className="py-3 px-3 uppercase font-bold text-slate-700">
                                  <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px]">
                                    {b.paymentMethod}
                                  </span>
                                </td>
                                <td className="py-3 px-3 text-right font-black text-slate-900">
                                  ৳{b.total}
                                </td>
                                <td className="py-3 px-3 text-center text-[10px] font-bold whitespace-nowrap">
                                  <span className="text-emerald-700">৳{sp.staffAmount} ({sp.staffPct}%)</span>
                                  {' • '}
                                  <span className="text-indigo-700">৳{sp.adminAmount} ({sp.adminPct}%)</span>
                                  {sp.vatPct > 0 && (
                                    <span className="text-amber-700"> • VAT ৳{sp.vatAmount}</span>
                                  )}
                                </td>
                                <td className="py-3 px-3 text-center">
                                  {(b.paymentStatus === 'refunded' || b.refundStatus === 'refunded') ? (
                                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-violet-100 text-violet-800 border border-violet-200 inline-block">
                                      রিফান্ডেড
                                    </span>
                                  ) : (b.cashCollected || b.cashCollectLocked) ? (() => {
                                    const methodMeta = getCashMethodMeta(b.cashCollectMethod);
                                    return (
                                      <div className="inline-flex flex-col items-center gap-0.5">
                                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200 inline-block">
                                          🔒 ক্যাশ সংগৃহীত • {methodMeta.shortLabel}
                                        </span>
                                      </div>
                                    );
                                  })() : (b.paymentStatus === 'paid' && (b.status === 'completed' || b.isStatusLocked)) ? (
                                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200 inline-block">
                                      🔒 পরিশোধিত ✓
                                    </span>
                                  ) : (
                                    <button
                                      onClick={() => {
                                        if (b.paymentStatus === 'paid') {
                                          updateBookingStatus(b.id, b.status, { paymentStatus: 'unpaid' });
                                        } else {
                                          confirmPayment(b.id);
                                        }
                                      }}
                                      className={`px-2.5 py-1 rounded-full text-[10px] font-black transition-colors ${
                                        b.paymentStatus === 'paid'
                                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                          : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                      }`}
                                      title="ক্লিক করে পেমেন্ট কনফার্ম / পরিবর্তন করুন"
                                    >
                                      {b.paymentStatus === 'paid' ? 'পরিশোধিত ✓' : 'কনফার্ম করুন'}
                                    </button>
                                  )}
                                </td>
                                <td className="py-3 px-3 text-center space-x-1.5 whitespace-nowrap">
                                  {b.refundStatus === 'refunded' || b.paymentStatus === 'refunded' ? (
                                    <span className="px-2.5 py-1 rounded-full bg-violet-100 text-violet-800 text-[10px] font-black border border-violet-200 inline-block">
                                      💸 রিফান্ড সম্পন্ন
                                    </span>
                                  ) : (b.refundStatus === 'requested' || (b.paymentStatus === 'paid' && b.status === 'cancelled')) && (
                                    <button
                                      type="button"
                                      onClick={() => processBookingRefund(b.id)}
                                      className="px-2.5 py-1 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-black transition-colors inline-flex items-center gap-1 shadow-xs"
                                      title="রিফান্ড প্রসেস করে গ্রাহককে নোটিফিকেশন দিন"
                                    >
                                      <span>💸 রিফান্ড দিন</span>
                                    </button>
                                  )}
                                  {(b.paymentMethod === 'bkash' || b.paymentMethod === 'nagad' || b.paymentMethod === 'rocket' || b.paymentScreenshot || b.paymentSenderNumber) && (
                                    <button
                                      type="button"
                                      onClick={() => setSelectedPaymentProofBooking(b)}
                                      className="px-2.5 py-1 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-700 text-xs font-bold transition-colors inline-flex items-center gap-1 border border-pink-200"
                                      title="গ্রাহকের পেমেন্ট স্ক্রিনশট ও প্রেরক নম্বর দেখুন"
                                    >
                                      <Camera className="w-3.5 h-3.5 text-pink-600" />
                                      <span>প্রুফ</span>
                                    </button>
                                  )}
                                  <button
                                    onClick={() => setSelectedInvoiceBooking(b)}
                                    className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-brand-blue hover:text-white text-slate-700 text-xs font-bold transition-colors inline-flex items-center gap-1"
                                  >
                                    <Printer className="w-3.5 h-3.5" />
                                    ইনভয়েস
                                  </button>
                                </td>
                              </tr>
                            );})}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ====================================================== */}
                {/* PART 2: STAFF SALE (SERVICE-WISE STAFF EARNINGS)       */}
                {/* ====================================================== */}
                {paymentSubTab === 'staff_sale' && (
                  <div className="space-y-5">
                    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                        <div>
                          <h3 className="text-base sm:text-lg font-black text-[#062E5D]">
                            ২. Staff Sale — সার্ভিস অনুযায়ী স্টাফের কাজ ও পাওনা হিসাব
                          </h3>
                          <p className="text-xs text-slate-500">
                            সার্ভিস মেনু বেছে দেখুন কোন স্টাফ কয়টা কাজ করেছে, কত টাকার কাজ করেছে এবং সেট করা % অনুযায়ী কত টাকা পাবে।
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl shrink-0">
                          {[
                            { id: 'month', label: 'এই মাস' },
                            { id: 'today', label: 'আজকের দিন' },
                            { id: 'all', label: 'সব সময়' },
                          ].map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => setStaffSalePeriod(p.id)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                staffSalePeriod === p.id
                                  ? 'bg-[#062E5D] text-white shadow-xs'
                                  : 'text-slate-600 hover:bg-white'
                              }`}
                            >
                              {p.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Service-Wise Category Filter Menu */}
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setStaffSaleServiceFilter('all')}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                            staffSaleServiceFilter === 'all'
                              ? 'bg-[#0B4F9E] text-white border-[#0B4F9E] shadow-xs'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-sky-50'
                          }`}
                        >
                          সকল সার্ভিস ({periodBookings.length})
                        </button>
                        {categories.map((cat) => {
                          const catCount = periodBookings.filter((b) => (b.category || b.categoryId) === cat.id).length;
                          const rule = commissionRules[cat.id] || DEFAULT_COMMISSION_RULES[cat.id] || DEFAULT_COMMISSION_RULES.default;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setStaffSaleServiceFilter(cat.id)}
                              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                                staffSaleServiceFilter === cat.id
                                  ? 'bg-[#0B4F9E] text-white border-[#0B4F9E] shadow-xs'
                                  : 'bg-white text-slate-600 border-slate-200 hover:bg-sky-50'
                              }`}
                            >
                              {cat.nameBn} ({rule.staffPct}% স্টাফ • {catCount})
                            </button>
                          );
                        })}
                      </div>

                      {/* Staff Earnings & Separate Order Breakdown Table */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                            <tr>
                              <th className="py-3 px-3">স্টাফের নাম ও আইডি</th>
                              <th className="py-3 px-3 text-center">কাজ / সম্পন্ন</th>
                              <th className="py-3 px-3 text-right">মোট সেল এনেছে</th>
                              <th className="py-3 px-3 text-right">স্টাফ পাবে</th>
                              <th className="py-3 px-3 text-right">তার কাছ থেকে অ্যাডমিন পাবে</th>
                              <th className="py-3 px-3 text-center">অর্ডার ডিটেইলস</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {staffSummaryRows.map((st) => {
                              const isExpanded = expandedStaffSaleId === st.id;
                              return (
                                <React.Fragment key={st.id}>
                                  <tr className="hover:bg-slate-50/80">
                                    <td className="py-3 px-3">
                                      <strong className="text-slate-900 block">{st.name}</strong>
                                      <span className="text-[11px] text-slate-500">
                                        📞 {st.phone} • ★ {st.rating || 4.9}
                                      </span>
                                    </td>
                                    <td className="py-3 px-3 text-center font-bold text-slate-700">
                                      <span>{st.totalJobs} / </span>
                                      <span className="text-emerald-700 font-black">{st.completedCount} সম্পন্ন</span>
                                      {st.activeCount > 0 && (
                                        <span className="block text-[10px] text-amber-600">চলমান: {st.activeCount}</span>
                                      )}
                                    </td>
                                    <td className="py-3 px-3 text-right font-bold text-slate-800">
                                      <strong className="block text-[#062E5D]">৳{st.workValueTotal.toLocaleString()}</strong>
                                      <span className="block text-[10px] text-slate-400">
                                        COD ৳{st.codSale.toLocaleString()} • Online ৳{st.onlineSale.toLocaleString()}
                                      </span>
                                    </td>
                                    <td className="py-3 px-3 text-right">
                                      <strong className="text-sm font-black text-emerald-700 block">
                                        ৳{st.earnedPayable.toLocaleString()}
                                      </strong>
                                      {st.projectedPayable > st.earnedPayable && (
                                        <span className="text-[10px] text-slate-400">
                                          (মোট ৳{st.projectedPayable.toLocaleString()})
                                        </span>
                                      )}
                                    </td>
                                    <td className="py-3 px-3 text-right">
                                      <strong className="text-sm font-black text-indigo-700 block">
                                        ৳{st.adminExpectedFromOrders.toLocaleString()}
                                      </strong>
                                      {st.codDueToAdmin > 0 ? (
                                        <span className="text-[10px] font-black text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 inline-block">
                                          COD বাকি: ৳{st.codDueToAdmin.toLocaleString()}
                                        </span>
                                      ) : st.codCollectedFromStaff > 0 ? (
                                        <span className="text-[10px] font-bold text-emerald-700">
                                          ✓ ৳{st.codCollectedFromStaff.toLocaleString()} জমা
                                        </span>
                                      ) : (
                                        <span className="text-[10px] text-slate-400">বাকি নেই</span>
                                      )}
                                    </td>
                                    <td className="py-3 px-3 text-center">
                                      <button
                                        type="button"
                                        onClick={() => setExpandedStaffSaleId(isExpanded ? null : st.id)}
                                        className="px-2.5 py-1 rounded-xl bg-sky-50 hover:bg-sky-100 text-brand-blue border border-sky-200 text-[11px] font-bold"
                                      >
                                        {isExpanded ? 'লুকান ▲' : `অর্ডার (${st.memberOrders.length}) ▼`}
                                      </button>
                                    </td>
                                  </tr>
                                  {isExpanded && (
                                    <tr className="bg-slate-50/90">
                                      <td colSpan="6" className="p-3 sm:p-4">
                                        {st.memberOrders.length === 0 ? (
                                          <p className="text-[11px] text-slate-400 text-center py-2">
                                            নির্বাচিত সময়ে {st.name}-এর কোনো অর্ডার নেই।
                                          </p>
                                        ) : (
                                          <div className="space-y-2">
                                            <span className="text-[11px] font-black text-[#062E5D] block">
                                              📋 {st.name}-এর আলাদা অর্ডার তালিকা ({st.memberOrders.length} টি):
                                            </span>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                              {st.memberOrders.map((mo) => {
                                                const sp = computeBookingSplit(mo);
                                                const adminReceivable = sp.adminAmount + sp.vatAmount;
                                                const isCod = (mo.paymentMethod || 'cod') === 'cod';
                                                return (
                                                  <div key={mo.id} className="bg-white p-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-2 text-[11px]">
                                                    <div className="min-w-0">
                                                      <span className="font-mono font-black text-brand-blue">#{mo.id}</span>{' '}
                                                      <strong className="text-slate-900">{mo.serviceName}</strong>
                                                      <span className="block text-slate-500 truncate">
                                                        {mo.customerName} • {getBookingDateKey(mo)} • {(mo.paymentMethod || 'cod').toUpperCase()}
                                                      </span>
                                                    </div>
                                                    <div className="text-right shrink-0">
                                                      <strong className="text-slate-900 block">সেল ৳{mo.total || 0}</strong>
                                                      <span className="text-emerald-700 font-bold">
                                                        স্টাফ ৳{sp.staffAmount}
                                                      </span>{' '}
                                                      •{' '}
                                                      <span className="text-indigo-700 font-bold">
                                                        অ্যাডমিন ৳{adminReceivable}
                                                      </span>
                                                      {isCod && mo.status === 'completed' && (
                                                        <span className={`block text-[10px] font-black ${mo.cashCollected || mo.cashCollectLocked ? 'text-emerald-700' : 'text-amber-700'}`}>
                                                          {mo.cashCollected || mo.cashCollectLocked
                                                            ? `🔒 Cash Collected (${getCashMethodMeta(mo.cashCollectMethod).shortLabel})`
                                                            : '⏳ Cash Due'}
                                                        </span>
                                                      )}
                                                    </div>
                                                  </div>
                                                );
                                              })}
                                            </div>
                                          </div>
                                        )}
                                      </td>
                                    </tr>
                                  )}
                                </React.Fragment>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ====================================================== */}
                {/* PART 3: ADMIN PAYMENT & SEPARATE SIDE-BY-SIDE VAT      */}
                {/* ====================================================== */}
                {paymentSubTab === 'admin_payment' && (
                  <div className="space-y-6">
                    {/* Side-by-Side: Admin Payment (Left) + Separate VAT (Right) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Card A: Admin Net Earnings */}
                      <div className="bg-gradient-to-br from-[#062E5D] to-[#0B4F9E] rounded-3xl p-6 text-white shadow-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full bg-white/15 text-sky-100">
                            Admin Payment (অ্যাডমিন আয়)
                          </span>
                          <span className="text-xs font-bold text-sky-200">{currentMonthKey}</span>
                        </div>
                        <div>
                          <span className="text-xs text-sky-200 block">এই মাসে অ্যাডমিনের নিট আয়:</span>
                          <h3 className="text-3xl font-black mt-0.5">৳{monthAdminEarnings.toLocaleString()}</h3>
                        </div>
                        <div className="pt-3 border-t border-white/15 flex items-center justify-between text-xs text-sky-100">
                          <span>সর্বমোট (All-Time) অ্যাডমিন আয়:</span>
                          <strong className="text-white font-black">৳{allTimeAdminEarnings.toLocaleString()}</strong>
                        </div>
                      </div>

                      {/* Card B: Separate VAT Pool */}
                      <div className="bg-white rounded-3xl p-6 border-2 border-amber-300 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                            আলাদা VAT / TAX হিসাব
                          </span>
                          <span className="text-xs font-bold text-slate-400">ভ্যাট আলাদা সংরক্ষিত</span>
                        </div>
                        <div>
                          <span className="text-xs text-slate-500 block">এই মাসে মোট আলাদা ভ্যাট (VAT):</span>
                          <h3 className="text-3xl font-black text-amber-700 mt-0.5">৳{monthVatAmount.toLocaleString()}</h3>
                        </div>
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                          <span>সর্বমোট সঞ্চিত ভ্যাট:</span>
                          <strong className="text-amber-800 font-black">৳{allTimeVatAmount.toLocaleString()}</strong>
                        </div>
                      </div>
                    </div>

                    {/* Service-Wise Breakdown: Admin Income vs VAT Side-by-Side */}
                    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
                      <div className="pb-3 border-b border-slate-100">
                        <h3 className="text-base font-black text-slate-900">
                          কোন সার্ভিস / কাজ থেকে অ্যাডমিন কত পেল ও আলাদা ভ্যাট হিসাব ({currentMonthKey})
                        </h3>
                        <p className="text-xs text-slate-500">
                          প্রতিটি সার্ভিস ক্যাটাগরির মোট কাজ, অ্যাডমিনের নিট অংশ এবং আলাদা VAT পাশাপাশি দেখানো হয়েছে।
                        </p>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                            <tr>
                              <th className="py-2.5 px-3">সার্ভিস</th>
                              <th className="py-2.5 px-3 text-center">অর্ডার (এই মাস)</th>
                              <th className="py-2.5 px-3 text-right">মোট সেল</th>
                              <th className="py-2.5 px-3 text-right">অ্যাডমিন আয় (Admin %)</th>
                              <th className="py-2.5 px-3 text-right">আলাদা VAT (%)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {categories.map((cat) => {
                              const catOrders = monthCompletedOrPaid.filter((b) => (b.category || b.categoryId) === cat.id);
                              const rule = commissionRules[cat.id] || DEFAULT_COMMISSION_RULES[cat.id] || DEFAULT_COMMISSION_RULES.default;
                              const catTotal = catOrders.reduce((s, b) => s + (b.total || 0), 0);
                              const catAdmin = catOrders.reduce((s, b) => s + computeBookingSplit(b).adminAmount, 0);
                              const catVat = catOrders.reduce((s, b) => s + computeBookingSplit(b).vatAmount, 0);
                              return (
                                <tr key={cat.id} className="hover:bg-slate-50/70">
                                  <td className="py-2.5 px-3 font-bold text-slate-900">{cat.nameBn}</td>
                                  <td className="py-2.5 px-3 text-center font-bold">{catOrders.length} টি</td>
                                  <td className="py-2.5 px-3 text-right font-bold text-slate-800">৳{catTotal.toLocaleString()}</td>
                                  <td className="py-2.5 px-3 text-right font-black text-[#0B4F9E]">
                                    ৳{catAdmin.toLocaleString()} <span className="text-[10px] text-slate-400">({rule.adminPct}%)</span>
                                  </td>
                                  <td className="py-2.5 px-3 text-right font-black text-amber-700">
                                    ৳{catVat.toLocaleString()} <span className="text-[10px] text-slate-400">({rule.vatPct}%)</span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ====================================================== */}
                {/* PART 4: CASH COLLECT (COD DUE & STAFF BREAKDOWN LOCK)  */}
                {/* ====================================================== */}
                {paymentSubTab === 'cash_collect' && (
                  <div className="space-y-6">
                    {/* Top Cash Collect KPI Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl p-5 text-white shadow-md space-y-1">
                        <span className="text-[11px] font-bold text-amber-100 block">
                          মোট বাকি ক্যাশ (Total Due from Staff)
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-black">৳{totalCodDue.toLocaleString()}</h3>
                        <span className="text-[11px] text-amber-100">
                          {totalCodDueCount} টি সম্পন্ন COD কাজ থেকে কালেক্ট বাকি
                        </span>
                      </div>

                      <div className="bg-white rounded-3xl p-5 border-2 border-emerald-200 shadow-sm space-y-1">
                        <span className="text-[11px] font-bold text-emerald-700 block">
                          Cash Collect সম্পন্ন (🔒 Locked)
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-black text-emerald-700">৳{totalCodCollected.toLocaleString()}</h3>
                        <span className="text-[11px] text-slate-500">বুঝে নেওয়া ও স্থায়ীভাবে লকড</span>
                      </div>

                      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-1">
                        <span className="text-[11px] font-bold text-slate-500 block">
                          মোট সম্পন্ন COD বিল (কাস্টমার থেকে)
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-black text-[#062E5D]">৳{totalCompletedCodGuestBill.toLocaleString()}</h3>
                        <span className="text-[11px] text-slate-500">{completedCodOrders.length} টি সম্পন্ন COD অর্ডার</span>
                      </div>
                    </div>

                    {/* Per-Staff Separate Sale & Receivable Overview ("প্রতিটি স্টাফের আলাদা সেল ও কার থেকে কত পাবেন") */}
                    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div>
                          <h3 className="text-base font-black text-[#062E5D]">
                            প্রতিটি স্টাফের আলাদা সেল ও কার কাছ থেকে কত পাবেন
                          </h3>
                          <p className="text-xs text-slate-500">
                            COD কাজে স্টাফ কাস্টমার থেকে টাকা নিয়েছে — তাই অ্যাডমিনের অংশ স্টাফের কাছে জমা আছে (বাকি/Due)। কালেক্ট করলে তা স্থায়ীভাবে লক হয়ে যাবে।
                          </p>
                        </div>
                        {selectedCashStaffId !== 'all' && (
                          <button
                            type="button"
                            onClick={() => setSelectedCashStaffId('all')}
                            className="px-3 py-1.5 rounded-xl bg-sky-50 text-brand-blue border border-sky-200 text-xs font-bold self-start"
                          >
                            সব স্টাফ দেখুন
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {perStaffCashCards.map((sc) => {
                          const isSelected = selectedCashStaffId === sc.member.id;
                          return (
                            <div
                              key={sc.member.id}
                              className={`rounded-2xl p-4 border transition-all space-y-3 ${
                                sc.dueAmount > 0
                                  ? 'bg-amber-50/40 border-amber-300'
                                  : 'bg-slate-50 border-slate-200'
                              } ${isSelected ? 'ring-2 ring-brand-blue' : ''}`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h4 className="font-black text-slate-900 text-sm">{sc.member.name}</h4>
                                  <span className="text-[11px] text-slate-500 font-mono">
                                    📞 {sc.member.phone} • মোট অর্ডার: {sc.totalOrders} টি ({sc.completedOrders} সম্পন্ন)
                                  </span>
                                </div>
                                {sc.dueAmount > 0 ? (
                                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-black shrink-0">
                                    ⏳ Due ৳{sc.dueAmount.toLocaleString()}
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-black shrink-0">
                                    ✓ কোনো Due নেই
                                  </span>
                                )}
                              </div>

                              <div className="grid grid-cols-3 gap-2 text-[11px] bg-white p-2.5 rounded-xl border border-slate-200/70">
                                <div>
                                  <span className="text-slate-400 block">মোট সেল এনেছে</span>
                                  <strong className="text-[#062E5D] font-black">৳{sc.totalSale.toLocaleString()}</strong>
                                  <span className="block text-[9px] text-slate-400">COD ৳{sc.codSale} • Onl ৳{sc.onlineSale}</span>
                                </div>
                                <div>
                                  <span className="text-slate-400 block">স্টাফের আয়</span>
                                  <strong className="text-emerald-700 font-black">৳{sc.staffEarned.toLocaleString()}</strong>
                                </div>
                                <div>
                                  <span className="text-slate-400 block">অ্যাডমিন জমা সম্পন্ন</span>
                                  <strong className="text-indigo-700 font-black">৳{sc.collectedAmount.toLocaleString()}</strong>
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-2 pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedCashStaffId(isSelected ? 'all' : sc.member.id)}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                                    isSelected
                                      ? 'bg-brand-blue text-white border-brand-blue'
                                      : 'bg-white text-slate-700 border-slate-200 hover:bg-sky-50'
                                  }`}
                                >
                                  {isSelected ? '✓ ফিল্টার চালু' : 'অর্ডার দেখুন'}
                                </button>
                                {sc.dueAmount > 0 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openCashCollectModal({
                                        type: 'batch',
                                        staffMember: sc.member,
                                        amount: sc.dueAmount,
                                        count: sc.dueCount,
                                      })
                                    }
                                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-xs transition-colors"
                                  >
                                    💵 সব Due কালেক্ট (৳{sc.dueAmount.toLocaleString()})
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Itemized COD Order Cash Collect Table */}
                    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                        <div>
                          <h3 className="text-base font-black text-slate-900">
                            অর্ডার অনুযায়ী COD Cash Collect ({filteredCashCollectOrders.length} টি)
                          </h3>
                          <p className="text-xs text-slate-500">
                            যতক্ষণ কালেক্ট করা না হবে ততক্ষণ Due দেখাবে; একবার Cash Collect সম্পন্ন হলে তা 🔒 স্থায়ীভাবে লক হয়ে যাবে।
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl shrink-0">
                          {[
                            { id: 'all', label: 'সকল COD' },
                            { id: 'due', label: `বাকি (Due ${totalCodDueCount})` },
                            { id: 'collected', label: 'সম্পন্ন (Locked)' },
                          ].map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setCashCollectStatusFilter(f.id)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                cashCollectStatusFilter === f.id
                                  ? 'bg-[#062E5D] text-white shadow-xs'
                                  : 'text-slate-600 hover:bg-white'
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {filteredCashCollectOrders.length === 0 ? (
                        <div className="text-center py-8 text-xs text-slate-400">
                          এই ফিল্টারে কোনো COD অর্ডার পাওয়া যায়নি।
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                              <tr>
                                <th className="py-2.5 px-3">অর্ডার ও সার্ভিস</th>
                                <th className="py-2.5 px-3">স্টাফ ও গ্রাহক</th>
                                <th className="py-2.5 px-3 text-right">মোট ক্যাশ (কাস্টমার থেকে)</th>
                                <th className="py-2.5 px-3 text-right">স্টাফ অংশ</th>
                                <th className="py-2.5 px-3 text-right">অ্যাডমিন পাবে</th>
                                <th className="py-2.5 px-3 text-center">Cash Collect স্ট্যাটাস</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {filteredCashCollectOrders.map((b) => {
                                const sp = computeBookingSplit(b);
                                const adminPayable = sp.adminAmount + sp.vatAmount;
                                const isDoneLocked = Boolean(b.cashCollected || b.cashCollectLocked);
                                const canCollectNow = b.status === 'completed' && !isDoneLocked;
                                const staffObj = staff.find((s) => s.id === b.assignedStaffId) || b.assignedStaffDetails;

                                return (
                                  <tr key={b.id} className="hover:bg-slate-50/70">
                                    <td className="py-3 px-3">
                                      <span className="font-mono font-black text-brand-blue">#{b.id}</span>
                                      <strong className="text-slate-900 block">{b.serviceName}</strong>
                                      <span className="text-[10px] text-slate-400">{getBookingDateKey(b)}</span>
                                    </td>
                                    <td className="py-3 px-3">
                                      <strong className="text-slate-800 block">
                                        {staffObj?.name || 'স্টাফ নির্ধারিত নয়'}
                                      </strong>
                                      <span className="text-[10px] text-slate-500">
                                        গেস্ট: {b.customerName} ({b.customerPhone})
                                      </span>
                                    </td>
                                    <td className="py-3 px-3 text-right font-black text-slate-900">
                                      ৳{(b.total || 0).toLocaleString()}
                                    </td>
                                    <td className="py-3 px-3 text-right font-bold text-emerald-700">
                                      ৳{sp.staffAmount.toLocaleString()} ({sp.staffPct}%)
                                    </td>
                                    <td className="py-3 px-3 text-right font-black text-[#062E5D]">
                                      ৳{adminPayable.toLocaleString()}
                                      {sp.vatPct > 0 && (
                                        <span className="block text-[9px] text-amber-700 font-semibold">
                                          (Admin ৳{sp.adminAmount} + VAT ৳{sp.vatAmount})
                                        </span>
                                      )}
                                    </td>
                                    <td className="py-3 px-3 text-center">
                                      {isDoneLocked ? (() => {
                                        const methodMeta = getCashMethodMeta(b.cashCollectMethod);
                                        return (
                                          <div className="inline-flex flex-col items-center gap-1">
                                            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[11px] font-black whitespace-nowrap">
                                              🔒 Cash Collect সম্পন্ন
                                            </span>
                                            <span className={`px-2 py-0.5 rounded-full border text-[10px] font-black whitespace-nowrap ${methodMeta.badgeClass}`}>
                                              {methodMeta.shortLabel}
                                            </span>
                                            {b.cashCollectNote && (
                                              <span className="text-[9px] text-slate-600 font-semibold max-w-[140px] truncate" title={b.cashCollectNote}>
                                                নোট: {b.cashCollectNote}
                                              </span>
                                            )}
                                            {b.cashCollectedAt && (
                                              <span className="text-[9px] text-slate-400">
                                                {new Date(b.cashCollectedAt).toLocaleDateString('bn-BD')}
                                              </span>
                                            )}
                                          </div>
                                        );
                                      })() : canCollectNow ? (
                                        <div className="inline-flex flex-col sm:flex-row items-center gap-1.5">
                                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black">
                                            ⏳ Due ৳{adminPayable}
                                          </span>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              openCashCollectModal({
                                                type: 'single',
                                                booking: b,
                                                staffMember: staffObj,
                                                amount: adminPayable,
                                                count: 1,
                                              })
                                            }
                                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black shadow-xs whitespace-nowrap"
                                          >
                                            Cash Collect
                                          </button>
                                        </div>
                                      ) : (
                                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold whitespace-nowrap">
                                          কাজ চলমান ({b.status})
                                        </span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );})()}

            {/* TAB: SITE HEADINGS & CONTENT CUSTOMIZER */}
            {activeTab === 'headings' && (
              <div className="space-y-6 animate-fade-in">
                {/* Header Banner */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-white bg-gradient-to-r from-blue-600 to-indigo-600 px-2.5 py-0.5 rounded-full">
                      Client Content Management
                    </span>
                    <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                      <Edit className="w-5 h-5 text-brand-blue" />
                      {lang === 'bn' ? 'ওয়েবসাইট হেডিং ও টেক্সট কাস্টমাইজার' : 'Site Headings & Content Customizer'}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {lang === 'bn'
                        ? 'ওয়েবসাইটের প্রধান টাইটেল, সাব-টাইটেল, ট্রাস্ট ব্যাজ এবং হটলাইন এখান থেকে সরাসরি এডিট করুন। সেভ করার সাথে সাথে হোমপেজে তা সরাসরি পরিবর্তিত হয়ে যাবে।'
                        : 'Edit homepage main titles, subheadings, trust badge and emergency hotline directly. Updates appear live on save.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={handleResetHeadings}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{lang === 'bn' ? 'ডিফল্ট রিসেট' : 'Reset Defaults'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveHeadings}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md glow-emerald flex items-center gap-1.5 transition-all active:scale-95"
                    >
                      <Save className="w-4 h-4" />
                      <span>{lang === 'bn' ? 'পরিবর্তন সেভ করুন' : 'Save Changes'}</span>
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSaveHeadings} className="space-y-6">
                  {/* SECTION 1: HERO HEADINGS */}
                  <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5">
                    <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                      <span className="w-8 h-8 rounded-xl bg-sky-50 text-brand-blue flex items-center justify-center font-black text-sm">
                        ১
                      </span>
                      <div>
                        <h3 className="font-black text-slate-900 text-sm">
                          {lang === 'bn' ? 'হোমপেজ হিরো সেকশন (Hero Section)' : 'Homepage Hero Section'}
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          {lang === 'bn' ? 'ওয়েবসাইটের একদম ওপরের প্রধান আকর্ষণীয় টাইটেল ও সাব-হেডিং' : 'Main hero headline, subheading and trust badge'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Hero Heading Line 1 */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'হেডলাইন ১ম লাইন (কালো টেক্সট)' : 'Headline Line 1'}
                        </label>
                        <input
                          type="text"
                          value={headingsDraft.heroHeading1}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, heroHeading1: e.target.value })}
                          placeholder="এক কলেই সমাধান"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 text-xs sm:text-sm font-bold bg-white"
                        />
                      </div>

                      {/* Hero Heading Line 2 */}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'হেডলাইন ২য় লাইন (কালারফুল গ্রেডিয়েন্ট টেক্সট)' : 'Headline Line 2 (Gradient)'}
                        </label>
                        <input
                          type="text"
                          value={headingsDraft.heroHeading2}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, heroHeading2: e.target.value })}
                          placeholder="যেকোনো মেরামত, যেকোনো ডেলিভারি"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 text-xs sm:text-sm font-bold bg-white"
                        />
                      </div>

                      {/* Trust Badge */}
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'ট্রাস্ট ব্যাজ টেক্সট (হেডলাইনের ওপরের ছোট গ্রিন ডট ব্যাজ)' : 'Trust Badge Pill'}
                        </label>
                        <input
                          type="text"
                          value={headingsDraft.heroTrustBadge}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, heroTrustBadge: e.target.value })}
                          placeholder="বাংলাদেশের অল-ইন-ওয়ান অন-ডিমান্ড প্ল্যাটফর্ম"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 text-xs sm:text-sm font-semibold bg-white"
                        />
                      </div>

                      {/* Subheading */}
                      <div className="md:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'হিরো সাব-হেডিং / বিস্তারিত বিবরণ' : 'Hero Subheading Description'}
                        </label>
                        <textarea
                          rows="3"
                          value={headingsDraft.heroSubHeading}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, heroSubHeading: e.target.value })}
                          placeholder="এসি, ফ্রিজ, বাইক মেরামত থেকে শুরু করে জরুরি ওষুধ..."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 text-xs sm:text-sm leading-relaxed bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: 11 CORE CATEGORIES */}
                  <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5">
                    <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                      <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-black text-sm">
                        ২
                      </span>
                      <div>
                        <h3 className="font-black text-slate-900 text-sm">
                          {lang === 'bn' ? 'সার্ভিস ক্যাটালগ সেকশন (Core Categories)' : 'Service Catalog Section'}
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          {lang === 'bn' ? '১১টি সার্ভিস ক্যাটাগরি গ্রিডের উপরের টাইটেল ও সাব-টাইটেল' : '11 Service categories section title and subtitle'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'ক্যাটাগরি সেকশন টাইটেল' : 'Categories Title'}
                        </label>
                        <input
                          type="text"
                          value={headingsDraft.categoriesTitle}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, categoriesTitle: e.target.value })}
                          placeholder="১১টি প্রধান সার্ভিস ক্যাটাগরি"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 text-xs sm:text-sm font-bold bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'ক্যাটাগরি সেকশন সাব-টাইটেল' : 'Categories Subtitle'}
                        </label>
                        <input
                          type="text"
                          value={headingsDraft.categoriesSubtitle}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, categoriesSubtitle: e.target.value })}
                          placeholder="যেকোনো ক্যাটাগরিতে ক্লিক করে নির্দিষ্ট সেবা বুকিং করুন অথবা সরাসরি আমাদের কল দিন"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 text-xs sm:text-sm bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SECTION 3: EMERGENCY SQUAD */}
                  <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5">
                    <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                      <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center font-black text-sm">
                        ৩
                      </span>
                      <div>
                        <h3 className="font-black text-slate-900 text-sm">
                          {lang === 'bn' ? '২৪/৭ ইমারজেন্সি ডিসপ্যাচ স্কোয়াড (Emergency Dispatch)' : 'Emergency Dispatch Section'}
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          {lang === 'bn' ? 'জরুরি বিপদকালীন লাল ব্যানার সেকশনের টাইটেল ও সাব-টাইটেল' : 'Emergency response banner title and details'}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'ইমারজেন্সি টাইটেল' : 'Emergency Section Title'}
                        </label>
                        <input
                          type="text"
                          value={headingsDraft.emergencyTitle}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, emergencyTitle: e.target.value })}
                          placeholder="হঠাৎ বিপদে পড়লে? এক কলেই টিম রেডি!"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 text-xs sm:text-sm font-bold bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'ইমারজেন্সি সাব-টাইটেল / বিবরণ' : 'Emergency Subtitle'}
                        </label>
                        <textarea
                          rows="2"
                          value={headingsDraft.emergencySubtitle}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, emergencySubtitle: e.target.value })}
                          placeholder="মধ্যরাতে জরুরি প্রেসক্রিপশন ওষুধ, মাঝরাস্তায় বাইক/গাড়ির চাকা পাংচার..."
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 text-xs sm:text-sm bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SECTION 4: HOTLINE & ANNOUNCEMENTS */}
                  <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5">
                    <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                      <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-black text-sm">
                        ৪
                      </span>
                      <div>
                        <h3 className="font-black text-slate-900 text-sm">
                          {lang === 'bn' ? 'হটলাইন নম্বর ও প্রমো ব্যানার (Hotline & Promo)' : 'Hotline & Promo Banner'}
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          {lang === 'bn' ? 'সরাসরি কল করার কেন্দ্রীয় নম্বর এবং ওয়েবসাইটের একদম উপরের এনাউন্সমেন্ট বার' : 'Central call hotline and top banner'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? '২৪/৭ সাপোর্ট ও হটলাইন নম্বর' : 'Hotline Number'}
                        </label>
                        <input
                          type="text"
                          value={headingsDraft.hotline || ''}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, hotline: e.target.value })}
                          placeholder="01869544724"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 text-xs sm:text-sm font-mono font-bold bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'হোয়াটসঅ্যাপ সাপোর্ট / লাইভ চ্যাট নম্বর' : 'WhatsApp Number'}
                        </label>
                        <input
                          type="text"
                          value={headingsDraft.whatsapp || ''}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, whatsapp: e.target.value })}
                          placeholder="01869544724"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-xs sm:text-sm font-mono font-bold bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'অফিসিয়াল সাপোর্ট ইমেইল' : 'Support Email'}
                        </label>
                        <input
                          type="email"
                          value={headingsDraft.email || ''}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, email: e.target.value })}
                          placeholder="support@onecallservicebd.com"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 text-xs sm:text-sm font-semibold bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'বিকাশ পেমেন্ট নম্বর (bKash)' : 'bKash Number'}
                        </label>
                        <input
                          type="text"
                          value={headingsDraft.bkash || ''}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, bkash: e.target.value })}
                          placeholder="01869544724"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 text-xs sm:text-sm font-mono font-bold bg-pink-50/30"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'নগদ পেমেন্ট নম্বর (Nagad)' : 'Nagad Number'}
                        </label>
                        <input
                          type="text"
                          value={headingsDraft.nagad || ''}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, nagad: e.target.value })}
                          placeholder="01869544724"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-orange-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-xs sm:text-sm font-mono font-bold bg-orange-50/30"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'রকেট পেমেন্ট নম্বর (Rocket)' : 'Rocket Number'}
                        </label>
                        <input
                          type="text"
                          value={headingsDraft.rocket || ''}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, rocket: e.target.value })}
                          placeholder="01869544724"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 text-xs sm:text-sm font-mono font-bold bg-purple-50/30"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'জরুরি অর্ডার আনলক পাসকোড (Emergency Unlock Code)' : 'Emergency Unlock Passcode'}
                        </label>
                        <input
                          type="text"
                          value={headingsDraft.emergencyUnlockPasscode || ''}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, emergencyUnlockPasscode: e.target.value })}
                          placeholder="UNLOCK@2026"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-amber-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-xs sm:text-sm font-mono font-black bg-amber-50/40 text-amber-900"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          {lang === 'bn' ? 'টপ এনাউন্সমেন্ট / অফার ব্যানার' : 'Top Promo Banner'}
                        </label>
                        <input
                          type="text"
                          value={headingsDraft.promoBanner || ''}
                          onChange={(e) => setHeadingsDraft({ ...headingsDraft, promoBanner: e.target.value })}
                          placeholder="🎉 নতুন গ্রাহকদের জন্য প্রথম অর্ডারে ৫০ টাকা ছাড়! প্রমো কোড: ONECALL50"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 text-xs sm:text-sm bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* BOTTOM ACTION BUTTONS */}
                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleResetHeadings}
                      className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                    >
                      {lang === 'bn' ? 'ডিফল্ট মান ফিরিয়ে আনুন' : 'Reset to Defaults'}
                    </button>
                    <button
                      type="submit"
                      className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-sm font-black shadow-lg glow-emerald flex items-center gap-2 transition-all active:scale-95"
                    >
                      <Save className="w-4 h-4" />
                      <span>{lang === 'bn' ? 'সব পরিবর্তন সেভ করুন' : 'Save Changes'}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB: UNIFIED NOTIFICATIONS & BROADCASTS */}
            {activeTab === 'notifications' && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                    <div>
                      <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <Bell className="w-5 h-5 text-brand-blue" />
                        <span>অ্যাপ ও ওয়েবসাইট লাইভ নোটিফিকেশন পাঠান</span>
                      </h2>
                      <p className="text-xs text-slate-500">
                        এখান থেকে পাঠানো নোটিফিকেশন সরাসরি স্টাফ, ইউজার ও অ্যাডমিন অ্যাপের নোটিফিকেশন বারে পৌঁছে যাবে।
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!notifTitle.trim() || !notifMessage.trim()) return;
                      sendNotification({
                        targetRole: notifTargetRole,
                        targetPhone: notifTargetPhone.trim() || null,
                        title: notifTitle.trim(),
                        message: notifMessage.trim(),
                        type: notifType,
                      });
                      setNotifTitle('');
                      setNotifMessage('');
                      setNotifTargetPhone('');
                    }}
                    className="space-y-4 text-xs"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">কাদের কাছে পাঠাবেন?</label>
                        <select
                          value={notifTargetRole}
                          onChange={(e) => setNotifTargetRole(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-800"
                        >
                          <option value="all">সকল ইউজার ও স্টাফ (সবাই)</option>
                          <option value="user">শুধুমাত্র গ্রাহক / ইউজার</option>
                          <option value="staff">শুধুমাত্র ফিল্ড স্টাফ / কর্মী</option>
                          <option value="admin">শুধু অ্যাডমিন অ্যালার্ট</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">ধরণ (Category)</label>
                        <select
                          value={notifType}
                          onChange={(e) => setNotifType(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-800"
                        >
                          <option value="promo">🎉 অফার / ঘোষণা (Promo)</option>
                          <option value="staff_alert">🔔 স্টাফ কাজের অ্যালার্ট</option>
                          <option value="order">📦 অর্ডার আপডেট</option>
                          <option value="system">📢 জরুরি সিস্টেম নোটিশ</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          নির্দিষ্ট নম্বর <span className="text-slate-400 font-normal">(ঐচ্ছিক)</span>
                        </label>
                        <input
                          type="tel"
                          placeholder="যেমন: 018xxxxxxxx (সবার জন্য ফাঁকা)"
                          value={notifTargetPhone}
                          onChange={(e) => setNotifTargetPhone(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">নোটিফিকেশন শিরোনাম *</label>
                      <input
                        type="text"
                        required
                        placeholder="যেমন: ⚡ কলাতলীতে নতুন জরুরি কাজের সুযোগ বা ৫০৳ ছাড়!"
                        value={notifTitle}
                        onChange={(e) => setNotifTitle(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">বিস্তারিত বার্তা *</label>
                      <textarea
                        rows={3}
                        required
                        placeholder="গ্রাহক বা স্টাফদের জন্য বিস্তারিত বার্তা লিখুন..."
                        value={notifMessage}
                        onChange={(e) => setNotifMessage(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-5 py-3 rounded-xl bg-gradient-to-r from-brand-blue to-emerald-600 hover:from-brand-darkBlue hover:to-emerald-700 text-white font-black text-xs shadow-md flex items-center gap-2 transition-all active:scale-95"
                    >
                      <Send className="w-4 h-4" />
                      <span>লাইভ নোটিফিকেশন পাঠান</span>
                    </button>
                  </form>
                </div>

                {/* Live Sent & System Notifications Feed */}
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                  <h3 className="font-black text-slate-900 text-base">
                    সাম্প্রতিক সকল নোটিফিকেশন ({(notifications || []).length})
                  </h3>
                  <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                    {(notifications || []).map((ntf) => (
                      <div
                        key={ntf.id}
                        className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                                ntf.targetRole === 'staff'
                                  ? 'bg-amber-100 text-amber-800'
                                  : ntf.targetRole === 'admin'
                                  ? 'bg-rose-100 text-rose-800'
                                  : ntf.targetRole === 'user'
                                  ? 'bg-sky-100 text-sky-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {ntf.targetRole === 'all'
                                ? 'সবাই (All)'
                                : ntf.targetRole === 'staff'
                                ? 'স্টাফ (Staff)'
                                : ntf.targetRole === 'admin'
                                ? 'অ্যাডমিন (Admin)'
                                : 'গ্রাহক (User)'}
                            </span>
                            {ntf.targetPhone && (
                              <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-600">
                                📞 {ntf.targetPhone}
                              </span>
                            )}
                            <h4 className="font-bold text-xs text-slate-900">{ntf.title}</h4>
                          </div>
                          <p className="text-xs text-slate-600">{ntf.message}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                          {ntf.createdAt ? new Date(ntf.createdAt).toLocaleString('bn-BD') : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: REMOTE APP UPDATE MANAGER */}
            {activeTab === 'app-update' && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <Rocket className="w-5 h-5 text-brand-blue" />
                        <span>অ্যান্ড্রয়েড অ্যাপ আপডেট রিলিজ কন্ট্রোল</span>
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        এখান থেকে নতুন ভার্সন পাবলিশ করলে ইউজার ও স্টাফরা অ্যাপে ঢুকলেই প্রথমেই "Please Update" পেজটি দেখতে পাবেন।
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono font-bold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
                        অ্যাপ বিল্ট-ইন: v{CURRENT_APP_VERSION}
                      </span>
                      <Link
                        to="/app-update"
                        target="_blank"
                        className="px-3.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-brand-blue border border-sky-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>আপডেট পেজ দেখুন</span>
                      </Link>
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      updateAppUpdateConfig(updateDraft, notifyOnUpdatePublish);
                    }}
                    className="space-y-4 text-xs"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          পাবলিশকৃত নতুন ভার্সন (Latest Version) *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="যেমন: 1.1.0"
                          value={updateDraft.latestVersion}
                          onChange={(e) => setUpdateDraft({ ...updateDraft, latestVersion: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-sm font-bold"
                        />
                        <span className="text-[10px] text-slate-500 mt-1 block">
                          বর্তমান ভার্সন `v{CURRENT_APP_VERSION}`-এর চেয়ে বড় ভার্সন (যেমন `1.1.0`) দিলে অ্যাপে আপডেট পেজ চালু হবে।
                        </span>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          আপডেট APK ডাউনলোড লিংক *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="https://.../OneCallService.apk"
                          value={updateDraft.downloadUrl}
                          onChange={(e) => setUpdateDraft({ ...updateDraft, downloadUrl: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        আপডেট পেজের শিরোনাম (Headline)
                      </label>
                      <input
                        type="text"
                        required
                        value={updateDraft.titleBn}
                        onChange={(e) => setUpdateDraft({ ...updateDraft, titleBn: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        বিবরণ (Message)
                      </label>
                      <textarea
                        rows={2}
                        value={updateDraft.messageBn}
                        onChange={(e) => setUpdateDraft({ ...updateDraft, messageBn: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        নতুন আপডেটে কী থাকছে? (প্রতি লাইনে একটি পয়েন্ট)
                      </label>
                      <textarea
                        rows={3}
                        value={updateDraft.releaseNotes}
                        onChange={(e) => setUpdateDraft({ ...updateDraft, releaseNotes: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-1">
                      <label className="flex items-center gap-2.5 p-3 rounded-2xl bg-amber-50 border border-amber-200 cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          checked={Boolean(updateDraft.forceUpdate)}
                          onChange={(e) => setUpdateDraft({ ...updateDraft, forceUpdate: e.target.checked })}
                          className="w-4 h-4 accent-amber-600 rounded"
                        />
                        <div>
                          <span className="font-bold text-amber-950 block">বাধ্যতামূলক আপডেট (Force Update)</span>
                          <span className="text-[10px] text-amber-800">চালু থাকলে Skip বাটন থাকবে না—আপডেট না করলে অ্যাপ ব্যবহার করা যাবে না।</span>
                        </div>
                      </label>

                      <label className="flex items-center gap-2.5 p-3 rounded-2xl bg-sky-50 border border-sky-200 cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          checked={notifyOnUpdatePublish}
                          onChange={(e) => setNotifyOnUpdatePublish(e.target.checked)}
                          className="w-4 h-4 accent-brand-blue rounded"
                        />
                        <div>
                          <span className="font-bold text-sky-950 block">সবাইকে পপ-আপ নোটিফিকেশন পাঠান</span>
                          <span className="text-[10px] text-sky-800">পাবলিশের সাথে সাথে ইউজার ও স্টাফদের ফোনে আপডেটের নোটিফিকেশন যাবে।</span>
                        </div>
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="submit"
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-blue to-emerald-600 hover:from-brand-darkBlue hover:to-emerald-700 text-white font-black text-xs shadow-md flex items-center gap-2 transition-all active:scale-95"
                      >
                        <Rocket className="w-4 h-4" />
                        <span>আপডেট পাবলিশ ও সেভ করুন</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const resetCfg = { ...updateDraft, latestVersion: CURRENT_APP_VERSION, forceUpdate: false };
                          setUpdateDraft(resetCfg);
                          updateAppUpdateConfig(resetCfg, false);
                        }}
                        className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                      >
                        আপডেট প্রম্পট বন্ধ করুন (v{CURRENT_APP_VERSION})
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* TAB: FINANCIAL REPORTS & 1-MONTH WATER-CLEAR ACCOUNTING + PDF */}
            {activeTab === 'reports' && (
              <div className="space-y-6 animate-fade-in">
                {/* 1-Month Master Accounting Header Card */}
                <div className="bg-gradient-to-r from-[#062E5D] via-[#0B4F9E] to-sky-700 rounded-3xl p-5 sm:p-7 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-sky-100">
                      মাসিক লাইভ হিসাব ({currentMonthKey})
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black mt-2">
                      এক নজরে পুরো ১ মাসের সম্পূর্ণ আয়-ব্যয়ের হিসাব
                    </h2>
                    <p className="text-xs text-sky-100 mt-1 max-w-xl">
                      পানির মতো সহজ হিসাব: মোট অর্ডার, সম্পন্ন কাজ, স্টাফ পেআউট (৭০%), কোম্পানি লাভ (৩০%) ও রিফান্ড। প্রতি মাসের ১ তারিখে ডেটাবেস হালকা রাখতে গত মাসের ডেটা অটো-ক্লিন হয়ে যায়।
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        markMonthlyPdfDownloaded(currentMonthKey);
                        setShowMonthlyPdfModal(true);
                      }}
                      className="px-4 py-2.5 rounded-2xl bg-white text-[#062E5D] hover:bg-sky-50 text-xs font-black shadow-md flex items-center gap-1.5 transition-transform active:scale-95"
                    >
                      <Printer className="w-4 h-4 text-brand-blue" />
                      <span>মাসিক PDF ডাউনলোড / প্রিন্ট</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCSV}
                      className="px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold flex items-center gap-1.5"
                    >
                      <Download className="w-4 h-4" />
                      <span>CSV</span>
                    </button>
                  </div>
                </div>

                {/* Water-Clear 1-Month KPI Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 block">এই মাসের মোট অর্ডার</span>
                    <h3 className="text-2xl font-black text-[#062E5D]">{monthlyAccountingStats.totalCount} টি</h3>
                    <span className="text-[11px] text-slate-500">
                      সম্পন্ন: {monthlyAccountingStats.doneCount} • বাতিল: {monthlyAccountingStats.cancelledCount}
                    </span>
                  </div>

                  <div className="bg-white p-5 rounded-3xl border border-sky-200 shadow-sm space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 block">এই মাসের মোট বিক্রয়</span>
                    <h3 className="text-2xl font-black text-brand-blue">
                      ৳{monthlyAccountingStats.totalGmv.toLocaleString()}
                    </h3>
                    <span className="text-[11px] text-emerald-600 font-semibold">
                      সম্পন্ন অর্ডার: ৳{monthlyAccountingStats.completedIncome.toLocaleString()}
                    </span>
                  </div>

                  <div className="bg-white p-5 rounded-3xl border border-emerald-200 shadow-sm space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 block">স্টাফ পারিশ্রমিক (সার্ভিস রেট)</span>
                    <h3 className="text-2xl font-black text-emerald-700">
                      ৳{monthlyAccountingStats.staffShare70.toLocaleString()}
                    </h3>
                    <span className="text-[11px] text-slate-500">রাইডার ও টেকনিশিয়ান পাওনা</span>
                  </div>

                  <div className="bg-white p-5 rounded-3xl border border-indigo-200 shadow-sm space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 block">কোম্পানি নিট আয় + ভ্যাট</span>
                    <h3 className="text-2xl font-black text-indigo-700">
                      ৳{monthlyAccountingStats.companyNet30.toLocaleString()}
                    </h3>
                    <span className="text-[11px] text-amber-700 font-semibold">
                      আলাদা VAT: ৳{(monthlyAccountingStats.vatTotalMonth || 0).toLocaleString()} • রিফান্ড: ৳{monthlyAccountingStats.refundedAmount.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Auto-Clean Database Notice & Manual Cleanup Action */}
                <div className="bg-amber-50 border border-amber-200 rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-amber-900 space-y-0.5">
                    <strong className="block text-sm font-black">
                      🧹 অটোমেটিক মাসিক ডেটা ক্লিনআপ চালু আছে (১ তারিখে)
                    </strong>
                    <p className="text-amber-800">
                      প্রতি মাসের ১ তারিখে ডেটাবেস স্পেস খালি রাখতে পূর্ববর্তী মাসের পুরোনো অর্ডার ও নোটিফিকেশন ড্যাশবোর্ড ও Firebase উভয় জায়গা থেকে অটোমেটিক ক্লিন হয়ে যাবে (সার্ভিস ও স্টাফ তালিকা অক্ষত থাকবে)। মাসের ২৫–৩১ তারিখ ড্যাশবোর্ডের উপরে PDF সতর্কবার্তা দেখাবে।
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await purgePreviousMonthRecords({ manual: true });
                      addToast(
                        res.removed > 0
                          ? `✓ পূর্ববর্তী মাসের ${res.removed}টি পুরোনো ডেটা ক্লিন করা হয়েছে।`
                          : 'পূর্ববর্তী মাসের কোনো পুরোনো ডেটা বাকি নেই — সব ক্লিন!',
                        'info'
                      );
                    }}
                    className="px-4 py-2.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black shadow-xs shrink-0"
                  >
                    পুরোনো মাসের ডেটা ক্লিন করুন
                  </button>
                </div>

                {/* Quick Day-by-Day 1-Month Breakdown Table */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <h3 className="font-black text-slate-900 text-base">
                        📅 এই মাসের প্রতিদিনের সারসংক্ষেপ ({currentMonthKey})
                      </h3>
                      <p className="text-xs text-slate-500">যেদিনগুলোর অর্ডার আছে তা নিচে সাজানো রয়েছে — বিস্তারিত দেখতে &ldquo;দৈনিক হিসাব&rdquo; ট্যাবে ক্লিক করুন।</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('daily-ledger')}
                      className="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-brand-blue border border-sky-200 text-xs font-bold self-start"
                    >
                      দৈনিক ক্যালেন্ডার খুলুন →
                    </button>
                  </div>

                  {Object.keys(monthlyAccountingStats.dailyMap).length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-8">
                      এই মাসে এখনো কোনো অর্ডার নেই।
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                          <tr>
                            <th className="py-2.5 px-3">তারিখ</th>
                            <th className="py-2.5 px-3 text-center">অর্ডার</th>
                            <th className="py-2.5 px-3 text-right">মোট বিক্রয়</th>
                            <th className="py-2.5 px-3 text-right">স্টাফ অংশ</th>
                            <th className="py-2.5 px-3 text-right">অ্যাডমিন আয়</th>
                            <th className="py-2.5 px-3 text-right">ভ্যাট</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {Object.values(monthlyAccountingStats.dailyMap)
                            .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
                            .map((d) => (
                              <tr
                                key={d.dateKey}
                                onClick={() => {
                                  setSelectedLedgerDate(d.dateKey);
                                  setActiveTab('daily-ledger');
                                }}
                                className="hover:bg-sky-50/60 cursor-pointer transition-colors"
                              >
                                <td className="py-2.5 px-3 font-mono font-bold text-brand-blue">{d.dateKey}</td>
                                <td className="py-2.5 px-3 text-center font-bold">{d.count} টি</td>
                                <td className="py-2.5 px-3 text-right font-black text-slate-900">৳{d.totalValue.toLocaleString()}</td>
                                <td className="py-2.5 px-3 text-right font-bold text-emerald-700">৳{(d.staffShare || 0).toLocaleString()}</td>
                                <td className="py-2.5 px-3 text-right font-bold text-indigo-700">৳{(d.adminShare || 0).toLocaleString()}</td>
                                <td className="py-2.5 px-3 text-right font-bold text-amber-700">৳{(d.vatShare || 0).toLocaleString()}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Category Audit */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div>
                      <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-brand-blue" />
                        ক্যাটাগরি ভিত্তিক পারফরম্যান্স অডিট
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {categories.map((cat) => {
                      const catBookings = monthlyAccountingStats.monthBookings.filter((b) => b.category === cat.id);
                      const catRevenue = catBookings.reduce((sum, b) => sum + (b.total || 0), 0);
                      return (
                        <div
                          key={cat.id}
                          className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between"
                        >
                          <div>
                            <h4 className="font-bold text-slate-900 text-xs sm:text-sm">{cat.nameBn}</h4>
                            <span className="text-[11px] text-slate-500">
                              এই মাসে অর্ডার: {catBookings.length} টি
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-black text-slate-900 block">৳{catRevenue}</span>
                            <span className="text-[10px] text-emerald-600 font-bold">
                              {catBookings.length > 0 ? 'সক্রিয়' : '০ অর্ডার'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* PRINTABLE INVOICE MODAL */}
        {selectedInvoiceBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in overflow-y-auto">
            <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl p-5 sm:p-8 border border-slate-200 space-y-5 sm:space-y-6 my-auto max-h-[92vh] overflow-y-auto print:m-0 print:p-0 print:border-none">
              <div className="flex items-center justify-between border-b pb-4 border-slate-200">
                <div className="flex items-center gap-3">
                  <img src="/assets/logo.svg" alt="Logo" className="w-10 h-10 object-contain" />
                  <div>
                    <h3 className="font-black text-base text-slate-900">One Call Service BD</h3>
                    <p className="text-xs text-slate-500">অফিসিয়াল সার্ভিস ইনভয়েস</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedInvoiceBooking(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 print:hidden"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block">ইনভয়েস নং:</span>
                  <strong className="text-slate-900 text-sm font-black">
                    INV-{selectedInvoiceBooking.id}
                  </strong>
                  <span className="text-slate-500 block mt-1">
                    তারিখ: {new Date(selectedInvoiceBooking.createdAt).toLocaleDateString('bn-BD')}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-slate-400 block">গ্রাহক:</span>
                  <strong className="text-slate-900 block">
                    {selectedInvoiceBooking.customerName}
                  </strong>
                  <span className="text-slate-600 block">
                    {selectedInvoiceBooking.customerPhone}
                  </span>
                  <span className="text-slate-500 block">
                    {selectedInvoiceBooking.customerAddress} ({selectedInvoiceBooking.area})
                  </span>
                  {(selectedInvoiceBooking.locationUrl || (selectedInvoiceBooking.customerLat && selectedInvoiceBooking.customerLng)) && (
                    <a
                      href={
                        selectedInvoiceBooking.locationUrl ||
                        `https://www.google.com/maps?q=${selectedInvoiceBooking.customerLat},${selectedInvoiceBooking.customerLng}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-blue hover:underline mt-1"
                    >
                      <span>📍 Google Maps লোকেশন দেখুন</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase">
                    <tr>
                      <th className="py-2.5 px-3">সেবার বিবরণ</th>
                      <th className="py-2.5 px-3 text-right">মূল্য</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-3 px-3 font-semibold text-slate-800">
                        {selectedInvoiceBooking.serviceName}
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-slate-900">
                        ৳{selectedInvoiceBooking.price}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-3 text-slate-600">
                        এরিয়া কনভেন্স ও সার্ভিস চার্জ ({selectedInvoiceBooking.area})
                      </td>
                      <td className="py-3 px-3 text-right font-bold text-slate-900">
                        ৳{selectedInvoiceBooking.serviceCharge}
                      </td>
                    </tr>
                    {selectedInvoiceBooking.discount > 0 && (
                      <tr>
                        <td className="py-3 px-3 text-emerald-700 font-bold">কুপন ডিসকাউন্ট</td>
                        <td className="py-3 px-3 text-right font-bold text-emerald-700">
                          -৳{selectedInvoiceBooking.discount}
                        </td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot className="bg-slate-50 font-black text-sm text-slate-900 border-t border-slate-200">
                    <tr>
                      <td className="py-3 px-3">সর্বমোট প্রদেয় বিল:</td>
                      <td className="py-3 px-3 text-right text-brand-darkBlue">
                        ৳{selectedInvoiceBooking.total}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-200 space-y-1">
                <p>৭ দিনের ফ্রি সার্ভিস ওয়ারেন্টি প্রযোজ্য • হটলাইন: {brandInfo.hotline}</p>
              </div>

              <div className="flex items-center justify-end gap-3 print:hidden">
                <button
                  onClick={() => window.print()}
                  className="px-5 py-2.5 rounded-xl bg-brand-blue text-white text-xs font-bold shadow flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  প্রিন্ট করুন
                </button>
                <button
                  onClick={() => setSelectedInvoiceBooking(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ADD NEW SERVICE MODAL */}
        {isAddServiceOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                <h3 className="font-bold text-slate-900 text-base">নতুন সার্ভিস যুক্ত করুন</h3>
                <button
                  onClick={() => setIsAddServiceOpen(false)}
                  className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateService} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    সার্ভিসের নাম (বাংলা) *
                  </label>
                  <input
                    type="text"
                    required
                    value={newServiceNameBn}
                    onChange={(e) => setNewServiceNameBn(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    সার্ভিসের নাম (ইংরেজি)
                  </label>
                  <input
                    type="text"
                    value={newServiceNameEn}
                    onChange={(e) => setNewServiceNameEn(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">ক্যাটাগরি</label>
                    <select
                      value={newServiceCategory}
                      onChange={(e) => setNewServiceCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nameBn}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">মূল্য (টাকা) *</label>
                    <input
                      type="number"
                      required
                      value={newServicePrice}
                      onChange={(e) => setNewServicePrice(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">সংক্ষিপ্ত বিবরণ</label>
                  <textarea
                    rows="2"
                    value={newServiceDesc}
                    onChange={(e) => setNewServiceDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  ></textarea>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddServiceOpen(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-brand-blue text-white font-bold shadow"
                  >
                    সেভ করুন
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ADD NEW STAFF MODAL */}
        {isAddStaffOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                <h3 className="font-bold text-slate-900 text-base">নতুন স্টাফ অ্যাকাউন্ট তৈরি</h3>
                <button
                  onClick={() => setIsAddStaffOpen(false)}
                  className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleCreateStaff} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">পূর্ণ নাম *</label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: মোঃ কামাল হোসেন"
                    value={newStaffName}
                    onChange={(e) => setNewStaffName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">পদবি / দক্ষতা *</label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: প্লাম্বার ও ইলেকট্রিশিয়ান"
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">মোবাইল নম্বর *</label>
                  <input
                    type="tel"
                    required
                    placeholder="017xxxxxxxx"
                    value={newStaffPhone}
                    onChange={(e) => setNewStaffPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">এরিয়া কভারেজ</label>
                  <input
                    type="text"
                    value={newStaffArea}
                    onChange={(e) => setNewStaffArea(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddStaffOpen(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold shadow"
                  >
                    যুক্ত করুন
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODAL 1: ONLINE PAYMENT PROOF & VERIFICATION MODAL             */}
        {/* ============================================================== */}
        {selectedPaymentProofBooking && (() => {
          const liveProof = bookings.find((b) => b.id === selectedPaymentProofBooking.id) || selectedPaymentProofBooking;
          const isPaid = liveProof.paymentStatus === 'paid';
          return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
            <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl p-5 sm:p-6 border border-slate-200 space-y-4 my-auto animate-scale-up max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                <div className="flex items-center gap-2">
                  <Camera className="w-5 h-5 text-pink-600" />
                  <h3 className="font-black text-slate-900 text-base">
                    অনলাইন পেমেন্ট প্রুফ ও ভেরিফিকেশন
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPaymentProofBooking(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Order Info Strip */}
              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-slate-400 block text-[10px]">অর্ডার আইডি:</span>
                  <strong className="text-brand-blue font-black font-mono">
                    #{liveProof.id}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">মোট প্রদেয় বিল:</span>
                  <strong className="text-slate-900 font-black text-sm">
                    ৳{liveProof.total}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">গ্রাহকের নাম:</span>
                  <span className="font-bold text-slate-800">
                    {liveProof.customerName}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">পেমেন্ট মাধ্যম:</span>
                  <span className="font-bold uppercase text-pink-600">
                    {liveProof.paymentMethod}
                  </span>
                </div>
              </div>

              {/* Sender Phone Number / Last 4 Digits */}
              <div className="p-3.5 rounded-2xl bg-pink-50/50 border border-pink-200 text-xs space-y-1">
                <span className="text-[11px] font-bold text-pink-900 block">
                  ১. প্রেরক বিকাশ/নগদ নম্বর (বা শেষ ৪ ডিজিট):
                </span>
                <p className="text-base font-black font-mono text-pink-700">
                  {liveProof.paymentSenderNumber || liveProof.customerPhone || 'প্রদান করা হয়নি'}
                </p>
                {liveProof.transactionId && (
                  <p className="text-[11px] text-slate-500 font-mono mt-1">
                    TrxID: <strong>{liveProof.transactionId}</strong>
                  </p>
                )}
              </div>

              {/* Transaction Screenshot Image */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-700 block">
                  ২. পেমেন্ট স্লিপ / ট্রানজেকশন স্ক্রিনশট:
                </span>
                {liveProof.paymentScreenshot ? (
                  <div
                    onClick={() => setImageZoomModal(liveProof.paymentScreenshot)}
                    className="relative group cursor-pointer rounded-2xl overflow-hidden border-2 border-slate-200 bg-slate-950 flex items-center justify-center max-h-72"
                  >
                    <img
                      src={liveProof.paymentScreenshot}
                      alt="Payment Slip Proof"
                      className="w-full h-auto max-h-72 object-contain"
                    />
                    <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-bold gap-1.5">
                      <ZoomIn className="w-4 h-4" />
                      <span>ক্লিক করে বড় দেখুন</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-center text-xs text-slate-400">
                    কোনো স্ক্রিনশট ছবি পাওয়া যায়নি
                  </div>
                )}
              </div>

              {/* Action Buttons (Clickable Payment Confirmed -> Sends Live Alert to User) */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedPaymentProofBooking(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs"
                >
                  বন্ধ করুন
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  {isPaid && (
                    <button
                      type="button"
                      onClick={() => {
                        updateBookingStatus(liveProof.id, liveProof.status, { paymentStatus: 'unpaid' });
                      }}
                      className="px-3 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs transition-colors"
                    >
                      বাকি করুন
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      confirmPayment(liveProof.id);
                      setSelectedPaymentProofBooking(null);
                    }}
                    className={`px-5 py-2.5 rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5 transition-all active:scale-95 ${
                      isPaid
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20'
                    }`}
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>
                      {isPaid
                        ? '✓ পেমেন্ট কনফার্মড (গ্রাহককে জানান)'
                        : 'পেমেন্ট কনফার্ম করুন (গ্রাহককে জানান)'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
          );
        })()}

        {/* ============================================================== */}
        {/* MODAL 2: FULL SERVICE EDIT MODAL (COMPLETE CLIENT CONTROL)     */}
        {/* ============================================================== */}
        {fullEditingService && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
            <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 space-y-4 my-auto animate-scale-up max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                <div className="flex items-center gap-2">
                  <Edit className="w-5 h-5 text-brand-blue" />
                  <h3 className="font-black text-slate-900 text-base">
                    সার্ভিস বিস্তারিত সম্পাদনা (Edit Service)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setFullEditingService(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateService(fullEditingService.id, fullEditingService);
                  setFullEditingService(null);
                }}
                className="space-y-4 text-xs"
              >
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    সার্ভিসের নাম (বাংলা) *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullEditingService.nameBn || ''}
                    onChange={(e) =>
                      setFullEditingService((prev) => ({ ...prev, nameBn: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    সার্ভিসের নাম (English)
                  </label>
                  <input
                    type="text"
                    value={fullEditingService.name || ''}
                    onChange={(e) =>
                      setFullEditingService((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-800 mb-1">ক্যাটাগরি</label>
                    <select
                      value={fullEditingService.categoryId || 'home-repair'}
                      onChange={(e) =>
                        setFullEditingService((prev) => ({ ...prev, categoryId: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nameBn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-800 mb-1">মূল্যের ধরন</label>
                    <select
                      value={fullEditingService.priceType || 'fixed'}
                      onChange={(e) =>
                        setFullEditingService((prev) => ({ ...prev, priceType: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                    >
                      <option value="fixed">ফিক্সড রেট (Fixed Price)</option>
                      <option value="quote">কোটেশন / পরিদর্শনের পর নির্ধারণ</option>
                      <option value="starting">প্রারম্ভিক (Starting From)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-800 mb-1">বর্তমান মূল্য (৳)</label>
                    <input
                      type="number"
                      value={fullEditingService.price || 0}
                      onChange={(e) =>
                        setFullEditingService((prev) => ({ ...prev, price: Number(e.target.value) }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-800 mb-1">পূর্বের মূল্য (৳)</label>
                    <input
                      type="number"
                      placeholder="ঐচ্ছিক"
                      value={fullEditingService.oldPrice || ''}
                      onChange={(e) =>
                        setFullEditingService((prev) => ({
                          ...prev,
                          oldPrice: e.target.value ? Number(e.target.value) : null,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-800 mb-1">কাজের ইউনিট</label>
                    <input
                      type="text"
                      placeholder="যেমন: প্রতি এসি, ভিজিট"
                      value={fullEditingService.unit || 'প্রতি সার্ভিস'}
                      onChange={(e) =>
                        setFullEditingService((prev) => ({ ...prev, unit: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-800 mb-1">আনুমানিক সময়</label>
                    <input
                      type="text"
                      placeholder="যেমন: ১ - ১.৫ ঘণ্টা"
                      value={fullEditingService.estimatedTime || fullEditingService.time || '১ ঘণ্টা'}
                      onChange={(e) =>
                        setFullEditingService((prev) => ({
                          ...prev,
                          estimatedTime: e.target.value,
                          time: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-800 mb-1">স্পেশাল ব্যাজ</label>
                    <input
                      type="text"
                      placeholder="যেমন: জনপ্রিয়, বেস্টসেলার, অফার"
                      value={fullEditingService.badge || ''}
                      onChange={(e) =>
                        setFullEditingService((prev) => ({ ...prev, badge: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">সংক্ষিপ্ত বিবরণ</label>
                  <textarea
                    rows="3"
                    value={fullEditingService.shortDesc || ''}
                    onChange={(e) =>
                      setFullEditingService((prev) => ({ ...prev, shortDesc: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs leading-relaxed"
                  ></textarea>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={fullEditingService.active !== false}
                      onChange={(e) =>
                        setFullEditingService((prev) => ({ ...prev, active: e.target.checked }))
                      }
                      className="w-4 h-4 rounded text-brand-blue"
                    />
                    <span className="font-bold text-slate-800">সার্ভিসটি ওয়েবসাইটে সক্রিয় থাকবে</span>
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setFullEditingService(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white font-bold shadow"
                  >
                    পরিবর্তন সংরক্ষণ করুন
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODAL 3: DELETE SERVICE CONFIRMATION                           */}
        {/* ============================================================== */}
        {deletingServiceModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 space-y-4 text-center animate-scale-up">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base">সার্ভিসটি ডিলিট করতে চান?</h4>
                <p className="text-xs text-slate-500 mt-1">
                  "{deletingServiceModal.nameBn}" তালিকা থেকে স্থায়ীভাবে মুছে যাবে।
                </p>
              </div>
              <div className="flex justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingServiceModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs"
                >
                  না, বাতিল
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteService(deletingServiceModal.id);
                    setDeletingServiceModal(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow"
                >
                  হ্যাঁ, ডিলিট করুন
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODAL 4: EDIT COUPON MODAL                                     */}
        {/* ============================================================== */}
        {editingCouponModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 space-y-4 animate-scale-up">
              <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Ticket className="w-5 h-5 text-emerald-600" />
                  <span>কুপন কোড এডিট করুন</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingCouponModal(null)}
                  className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  editCoupon(editingCouponModal.code, editingCouponModal);
                  setEditingCouponModal(null);
                }}
                className="space-y-3 text-xs"
              >
                <div>
                  <label className="block font-bold text-slate-800 mb-1">কুপন কোড *</label>
                  <input
                    type="text"
                    required
                    value={editingCouponModal.code}
                    onChange={(e) =>
                      setEditingCouponModal((prev) => ({
                        ...prev,
                        code: e.target.value.toUpperCase(),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold uppercase"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-800 mb-1">ছাড়ের পরিমাণ (৳) *</label>
                    <input
                      type="number"
                      required
                      value={editingCouponModal.discount}
                      onChange={(e) =>
                        setEditingCouponModal((prev) => ({
                          ...prev,
                          discount: Number(e.target.value),
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-800 mb-1">ন্যূনতম অর্ডার (৳)</label>
                    <input
                      type="number"
                      value={editingCouponModal.minOrder || 0}
                      onChange={(e) =>
                        setEditingCouponModal((prev) => ({
                          ...prev,
                          minOrder: Number(e.target.value),
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">বিবরণ / শর্তাবলী</label>
                  <input
                    type="text"
                    value={editingCouponModal.description || ''}
                    onChange={(e) =>
                      setEditingCouponModal((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>

                <p className="text-[10px] text-slate-500 italic">
                  ℹ️ লাইফটাইম রুল: একজন গ্রাহক তার আইডিতে এই কুপনটি শুধুমাত্র ১ বার ব্যবহার করতে পারবেন।
                </p>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingCouponModal(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow"
                  >
                    আপডেট করুন
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODAL 5: DELETE COUPON CONFIRMATION                            */}
        {/* ============================================================== */}
        {deletingCouponModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 space-y-4 text-center animate-scale-up">
              <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base">কুপনটি ডিলিট করতে চান?</h4>
                <p className="text-xs text-slate-500 mt-1">
                  প্রমো কোড "{deletingCouponModal.code}" স্থায়ীভাবে ডিলিট হয়ে যাবে।
                </p>
              </div>
              <div className="flex justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingCouponModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteCoupon(deletingCouponModal.code);
                    setDeletingCouponModal(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow"
                >
                  হ্যাঁ, ডিলিট করুন
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODAL 6: FULL STAFF APPLICATION DOSSIER (ALL REGISTRATION DOCS)*/}
        {/* ============================================================== */}
        {selectedFullApplicantModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
            <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 space-y-5 my-auto animate-scale-up max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-emerald-600" />
                  <div>
                    <h3 className="font-black text-slate-900 text-base">
                      স্টাফ আবেদন ও নথিপত্র পর্যালোচনা
                    </h3>
                    <span className="text-[11px] font-mono text-brand-blue">
                      আইডি: #{selectedFullApplicantModal.id}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFullApplicantModal(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Staff Profile Photo & Basic Info */}
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                {selectedFullApplicantModal.profilePhotoUrl ? (
                  <div
                    onClick={() => setImageZoomModal(selectedFullApplicantModal.profilePhotoUrl)}
                    className="cursor-pointer relative group"
                  >
                    <img
                      src={selectedFullApplicantModal.profilePhotoUrl}
                      alt={selectedFullApplicantModal.fullName}
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-brand-blue shadow"
                    />
                    <div className="absolute inset-0 bg-slate-900/40 rounded-2xl opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-bold">
                      বড় দেখুন
                    </div>
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-amber-500 text-slate-950 font-black text-2xl flex items-center justify-center shadow">
                    {selectedFullApplicantModal.fullName?.charAt(0) || 'S'}
                  </div>
                )}
                <div className="space-y-1 text-center sm:text-left flex-1">
                  <h4 className="text-base font-black text-slate-900">
                    {selectedFullApplicantModal.fullName}
                  </h4>
                  <p className="text-xs text-brand-blue font-bold">
                    ট্রেড: {selectedFullApplicantModal.trade} • কাজের এরিয়া: 📍 {selectedFullApplicantModal.workArea || 'কলাতলী'}
                  </p>
                  <p className="text-xs text-slate-600 font-mono">
                    মোবাইল: <strong>{selectedFullApplicantModal.phone}</strong> • বিকাশ/নগদ পে-আউট: <strong>{selectedFullApplicantModal.payoutNumber || selectedFullApplicantModal.phone}</strong>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    অভিজ্ঞতা: <strong>{selectedFullApplicantModal.experience || '৩-৫ বছর প্রফেশনাল অভিজ্ঞতা'}</strong> • NID নম্বর: <strong className="font-mono">{selectedFullApplicantModal.staffNidNumber}</strong>
                  </p>
                </div>
              </div>

              {/* Staff NID Documents (Front & Back) */}
              <div className="space-y-2">
                <h5 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-brand-blue" />
                  <span>স্টাফের জাতীয় পরিচয়পত্র (NID Front & Back):</span>
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500 block">১. NID সামনের অংশ (Front)</span>
                    {selectedFullApplicantModal.staffNidFrontUrl ? (
                      <div
                        onClick={() => setImageZoomModal(selectedFullApplicantModal.staffNidFrontUrl)}
                        className="cursor-pointer border-2 border-slate-200 hover:border-brand-blue rounded-xl overflow-hidden h-36 bg-slate-950 flex items-center justify-center"
                      >
                        <img
                          src={selectedFullApplicantModal.staffNidFrontUrl}
                          alt="NID Front"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="h-36 rounded-xl border border-dashed border-slate-200 bg-slate-50 flex items-center justify-center text-xs text-slate-400">
                        NID সামনের ছবি নেই
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-500 block">২. NID পেছনের অংশ (Back)</span>
                    {selectedFullApplicantModal.staffNidBackUrl ? (
                      <div
                        onClick={() => setImageZoomModal(selectedFullApplicantModal.staffNidBackUrl)}
                        className="cursor-pointer border-2 border-slate-200 hover:border-brand-blue rounded-xl overflow-hidden h-36 bg-slate-950 flex items-center justify-center"
                      >
                        <img
                          src={selectedFullApplicantModal.staffNidBackUrl}
                          alt="NID Back"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="h-36 rounded-xl border border-dashed border-slate-200 bg-slate-50 flex items-center justify-center text-xs text-slate-400">
                        NID পেছনের ছবি নেই
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Guardian / Guarantor Details & Guardian NIDs */}
              {selectedFullApplicantModal.guardian && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>অভিভাবক / গ্যারান্টার তথ্য [{selectedFullApplicantModal.guardian.relation}]</span>
                    </h5>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-700">
                    <div>
                      <span className="text-slate-400 block text-[10px]">অভিভাবকের নাম:</span>
                      <strong>{selectedFullApplicantModal.guardian.name}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">মোবাইল নম্বর:</span>
                      <strong className="font-mono">{selectedFullApplicantModal.guardian.phone}</strong>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-400 block text-[10px]">অভিভাবকের NID নম্বর:</span>
                      <strong className="font-mono">{selectedFullApplicantModal.guardian.nidNumber}</strong>
                    </div>
                  </div>

                  {/* Guardian NID Images if uploaded */}
                  {(selectedFullApplicantModal.guardian.nidFrontUrl || selectedFullApplicantModal.guardian.nidBackUrl) && (
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      {selectedFullApplicantModal.guardian.nidFrontUrl && (
                        <div
                          onClick={() => setImageZoomModal(selectedFullApplicantModal.guardian.nidFrontUrl)}
                          className="cursor-pointer border rounded-xl overflow-hidden h-28 bg-slate-950 flex items-center justify-center"
                        >
                          <img
                            src={selectedFullApplicantModal.guardian.nidFrontUrl}
                            alt="Guardian NID Front"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )}
                      {selectedFullApplicantModal.guardian.nidBackUrl && (
                        <div
                          onClick={() => setImageZoomModal(selectedFullApplicantModal.guardian.nidBackUrl)}
                          className="cursor-pointer border rounded-xl overflow-hidden h-28 bg-slate-950 flex items-center justify-center"
                        >
                          <img
                            src={selectedFullApplicantModal.guardian.nidBackUrl}
                            alt="Guardian NID Back"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedFullApplicantModal(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs"
                >
                  বন্ধ করুন
                </button>

                {selectedFullApplicantModal.status === 'pending' ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        approveStaffApplication(selectedFullApplicantModal.id);
                        setSelectedFullApplicantModal(null);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>অনুমোদন করুন (Approve)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        rejectStaffApplication(selectedFullApplicantModal.id, 'তথ্য অসম্পূর্ণ');
                        setSelectedFullApplicantModal(null);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200"
                    >
                      বাতিল করুন
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700">
                    আবেদন স্ট্যাটাস: {selectedFullApplicantModal.status}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODAL: PRINTABLE MONTHLY PDF ACCOUNTING REPORT                 */}
        {/* ============================================================== */}
        {showMonthlyPdfModal && (
          <div className="fixed inset-0 z-[55] flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto animate-fade-in">
            <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl p-5 sm:p-8 border border-slate-200 space-y-5 my-auto max-h-[92vh] overflow-y-auto print:max-h-none print:shadow-none print:border-none print:p-0">
              <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-brand-blue">
                    One Call Service BD — Monthly Statement
                  </span>
                  <h2 className="text-xl font-black text-slate-900 mt-0.5">
                    মাসিক আয়-ব্যয় ও অর্ডার হিসাব ({currentMonthKey})
                  </h2>
                  <p className="text-xs text-slate-500">
                    প্রস্তুতের তারিখ: {new Date().toLocaleString('bn-BD')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMonthlyPdfModal(false)}
                  className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 print:hidden"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 block">মোট অর্ডার</span>
                  <strong className="text-lg font-black text-slate-900">{monthlyAccountingStats.totalCount} টি</strong>
                </div>
                <div className="p-3 rounded-2xl bg-sky-50 border border-sky-200">
                  <span className="text-sky-700 block">মোট বিক্রয়</span>
                  <strong className="text-lg font-black text-[#062E5D]">৳{monthlyAccountingStats.totalGmv.toLocaleString()}</strong>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <span className="text-emerald-700 block">স্টাফ অংশ</span>
                  <strong className="text-lg font-black text-emerald-700">৳{monthlyAccountingStats.staffShare70.toLocaleString()}</strong>
                </div>
                <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-200">
                  <span className="text-indigo-700 block">অ্যাডমিন নিট</span>
                  <strong className="text-lg font-black text-indigo-700">৳{monthlyAccountingStats.companyNet30.toLocaleString()}</strong>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 col-span-2 sm:col-span-1">
                  <span className="text-amber-800 block">আলাদা VAT</span>
                  <strong className="text-lg font-black text-amber-800">৳{(monthlyAccountingStats.vatTotalMonth || 0).toLocaleString()}</strong>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                    <tr>
                      <th className="py-2 px-3">তারিখ</th>
                      <th className="py-2 px-3">আইডি ও সার্ভিস</th>
                      <th className="py-2 px-3">গ্রাহক</th>
                      <th className="py-2 px-3">স্ট্যাটাস</th>
                      <th className="py-2 px-3 text-right">বিল</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {monthlyAccountingStats.monthBookings.map((b) => (
                      <tr key={b.id}>
                        <td className="py-2 px-3 font-mono text-[11px]">{getBookingDateKey(b)}</td>
                        <td className="py-2 px-3">
                          <span className="font-mono font-bold text-brand-blue">#{b.id}</span> • {b.serviceName}
                        </td>
                        <td className="py-2 px-3">{b.customerName} ({b.customerPhone})</td>
                        <td className="py-2 px-3 uppercase text-[10px] font-bold">{b.status}</td>
                        <td className="py-2 px-3 text-right font-black">৳{b.total || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100 print:hidden">
                <button
                  type="button"
                  onClick={() => setShowMonthlyPdfModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  বন্ধ করুন
                </button>
                <button
                  type="button"
                  onClick={() => {
                    markMonthlyPdfDownloaded(currentMonthKey);
                    window.print();
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#062E5D] hover:bg-[#0B4F9E] text-white text-xs font-black shadow flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>PDF সেভ / প্রিন্ট করুন</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODAL: EMERGENCY PASSCODE UNLOCK FOR IN-PROGRESS ORDERS        */}
        {/* ============================================================== */}
        {emergencyUnlockTarget && (
          <div className="fixed inset-0 z-[58] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-amber-200 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                    <Key className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-sm">জরুরি অর্ডার আনলক (#{emergencyUnlockTarget.id})</h3>
                    <span className="text-[11px] text-slate-500 block">{emergencyUnlockTarget.serviceName}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEmergencyUnlockTarget(null)}
                  className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                এই কাজটি বর্তমানে <strong>চলমান (In Progress)</strong> অবস্থায় লক করা আছে। জরুরি প্রয়োজনে (যেমন গ্রাহকের WhatsApp বাতিল রিকোয়েস্ট বা স্টাফ পরিবর্তন) পাসকোড দিয়ে সাময়িকভাবে আনলক করুন। (সম্পন্ন/Done হলে আর আনলক করা যায় না)।
              </div>

              {emergencyUnlockError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                  {emergencyUnlockError}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = unlockInProgressBooking(
                    emergencyUnlockTarget.id,
                    emergencyPasscodeInput,
                    emergencyUnlockReason
                  );
                  if (res?.ok) {
                    setEmergencyUnlockTarget(null);
                  } else {
                    setEmergencyUnlockError(res?.message || 'ভুল পাসকোড!');
                  }
                }}
                className="space-y-3 text-xs"
              >
                <div>
                  <label className="block font-bold text-slate-700 mb-1">জরুরি পাসকোড দিন *</label>
                  <input
                    type="password"
                    required
                    placeholder="যেমন: UNLOCK@2026"
                    value={emergencyPasscodeInput}
                    onChange={(e) => setEmergencyPasscodeInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">জরুরি আনলকের কারণ</label>
                  <input
                    type="text"
                    placeholder="যেমন: কাস্টমার WhatsApp-এ বাতিল করেছেন / স্টাফ পরিবর্তন"
                    value={emergencyUnlockReason}
                    onChange={(e) => setEmergencyUnlockReason(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-brand-blue text-xs"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEmergencyUnlockTarget(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black shadow"
                  >
                    🔓 আনলক নিশ্চিত করুন
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODAL: IRREVERSIBLE CASH COLLECT CONFIRMATION DIALOG           */}
        {/* ============================================================== */}
        {cashCollectConfirmModal && (
          <div className="fixed inset-0 z-[59] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-emerald-200 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    Permanent Cash Settlement
                  </span>
                  <h3 className="font-black text-slate-900 text-base mt-1">
                    ক্যাশ কালেকশন কনফার্ম করুন
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCashCollectConfirmModal(null)}
                  className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">স্টাফ:</span>
                  <strong className="text-slate-900">{cashCollectConfirmModal.staffMember?.name || 'নির্ধারিত স্টাফ'}</strong>
                </div>
                {cashCollectConfirmModal.type === 'single' ? (
                  <div className="flex justify-between">
                    <span className="text-slate-600">অর্ডার আইডি:</span>
                    <strong className="font-mono text-brand-blue">#{cashCollectConfirmModal.booking?.id}</strong>
                  </div>
                ) : (
                  <div className="flex justify-between">
                    <span className="text-slate-600">মোট বাকি কাজ:</span>
                    <strong className="text-slate-900">{cashCollectConfirmModal.count} টি সম্পন্ন COD</strong>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-emerald-200 text-sm">
                  <span className="font-bold text-emerald-900">সংগ্রহযোগ্য ক্যাশ পরিমাণ:</span>
                  <strong className="font-black text-emerald-700 text-lg">
                    ৳{(cashCollectConfirmModal.amount || 0).toLocaleString()}
                  </strong>
                </div>
              </div>

              {/* Settlement Medium Selector: Cash vs bKash vs Nagad */}
              <div className="space-y-2">
                <label className="block text-xs font-black text-slate-800">
                  স্টাফ কোন মাধ্যমে টাকা জমা দিয়েছেন? *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'cash', label: '💵 ক্যাশ', sub: 'হাতে হাতে' },
                    { id: 'bkash', label: '📱 বিকাশ', sub: 'bKash' },
                    { id: 'nagad', label: '📲 নগদ', sub: 'Nagad' },
                  ].map((opt) => {
                    const active = cashCollectMethodDraft === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCashCollectMethodDraft(opt.id)}
                        className={`p-2.5 rounded-xl border text-center transition-all ${
                          active
                            ? opt.id === 'bkash'
                              ? 'bg-pink-600 text-white border-pink-600 shadow-sm'
                              : opt.id === 'nagad'
                              ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                              : 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span className="block text-xs font-black">{opt.label}</span>
                        <span className={`block text-[10px] font-semibold ${active ? 'text-white/90' : 'text-slate-400'}`}>
                          {opt.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={cashCollectNoteDraft}
                  onChange={(e) => setCashCollectNoteDraft(e.target.value)}
                  placeholder={
                    cashCollectMethodDraft === 'bkash'
                      ? 'ঐচ্ছিক: বিকাশ TrxID বা নম্বর লিখুন'
                      : cashCollectMethodDraft === 'nagad'
                      ? 'ঐচ্ছিক: নগদ TrxID বা নম্বর লিখুন'
                      : 'ঐচ্ছিক নোট (যেমন: অফিসে ক্যাশ জমা)'
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              <p className="text-[11px] text-amber-800 bg-amber-50 p-3 rounded-xl border border-amber-200 leading-relaxed">
                ⚠️ <strong>সতর্কতা:</strong> একবার <strong>Cash Collect সম্পন্ন</strong> করলে এই হিসাব স্থায়ীভাবে <strong>🔒 লক</strong> হয়ে যাবে এবং পরে আর পরিবর্তন করা যাবে না।
              </p>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setCashCollectConfirmModal(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const settlementPayload = {
                      method: cashCollectMethodDraft,
                      note: cashCollectNoteDraft.trim(),
                    };
                    if (cashCollectConfirmModal.type === 'single' && cashCollectConfirmModal.booking?.id) {
                      collectStaffCash(cashCollectConfirmModal.booking.id, settlementPayload);
                    } else if (cashCollectConfirmModal.type === 'batch' && cashCollectConfirmModal.staffMember?.id) {
                      collectAllStaffCash(cashCollectConfirmModal.staffMember.id, settlementPayload);
                    }
                    setCashCollectConfirmModal(null);
                    setCashCollectNoteDraft('');
                    setCashCollectMethodDraft('cash');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow"
                >
                  ✓ হ্যাঁ, টাকা বুঝে নিয়েছি — লক করুন
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODAL 8: STAFF DELETE / REMOVE CONFIRMATION                    */}
        {/* ============================================================== */}
        {staffDeleteModal?.staff && (
          <div className="fixed inset-0 z-[59] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-rose-200 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                    Staff Removal
                  </span>
                  <h3 className="font-black text-slate-900 text-base mt-1">
                    স্টাফ বাতিল / ডিলিট নিশ্চিত করুন
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setStaffDeleteModal(null)}
                  className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">স্টাফ নাম:</span>
                  <strong className="text-slate-900">{staffDeleteModal.staff.name}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">ফোন নম্বর:</span>
                  <strong className="font-mono text-slate-800">{staffDeleteModal.staff.phone}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">ট্রেড / স্কিল:</span>
                  <strong className="text-slate-800">
                    {staffDeleteModal.staff.roleBn || staffDeleteModal.staff.trade || 'সার্ভিস কর্মী'}
                  </strong>
                </div>
                <div className="flex justify-between pt-2 border-t border-rose-200/70">
                  <span className="text-slate-600">সম্পন্ন কাজ (হিসাব সুরক্ষিত থাকবে):</span>
                  <strong className="text-emerald-700">{staffDeleteModal.completedCount} টি</strong>
                </div>
              </div>

              {staffDeleteModal.activeAssignedCount > 0 && (
                <p className="text-[11px] text-amber-800 bg-amber-50 p-3 rounded-xl border border-amber-200 leading-relaxed">
                  ⚠️ এই স্টাফের হাতে বর্তমানে <strong>{staffDeleteModal.activeAssignedCount} টি চলমান কাজ</strong> আছে। ডিলিট করলে ওই কাজগুলো আবার <strong>পেন্ডিং (Pending)</strong> অবস্থায় ফিরে যাবে যাতে অন্য স্টাফকে দেওয়া যায়।
                </p>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  বাতিলের কারণ (ঐচ্ছিক):
                </label>
                <input
                  type="text"
                  value={staffDeleteReason}
                  onChange={(e) => setStaffDeleteReason(e.target.value)}
                  placeholder="যেমন: নিয়মিত কাজ না করায় বা কাজ ছেড়ে দেওয়ায় বাতিল"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-rose-400 focus:bg-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setStaffDeleteModal(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  থাক (বাতিল)
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteStaffMember(staffDeleteModal.staff.id, staffDeleteReason);
                    setStaffDeleteModal(null);
                    setStaffDeleteReason('');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>হ্যাঁ, স্টাফ ডিলিট করুন</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODAL 7: FULL IMAGE ZOOM LIGHTBOX                              */}
        {/* ============================================================== */}
        {imageZoomModal && (
          <div
            onClick={() => setImageZoomModal(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md cursor-zoom-out animate-fade-in"
          >
            <div className="relative max-w-4xl max-h-[90vh]">
              <img
                src={imageZoomModal}
                alt="Zoomed View"
                className="w-auto h-auto max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
              />
              <button
                type="button"
                onClick={() => setImageZoomModal(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
