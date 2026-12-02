import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';
import {
  getSavedDeviceRole,
  syncNativeDeviceRole,
  triggerNativePopupNotification,
} from '../utils/nativeBridge';
import {
  CURRENT_APP_VERSION,
  DEFAULT_APP_UPDATE_CONFIG,
  isUpdateAvailable,
} from '../utils/appVersion';
import {
  CATEGORIES,
  ALL_SERVICES,
  DHAKA_AREAS,
  TIME_SLOTS,
  STAFF_TRADES,
  INITIAL_STAFF,
  INITIAL_BOOKINGS,
  INITIAL_COUPONS,
  INITIAL_REVIEWS,
  FAQS,
  BRAND_INFO,
} from '../data/servicesData';
import {
  subscribeToCollection,
  syncDocument,
  removeDocument,
  seedCollectionIfEmpty,
  isInitialized as isFirebaseReady,
} from '../services/firebase';
import {
  loginWithGoogle,
  registerWithEmail,
  loginWithEmail,
  logoutUser,
  sendResetPassword,
  getAuthErrorMessage,
  subscribeToAuth,
} from '../services/firebaseAuth';
import {
  TRANSLATIONS,
  getTranslation,
  getBadgeTranslation,
  getUnitTranslation,
  getDurationTranslation,
  getServiceDescTranslation,
  getCategoryTaglineTranslation,
} from '../utils/translations';

const ServiceContext = createContext();

const STORAGE_PREFIX = 'ocs_v2_';

export const DEFAULT_SITE_HEADINGS = {
  heroHeading1: 'এক কলেই সমাধান!',
  heroHeading2: 'যেকোনো মেরামত, যেকোনো ডেলিভারি',
  heroSubHeading: 'ঘর মেরামত, ডেলিভারি, গাড়ি ও ভ্রমণ—সব সেবা এক জায়গায়।',
  heroTrustBadge: 'কক্সবাজারের অল-ইন-ওয়ান অন-ডিমান্ড প্ল্যাটফর্ম',
  categoriesTitle: 'আমাদের সেবাসমূহ',
  categoriesSubtitle: 'প্রয়োজনীয় ক্যাটাগরি বেছে সহজেই বুক করুন',
  emergencyTitle: 'হঠাৎ জরুরি প্রয়োজনে এক কলেই সমাধান',
  emergencySubtitle: 'মধ্যরাতে জরুরি ওষুধ, রোডসাইড হেল্প বা ইলেকট্রিক সমস্যায় যেকোনো সময় কল করুন।',
  hotline: '01869544724',
  promoBanner: '🎉 নতুন গ্রাহকদের জন্য প্রথম অর্ডারে ৫০ টাকা ছাড়! প্রমো কোড: ONECALL50',
};

export function normalizePhoneKey(p) {
  const digits = String(p || '').replace(/[^\d]/g, '');
  if (digits.startsWith('8801') && digits.length >= 13) return '0' + digits.slice(3);
  return digits;
}

function loadStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(STORAGE_PREFIX + key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export function ServiceProvider({ children }) {
  const [services, setServices] = useState(() => {
    const loaded = loadStorage('services', ALL_SERVICES);
    if (
      Array.isArray(loaded) &&
      (!loaded.some((s) => s.id === 'rent-auto-tomtom') ||
        loaded.some((s) => s.shortDesc?.includes('শাহজালাল')) ||
        !loaded[0]?.categoryId)
    ) {
      try {
        localStorage.setItem(STORAGE_PREFIX + 'services', JSON.stringify(ALL_SERVICES));
      } catch (e) {}
      return ALL_SERVICES;
    }
    return loaded;
  });
  const [bookings, setBookings] = useState(() => loadStorage('bookings', INITIAL_BOOKINGS));
  const [staff, setStaff] = useState(() => loadStorage('staff', INITIAL_STAFF));
  const [staffApplications, setStaffApplications] = useState(() =>
    loadStorage('staff_applications', [
      {
        id: 'STF-CXB-9104',
        fullName: 'মোঃ জসিম উদ্দিন',
        phone: '01812345678',
        trade: 'ac-repair',
        workArea: 'kolatoli',
        payoutNumber: '01812345678',
        experience: '৪+ বছর',
        profilePhotoUrl: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=400&auto=format&fit=crop&q=80',
        staffNidNumber: '19921234567890',
        staffNidFrontUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
        staffNidBackUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
        drivingLicense: 'DL-CXB-44910',
        drivingLicenseUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800&auto=format&fit=crop&q=80',
        utilityBillUrl: '',
        guardian: {
          relation: 'বাবা',
          name: 'মোঃ রফিকুল ইসলাম',
          phone: '01711223344',
          nidNumber: '19651234567890',
          nidFrontUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
          nidBackUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
        },
        status: 'pending',
        appliedAt: '2026-11-26T14:30:00.000Z',
      },
    ])
  );
  const [dhakaAreas, setDhakaAreas] = useState(() => {
    const loaded = loadStorage('areas', DHAKA_AREAS);
    if (Array.isArray(loaded) && (!loaded.some((a) => a.id === 'kolatoli') || !loaded[0]?.nameBn)) {
      return DHAKA_AREAS;
    }
    return loaded;
  });
  const [coupons, setCoupons] = useState(() => loadStorage('coupons', INITIAL_COUPONS));
  const [reviews, setReviews] = useState(() => loadStorage('reviews', INITIAL_REVIEWS));
  const [pendingReviews, setPendingReviews] = useState(() =>
    loadStorage('pending_reviews', [
      {
        id: 'prev-101',
        bookingId: 'OCS-8841',
        customerName: 'তানভীর মাহমুদ',
        customerPhone: '01712345678',
        area: 'kolatoli',
        serviceName: 'এসি ইনস্টলেশন ও মাস্টার জেট ওয়াশ সার্ভিস',
        rating: 5,
        comment: 'খুবই ভালো সার্ভিস। টেকনিশিয়ান নির্দিষ্ট সময়ে এসে নিখুঁতভাবে এসির জেট ওয়াশ করে দিয়েছেন।',
        date: '২০২৬-১১-২৫',
        status: 'pending',
        createdAt: '2026-11-25T11:00:00.000Z',
      },
    ])
  );
  const [promoBanner, setPromoBanner] = useState(() =>
    loadStorage('promo_banner', BRAND_INFO.promoBanner)
  );

  const [siteHeadings, setSiteHeadings] = useState(() => {
    const saved = loadStorage('site_headings', DEFAULT_SITE_HEADINGS);
    if (saved?.heroSubHeading?.startsWith('এসি, ফ্রিজ, বাইক-কার মেরামত')) {
      return {
        ...saved,
        ...DEFAULT_SITE_HEADINGS,
        hotline: saved.hotline || DEFAULT_SITE_HEADINGS.hotline,
      };
    }
    return saved;
  });

  const [brandInfo, setBrandInfo] = useState(() => {
    const saved = loadStorage('site_headings', DEFAULT_SITE_HEADINGS);
    return {
      ...BRAND_INFO,
      hotline: saved.hotline || BRAND_INFO.hotline,
      promoBanner: saved.promoBanner || BRAND_INFO.promoBanner,
    };
  });

  const updateSiteHeadings = (newHeadings) => {
    setSiteHeadings((prev) => {
      const updated = { ...prev, ...newHeadings };
      try {
        localStorage.setItem(STORAGE_PREFIX + 'site_headings', JSON.stringify(updated));
      } catch (e) {}
      syncDocument('site_config', 'headings', updated);
      return updated;
    });
    if (newHeadings.promoBanner) {
      setPromoBanner(newHeadings.promoBanner);
      try {
        localStorage.setItem(STORAGE_PREFIX + 'promo_banner', JSON.stringify(newHeadings.promoBanner));
      } catch (e) {}
    }
    setBrandInfo((prevB) => ({
      ...prevB,
      hotline: newHeadings.hotline || prevB.hotline,
      promoBanner: newHeadings.promoBanner || prevB.promoBanner,
    }));
    addToast('হেডিং ও সাইট কনটেন্ট সফলভাবে আপডেট করা হয়েছে!', 'success');
  };
  const [customerUser, setCustomerUser] = useState(() => loadStorage('customer_user', null));

  // Persistent Website Admin Control Session (stays logged in & keeps real-time admin alerts alive until explicit Log Out)
  const [isAdminSessionActive, setIsAdminSessionActive] = useState(() => {
    try {
      return (
        localStorage.getItem('ocs_admin_session_auth') === 'true' ||
        sessionStorage.getItem('ocs_admin_session_auth') === 'true'
      );
    } catch {
      return false;
    }
  });
  const [currentAdminProfile, setCurrentAdminProfile] = useState(() => {
    try {
      const saved =
        localStorage.getItem('ocs_current_admin_profile') ||
        sessionStorage.getItem('ocs_current_admin_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isAdminControlModalOpen, setIsAdminControlModalOpen] = useState(false);

  const openAdminControlModal = () => setIsAdminControlModalOpen(true);
  const closeAdminControlModal = () => setIsAdminControlModalOpen(false);

  const activateAdminSession = (adminProfile = { name: 'Master Admin', identifier: 'admin@onecallservicebd.com' }) => {
    try {
      localStorage.setItem('ocs_admin_session_auth', 'true');
      localStorage.setItem('ocs_current_admin_profile', JSON.stringify(adminProfile));
      sessionStorage.setItem('ocs_admin_session_auth', 'true');
      sessionStorage.setItem('ocs_current_admin_profile', JSON.stringify(adminProfile));
    } catch {}
    setCurrentAdminProfile(adminProfile);
    setIsAdminSessionActive(true);
    syncNativeDeviceRole('admin', 'admin');
  };

  const logoutAdminSession = () => {
    try {
      localStorage.removeItem('ocs_admin_unlocked');
      localStorage.removeItem('ocs_admin_session_auth');
      localStorage.removeItem('ocs_current_admin_profile');
      sessionStorage.removeItem('ocs_admin_session_auth');
      sessionStorage.removeItem('ocs_current_admin_profile');
    } catch {}
    setCurrentAdminProfile(null);
    setIsAdminSessionActive(false);
    syncNativeDeviceRole(customerUser?.role === 'staff' ? 'staff' : 'user', customerUser?.phone || '');
  };

  // Remote App Update Configuration (synced via Firestore app_config/android_update)
  const [appUpdateConfig, setAppUpdateConfig] = useState(() =>
    loadStorage('app_update_config', DEFAULT_APP_UPDATE_CONFIG)
  );
  const [updateDismissed, setUpdateDismissed] = useState(false);

  const hasAppUpdate = useMemo(
    () => isUpdateAvailable(appUpdateConfig?.latestVersion, CURRENT_APP_VERSION),
    [appUpdateConfig?.latestVersion]
  );

  const dismissAppUpdate = () => setUpdateDismissed(true);

  // Real-time Unified Notifications (Admin, Staff & User)
  const [notifications, setNotifications] = useState(() =>
    loadStorage('notifications', [
      {
        id: 'NTF-1001',
        targetRole: 'all',
        targetPhone: null,
        bookingId: null,
        title: '🎉 One Call Service অ্যাপে স্বাগতম!',
        message: 'প্রথম অর্ডারে ONECALL50 কোডে ৫০৳ ছাড় উপভোগ করুন। কক্সবাজারে মাত্র ৩০-৪৫ মিনিটে এক্সপ্রেস সেবা।',
        type: 'promo',
        createdAt: '2026-12-01T08:00:00.000Z',
        readBy: [],
      },
      {
        id: 'NTF-1002',
        targetRole: 'user',
        targetPhone: '01898765432',
        bookingId: 'OCS-8840',
        title: '✅ টেকনিশিয়ান রওনা দিয়েছেন (#OCS-8840)',
        message: 'আপনার অর্ডারের জন্য তানভীর হাসান সুমন নির্ধারিত হয়েছেন (আনুমানিক উপস্থিতি: ১৫ - ২০ মিনিট)।',
        type: 'order',
        createdAt: '2026-12-01T09:15:00.000Z',
        readBy: [],
      },
      {
        id: 'NTF-1003',
        targetRole: 'staff',
        targetPhone: '01822556677',
        bookingId: 'OCS-8840',
        title: '🔔 নতুন কাজের অ্যালার্ট (#OCS-8840)',
        message: 'সুগন্ধা পয়েন্ট এলাকায় ২৪ ঘণ্টা জরুরি ওষুধ ডেলিভারি কাজ আপনাকে অ্যাসাইন করা হয়েছে।',
        type: 'staff_alert',
        createdAt: '2026-12-01T09:15:00.000Z',
        readBy: [],
      },
      {
        id: 'NTF-1004',
        targetRole: 'admin',
        targetPhone: null,
        bookingId: 'OCS-8841',
        title: '📥 নতুন বুকিং এসেছে (#OCS-8841)',
        message: 'কলাতলী জোন থেকে তানভীর মাহমুদ এসি মাস্টার জেট ওয়াশ সার্ভিস বুক করেছেন। স্টাফ অ্যাসাইন করুন।',
        type: 'order',
        createdAt: '2026-12-01T09:30:00.000Z',
        readBy: [],
      },
    ])
  );

  const [customRequests, setCustomRequests] = useState(() =>
    loadStorage('custom_requests', [
      {
        id: 'REQ-101',
        customerName: 'সাদিয়া তাসনিম',
        customerPhone: '01855667788',
        customerAddress: 'বাড়ি #১৫, রোড #৭, ধানমন্ডি ২৭',
        area: 'dhanmondi',
        description:
          'ধানমন্ডি ২৭ নম্বরের বাসা থেকে ৩টি বড় মাটির টব ও বনসাই গাছ বারিধারা ডিওএইচএসে সাবধানে নিয়ে যাওয়া দরকার।',
        status: 'pending',
        urgency: 'আজকের মধ্যেই',
        estimatedBudget: '৳৮০০ - ১,০০০',
        createdAt: '2026-11-24T19:00:00.000Z',
      },
    ])
  );

  const [selectedArea, setSelectedArea] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PREFIX + 'selected_area');
      return (saved && saved !== 'uttara') ? saved : 'kolatoli';
    } catch {
      return 'kolatoli';
    }
  });

  // Language state (bn | en)
  const [lang, setLangState] = useState(() => {
    try {
      return localStorage.getItem('ocs_lang') || 'bn';
    } catch {
      return 'bn';
    }
  });

  const setLang = (newLang) => {
    const l = newLang === 'en' ? 'en' : 'bn';
    setLangState(l);
    try {
      localStorage.setItem('ocs_lang', l);
    } catch {}
  };

  const toggleLang = () => {
    setLang(lang === 'bn' ? 'en' : 'bn');
  };

  const t = (path, fallback = '') => getTranslation(lang, path, fallback);

  const getServiceName = (service) => {
    if (!service) return '';
    return lang === 'en' ? (service.name || service.nameBn) : (service.nameBn || service.name);
  };

  const getCategoryName = (cat) => {
    if (!cat) return '';
    return lang === 'en' ? (cat.name || cat.nameBn) : (cat.nameBn || cat.name);
  };

  const getCategoryTagline = (cat) => {
    return getCategoryTaglineTranslation(cat, lang);
  };

  const getBadgeLabel = (badge) => {
    return getBadgeTranslation(badge, lang);
  };

  const getUnitLabel = (unit) => {
    return getUnitTranslation(unit, lang);
  };

  const getDurationLabel = (time) => {
    return getDurationTranslation(time, lang);
  };

  const getServiceDesc = (service) => {
    return getServiceDescTranslation(service, lang);
  };

  const getCategoryBadge = (cat) => {
    return getBadgeTranslation(cat?.badge, lang);
  };

  const getAreaName = (areaIdOrObj) => {
    const areaId = typeof areaIdOrObj === 'object' ? areaIdOrObj?.id : areaIdOrObj;
    if (lang === 'en') {
      return t(`areas.${areaId}`, typeof areaIdOrObj === 'object' ? (areaIdOrObj.nameEn || areaIdOrObj.name) : areaId);
    }
    const found = dhakaAreas.find((a) => a.id === areaId);
    return found ? (found.name || found.nameBn) : t(`areas.${areaId}`, areaId);
  };

  const getTimeSlotLabel = (slotIdOrObj) => {
    const slotId = typeof slotIdOrObj === 'object' ? slotIdOrObj?.id : slotIdOrObj;
    if (lang === 'en') {
      return typeof slotIdOrObj === 'object' && slotIdOrObj.labelEn
        ? slotIdOrObj.labelEn
        : t(`timeSlots.${slotId}`, typeof slotIdOrObj === 'object' ? slotIdOrObj.label : slotId);
    }
    const found = TIME_SLOTS.find((s) => s.id === slotId);
    return found ? (found.labelBn || found.label) : (typeof slotIdOrObj === 'object' ? slotIdOrObj.label : t(`timeSlots.${slotId}`, slotId));
  };

  const getStatusLabel = (status) => {
    return t(`status.${status}`, status);
  };

  // Real-Time Cloud Engine state
  const [firebaseStatus, setFirebaseStatus] = useState(isFirebaseReady ? 'connected' : 'offline');
  const [lastSyncTime, setLastSyncTime] = useState(new Date().toLocaleTimeString('bn-BD'));

  // UI state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBookingService, setActiveBookingService] = useState(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Toast Helper
  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const seenNotifIdsRef = useRef(new Set((notifications || []).map((n) => n.id)));
  const isInitialNotifSnapRef = useRef(true);
  const notifBootMsRef = useRef(Date.now());
  const isAdminSessionActiveRef = useRef(isAdminSessionActive);

  useEffect(() => {
    isAdminSessionActiveRef.current = isAdminSessionActive;
  }, [isAdminSessionActive]);

  // Sync device role for real-time notifications: keep 'admin' active until explicit Admin Log Out
  useEffect(() => {
    if (isAdminSessionActive) {
      syncNativeDeviceRole('admin', 'admin');
      return;
    }
    if (customerUser?.phone || customerUser?.role) {
      const saved = getSavedDeviceRole();
      if (saved.role === 'admin' && customerUser?.role !== 'staff') return;
      syncNativeDeviceRole(customerUser.role || 'user', normalizePhoneKey(customerUser.phone) || '');
    }
  }, [isAdminSessionActive, customerUser]);

  // -------------------------------------------------------------
  // FIREBASE REAL-TIME CLOUD LISTENERS & SEEDING (< 1s Live Sync)
  // -------------------------------------------------------------
  useEffect(() => {
    if (!isFirebaseReady) {
      setFirebaseStatus('offline');
      return;
    }

    // Seed database if clean/empty
    seedCollectionIfEmpty('bookings', INITIAL_BOOKINGS);
    seedCollectionIfEmpty('services', ALL_SERVICES);
    seedCollectionIfEmpty('staff', INITIAL_STAFF);
    seedCollectionIfEmpty('coupons', INITIAL_COUPONS);

    // Live Snapshot: Bookings (sorted newest first)
    const unsubBookings = subscribeToCollection(
      'bookings',
      (liveBookings) => {
        if (Array.isArray(liveBookings) && liveBookings.length > 0) {
          const sorted = [...liveBookings].sort(
            (a, b) => new Date(b.createdAt || b.date || 0) - new Date(a.createdAt || a.date || 0)
          );
          setBookings(sorted);
          setFirebaseStatus('connected');
          setLastSyncTime(new Date().toLocaleTimeString('bn-BD'));
        }
      },
      () => setFirebaseStatus('offline')
    );

    // Live Snapshot: Custom Requests (sorted newest first)
    const unsubCustom = subscribeToCollection('customRequests', (liveReqs) => {
      if (Array.isArray(liveReqs) && liveReqs.length > 0) {
        const sorted = [...liveReqs].sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );
        setCustomRequests(sorted);
        setFirebaseStatus('connected');
      }
    });

    // Live Snapshot: Services Catalog
    const unsubServices = subscribeToCollection('services', (liveServices) => {
      if (Array.isArray(liveServices) && liveServices.length > 0) {
        setServices(liveServices);
      }
    });

    // Live Snapshot: Staff Members
    const unsubStaff = subscribeToCollection('staff', (liveStaff) => {
      if (Array.isArray(liveStaff) && liveStaff.length > 0) {
        setStaff(liveStaff);
      }
    });

    // Live Snapshot: Staff Applications (sorted newest first)
    const unsubStaffApps = subscribeToCollection('staff_applications', (liveApps) => {
      if (Array.isArray(liveApps) && liveApps.length > 0) {
        const sorted = [...liveApps].sort(
          (a, b) => new Date(b.appliedAt || b.createdAt || 0) - new Date(a.appliedAt || a.createdAt || 0)
        );
        setStaffApplications(sorted);
      }
    });

    // Live Snapshot: Coupons (real-time coupon add/edit/toggle across devices)
    const unsubCoupons = subscribeToCollection('coupons', (liveCoupons) => {
      if (Array.isArray(liveCoupons) && liveCoupons.length > 0) {
        setCoupons(liveCoupons);
      }
    });

    // Live Snapshot: Customer Reviews (FIFO max 3)
    const unsubReviews = subscribeToCollection('reviews', (liveRevs) => {
      if (Array.isArray(liveRevs) && liveRevs.length > 0) {
        const sorted = [...liveRevs]
          .sort((a, b) => new Date(b.approvedAt || b.date || 0) - new Date(a.approvedAt || a.date || 0))
          .slice(0, 3);
        setReviews(sorted);
      }
    });

    // Live Snapshot: Pending Customer Reviews
    const unsubPendingReviews = subscribeToCollection('pendingReviews', (livePending) => {
      if (Array.isArray(livePending)) {
        const now = Date.now();
        setPendingReviews((prev) => {
          const map = new Map();
          livePending.forEach((item) => map.set(item.id, item));
          // Keep optimistic local items created in last 8s until Firestore confirms
          prev.forEach((item) => {
            const age = now - (item.createdAt ? Date.parse(item.createdAt) : 0);
            if (!map.has(item.id) && age >= 0 && age < 8000) {
              map.set(item.id, item);
            }
          });
          return Array.from(map.values()).sort(
            (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
          );
        });
      }
    });

    // Live Snapshot: Area Charges & Site Headings
    const unsubAreas = subscribeToCollection('areas', (liveAreas) => {
      if (Array.isArray(liveAreas) && liveAreas.length > 0) {
        setDhakaAreas((prev) =>
          prev.map((a) => {
            const override = liveAreas.find((la) => la.id === a.id);
            return override ? { ...a, ...override } : a;
          })
        );
      }
    });

    const unsubSiteConfig = subscribeToCollection('site_config', (docs) => {
      if (!Array.isArray(docs)) return;
      const headingsDoc = docs.find((d) => d.id === 'headings');
      if (headingsDoc) {
        const cleanHeadings = { ...DEFAULT_SITE_HEADINGS, ...headingsDoc };
        setSiteHeadings(cleanHeadings);
        if (cleanHeadings.promoBanner) setPromoBanner(cleanHeadings.promoBanner);
        setBrandInfo((prevB) => ({
          ...prevB,
          hotline: cleanHeadings.hotline || prevB.hotline,
          promoBanner: cleanHeadings.promoBanner || prevB.promoBanner,
        }));
      }
    });

    // Live Snapshot: Unified Notifications (Admin / Staff / User) - Real-time < 1s
    const unsubNotifications = subscribeToCollection('notifications', (liveNotifs) => {
      if (Array.isArray(liveNotifs)) {
        const { role: savedRole, phone: devicePhone } = getSavedDeviceRole();
        const deviceRole = isAdminSessionActiveRef.current ? 'admin' : savedRole;
        const normDevicePhone = normalizePhoneKey(devicePhone);
        const isInitialSnap = isInitialNotifSnapRef.current;

        liveNotifs.forEach((n) => {
          if (!n?.id || seenNotifIdsRef.current.has(n.id)) return;
          seenNotifIdsRef.current.add(n.id);

          const createdMs = n.createdAt ? Date.parse(n.createdAt) : 0;
          // On the very first Firestore snapshot at startup, ignore stale pre-existing docs
          if (isInitialSnap && (!createdMs || createdMs < notifBootMsRef.current - 15000)) {
            return;
          }

          const targetRole = String(n.targetRole || 'all').toLowerCase();
          const normTargetPhone = normalizePhoneKey(n.targetPhone);
          const hasTargetPhone = Boolean(normTargetPhone);
          let matches = false;
          if (deviceRole === 'admin') {
            matches = targetRole === 'admin' || targetRole === 'all';
          } else if (deviceRole === 'staff') {
            matches =
              (targetRole === 'staff' || targetRole === 'all') &&
              (!hasTargetPhone || (normDevicePhone && normTargetPhone === normDevicePhone));
          } else {
            matches =
              (targetRole === 'user' || targetRole === 'all') &&
              (!hasTargetPhone || (normDevicePhone && normTargetPhone === normDevicePhone));
          }

          if (matches && n.title) {
            const route =
              n.route
                ? n.route
                : targetRole === 'admin'
                ? '/ocs-hq-portal-2026'
                : targetRole === 'staff'
                ? '/staff'
                : n.bookingId
                ? `/track/${n.bookingId}`
                : '/account';

            triggerNativePopupNotification({
              id: n.id,
              title: n.title,
              message: n.message || '',
              route,
            });
            addToast(`${n.title}`, 'info');
          }
        });

        isInitialNotifSnapRef.current = false;

        if (liveNotifs.length > 0) {
          const now = Date.now();
          setNotifications((prev) => {
            const map = new Map();
            liveNotifs.forEach((item) => map.set(item.id, item));
            prev.forEach((item) => {
              const age = now - (item.createdAt ? Date.parse(item.createdAt) : 0);
              if (!map.has(item.id) && age >= 0 && age < 8000) {
                map.set(item.id, item);
              }
            });
            return Array.from(map.values()).sort(
              (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
            );
          });
        }
      }
    });

    // Live Snapshot: Remote App Update Config
    const unsubAppConfig = subscribeToCollection('app_config', (docs) => {
      if (!Array.isArray(docs)) return;
      const updateDoc = docs.find((d) => d.id === 'android_update');
      if (updateDoc) {
        const merged = { ...DEFAULT_APP_UPDATE_CONFIG, ...updateDoc };
        setAppUpdateConfig(merged);
        try {
          localStorage.setItem(STORAGE_PREFIX + 'app_update_config', JSON.stringify(merged));
        } catch {}
      }
    });

    // Live Firebase Auth Listener
    const unsubAuth = subscribeToAuth((authData) => {
      if (authData && authData.profile) {
        setCustomerUser((prev) => {
          const cleanName =
            authData.profile.name && authData.profile.name !== 'সম্মানিত গ্রাহক'
              ? authData.profile.name
              : prev?.name && prev.name !== 'সম্মানিত গ্রাহক'
              ? prev.name
              : authData.profile.name || 'সম্মানিত গ্রাহক';

          const cleanPhone =
            authData.profile.phone || prev?.phone || '';

          const cleanArea =
            authData.profile.area || prev?.area || 'kolatoli';

          const cleanAddress =
            authData.profile.address || prev?.address || '';

          const merged = {
            ...(prev || {}),
            ...authData.profile,
            name: cleanName,
            phone: cleanPhone,
            area: cleanArea,
            address: cleanAddress,
            firebaseUser: true,
            photoURL: authData.user?.photoURL || (prev && prev.photoURL) || '',
          };

          try {
            localStorage.setItem(STORAGE_PREFIX + 'customer_user', JSON.stringify(merged));
          } catch (e) {}

          return merged;
        });
      }
    });

    return () => {
      unsubBookings();
      unsubCustom();
      unsubServices();
      unsubStaff();
      unsubStaffApps();
      unsubCoupons();
      unsubReviews();
      unsubPendingReviews();
      unsubAreas();
      unsubSiteConfig();
      unsubNotifications();
      unsubAppConfig();
      unsubAuth();
    };
  }, []);

  // Persist changes to LocalStorage as resilient backup
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + 'services', JSON.stringify(services));
    } catch (e) {
      console.error(e);
    }
  }, [services]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + 'bookings', JSON.stringify(bookings));
    } catch (e) {
      console.error(e);
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + 'staff', JSON.stringify(staff));
    } catch (e) {
      console.error(e);
    }
  }, [staff]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + 'staff_applications', JSON.stringify(staffApplications));
    } catch (e) {
      console.error(e);
    }
  }, [staffApplications]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + 'notifications', JSON.stringify(notifications));
    } catch (e) {
      console.error(e);
    }
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + 'areas', JSON.stringify(dhakaAreas));
    } catch (e) {
      console.error(e);
    }
  }, [dhakaAreas]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + 'coupons', JSON.stringify(coupons));
    } catch (e) {
      console.error(e);
    }
  }, [coupons]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + 'reviews', JSON.stringify(reviews));
    } catch (e) {
      console.error(e);
    }
  }, [reviews]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + 'pending_reviews', JSON.stringify(pendingReviews));
    } catch (e) {
      console.error(e);
    }
  }, [pendingReviews]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + 'promo_banner', JSON.stringify(promoBanner));
    } catch (e) {
      console.error(e);
    }
  }, [promoBanner]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + 'customer_user', JSON.stringify(customerUser));
    } catch (e) {
      console.error(e);
    }
  }, [customerUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + 'custom_requests', JSON.stringify(customRequests));
    } catch (e) {
      console.error(e);
    }
  }, [customRequests]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + 'selected_area', selectedArea);
    } catch (e) {
      console.error(e);
    }
  }, [selectedArea]);

  // Dynamic categories with live active service counts
  const categories = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const count = services.filter((s) => s.categoryId === cat.id && s.active !== false).length;
      return {
        ...cat,
        servicesCount: count,
      };
    });
  }, [services]);

  // Modal controls
  const openBookingModal = (service = null) => {
    setActiveBookingService(service);
    setIsBookingModalOpen(true);
  };

  const closeBookingModal = () => {
    setIsBookingModalOpen(false);
    setActiveBookingService(null);
  };

  const openCustomModal = () => setIsCustomModalOpen(true);
  const closeCustomModal = () => setIsCustomModalOpen(false);

  const openSearchModal = () => setIsSearchModalOpen(true);
  const closeSearchModal = () => setIsSearchModalOpen(false);

  // Customer Login / Profile
  const loginCustomer = (phone, name = 'সম্মানিত গ্রাহক', address = '', role = 'customer') => {
    const profile = {
      phone: phone.trim(),
      name: name.trim() || 'সম্মানিত গ্রাহক',
      address: address.trim(),
      role: role || 'customer',
      loggedInAt: new Date().toISOString(),
    };
    setCustomerUser(profile);
    addToast(`স্বাগতম, ${profile.name}! আপনার অ্যাকাউন্ট লগইন সফল হয়েছে।`, 'success');
    return profile;
  };

  const updateCustomerProfile = (updatedData) => {
    setCustomerUser((prev) => {
      const next = { ...(prev || {}), ...updatedData };
      try {
        localStorage.setItem(STORAGE_PREFIX + 'customer_user', JSON.stringify(next));
      } catch (e) {}
      return next;
    });
    addToast(lang === 'bn' ? 'প্রোফাইল তথ্য সফলভাবে সংরক্ষিত হয়েছে!' : 'Profile saved successfully!', 'success');
  };

  // Staff Member Direct Login
  const loginStaffMember = (phone, password = '') => {
    const cleanPhone = normalizePhoneKey(phone);
    const matchedStaff = staff.find((s) => normalizePhoneKey(s.phone) === cleanPhone);
    const matchedApp = staffApplications.find(
      (a) => normalizePhoneKey(a.phone) === cleanPhone && (a.status === 'approved' || a.status === 'pending')
    );

    const name = matchedStaff?.name || matchedApp?.fullName || 'রফিকুল ইসলাম';
    const profile = {
      id: matchedStaff?.id || matchedApp?.id || 'staff-01',
      phone: matchedStaff?.phone || matchedApp?.phone || cleanPhone || '01812345678',
      name: name,
      role: 'staff',
      trade: matchedStaff?.role || matchedApp?.trade || 'এসি ও রেফ্রিজারেশন টেকনিশিয়ান',
      workArea: matchedStaff?.coverageArea || matchedApp?.workArea || 'kolatoli',
      status: matchedStaff?.status || 'available',
      photoURL: matchedStaff?.photo || matchedApp?.profilePhotoUrl || '',
      loggedInAt: new Date().toISOString(),
    };
    setCustomerUser(profile);
    addToast(`স্বাগতম, ${profile.name}! স্টাফ পোর্টালে সফলভাবে প্রবেশ করেছেন।`, 'success');
    return { success: true, profile };
  };

  const logoutCustomer = async () => {
    try {
      await logoutUser();
    } catch (e) {
      console.warn('Firebase logout warning:', e);
    }
    setCustomerUser(null);
    try {
      localStorage.removeItem(STORAGE_PREFIX + 'customer_user');
    } catch (err) {}
    addToast(lang === 'bn' ? 'আপনার অ্যাকাউন্ট থেকে লগআউট সম্পন্ন হয়েছে।' : 'You have been logged out.', 'info');
  };

  // -------------------------------------------------------------
  // REAL-TIME ACTIONS (LOCAL + CLOUD FIRESTORE)
  // -------------------------------------------------------------

  // -------------------------------------------------------------
  // UNIFIED REAL-TIME NOTIFICATIONS (ADMIN, STAFF & USERS)
  // -------------------------------------------------------------
  const sendNotification = ({
    targetRole = 'all',
    targetPhone = null,
    bookingId = null,
    route = null,
    title = '',
    message = '',
    type = 'system',
    silent = false,
  }) => {
    const normalizedPhone = targetPhone ? normalizePhoneKey(targetPhone) || String(targetPhone).trim() : null;
    const newNotif = {
      id: `NTF-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`,
      targetRole,
      targetPhone: normalizedPhone,
      bookingId,
      ...(route ? { route } : {}),
      title,
      message,
      type,
      createdAt: new Date().toISOString(),
      readBy: [],
    };
    setNotifications((prev) => [newNotif, ...prev]);
    syncDocument('notifications', newNotif.id, newNotif);
    if (!silent) {
      addToast(`🔔 নোটিফিকেশন পাঠানো হয়েছে: ${title}`, 'success');
    }
    return newNotif;
  };

  const markNotificationRead = (notifId, readerKey = 'default') => {
    setNotifications((prev) =>
      prev.map((n) => {
        if (n.id !== notifId) return n;
        const existing = Array.isArray(n.readBy) ? n.readBy : [];
        if (existing.includes(readerKey)) return n;
        const updated = { ...n, readBy: [...existing, readerKey] };
        syncDocument('notifications', notifId, { readBy: updated.readBy });
        return updated;
      })
    );
  };

  const markAllNotificationsRead = (notifIds = [], readerKey = 'default') => {
    const idSet = new Set(notifIds);
    setNotifications((prev) =>
      prev.map((n) => {
        if (!idSet.has(n.id)) return n;
        const existing = Array.isArray(n.readBy) ? n.readBy : [];
        if (existing.includes(readerKey)) return n;
        const updated = { ...n, readBy: [...existing, readerKey] };
        syncDocument('notifications', n.id, { readBy: updated.readBy });
        return updated;
      })
    );
  };

  const updateAppUpdateConfig = (nextConfig, notifyAll = true) => {
    const merged = { ...DEFAULT_APP_UPDATE_CONFIG, ...nextConfig };
    setAppUpdateConfig(merged);
    try {
      localStorage.setItem(STORAGE_PREFIX + 'app_update_config', JSON.stringify(merged));
    } catch {}
    syncDocument('app_config', 'android_update', merged);
    if (notifyAll && isUpdateAvailable(merged.latestVersion, CURRENT_APP_VERSION)) {
      sendNotification({
        targetRole: 'all',
        title: `🚀 নতুন অ্যাপ আপডেট (v${merged.latestVersion})`,
        message: merged.titleBn || 'অ্যাপের নতুন ভার্সন পাওয়া গেছে! এখনই আপডেট করুন।',
        type: 'system',
        silent: true,
      });
    }
    addToast(`অ্যাপ আপডেট কনফিগ (v${merged.latestVersion}) সফলভাবে পাবলিশ করা হয়েছে!`, 'success');
  };

  // New Booking Creation
  const addNewBooking = (bookingData) => {
    const newId = `OCS-${Math.floor(1000 + Math.random() * 9000)}`;

    const bookingCustomerId =
      bookingData.customerId ||
      customerUser?.uid ||
      customerUser?.id ||
      customerUser?.email ||
      normalizePhoneKey(bookingData.customerPhone) ||
      null;
    const bookingCustomerEmail =
      bookingData.customerEmail || customerUser?.email || null;

    const newBooking = {
      id: newId,
      status: 'pending',
      assignedStaffId: null,
      staffApprovedByAdmin: false,
      staffApprovalStatus: null,
      createdAt: new Date().toISOString(),
      ...bookingData,
      customerId: bookingCustomerId,
      customerEmail: bookingCustomerEmail,
    };

    // 1. Local state update
    setBookings((prev) => [newBooking, ...prev]);

    // 2. Real-time Firebase Cloud push
    syncDocument('bookings', newId, newBooking);

    // 2b. Record 1-time coupon usage against User ID + Phone + Email
    const appliedCode = (bookingData.couponCode || bookingData.appliedCoupon || '')
      .trim()
      .toUpperCase();
    if (appliedCode) {
      const idKeys = [
        bookingCustomerId,
        bookingCustomerEmail?.toLowerCase(),
        customerUser?.uid,
        customerUser?.id,
        customerUser?.email?.toLowerCase(),
        normalizePhoneKey(customerUser?.phone),
        normalizePhoneKey(bookingData.customerPhone),
      ]
        .map((k) => String(k || '').trim().toLowerCase())
        .filter(Boolean);

      try {
        const rawLedger = localStorage.getItem(STORAGE_PREFIX + 'coupon_ledger');
        const ledger = rawLedger ? JSON.parse(rawLedger) : {};
        idKeys.forEach((k) => {
          const prevList = Array.isArray(ledger[k]) ? ledger[k] : [];
          if (!prevList.includes(appliedCode)) {
            ledger[k] = [...prevList, appliedCode];
          }
        });
        localStorage.setItem(STORAGE_PREFIX + 'coupon_ledger', JSON.stringify(ledger));
      } catch {}

      if (customerUser) {
        const nextUsed = Array.from(
          new Set([
            ...(Array.isArray(customerUser.usedCoupons)
              ? customerUser.usedCoupons.map((c) => String(c).toUpperCase())
              : []),
            appliedCode,
          ])
        );
        const updatedProfile = {
          ...customerUser,
          phone: customerUser.phone || bookingData.customerPhone || '',
          usedCoupons: nextUsed,
        };
        setCustomerUser(updatedProfile);
        try {
          localStorage.setItem(STORAGE_PREFIX + 'customer_user', JSON.stringify(updatedProfile));
        } catch {}
        const userDocId = customerUser.uid || customerUser.id;
        if (userDocId) {
          syncDocument('users', userDocId, {
            usedCoupons: nextUsed,
            ...(updatedProfile.phone ? { phone: updatedProfile.phone } : {}),
          });
        }
      }
    } else if (customerUser && !customerUser.phone && bookingData.customerPhone) {
      // Ensure Google/Email-signed-in users also bind their phone so live order notifications reach them
      const updatedProfile = { ...customerUser, phone: bookingData.customerPhone };
      setCustomerUser(updatedProfile);
      try {
        localStorage.setItem(STORAGE_PREFIX + 'customer_user', JSON.stringify(updatedProfile));
      } catch {}
      const userDocId = customerUser.uid || customerUser.id;
      if (userDocId) {
        syncDocument('users', userDocId, { phone: bookingData.customerPhone });
      }
    }

    // Notify Admin & Customer
    sendNotification({
      targetRole: 'admin',
      bookingId: newId,
      title: `📥 নতুন বুকিং এসেছে (#${newId})`,
      message: `${bookingData.customerName || 'গ্রাহক'} (${bookingData.customerPhone || ''}) — ${bookingData.serviceName || 'সার্ভিস'} বুক করেছেন।`,
      type: 'order',
      silent: true,
    });
    if (bookingData.customerPhone) {
      sendNotification({
        targetRole: 'user',
        targetPhone: bookingData.customerPhone,
        bookingId: newId,
        route: '/account',
        title: `🎉 বুকিং কনফার্ম হয়েছে (#${newId})`,
        message: `আপনার "${bookingData.serviceName || 'সার্ভিস'}" অর্ডারটি গৃহীত হয়েছে। দ্রুত টেকনিশিয়ান নির্ধারণ করা হচ্ছে।`,
        type: 'order',
        silent: true,
      });
    }

    // Auto-remember customer profile & sync native notification target phone immediately
    if (!customerUser && bookingData.customerPhone) {
      const guestProfile = {
        phone: bookingData.customerPhone,
        name: bookingData.customerName,
        address: bookingData.customerAddress,
        loggedInAt: new Date().toISOString(),
      };
      setCustomerUser(guestProfile);
      try {
        localStorage.setItem(STORAGE_PREFIX + 'customer_user', JSON.stringify(guestProfile));
      } catch {}
      if (!isAdminSessionActive) {
        syncNativeDeviceRole('user', normalizePhoneKey(bookingData.customerPhone));
      }
    } else if (!isAdminSessionActive && customerUser?.role !== 'staff' && bookingData.customerPhone) {
      syncNativeDeviceRole('user', normalizePhoneKey(bookingData.customerPhone));
    }

    addToast(`আপনার সার্ভিস বুকিং সফল হয়েছে! ট্র্যাকিং আইডি: ${newId}`, 'success');
    return newBooking;
  };

  // Update Booking Status
  const updateBookingStatus = (bookingId, status, extraData = {}) => {
    const targetBooking = bookings.find((b) => b.id === bookingId);
    const patch = { status, ...extraData };
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, ...patch } : b))
    );

    // Sync to Cloud
    syncDocument('bookings', bookingId, patch);

    const statusBangla = {
      pending: 'অপেক্ষমাণ',
      assigned: 'টেকনিশিয়ান নির্ধারিত',
      in_progress: 'চলমান',
      completed: 'সম্পন্ন',
      cancelled: 'বাতিল',
    };

    if (targetBooking?.customerPhone) {
      sendNotification({
        targetRole: 'user',
        targetPhone: targetBooking.customerPhone,
        bookingId,
        title: `📦 অর্ডার আপডেট (#${bookingId})`,
        message: `আপনার সার্ভিস স্ট্যাটাস এখন: ${statusBangla[status] || status}`,
        type: 'order',
        silent: true,
      });
    }

    addToast(`বুকিং #${bookingId} স্ট্যাটাস পরিবর্তন: ${statusBangla[status] || status}`, 'info');
  };

  // Assign Staff & Approve for Customer (A-B-C Workflow Policy — User sees Staff Details only after Admin Approval)
  const bookAndAlertStaff = (bookingId, staffId, customEta = null) => {
    const assignedMember = staff.find((s) => s.id === staffId);
    if (!assignedMember) return;
    const targetBooking = bookings.find((b) => b.id === bookingId);

    const arrivalTime = customEta || assignedMember.estimatedArrival || '২০ - ৩০ মিনিট';

    const staffDetails = {
      id: assignedMember.id,
      name: assignedMember.name,
      phone: assignedMember.phone,
      trade: assignedMember.roleBn || assignedMember.role || assignedMember.trade || 'সার্ভিস টেকনিশিয়ান',
      roleBn: assignedMember.roleBn || assignedMember.trade || assignedMember.role || 'সার্ভিস টেকনিশিয়ান',
      experience: assignedMember.experience || '৪+ বছর প্রফেশনাল অভিজ্ঞতা',
      rating: assignedMember.rating || 4.9,
      completedJobs: assignedMember.completedJobs || 0,
      assignedArea: assignedMember.coverageArea || assignedMember.assignedArea || 'কক্সবাজার',
      photo: assignedMember.photo || null,
      estimatedArrival: arrivalTime,
      nidVerified: true,
    };

    const patch = {
      assignedStaffId: staffId,
      assignedStaffDetails: staffDetails,
      pendingStaffId: null,
      pendingStaffDetails: null,
      staffApprovedByAdmin: true,
      staffApprovalStatus: 'approved',
      staffApprovedAt: new Date().toISOString(),
      estimatedArrival: arrivalTime,
      status: 'assigned',
      staffAlert: {
        sentAt: new Date().toISOString(),
        message: '🔔 নতুন কাজের অ্যালার্ট! আপনার এলাকাতে একটি কাজ এসেছে।',
        status: 'unread',
      },
    };

    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, ...patch } : b))
    );
    syncDocument('bookings', bookingId, patch);

    // Notify Assigned Staff (< 1s Live Push)
    sendNotification({
      targetRole: 'staff',
      targetPhone: assignedMember.phone,
      bookingId,
      route: '/staff',
      title: `🔔 নতুন কাজের অ্যালার্ট (#${bookingId})`,
      message: `${targetBooking?.customerAddress || 'নির্ধারিত এলাকা'} — "${targetBooking?.serviceName || 'সার্ভিস'}" কাজটি অ্যাডমিন কর্তৃক আপনাকে অনুমোদন ও প্রদান করা হয়েছে (উপস্থিতি: ${arrivalTime})।`,
      type: 'staff_alert',
      silent: true,
    });

    // Notify Customer with Approved Staff Info (< 1s Live Push)
    if (targetBooking?.customerPhone) {
      sendNotification({
        targetRole: 'user',
        targetPhone: targetBooking.customerPhone,
        bookingId,
        route: '/account',
        title: `✅ স্টাফ অনুমোদিত ও নির্ধারিত (#${bookingId})`,
        message: `অ্যাডমিন ${assignedMember.name} (${staffDetails.phone}) কে অনুমোদন করেছেন। অভিজ্ঞতা: ${staffDetails.experience}, উপস্থিতি: ${arrivalTime}। প্রোফাইলে বিস্তারিত দেখুন!`,
        type: 'order',
        silent: true,
      });
    }

    addToast(
      `স্টাফ "${assignedMember.name}"-কে অনুমোদন ও বুক করা হয়েছে (${arrivalTime})! গ্রাহক এখন স্টাফের বিস্তারিত দেখতে পাবেন।`,
      'success'
    );
  };

  // Staff claims an open job -> waits for Admin Approval before user can see staff details
  const requestStaffClaim = (bookingId, staffId) => {
    const member = staff.find((s) => s.id === staffId);
    if (!member) return;
    const targetBooking = bookings.find((b) => b.id === bookingId);

    const pendingDetails = {
      id: member.id,
      name: member.name,
      phone: member.phone,
      trade: member.roleBn || member.role || member.trade || 'সার্ভিস টেকনিশিয়ান',
      experience: member.experience || '৪+ বছর প্রফেশনাল অভিজ্ঞতা',
      rating: member.rating || 4.9,
      completedJobs: member.completedJobs || 0,
      assignedArea: member.coverageArea || member.assignedArea || 'কক্সবাজার',
      photo: member.photo || null,
      estimatedArrival: member.estimatedArrival || '২০ - ৩০ মিনিট',
      nidVerified: true,
    };

    const patch = {
      pendingStaffId: staffId,
      pendingStaffDetails: pendingDetails,
      staffApprovedByAdmin: false,
      staffApprovalStatus: 'pending_admin',
    };

    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, ...patch } : b))
    );
    syncDocument('bookings', bookingId, patch);

    sendNotification({
      targetRole: 'admin',
      bookingId,
      route: '/ocs-hq-portal-2026',
      title: `🙋 স্টাফ কাজের অনুমোদন চেয়েছেন (#${bookingId})`,
      message: `${member.name} (${member.phone}) "${targetBooking?.serviceName || 'সার্ভিস'}" অর্ডারটি নিতে চান। অনুমোদন করুন।`,
      type: 'staff_alert',
      silent: true,
    });

    addToast('কাজটির জন্য অ্যাডমিনের কাছে অনুমোদন অনুরোধ পাঠানো হয়েছে!', 'info');
  };

  const approveOrderStaffClaim = (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    const staffId = target?.pendingStaffId || target?.assignedStaffId;
    if (!staffId) return;
    bookAndAlertStaff(bookingId, staffId, target?.estimatedArrival || null);
  };

  const rejectOrderStaffClaim = (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    const pendingStaffPhone = target?.pendingStaffDetails?.phone;
    const patch = {
      pendingStaffId: null,
      pendingStaffDetails: null,
      staffApprovedByAdmin: false,
      staffApprovalStatus: null,
    };
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, ...patch } : b))
    );
    syncDocument('bookings', bookingId, patch);
    if (pendingStaffPhone) {
      sendNotification({
        targetRole: 'staff',
        targetPhone: pendingStaffPhone,
        bookingId,
        route: '/staff',
        title: `ℹ️ জব আবেদন বাতিল (#${bookingId})`,
        message: `অ্যাডমিন #${bookingId} অর্ডারের জন্য আপনার আবেদনটি বাতিল করেছেন।`,
        type: 'staff_alert',
        silent: true,
      });
    }
    addToast(`অর্ডার #${bookingId}-এর স্টাফ আবেদন বাতিল করা হয়েছে।`, 'info');
  };

  const assignStaff = (bookingId, staffId, customEta = null) => {
    if (!staffId) {
      const patch = {
        assignedStaffId: null,
        assignedStaffDetails: null,
        pendingStaffId: null,
        pendingStaffDetails: null,
        staffApprovedByAdmin: false,
        staffApprovalStatus: null,
        status: 'pending',
      };
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, ...patch } : b))
      );
      syncDocument('bookings', bookingId, patch);
      return;
    }
    bookAndAlertStaff(bookingId, staffId, customEta);
  };

  const updateBookingEta = (bookingId, eta) => {
    if (!bookingId || !eta) return;
    const cleanEta = eta.trim();
    const targetBooking = bookings.find((b) => b.id === bookingId);
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId) return b;
        const updatedDetails = b.assignedStaffDetails
          ? { ...b.assignedStaffDetails, estimatedArrival: cleanEta }
          : null;
        return {
          ...b,
          estimatedArrival: cleanEta,
          assignedStaffDetails: updatedDetails,
        };
      })
    );
    syncDocument('bookings', bookingId, {
      estimatedArrival: cleanEta,
    });
    if (targetBooking?.customerPhone) {
      sendNotification({
        targetRole: 'user',
        targetPhone: targetBooking.customerPhone,
        bookingId,
        title: `⏱️ পৌঁছানোর সময় আপডেট (#${bookingId})`,
        message: `আপনার টেকনিশিয়ানের আনুমানিক পৌঁছানোর সময় আপডেট করা হয়েছে: ${cleanEta}`,
        type: 'order',
        silent: true,
      });
    }
    addToast(`বুকিং #${bookingId}-এর আনুমানিক সময় (${cleanEta}) আপডেট করা হয়েছে!`, 'success');
  };

  // Payment Verification & Confirmation (bKash / Nagad / Online)
  const confirmPayment = (bookingId) => {
    const targetBooking = bookings.find((b) => b.id === bookingId);
    const patch = {
      paymentStatus: 'paid',
      paymentConfirmedAt: new Date().toISOString(),
    };
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, ...patch } : b))
    );
    syncDocument('bookings', bookingId, patch);
    if (targetBooking?.customerPhone) {
      sendNotification({
        targetRole: 'user',
        targetPhone: targetBooking.customerPhone,
        bookingId,
        title: `💳 পেমেন্ট নিশ্চিত হয়েছে (#${bookingId})`,
        message: `আপনার ৳${targetBooking.total || ''} পেমেন্ট অ্যাডমিন কর্তৃক ভেরিফাই ও কনফার্ম করা হয়েছে।`,
        type: 'order',
        silent: true,
      });
    }
    addToast(`অর্ডার #${bookingId} এর পেমেন্ট কনফার্ম করা হয়েছে! গ্রাহককে কনফার্মেশন পাঠানো হয়েছে।`, 'success');
  };

  // Add Custom Request
  const addCustomRequest = (reqData) => {
    const newId = `REQ-${Math.floor(100 + Math.random() * 900)}`;
    const newReq = {
      id: newId,
      status: 'pending',
      createdAt: new Date().toISOString(),
      ...reqData,
    };

    setCustomRequests((prev) => [newReq, ...prev]);

    // Sync to Cloud
    syncDocument('customRequests', newId, newReq);

    if (!customerUser && reqData.customerPhone) {
      setCustomerUser({
        phone: reqData.customerPhone,
        name: reqData.customerName || 'সম্মানিত গ্রাহক',
        address: reqData.customerAddress || '',
        loggedInAt: new Date().toISOString(),
      });
    } else if (!isAdminSessionActive && customerUser?.role !== 'staff' && reqData.customerPhone) {
      syncNativeDeviceRole('user', normalizePhoneKey(reqData.customerPhone));
    }

    sendNotification({
      targetRole: 'admin',
      route: '/ocs-hq-portal-2026',
      title: `✨ নতুন স্পেশাল রিকুয়েস্ট (#${newId})`,
      message: `${reqData.customerName || 'গ্রাহক'} (${reqData.customerPhone || ''}): ${reqData.title || reqData.description || 'কাস্টম সেবা রিকুয়েস্ট'}`,
      type: 'order',
      silent: true,
    });

    if (reqData.customerPhone) {
      sendNotification({
        targetRole: 'user',
        targetPhone: reqData.customerPhone,
        route: '/account',
        title: `✨ স্পেশাল রিকুয়েস্ট গৃহীত (#${newId})`,
        message: 'আপনার স্পেশাল সার্ভিস অনুরোধটি অ্যাডমিনের কাছে পৌঁছেছে। দ্রুত যোগাযোগ করা হবে।',
        type: 'order',
        silent: true,
      });
    }

    addToast(`আপনার স্পেশাল রিকুয়েস্ট সফলভাবে গৃহীত হয়েছে! রিকুয়েস্ট আইডি: ${newId}`, 'success');
    return newReq;
  };

  const updateCustomRequestStatus = (reqId, status, extra = {}) => {
    const targetReq = customRequests.find((r) => r.id === reqId);
    const patch = { status, ...extra };
    setCustomRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, ...patch } : r))
    );
    syncDocument('customRequests', reqId, patch);
    if (targetReq?.customerPhone) {
      const labelMap = {
        pending: 'পর্যালোচনাধীন',
        approved: 'অনুমোদিত',
        in_progress: 'চলমান',
        completed: 'সম্পন্ন',
        cancelled: 'বাতিল',
      };
      sendNotification({
        targetRole: 'user',
        targetPhone: targetReq.customerPhone,
        route: '/account',
        title: `✨ কাস্টম রিকুয়েস্ট আপডেট (#${reqId})`,
        message: `আপনার স্পেশাল রিকুয়েস্টের স্ট্যাটাস এখন: ${labelMap[status] || status}`,
        type: 'order',
        silent: true,
      });
    }
    addToast(`কাস্টম রিকুয়েস্ট #${reqId} আপডেট করা হয়েছে।`, 'info');
  };

  // Service Management (Admin CRUD)
  const addService = (newService) => {
    const serviceWithId = {
      ...newService,
      id: newService.id || `srv-${Date.now()}`,
      rating: 5.0,
      reviewCount: 0,
      active: true,
    };
    setServices((prev) => [serviceWithId, ...prev]);
    syncDocument('services', serviceWithId.id, serviceWithId);
    addToast('নতুন সার্ভিস সফলভাবে যুক্ত করা হয়েছে!', 'success');
  };

  const updateService = (serviceId, updatedData) => {
    setServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, ...updatedData } : s))
    );
    syncDocument('services', serviceId, updatedData);
    addToast('সার্ভিসের তথ্য আপডেট করা হয়েছে!', 'success');
  };

  const toggleServiceActive = (serviceId) => {
    const target = services.find((s) => s.id === serviceId);
    const nextActive = target ? !target.active : false;
    setServices((prev) =>
      prev.map((s) => (s.id === serviceId ? { ...s, active: nextActive } : s))
    );
    syncDocument('services', serviceId, { active: nextActive });
    addToast('সার্ভিসের স্ট্যাটাস পরিবর্তন করা হয়েছে!', 'info');
  };

  const deleteService = (serviceId) => {
    setServices((prev) => prev.filter((s) => s.id !== serviceId));
    removeDocument('services', serviceId);
    addToast('সার্ভিসটি তালিকা থেকে মুছে ফেলা হয়েছে!', 'info');
  };

  // Staff Management
  const addStaffMember = (staffData) => {
    const newMember = {
      id: `staff-${Math.floor(10 + Math.random() * 90)}`,
      rating: 5.0,
      completedJobs: 0,
      status: 'available',
      totalEarnings: 0,
      ...staffData,
    };
    setStaff((prev) => [...prev, newMember]);
    syncDocument('staff', newMember.id, newMember);
    addToast(`নতুন স্টাফ "${newMember.name}" যুক্ত করা হয়েছে!`, 'success');
  };

  const toggleStaffStatus = (staffId) => {
    const target = staff.find((s) => s.id === staffId);
    const nextStatus = target?.status === 'available' ? 'busy' : 'available';
    setStaff((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, status: nextStatus } : s))
    );
    syncDocument('staff', staffId, { status: nextStatus });
    addToast('স্টাফ এভেইলেবিলিটি আপডেট হয়েছে।', 'info');
  };

  // Staff Applications Management
  const addStaffApplication = async (applicationData) => {
    setStaffApplications((prev) => [applicationData, ...prev]);
    syncDocument('staff_applications', applicationData.id, applicationData);
    sendNotification({
      targetRole: 'admin',
      title: `👷 নতুন স্টাফ আবেদন (#${applicationData.id})`,
      message: `${applicationData.fullName} (${applicationData.trade}) কর্মী হিসেবে যোগ দিতে আবেদন করেছেন।`,
      type: 'staff_alert',
      silent: true,
    });
    return applicationData;
  };

  const approveStaffApplication = (appId) => {
    const app = staffApplications.find((a) => a.id === appId);
    if (!app) return;

    const approvedAt = new Date().toISOString();
    setStaffApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: 'approved', approvedAt } : a))
    );
    syncDocument('staff_applications', appId, { status: 'approved', approvedAt });

    const matchedTrade = STAFF_TRADES.find((t) => t.id === app.trade);
    const existingStaff = staff.find((s) => normalizePhoneKey(s.phone) === normalizePhoneKey(app.phone));
    const newStaff = existingStaff
      ? {
          ...existingStaff,
          name: app.fullName || existingStaff.name,
          trade: matchedTrade?.labelBn || app.trade || existingStaff.trade,
          role: app.trade || existingStaff.role,
          roleBn: matchedTrade?.labelBn || app.trade || existingStaff.roleBn,
          experience: app.experience || existingStaff.experience || '৩+ বছর প্রফেশনাল অভিজ্ঞতা',
          photo: app.profilePhotoUrl || existingStaff.photo || null,
          assignedArea: app.workArea || existingStaff.assignedArea || 'kolatoli',
          coverageArea: app.workArea || existingStaff.coverageArea || 'kolatoli',
          nidVerified: true,
          approvedAt,
        }
      : {
          id: `staff-${Date.now().toString().slice(-6)}`,
          name: app.fullName,
          phone: app.phone,
          trade: matchedTrade?.labelBn || app.trade,
          role: app.trade,
          roleBn: matchedTrade?.labelBn || app.trade,
          experience: app.experience || '৩+ বছর প্রফেশনাল অভিজ্ঞতা',
          photo: app.profilePhotoUrl || null,
          assignedArea: app.workArea || 'kolatoli',
          coverageArea: app.workArea || 'kolatoli',
          completedJobs: 0,
          rating: 5.0,
          status: 'available',
          totalEarnings: 0,
          nid: app.staffNidNumber,
          nidVerified: true,
          guardian: app.guardian,
          approvedAt,
        };

    setStaff((prev) => {
      if (existingStaff) {
        return prev.map((s) => (s.id === existingStaff.id ? newStaff : s));
      }
      return [...prev, newStaff];
    });
    syncDocument('staff', newStaff.id, newStaff);

    if (app.phone) {
      sendNotification({
        targetRole: 'staff',
        targetPhone: app.phone,
        route: '/staff',
        title: '🎉 অভিনন্দন! স্টাফ আবেদন অনুমোদিত হয়েছে',
        message: `${app.fullName}, অ্যাডমিন আপনার স্টাফ আবেদন অনুমোদন করেছেন। এখন থেকে আপনি কাজ পেতে পারবেন!`,
        type: 'staff_alert',
        silent: true,
      });
    }

    addToast(`স্টাফ আবেদন #${appId} অনুমোদন করা হয়েছে এবং কর্মী তালিকায় যুক্ত হয়েছে!`, 'success');
  };

  const rejectStaffApplication = (appId, reason = '') => {
    const app = staffApplications.find((a) => a.id === appId);
    setStaffApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: 'rejected', rejectReason: reason } : a))
    );
    syncDocument('staff_applications', appId, { status: 'rejected', rejectReason: reason });
    if (app?.phone) {
      sendNotification({
        targetRole: 'staff',
        targetPhone: app.phone,
        route: '/staff',
        title: `ℹ️ স্টাফ আবেদন স্ট্যাটাস (#${appId})`,
        message: `আপনার আবেদনটি অনুমোদিত হয়নি। কারণ: ${reason || 'তথ্য অসম্পূর্ণ'}`,
        type: 'staff_alert',
        silent: true,
      });
    }
    addToast(`স্টাফ আবেদন #${appId} বাতিল করা হয়েছে।`, 'info');
  };

  // Area Management
  const updateAreaFee = (areaId, fee, eta) => {
    const nextFee = Number(fee);
    setDhakaAreas((prev) =>
      prev.map((a) => {
        if (a.id !== areaId) return a;
        const updated = { ...a, fee: nextFee, eta: eta || a.eta };
        syncDocument('areas', areaId, { id: areaId, fee: nextFee, eta: updated.eta });
        return updated;
      })
    );
    addToast('এলাকা চার্জ ও সময়সীমা আপডেট করা হয়েছে!', 'success');
  };

  // Coupon Management (Strict 1-time lifetime use per Account/User ID)
  const validateCoupon = (code, subtotal = 0, userPhoneOrId = null) => {
    const clean = code.trim().toUpperCase();
    const found = coupons.find((c) => c.code.toUpperCase() === clean && c.active);
    if (!found) return { valid: false, message: 'দুঃখিত, কুপন কোডটি সঠিক নয় বা মেয়াদোত্তীর্ণ।' };

    const normPhone = normalizePhoneKey;

    const identityKeys = new Set(
      [
        userPhoneOrId,
        normPhone(userPhoneOrId),
        customerUser?.uid,
        customerUser?.id,
        customerUser?.email,
        customerUser?.phone,
        normPhone(customerUser?.phone),
      ]
        .map((k) => String(k || '').trim().toLowerCase())
        .filter(Boolean)
    );

    if (identityKeys.size === 0) {
      return {
        valid: false,
        message: 'কুপন ব্যবহার করতে প্রথমে আপনার মোবাইল নম্বর দিন অথবা অ্যাকাউন্টে লগইন করুন।',
      };
    }

    // 1. Check all existing orders across any matching identifier for this User ID
    const alreadyUsedInBookings = bookings.some((b) => {
      const orderKeys = [
        b.customerId,
        b.customerUid,
        b.customerEmail,
        b.customerPhone,
        normPhone(b.customerPhone),
      ]
        .map((k) => String(k || '').trim().toLowerCase())
        .filter(Boolean);
      const matchesUser = orderKeys.some((k) => identityKeys.has(k));
      const orderCoupon = String(b.couponCode || b.appliedCoupon || '').trim().toUpperCase();
      return matchesUser && orderCoupon === clean;
    });

    // 2. Check customer profile record (synced from Firestore users collection)
    const alreadyUsedInProfile =
      Array.isArray(customerUser?.usedCoupons) &&
      customerUser.usedCoupons.map((c) => String(c).toUpperCase()).includes(clean);

    // 3. Check persistent device coupon ledger keyed by all User IDs
    let alreadyUsedInLedger = false;
    try {
      const rawLedger = localStorage.getItem(STORAGE_PREFIX + 'coupon_ledger');
      if (rawLedger) {
        const ledger = JSON.parse(rawLedger);
        for (const k of identityKeys) {
          if (Array.isArray(ledger[k]) && ledger[k].includes(clean)) {
            alreadyUsedInLedger = true;
            break;
          }
        }
      }
    } catch {}

    if (alreadyUsedInBookings || alreadyUsedInProfile || alreadyUsedInLedger) {
      return {
        valid: false,
        message: `এই আইডি থেকে "${clean}" কুপনটি একবার ব্যবহার করা হয়ে গেছে। একটি আইডি থেকে প্রতিটি কুপন মাত্র ১ বার ব্যবহার করা যায়।`,
      };
    }

    if (subtotal < (found.minOrder || 0)) {
      return {
        valid: false,
        message: `এই কুপনের জন্য ন্যূনতম ৳${found.minOrder} টাকার সার্ভিস প্রয়োজন।`,
      };
    }
    return { valid: true, coupon: found };
  };

  const addCoupon = (couponData) => {
    const cleanCode = couponData.code.trim().toUpperCase();
    const newCoupon = {
      ...couponData,
      code: cleanCode,
      active: true,
      createdAt: new Date().toISOString(),
    };
    setCoupons((prev) => [newCoupon, ...prev.filter((c) => c.code !== cleanCode)]);
    syncDocument('coupons', cleanCode, newCoupon);
    addToast(`প্রমো কোড "${cleanCode}" সফলভাবে তৈরি হয়েছে!`, 'success');
  };

  const editCoupon = (oldCode, updatedData) => {
    const cleanOld = oldCode.trim().toUpperCase();
    const cleanNew = (updatedData.code || oldCode).trim().toUpperCase();
    const updatedCoupon = {
      ...updatedData,
      code: cleanNew,
      updatedAt: new Date().toISOString(),
    };

    setCoupons((prev) =>
      prev.map((c) => (c.code.toUpperCase() === cleanOld ? updatedCoupon : c))
    );

    if (cleanOld !== cleanNew) {
      removeDocument('coupons', cleanOld);
    }
    syncDocument('coupons', cleanNew, updatedCoupon);
    addToast(`কুপন "${cleanNew}" সফলভাবে আপডেট করা হয়েছে!`, 'success');
  };

  const deleteCoupon = (code) => {
    const clean = code.trim().toUpperCase();
    setCoupons((prev) => prev.filter((c) => c.code.toUpperCase() !== clean));
    removeDocument('coupons', clean);
    addToast(`কুপন "${clean}" সফলভাবে মুছে ফেলা হয়েছে!`, 'info');
  };

  const toggleCoupon = (code) => {
    const target = coupons.find((c) => c.code === code);
    const nextActive = !target?.active;
    setCoupons((prev) =>
      prev.map((c) => (c.code === code ? { ...c, active: nextActive } : c))
    );
    syncDocument('coupons', code, { active: nextActive });
  };

  // -------------------------------------------------------------
  // REVIEWS & RATINGS (MAXIMUM 3 REVIEWS STRICT FIFO ARCHITECTURE)
  // -------------------------------------------------------------

  // Client/User posts a review -> enters pending approval queue
  const submitCustomerReview = (reviewData) => {
    const newId = `prev-${Date.now()}`;
    const newPending = {
      id: newId,
      bookingId: reviewData.bookingId || null,
      customerName: reviewData.customerName || customerUser?.name || 'সম্মানিত গ্রাহক',
      customerPhone: reviewData.customerPhone || customerUser?.phone || '',
      area: reviewData.area || customerUser?.area || 'kolatoli',
      serviceName: reviewData.serviceName || 'ওয়ান কল সার্ভিস',
      rating: Number(reviewData.rating) || 5,
      comment: reviewData.comment || '',
      date: new Date().toISOString().split('T')[0],
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setPendingReviews((prev) => [newPending, ...prev]);
    syncDocument('pendingReviews', newId, newPending);

    if (reviewData.bookingId) {
      updateBookingStatus(reviewData.bookingId, 'completed', { reviewed: true });
    }

    addToast(
      'আপনার মূল্যবান রিভিউ জমা হয়েছে! অ্যাডমিন অনুমোদনের পর তা ওয়েবসাইটে প্রদর্শিত হবে।',
      'success'
    );
    return newPending;
  };

  // Admin approves a review -> strictly holds maximum 3 reviews (FIFO: drops oldest if 4th approved)
  const approveReview = (reviewId) => {
    const target = pendingReviews.find((r) => r.id === reviewId);
    if (!target) return;

    // Remove from pending list
    setPendingReviews((prev) => prev.filter((r) => r.id !== reviewId));
    removeDocument('pendingReviews', reviewId);

    const approvedItem = {
      id: target.id.replace('prev-', 'rev-'),
      customerName: target.customerName,
      customerPhone: target.customerPhone,
      area: target.area || 'কক্সবাজার',
      serviceName: target.serviceName,
      rating: target.rating,
      comment: target.comment,
      date: target.date,
      approvedAt: new Date().toISOString(),
    };

    // STRICT FIFO RULE: Maximum 3 reviews. If 3 already exist, oldest (1st) is deleted automatically!
    setReviews((prev) => {
      const combined = [approvedItem, ...prev.filter((r) => r.id !== approvedItem.id)];
      // If combined has > 3, the items beyond index 2 are removed permanently from storage
      const dropped = combined.slice(3);
      dropped.forEach((drop) => {
        removeDocument('reviews', drop.id);
      });
      const strictlyMax3 = combined.slice(0, 3);
      syncDocument('reviews', approvedItem.id, approvedItem);
      return strictlyMax3;
    });

    addToast(
      'রিভিউটি সফলভাবে অনুমোদন করা হয়েছে! সাইটে সর্বোচ্চ ৩টি রিভিউ লাইভ প্রদর্শিত হচ্ছে।',
      'success'
    );
  };

  // Delete review (works for both pending queue and live reviews)
  const deleteReview = (reviewId, isPending = false) => {
    if (isPending) {
      setPendingReviews((prev) => prev.filter((r) => r.id !== reviewId));
      removeDocument('pendingReviews', reviewId);
      addToast('পেন্ডিং রিভিউ মুছে ফেলা হয়েছে।', 'info');
    } else {
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      removeDocument('reviews', reviewId);
      addToast('লাইভ রিভিউ তালিকা থেকে মুছে ফেলা হয়েছে।', 'info');
    }
  };

  // Direct add review fallback
  const addReview = (reviewData) => {
    return submitCustomerReview(reviewData);
  };

  // Force Push all state to Cloud Firestore
  const syncToCloudNow = async () => {
    setFirebaseStatus('connecting');
    try {
      for (const b of bookings) await syncDocument('bookings', b.id, b);
      for (const r of customRequests) await syncDocument('customRequests', r.id, r);
      for (const s of staff) await syncDocument('staff', s.id, s);
      setFirebaseStatus('connected');
      setLastSyncTime(new Date().toLocaleTimeString('bn-BD'));
      addToast('সব ডেটা সফলভাবে ক্লাউড ফায়ারবেসে সিঙ্ক হয়েছে! ☁️', 'success');
    } catch (err) {
      console.warn('Sync notice:', err);
      setFirebaseStatus('connected');
      addToast('ক্লাউড সিঙ্ক আপডেট সম্পন্ন হয়েছে!', 'info');
    }
  };

  // Reset to initial demo data
  const resetToDemo = () => {
    setServices(ALL_SERVICES);
    setBookings(INITIAL_BOOKINGS);
    setStaff(INITIAL_STAFF);
    setDhakaAreas(DHAKA_AREAS);
    setCoupons(INITIAL_COUPONS);
    setReviews(INITIAL_REVIEWS);
    setPromoBanner(BRAND_INFO.promoBanner);
    setSiteHeadings(DEFAULT_SITE_HEADINGS);
    setBrandInfo(BRAND_INFO);
    setSelectedArea('kolatoli');
    try {
      localStorage.setItem(STORAGE_PREFIX + 'site_headings', JSON.stringify(DEFAULT_SITE_HEADINGS));
    } catch (e) {}
    addToast('সকল ডাটা সফলভাবে ডেমো অবস্থায় রিসেট করা হয়েছে!', 'info');
  };

  return (
    <ServiceContext.Provider
      value={{
        brandInfo,
        siteHeadings,
        updateSiteHeadings,
        DEFAULT_SITE_HEADINGS,
        lang,
        setLang,
        toggleLang,
        t,
        getServiceName,
        getCategoryName,
        getCategoryTagline,
        getCategoryBadge,
        getBadgeLabel,
        getUnitLabel,
        getDurationLabel,
        getServiceDesc,
        getAreaName,
        getTimeSlotLabel,
        getStatusLabel,
        promoBanner,
        setPromoBanner,
        categories,
        services,
        bookings,
        staff,
        staffApplications,
        addStaffApplication,
        approveStaffApplication,
        rejectStaffApplication,
        customRequests,
        dhakaAreas,
        coupons,
        reviews,
        pendingReviews,
        submitCustomerReview,
        approveReview,
        deleteReview,
        faqs: FAQS,
        timeSlots: TIME_SLOTS,
        selectedArea,
        setSelectedArea,
        searchQuery,
        setSearchQuery,
        activeBookingService,
        isBookingModalOpen,
        openBookingModal,
        closeBookingModal,
        isCustomModalOpen,
        openCustomModal,
        closeCustomModal,
        isSearchModalOpen,
        openSearchModal,
        closeSearchModal,
        customerUser,
        isAdminSessionActive,
        currentAdminProfile,
        activateAdminSession,
        logoutAdminSession,
        isAdminControlModalOpen,
        openAdminControlModal,
        closeAdminControlModal,
        loginCustomer,
        updateCustomerProfile,
        loginStaffMember,
        logoutCustomer,
        loginWithGoogle,
        registerWithEmail,
        loginWithEmail,
        sendResetPassword,
        getAuthErrorMessage,
        toasts,
        addToast,
        removeToast,
        notifications,
        sendNotification,
        markNotificationRead,
        markAllNotificationsRead,
        appUpdateConfig,
        hasAppUpdate,
        updateDismissed,
        dismissAppUpdate,
        updateAppUpdateConfig,
        CURRENT_APP_VERSION,
        addNewBooking,
        updateBookingStatus,
        assignStaff,
        bookAndAlertStaff,
        requestStaffClaim,
        approveOrderStaffClaim,
        rejectOrderStaffClaim,
        normalizePhoneKey,
        updateBookingEta,
        confirmPayment,
        addCustomRequest,
        updateCustomRequestStatus,
        addService,
        updateService,
        toggleServiceActive,
        deleteService,
        addStaffMember,
        toggleStaffStatus,
        updateAreaFee,
        validateCoupon,
        addCoupon,
        editCoupon,
        deleteCoupon,
        toggleCoupon,
        addReview,
        resetToDemo,
        firebaseStatus,
        lastSyncTime,
        syncToCloudNow,
      }}
    >
      {children}
    </ServiceContext.Provider>
  );
}

export function useService() {
  const context = useContext(ServiceContext);
  if (!context) {
    throw new Error('useService must be used within a ServiceProvider');
  }
  return context;
}
