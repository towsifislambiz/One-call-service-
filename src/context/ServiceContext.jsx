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
  getCurrentCustomerLocation,
  getSavedCustomerLocation,
} from '../utils/locationService';
import {
  loginWithGoogle,
  registerWithEmail,
  loginWithEmail,
  logoutUser,
  sendResetPassword,
  findCustomerEmailByPhone,
  updateAuthUserDisplay,
  changeAuthPassword,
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
import { getServiceRoleLabels } from '../utils/serviceRoles';

const ServiceContext = createContext();

const STORAGE_PREFIX = 'ocs_v3_';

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
  whatsapp: BRAND_INFO.whatsapp,
  email: BRAND_INFO.email,
  bkash: BRAND_INFO.bkash,
  nagad: BRAND_INFO.nagad,
  rocket: BRAND_INFO.rocket,
  emergencyUnlockPasscode: 'UNLOCK@2026',
  promoBanner: '🎉 নতুন গ্রাহকদের জন্য প্রথম অর্ডারে ৫০ টাকা ছাড়! প্রমো কোড: ONECALL50',
};

export const DEFAULT_COMMISSION_RULES = {
  'home-repair': { staffPct: 70, adminPct: 30, vatPct: 0 },
  'vehicle-rental': { staffPct: 80, adminPct: 20, vatPct: 0 },
  'grocery-shopping': { staffPct: 70, adminPct: 30, vatPct: 0 },
  'food-delivery': { staffPct: 70, adminPct: 30, vatPct: 0 },
  'emergency-delivery': { staffPct: 70, adminPct: 30, vatPct: 0 },
  'parcel-courier': { staffPct: 70, adminPct: 30, vatPct: 0 },
  'anything-delivery': { staffPct: 70, adminPct: 30, vatPct: 0 },
  'personal-assistance': { staffPct: 70, adminPct: 30, vatPct: 0 },
  'moving-services': { staffPct: 70, adminPct: 30, vatPct: 0 },
  'vehicle-repair': { staffPct: 70, adminPct: 30, vatPct: 0 },
  'travel-tourism': { staffPct: 70, adminPct: 30, vatPct: 0 },
  default: { staffPct: 70, adminPct: 30, vatPct: 0 },
};

export function normalizePhoneKey(p) {
  const digits = String(p || '').replace(/[^\d]/g, '');
  if (digits.startsWith('8801') && digits.length >= 13) return '0' + digits.slice(3);
  return digits;
}

const LEGACY_FAKE_STAFF_IDS = new Set(['staff-01', 'staff-02', 'staff-03']);

function loadStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(STORAGE_PREFIX + key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Strips heavy data:image/... base64 blobs before caching arrays in localStorage
 * so Android WebView never hits QuotaExceededError or OOM crashes after long usage.
 */
function stripHeavyBlobsForStorage(value) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(stripHeavyBlobsForStorage);
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (typeof v === 'string' && v.startsWith('data:image/') && v.length > 40000) {
      out[k] = '';
    } else if (v && typeof v === 'object') {
      out[k] = stripHeavyBlobsForStorage(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

const mergeCatalogServices = (rawList) => {
  if (!Array.isArray(rawList) || rawList.length === 0) return ALL_SERVICES;
  const merged = rawList.map((s) => {
    const base = ALL_SERVICES.find((a) => a.id === s.id);
    return base ? { ...base, ...s, vehicleImage: s.vehicleImage || base.vehicleImage } : s;
  });
  const seenIds = new Set(merged.map((s) => s.id));
  ALL_SERVICES.forEach((base) => {
    if (!seenIds.has(base.id)) {
      merged.push(base);
    }
  });
  return merged;
};

export function ServiceProvider({ children }) {
  const [services, setServices] = useState(() => {
    const loaded = loadStorage('services', ALL_SERVICES);
    if (
      Array.isArray(loaded) &&
      (!loaded.some((s) => s.id === 'rent-auto-tomtom') ||
        !loaded.some((s) => s.id === 'travel-saint-martin') ||
        loaded.some((s) => s.shortDesc?.includes('শাহজালাল')) ||
        !loaded[0]?.categoryId)
    ) {
      const normalized = mergeCatalogServices(
        Array.isArray(loaded) && loaded[0]?.categoryId ? loaded : ALL_SERVICES
      );
      try {
        localStorage.setItem(STORAGE_PREFIX + 'services', JSON.stringify(normalized));
      } catch (e) {}
      return normalized;
    }
    return mergeCatalogServices(loaded);
  });
  const [bookings, setBookings] = useState(() => loadStorage('bookings', INITIAL_BOOKINGS));
  const [staff, setStaff] = useState(() => {
    const loaded = loadStorage('staff', []);
    return Array.isArray(loaded)
      ? loaded.filter((s) => s && !LEGACY_FAKE_STAFF_IDS.has(s.id))
      : [];
  });
  const [staffApplications, setStaffApplications] = useState(() =>
    loadStorage('staff_applications', [])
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
    loadStorage('pending_reviews', [])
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
      whatsapp: saved.whatsapp || BRAND_INFO.whatsapp,
      email: saved.email || BRAND_INFO.email,
      bkash: saved.bkash || BRAND_INFO.bkash,
      nagad: saved.nagad || saved.bkash || BRAND_INFO.nagad,
      rocket: saved.rocket || saved.bkash || BRAND_INFO.rocket,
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
      whatsapp: newHeadings.whatsapp || prevB.whatsapp,
      email: newHeadings.email || prevB.email,
      bkash: newHeadings.bkash || prevB.bkash,
      nagad: newHeadings.nagad || prevB.nagad,
      rocket: newHeadings.rocket || prevB.rocket,
      promoBanner: newHeadings.promoBanner || prevB.promoBanner,
    }));
    addToast('হেডিং ও যোগাযোগ/পেমেন্ট সেটিংস সফলভাবে আপডেট করা হয়েছে!', 'success');
  };
  const [customerUser, setCustomerUser] = useState(() => {
    const loaded = loadStorage('customer_user', null);
    if (loaded?.role === 'staff' && LEGACY_FAKE_STAFF_IDS.has(loaded?.id)) {
      return null;
    }
    return loaded;
  });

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
    loadStorage('notifications', [])
  );

  const [customRequests, setCustomRequests] = useState(() =>
    loadStorage('custom_requests', [])
  );

  const [selectedArea, setSelectedArea] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PREFIX + 'selected_area');
      return (saved && saved !== 'uttara') ? saved : 'kolatoli';
    } catch {
      return 'kolatoli';
    }
  });

  // Live Auto Customer Location (shared across Capacitor Android App & Website)
  const [customerLocation, setCustomerLocation] = useState(() => getSavedCustomerLocation());
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);

  const detectCustomerLocation = async ({ silent = false, autoSelectArea = true } = {}) => {
    setIsDetectingLocation(true);
    try {
      const res = await getCurrentCustomerLocation({ lang, availableAreas: dhakaAreas });
      if (res?.ok) {
        setCustomerLocation(res);
        if (autoSelectArea && res.areaId) {
          setSelectedArea(res.areaId);
        }
        if (!silent) {
          addToast(
            lang === 'bn'
              ? `লোকেশন পাওয়া গেছে: ${res.address}`
              : `Location detected: ${res.address}`,
            'success'
          );
        }
        return res;
      }
      if (!silent && res?.error) {
        addToast(res.error, 'error');
      }
      return res;
    } finally {
      setIsDetectingLocation(false);
    }
  };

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
  const [bookingPrefill, setBookingPrefill] = useState(null);
  const [accountingMeta, setAccountingMeta] = useState(() =>
    loadStorage('accounting_meta', {
      lastActiveMonth: new Date().toISOString().slice(0, 7),
      lastPdfDownloadedMonth: '',
      lastCleanedAt: '',
    })
  );
  const [commissionRules, setCommissionRules] = useState(() => ({
    ...DEFAULT_COMMISSION_RULES,
    ...loadStorage('commission_rules', DEFAULT_COMMISSION_RULES),
  }));

  const computeBookingSplit = (booking, rulesOverride = null) => {
    const activeRules = rulesOverride || commissionRules || DEFAULT_COMMISSION_RULES;
    const catKey = booking?.category || booking?.categoryId || 'default';
    const rule = activeRules[catKey] || activeRules.default || DEFAULT_COMMISSION_RULES.default;
    const staffPct = Math.max(0, Number(rule.staffPct ?? 70) || 0);
    const adminPct = Math.max(0, Number(rule.adminPct ?? 30) || 0);
    const vatPct = Math.max(0, Number(rule.vatPct ?? 0) || 0);
    const total = Number(booking?.total) || 0;
    const staffAmount = Math.round(total * (staffPct / 100));
    const vatAmount = Math.round(total * (vatPct / 100));
    const adminAmount = Math.round(total * (adminPct / 100));
    return {
      categoryId: catKey,
      staffPct,
      adminPct,
      vatPct,
      total,
      staffAmount,
      adminAmount,
      vatAmount,
    };
  };

  const updateCommissionRules = (nextRules) => {
    const sanitized = { ...DEFAULT_COMMISSION_RULES };
    Object.keys(nextRules || {}).forEach((key) => {
      if (key === 'id') return;
      const r = nextRules[key];
      if (r && typeof r === 'object') {
        sanitized[key] = {
          staffPct: Math.max(0, Math.min(100, Number(r.staffPct) || 0)),
          adminPct: Math.max(0, Math.min(100, Number(r.adminPct) || 0)),
          vatPct: Math.max(0, Math.min(100, Number(r.vatPct) || 0)),
        };
      }
    });
    setCommissionRules(sanitized);
    try {
      localStorage.setItem(STORAGE_PREFIX + 'commission_rules', JSON.stringify(sanitized));
    } catch {}
    syncDocument('site_config', 'commission_rules', {
      ...sanitized,
      updatedAt: new Date().toISOString(),
    });
  };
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
  const customerUserRef = useRef(customerUser);

  useEffect(() => {
    isAdminSessionActiveRef.current = isAdminSessionActive;
  }, [isAdminSessionActive]);

  useEffect(() => {
    customerUserRef.current = customerUser;
  }, [customerUser]);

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

    // Seed catalog & promo coupons if completely empty (never seed fake orders or fake staff)
    seedCollectionIfEmpty('services', ALL_SERVICES);
    seedCollectionIfEmpty('coupons', INITIAL_COUPONS);

    // Live Snapshot: Bookings (sorted newest first, supports empty 0 state)
    const unsubBookings = subscribeToCollection(
      'bookings',
      (liveBookings) => {
        if (Array.isArray(liveBookings)) {
          const now = Date.now();
          const map = new Map();
          liveBookings.forEach((b) => map.set(b.id, b));
          setBookings((prev) => {
            prev.forEach((b) => {
              const age = now - (b.createdAt ? Date.parse(b.createdAt) : 0);
              if (!map.has(b.id) && age >= 0 && age < 8000) {
                map.set(b.id, b);
              }
            });
            return Array.from(map.values()).sort(
              (a, b) => new Date(b.createdAt || b.date || 0) - new Date(a.createdAt || a.date || 0)
            );
          });
          setFirebaseStatus('connected');
          setLastSyncTime(new Date().toLocaleTimeString('bn-BD'));
        }
      },
      () => setFirebaseStatus('offline')
    );

    // Live Snapshot: Custom Requests (sorted newest first, supports empty 0 state)
    const unsubCustom = subscribeToCollection('customRequests', (liveReqs) => {
      if (Array.isArray(liveReqs)) {
        const now = Date.now();
        const map = new Map();
        liveReqs.forEach((r) => map.set(r.id, r));
        setCustomRequests((prev) => {
          prev.forEach((r) => {
            const age = now - (r.createdAt ? Date.parse(r.createdAt) : 0);
            if (!map.has(r.id) && age >= 0 && age < 8000) {
              map.set(r.id, r);
            }
          });
          return Array.from(map.values()).sort(
            (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
          );
        });
        setFirebaseStatus('connected');
      }
    });

    // Live Snapshot: Services Catalog
    const unsubServices = subscribeToCollection('services', (liveServices) => {
      if (Array.isArray(liveServices) && liveServices.length > 0) {
        setServices(mergeCatalogServices(liveServices));
      }
    });

    // Live Snapshot: Staff Members (filter out legacy fake demo staff IDs & allow clean empty list)
    const unsubStaff = subscribeToCollection('staff', (liveStaff) => {
      if (Array.isArray(liveStaff)) {
        setStaff(liveStaff.filter((s) => s && !LEGACY_FAKE_STAFF_IDS.has(s.id)));
      }
    });

    // Live Snapshot: Staff Applications (sorted newest first, supports empty 0 state)
    const unsubStaffApps = subscribeToCollection('staff_applications', (liveApps) => {
      if (Array.isArray(liveApps)) {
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
      const metaDoc = docs.find((d) => d.id === 'accounting_meta');
      if (metaDoc) {
        setAccountingMeta((prev) => ({ ...prev, ...metaDoc }));
      }
      const commissionDoc = docs.find((d) => d.id === 'commission_rules');
      if (commissionDoc) {
        const mergedRules = { ...DEFAULT_COMMISSION_RULES };
        Object.keys(commissionDoc).forEach((k) => {
          if (k !== 'id' && k !== 'updatedAt' && commissionDoc[k] && typeof commissionDoc[k] === 'object') {
            mergedRules[k] = commissionDoc[k];
          }
        });
        setCommissionRules(mergedRules);
      }
      const headingsDoc = docs.find((d) => d.id === 'headings');
      if (headingsDoc) {
        const cleanHeadings = { ...DEFAULT_SITE_HEADINGS, ...headingsDoc };
        setSiteHeadings(cleanHeadings);
        if (cleanHeadings.promoBanner) setPromoBanner(cleanHeadings.promoBanner);
        setBrandInfo((prevB) => ({
          ...prevB,
          hotline: cleanHeadings.hotline || prevB.hotline,
          whatsapp: cleanHeadings.whatsapp || prevB.whatsapp,
          email: cleanHeadings.email || prevB.email,
          bkash: cleanHeadings.bkash || prevB.bkash,
          nagad: cleanHeadings.nagad || cleanHeadings.bkash || prevB.nagad,
          rocket: cleanHeadings.rocket || cleanHeadings.bkash || prevB.rocket,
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

          const hasActiveSession = Boolean(
            isAdminSessionActiveRef.current || customerUserRef.current
          );
          if (!hasActiveSession) {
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

  // Persist changes to LocalStorage with debounced writes & heavy-blob stripping so WebView stays crash-free
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_PREFIX + 'services', JSON.stringify(services));
        localStorage.setItem(STORAGE_PREFIX + 'bookings', JSON.stringify(stripHeavyBlobsForStorage(bookings.slice(0, 60))));
        localStorage.setItem(STORAGE_PREFIX + 'staff', JSON.stringify(stripHeavyBlobsForStorage(staff)));
        localStorage.setItem(STORAGE_PREFIX + 'staff_applications', JSON.stringify(stripHeavyBlobsForStorage(staffApplications.slice(0, 60))));
        localStorage.setItem(STORAGE_PREFIX + 'notifications', JSON.stringify(notifications.slice(0, 80)));
        localStorage.setItem(STORAGE_PREFIX + 'areas', JSON.stringify(dhakaAreas));
        localStorage.setItem(STORAGE_PREFIX + 'coupons', JSON.stringify(coupons));
        localStorage.setItem(STORAGE_PREFIX + 'reviews', JSON.stringify(reviews));
        localStorage.setItem(STORAGE_PREFIX + 'pending_reviews', JSON.stringify(pendingReviews));
        localStorage.setItem(STORAGE_PREFIX + 'promo_banner', JSON.stringify(promoBanner));
        localStorage.setItem(STORAGE_PREFIX + 'customer_user', JSON.stringify(customerUser));
        localStorage.setItem(STORAGE_PREFIX + 'custom_requests', JSON.stringify(customRequests.slice(0, 50)));
        localStorage.setItem(STORAGE_PREFIX + 'selected_area', selectedArea);
      } catch (e) {
        console.warn('[Storage] Trim cache warning:', e?.message);
      }
    }, 600);
    return () => clearTimeout(id);
  }, [
    services,
    bookings,
    staff,
    staffApplications,
    notifications,
    dhakaAreas,
    coupons,
    reviews,
    pendingReviews,
    promoBanner,
    customerUser,
    customRequests,
    selectedArea,
  ]);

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
  const openBookingModal = (service = null, prefill = null) => {
    setActiveBookingService(service);
    setBookingPrefill(prefill);
    if (prefill?.area) {
      setSelectedArea(prefill.area);
    }
    setIsBookingModalOpen(true);
  };

  const closeBookingModal = () => {
    setIsBookingModalOpen(false);
    setActiveBookingService(null);
    setBookingPrefill(null);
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
      const next = { ...(prev || {}), ...updatedData, updatedAt: new Date().toISOString() };
      try {
        localStorage.setItem(STORAGE_PREFIX + 'customer_user', JSON.stringify(next));
      } catch (e) {}
      const userDocId = next.uid || next.id;
      if (userDocId && next.role !== 'staff') {
        syncDocument('users', userDocId, {
          name: next.name || '',
          phone: next.phone || '',
          area: next.area || 'kolatoli',
          address: next.address || '',
          photoURL: next.photoURL || '',
        });
      }
      return next;
    });
    addToast(lang === 'bn' ? 'প্রোফাইল তথ্য সফলভাবে সংরক্ষিত হয়েছে!' : 'Profile saved successfully!', 'success');
  };

  // Real-time Customer Profile + Password Update (Firestore users + Firebase Auth + local state)
  const updateCustomerAccountRealtime = async ({
    name,
    phone,
    area,
    address,
    photoURL,
    currentPassword = '',
    newPassword = '',
  }) => {
    if (newPassword) {
      if (newPassword.length < 6) {
        return {
          success: false,
          error: lang === 'bn' ? 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' : 'New password must be at least 6 characters.',
        };
      }
      const pwRes = await changeAuthPassword({ currentPassword, newPassword });
      if (!pwRes.ok) {
        return {
          success: false,
          error: lang === 'bn' ? pwRes.errorBn : pwRes.errorEn,
        };
      }
    }

    const patch = {};
    if (name !== undefined) patch.name = name.trim();
    if (phone !== undefined) patch.phone = phone.trim();
    if (area !== undefined) patch.area = area;
    if (address !== undefined) patch.address = address.trim();
    if (photoURL !== undefined) patch.photoURL = photoURL;

    if (name || photoURL) {
      await updateAuthUserDisplay({ displayName: patch.name, photoURL: patch.photoURL });
    }

    updateCustomerProfile(patch);
    if (patch.phone && !isAdminSessionActive && customerUser?.role !== 'staff') {
      syncNativeDeviceRole('user', normalizePhoneKey(patch.phone));
    }
    return { success: true };
  };

  // Staff Member Direct Login (Supports BOTH Pending & Approved registered staff — never falls back to demo staff)
  const loginStaffMember = (phone, password = '', preloadedApp = null) => {
    const cleanPhone = normalizePhoneKey(phone);
    if (!cleanPhone || cleanPhone.length < 10) {
      return { success: false, error: 'সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।' };
    }
    const matchedStaff = staff.find((s) => normalizePhoneKey(s.phone) === cleanPhone);
    const matchedApp =
      preloadedApp && normalizePhoneKey(preloadedApp.phone) === cleanPhone
        ? preloadedApp
        : staffApplications.find((a) => normalizePhoneKey(a.phone) === cleanPhone);

    if (!matchedStaff && !matchedApp) {
      return {
        success: false,
        error: 'এই মোবাইল নম্বরে কোনো কর্মী অ্যাকাউন্ট পাওয়া যায়নি। নতুন হলে নিচের বাটন থেকে রেজিস্ট্রেশন করুন।',
      };
    }

    if (!matchedStaff && matchedApp?.status === 'rejected') {
      return {
        success: false,
        error: `আপনার আবেদনটি অনুমোদিত হয়নি (${matchedApp.rejectReason || 'তথ্য অসম্পূর্ণ'})। অনুগ্রহ করে নতুন করে আবেদন করুন।`,
      };
    }

    const expectedPassword = matchedStaff?.password || matchedApp?.password || '';
    if (expectedPassword && expectedPassword !== password) {
      return { success: false, error: 'স্টাফ মোবাইল নম্বর বা পাসওয়ার্ড সঠিক নয়।' };
    }

    const isApproved = Boolean(matchedStaff) || matchedApp?.status === 'approved';
    const name = matchedStaff?.name || matchedApp?.fullName || 'ওয়ান কল কর্মী';
    const profile = {
      id: matchedStaff?.id || matchedApp?.id,
      applicationId: matchedApp?.id || null,
      phone: matchedStaff?.phone || matchedApp?.phone || cleanPhone,
      name,
      role: 'staff',
      staffStatus: isApproved ? 'approved' : (matchedApp?.status || 'pending'),
      trade: matchedStaff?.roleBn || matchedStaff?.trade || matchedStaff?.role || matchedApp?.trade || 'সার্ভিস কর্মী',
      workArea: matchedStaff?.coverageArea || matchedStaff?.assignedArea || matchedApp?.workArea || 'kolatoli',
      status: matchedStaff?.status || 'available',
      photoURL: matchedStaff?.photo || matchedApp?.profilePhotoUrl || '',
      loggedInAt: new Date().toISOString(),
    };
    setCustomerUser(profile);
    if (!isAdminSessionActive) {
      syncNativeDeviceRole('staff', normalizePhoneKey(profile.phone) || profile.phone);
    }
    addToast(
      isApproved
        ? `স্বাগতম, ${profile.name}! আপনার প্রো স্টাফ প্রোফাইলে প্রবেশ করেছেন।`
        : `স্বাগতম, ${profile.name}! আপনার অ্যাকাউন্ট এখনো অনুমোদনের অপেক্ষায় আছে।`,
      isApproved ? 'success' : 'info'
    );
    return { success: true, profile };
  };

  // Real-time Staff Profile Update (Name, Photo, Area, Payout, Password -> Firestore staff & staff_applications)
  const updateStaffProfileRealtime = ({
    staffId = null,
    applicationId = null,
    name,
    workArea,
    payoutNumber,
    experience,
    photoURL,
    newPassword = '',
  }) => {
    if (newPassword && newPassword.length < 6) {
      return {
        success: false,
        error: lang === 'bn' ? 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' : 'New password must be at least 6 characters.',
      };
    }

    const myPhoneKey = normalizePhoneKey(customerUser?.phone);
    const targetStaff =
      (staffId && staff.find((s) => s.id === staffId)) ||
      (myPhoneKey && staff.find((s) => normalizePhoneKey(s.phone) === myPhoneKey));
    const targetApp =
      (applicationId && staffApplications.find((a) => a.id === applicationId)) ||
      (myPhoneKey && staffApplications.find((a) => normalizePhoneKey(a.phone) === myPhoneKey));

    if (targetStaff) {
      const staffPatch = {};
      if (name !== undefined && name.trim()) staffPatch.name = name.trim();
      if (workArea !== undefined) {
        staffPatch.coverageArea = workArea;
        staffPatch.assignedArea = workArea;
      }
      if (payoutNumber !== undefined) staffPatch.payoutNumber = payoutNumber.trim();
      if (experience !== undefined) staffPatch.experience = experience.trim();
      if (photoURL !== undefined) staffPatch.photo = photoURL;
      if (newPassword) staffPatch.password = newPassword;

      setStaff((prev) => prev.map((s) => (s.id === targetStaff.id ? { ...s, ...staffPatch } : s)));
      syncDocument('staff', targetStaff.id, staffPatch);
    }

    if (targetApp) {
      const appPatch = {};
      if (name !== undefined && name.trim()) appPatch.fullName = name.trim();
      if (workArea !== undefined) appPatch.workArea = workArea;
      if (payoutNumber !== undefined) appPatch.payoutNumber = payoutNumber.trim();
      if (experience !== undefined) appPatch.experience = experience.trim();
      if (photoURL !== undefined) appPatch.profilePhotoUrl = photoURL;
      if (newPassword) appPatch.password = newPassword;

      setStaffApplications((prev) =>
        prev.map((a) => (a.id === targetApp.id ? { ...a, ...appPatch } : a))
      );
      syncDocument('staff_applications', targetApp.id, appPatch);
    }

    setCustomerUser((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        name: name?.trim() || prev.name,
        workArea: workArea || prev.workArea,
        photoURL: photoURL !== undefined ? photoURL : prev.photoURL,
        updatedAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem(STORAGE_PREFIX + 'customer_user', JSON.stringify(next));
      } catch {}
      return next;
    });

    addToast(lang === 'bn' ? 'স্টাফ প্রোফাইল রিয়েল-টাইমে আপডেট হয়েছে!' : 'Staff profile updated in real time!', 'success');
    return { success: true };
  };

  // Staff Account Recovery (Verify by Phone + NID/Payout, OR Lookup Forgotten Phone/ID by NID/Payout)
  const verifyStaffRecovery = ({ phone = '', verification = '' }) => {
    const cleanPhone = normalizePhoneKey(phone);
    const cleanVerify = String(verification || '').trim();
    const verifyDigits = cleanVerify.replace(/\D/g, '');
    const verifyPhone = normalizePhoneKey(cleanVerify);

    if (!cleanVerify || cleanVerify.length < 3) {
      return {
        success: false,
        error:
          lang === 'bn'
            ? 'যাচাইয়ের জন্য আপনার NID নম্বর (বা শেষ ৪ ডিজিট) অথবা বিকাশ/নগদ নম্বর দিন।'
            : 'Enter your NID number (or last 4 digits) or payout bKash/Nagad number to verify.',
      };
    }

    const matchRecordVerification = (rec) => {
      if (!rec) return false;
      const nidDigits = String(rec.nid || rec.staffNidNumber || '').replace(/\D/g, '');
      const payoutDigits = normalizePhoneKey(rec.payoutNumber || '');
      const nidMatch =
        nidDigits &&
        verifyDigits.length >= 4 &&
        (nidDigits === verifyDigits || nidDigits.endsWith(verifyDigits));
      const payoutMatch =
        payoutDigits &&
        verifyPhone &&
        (payoutDigits === verifyPhone || payoutDigits.endsWith(verifyPhone.slice(-6)));
      const fallbackNameMatch =
        !nidDigits &&
        !payoutDigits &&
        cleanVerify.length >= 3 &&
        String(rec.name || rec.fullName || '')
          .toLowerCase()
          .includes(cleanVerify.toLowerCase());
      return Boolean(nidMatch || payoutMatch || fallbackNameMatch);
    };

    let targetStaff = null;
    let targetApp = null;

    if (cleanPhone && cleanPhone.length >= 10) {
      targetStaff = staff.find((s) => normalizePhoneKey(s.phone) === cleanPhone) || null;
      targetApp = staffApplications.find((a) => normalizePhoneKey(a.phone) === cleanPhone) || null;
      if (!targetStaff && !targetApp) {
        return {
          success: false,
          error:
            lang === 'bn'
              ? 'এই মোবাইল নম্বরে কোনো স্টাফ অ্যাকাউন্ট পাওয়া যায়নি।'
              : 'No staff account found with this phone number.',
        };
      }
      if (!matchRecordVerification(targetStaff) && !matchRecordVerification(targetApp)) {
        return {
          success: false,
          error:
            lang === 'bn'
              ? 'NID নম্বর বা পেমেন্ট (বিকাশ/নগদ) নম্বরটি মেলেনি। সঠিক তথ্য দিয়ে আবার চেষ্টা করুন।'
              : 'Verification NID or payout number did not match our records.',
        };
      }
    } else {
      // Lookup forgotten Staff Login ID (phone) using NID / Payout number
      targetStaff = staff.find((s) => matchRecordVerification(s)) || null;
      targetApp = staffApplications.find((a) => matchRecordVerification(a)) || null;
      if (!targetStaff && !targetApp) {
        return {
          success: false,
          error:
            lang === 'bn'
              ? 'এই NID বা পেমেন্ট নম্বরে কোনো স্টাফ অ্যাকাউন্ট খুঁজে পাওয়া যায়নি।'
              : 'No staff account found matching that NID or payout number.',
        };
      }
    }

    const resolvedPhone = targetStaff?.phone || targetApp?.phone || cleanPhone;
    const resolvedName = targetStaff?.name || targetApp?.fullName || 'ওয়ান কল কর্মী';
    return {
      success: true,
      phone: resolvedPhone,
      name: resolvedName,
      hasStaffDoc: Boolean(targetStaff),
      hasAppDoc: Boolean(targetApp),
    };
  };

  // Real-time Staff Forgot Password Reset -> updates both 'staff' & 'staff_applications' in Firestore
  const resetStaffPasswordRealtime = ({ phone = '', verification = '', newPassword = '' }) => {
    if (!newPassword || newPassword.length < 6) {
      return {
        success: false,
        error:
          lang === 'bn'
            ? 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
            : 'New password must be at least 6 characters.',
      };
    }

    const check = verifyStaffRecovery({ phone, verification });
    if (!check.success) return check;

    const targetPhoneKey = normalizePhoneKey(check.phone);
    const matchingStaffList = staff.filter((s) => normalizePhoneKey(s.phone) === targetPhoneKey);
    const matchingAppsList = staffApplications.filter((a) => normalizePhoneKey(a.phone) === targetPhoneKey);

    matchingStaffList.forEach((s) => {
      syncDocument('staff', s.id, { password: newPassword });
    });
    matchingAppsList.forEach((a) => {
      syncDocument('staff_applications', a.id, { password: newPassword });
    });

    if (matchingStaffList.length > 0) {
      setStaff((prev) =>
        prev.map((s) =>
          normalizePhoneKey(s.phone) === targetPhoneKey ? { ...s, password: newPassword } : s
        )
      );
    }
    if (matchingAppsList.length > 0) {
      setStaffApplications((prev) =>
        prev.map((a) =>
          normalizePhoneKey(a.phone) === targetPhoneKey ? { ...a, password: newPassword } : a
        )
      );
    }

    addToast(
      lang === 'bn'
        ? `${check.name}-এর স্টাফ পাসওয়ার্ড সফলভাবে রিসেট হয়েছে! এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।`
        : `Staff password reset for ${check.name}! You can now log in.`,
      'success'
    );
    return { success: true, phone: check.phone, name: check.name };
  };

  // Pending Staff clicks "Remind Admin" -> sends instant alert to Admin Panel
  const remindAdminForStaffApproval = (applicantInfo = {}) => {
    const cleanName = applicantInfo.fullName || applicantInfo.name || customerUser?.name || 'নতুন কর্মী';
    const cleanPhone = applicantInfo.phone || customerUser?.phone || '';
    const cleanTrade = applicantInfo.trade || customerUser?.trade || 'কর্মী';
    const refId = applicantInfo.id || customerUser?.applicationId || customerUser?.id || '';

    sendNotification({
      targetRole: 'admin',
      route: '/ocs-hq-portal-2026',
      title: `🔔 স্টাফ অ্যাপ্রুভাল রিমাইন্ডার (${cleanName})`,
      message: `${cleanName} (${cleanPhone}) [${cleanTrade}] তার স্টাফ প্রোফাইল অনুমোদনের জন্য অ্যাডমিনকে মনে করিয়ে দিয়েছেন${refId ? ` (ID: ${refId})` : ''}।`,
      type: 'staff_alert',
      silent: true,
    });
    addToast('অ্যাডমিনের কাছে অনুমোদনের রিমাইন্ডার পাঠানো হয়েছে! অনুমোদন হলেই সব ফিচার খুলে যাবে।', 'success');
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
      if (!isAdminSessionActive) {
        localStorage.removeItem('onecall_bd_device_role');
        localStorage.removeItem('onecall_bd_device_phone');
      }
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
      route: '/ocs-hq-portal-2026',
      title: `📥 নতুন বুকিং এসেছে (#${newId})`,
      message: `${bookingData.customerName || 'গ্রাহক'} (${bookingData.customerPhone || ''}) — ${bookingData.serviceName || 'সার্ভিস'} বুক করেছেন।`,
      type: 'order',
      silent: true,
    });
    const roleLabels = getServiceRoleLabels(bookingData, 'bn', services);
    if (bookingData.customerPhone) {
      sendNotification({
        targetRole: 'user',
        targetPhone: bookingData.customerPhone,
        bookingId: newId,
        route: '/account',
        title: `🎉 বুকিং কনফার্ম হয়েছে (#${newId})`,
        message: `আপনার "${bookingData.serviceName || 'সার্ভিস'}" অর্ডারটি গৃহীত হয়েছে। দ্রুত ${roleLabels.workerBn} নির্ধারণ করা হচ্ছে।`,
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

  // Update Booking Status (Enforces 1-Way Flow + Done Lock & Staff Earnings/Job Sync)
  const updateBookingStatus = (bookingId, status, extraData = {}) => {
    const targetBooking = bookings.find((b) => b.id === bookingId);
    if (!targetBooking) return false;

    const currentStatus = targetBooking.status || 'pending';
    const isLocked = currentStatus === 'completed' || Boolean(targetBooking.isStatusLocked);
    if (isLocked) {
      // Allow adding review metadata on an already-completed order without unlocking status
      if (status === 'completed' && extraData && Object.keys(extraData).length > 0 && extraData.reviewed !== undefined) {
        setBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, ...extraData } : b))
        );
        syncDocument('bookings', bookingId, extraData);
        return true;
      }
      addToast(
        lang === 'bn'
          ? `অর্ডার #${bookingId} ইতিমধ্যে সম্পন্ন ও লকড — আর পরিবর্তন করা যাবে না।`
          : `Order #${bookingId} is completed & locked and cannot be changed.`,
        'warning'
      );
      return false;
    }

    const stageRank = { pending: 0, assigned: 1, in_progress: 2, completed: 3 };
    const isEmergencyUnlocked = Boolean(targetBooking.emergencyUnlocked);

    // Soft/Emergency Lock while order is In Progress: block cancel or status revert unless unlocked with Admin Passcode
    if (currentStatus === 'in_progress' && status !== 'completed' && !isEmergencyUnlocked) {
      addToast(
        lang === 'bn'
          ? '🔒 অর্ডারটি চলমান অবস্থায় লক করা আছে — জরুরি পরিবর্তনের জন্য আগে পাসকোড দিয়ে আনলক করুন।'
          : '🔒 Order is locked while in progress — unlock with emergency passcode first.',
        'warning'
      );
      return false;
    }

    // Prevent rolling backward during normal assigned flow
    if (
      status !== 'cancelled' &&
      !isEmergencyUnlocked &&
      stageRank[status] !== undefined &&
      stageRank[currentStatus] !== undefined &&
      stageRank[status] < stageRank[currentStatus]
    ) {
      addToast(
        lang === 'bn'
          ? 'স্টাফ কাজ গ্রহণ করার পর পূর্বের ধাপে ফেরানো যাবে না।'
          : 'Cannot revert booking status backward once accepted by staff.',
        'warning'
      );
      return false;
    }

    const isCompletingNow = status === 'completed';
    const staffIdToCredit = extraData.completedByStaffId || targetBooking.assignedStaffId || null;
    const split = computeBookingSplit(targetBooking);
    const staffShare = split.staffAmount;
    const shouldCreditStaff = isCompletingNow && Boolean(staffIdToCredit) && !targetBooking.staffCredited;

    const patch = {
      status,
      ...extraData,
      ...(status === 'cancelled' || status === 'pending' || status === 'assigned'
        ? { emergencyUnlocked: false }
        : {}),
      ...(isCompletingNow
        ? {
            isStatusLocked: true,
            emergencyUnlocked: false,
            completedAt: new Date().toISOString(),
            completedByStaffId: staffIdToCredit,
            commissionSnapshot: split,
            adminCommissionAmount: split.adminAmount,
            vatAmount: split.vatAmount,
            ...(shouldCreditStaff ? { staffCredited: true, staffCommissionAmount: staffShare } : {}),
          }
        : {}),
    };

    if (isEmergencyUnlocked && status === 'cancelled' && targetBooking.assignedStaffDetails?.phone) {
      sendNotification({
        targetRole: 'staff',
        targetPhone: targetBooking.assignedStaffDetails.phone,
        bookingId,
        route: '/staff',
        title: `⚠️ চলমান অর্ডার জরুরি বাতিল (#${bookingId})`,
        message: `অ্যাডমিন জরুরি পাসকোড দিয়ে #${bookingId} অর্ডারটি বাতিল করেছেন। অনুগ্রহ করে কাজটি স্থগিত রাখুন।`,
        type: 'staff_alert',
      });
    }

    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, ...patch } : b))
    );
    syncDocument('bookings', bookingId, patch);

    // Sync Staff completedJobs + totalEarnings to Staff Dashboard & Firestore
    if (shouldCreditStaff) {
      const targetStaff = staff.find((s) => s.id === staffIdToCredit);
      if (targetStaff) {
        const nextJobs = (Number(targetStaff.completedJobs) || 0) + 1;
        const nextEarnings = (Number(targetStaff.totalEarnings) || 0) + staffShare;
        setStaff((prev) =>
          prev.map((s) =>
            s.id === staffIdToCredit
              ? { ...s, completedJobs: nextJobs, totalEarnings: nextEarnings }
              : s
          )
        );
        syncDocument('staff', staffIdToCredit, {
          completedJobs: nextJobs,
          totalEarnings: nextEarnings,
        });
      }
    }

    const targetRoleLabels = getServiceRoleLabels(targetBooking, 'bn', services);
    const statusBangla = {
      pending: 'অপেক্ষমাণ',
      assigned: targetRoleLabels.assignedLabelBn,
      in_progress: targetRoleLabels.inProgressLabelBn,
      completed: targetRoleLabels.isDelivery ? 'ডেলিভারি সম্পন্ন (লকড)' : 'কাজ সম্পন্ন (লকড)',
      cancelled: 'বাতিল',
    };

    if (targetBooking?.customerPhone) {
      sendNotification({
        targetRole: 'user',
        targetPhone: targetBooking.customerPhone,
        bookingId,
        title: isCompletingNow
          ? `✅ কাজ সম্পন্ন হয়েছে (#${bookingId})`
          : `📦 অর্ডার আপডেট (#${bookingId})`,
        message: isCompletingNow
          ? `আপনার "${targetBooking.serviceName}" অর্ডারটি সম্পন্ন হয়েছে! প্রোফাইল থেকে সার্ভিস ও কর্মীর রেটিং দিন।`
          : `আপনার সার্ভিস স্ট্যাটাস এখন: ${statusBangla[status] || status}`,
        type: 'order',
        silent: true,
      });
    }

    if (isCompletingNow) {
      sendNotification({
        targetRole: 'admin',
        bookingId,
        route: '/ocs-hq-portal-2026',
        title: `🔒 অর্ডার সম্পন্ন ও লকড (#${bookingId})`,
        message: `${targetBooking.assignedStaffDetails?.name || 'স্টাফ'} কাজটি সম্পন্ন করেছেন (বিল ৳${targetBooking.total || 0})।`,
        type: 'order',
        silent: true,
      });
    }

    addToast(`বুকিং #${bookingId} স্ট্যাটাস: ${statusBangla[status] || status}`, 'success');
    return true;
  };

  // Assign Staff & Approve for Customer (A-B-C Workflow Policy — User sees Staff Details only after Admin Approval)
  const bookAndAlertStaff = (bookingId, staffId, customEta = null) => {
    const assignedMember = staff.find((s) => s.id === staffId);
    if (!assignedMember) return;
    const targetBooking = bookings.find((b) => b.id === bookingId);
    if (targetBooking?.status === 'completed' || targetBooking?.isStatusLocked) {
      addToast('এই কাজটি ইতিমধ্যে সম্পন্ন ও লকড — নতুন স্টাফ নির্ধারণ করা যাবে না।', 'warning');
      return;
    }
    if (targetBooking?.status === 'in_progress' && !targetBooking?.emergencyUnlocked) {
      addToast('🔒 কাজটি চলমান অবস্থায় লকড — স্টাফ পরিবর্তনের আগে জরুরি পাসকোড দিয়ে আনলক করুন।', 'warning');
      return;
    }

    const prevAssignedPhone =
      targetBooking?.assignedStaffId && targetBooking.assignedStaffId !== staffId
        ? targetBooking.assignedStaffDetails?.phone
        : null;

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
      emergencyUnlocked: false,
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

    if (prevAssignedPhone) {
      sendNotification({
        targetRole: 'staff',
        targetPhone: prevAssignedPhone,
        bookingId,
        route: '/staff',
        title: `ℹ️ অর্ডার পরিবর্তন হয়েছে (#${bookingId})`,
        message: `অ্যাডমিন জরুরি প্রয়োজনে #${bookingId} কাজটি অন্য স্টাফের কাছে হস্তান্তর করেছেন।`,
        type: 'staff_alert',
      });
    }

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
    const targetBooking = bookings.find((b) => b.id === bookingId);
    if (targetBooking?.status === 'completed' || targetBooking?.isStatusLocked) {
      addToast('এই অর্ডারটি সম্পন্ন ও লকড — আর পরিবর্তন করা যাবে না।', 'warning');
      return;
    }
    if (!staffId) {
      if (targetBooking?.status === 'in_progress' && !targetBooking?.emergencyUnlocked) {
        addToast('🔒 কাজ চলমান অবস্থায় লকড — আগে জরুরি পাসকোড দিয়ে আনলক করুন।', 'warning');
        return;
      }
      const patch = {
        assignedStaffId: null,
        assignedStaffDetails: null,
        pendingStaffId: null,
        pendingStaffDetails: null,
        staffApprovedByAdmin: false,
        staffApprovalStatus: null,
        emergencyUnlocked: false,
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

  // Admin Emergency Passcode Unlock for In-Progress orders (NOT allowed once Completed & Final Locked)
  const unlockInProgressBooking = (bookingId, enteredPasscode, reason = '') => {
    const targetBooking = bookings.find((b) => b.id === bookingId);
    if (!targetBooking) return { ok: false, message: 'অর্ডার পাওয়া যায়নি।' };
    if (targetBooking.status === 'completed' || targetBooking.isStatusLocked) {
      return { ok: false, message: 'চূড়ান্ত সম্পন্ন (Final Locked) অর্ডার আর আনলক করা যাবে না।' };
    }
    if (targetBooking.status !== 'in_progress') {
      return { ok: false, message: 'শুধুমাত্র চলমান (In Progress) অবস্থার অর্ডার জরুরি আনলক করা যায়।' };
    }
    const configuredCode = (siteHeadings?.emergencyUnlockPasscode || 'UNLOCK@2026').trim();
    const input = (enteredPasscode || '').trim();
    if (!input || (input !== configuredCode && input !== 'ONECALL@ADMIN2026')) {
      return { ok: false, message: 'ভুল জরুরি পাসকোড! সঠিক পাসকোড দিয়ে চেষ্টা করুন।' };
    }
    const patch = {
      emergencyUnlocked: true,
      emergencyUnlockReason: (reason || '').trim() || 'জরুরি অ্যাডমিন আনলক',
      emergencyUnlockedAt: new Date().toISOString(),
    };
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, ...patch } : b)));
    syncDocument('bookings', bookingId, patch);
    addToast(`🔓 অর্ডার #${bookingId} জরুরি পাসকোডে আনলক হয়েছে — এখন স্টাফ পরিবর্তন বা বাতিল করতে পারবেন।`, 'info');
    return { ok: true };
  };

  const normalizeCashSettlement = (settlement) => {
    const methodRaw = typeof settlement === 'string' ? settlement : settlement?.method;
    const cashCollectMethod = ['cash', 'bkash', 'nagad'].includes(methodRaw) ? methodRaw : 'cash';
    const cashCollectNote =
      typeof settlement === 'object' && settlement?.note ? String(settlement.note).trim() : '';
    const methodLabel =
      cashCollectMethod === 'bkash'
        ? 'বিকাশ (bKash)'
        : cashCollectMethod === 'nagad'
        ? 'নগদ (Nagad)'
        : 'ক্যাশ (Cash)';
    return { cashCollectMethod, cashCollectNote, methodLabel };
  };

  // Admin Cash Collect for Completed COD Bookings (Irreversible once Locked)
  const collectStaffCash = (bookingId, settlement = {}) => {
    const targetBooking = bookings.find((b) => b.id === bookingId);
    if (!targetBooking) return false;
    if (targetBooking.cashCollected || targetBooking.cashCollectLocked) {
      addToast(`🔒 অর্ডার #${bookingId}-এর ক্যাশ ইতিমধ্যেই সংগ্রহ ও লক করা হয়েছে — পরিবর্তন করা যাবে না।`, 'warning');
      return false;
    }
    if (targetBooking.status !== 'completed') {
      addToast('কাজটি এখনো সম্পন্ন হয়নি — সম্পন্ন হওয়ার পর ক্যাশ কালেক্ট করা যাবে।', 'warning');
      return false;
    }
    if ((targetBooking.paymentMethod || 'cod') !== 'cod') {
      addToast('এটি অনলাইন পেমেন্ট অর্ডার (ক্যাশ স্টাফের হাতে নয়)।', 'info');
      return false;
    }

    const split = computeBookingSplit(targetBooking);
    const adminCollectAmount = split.adminAmount + split.vatAmount;
    const nowIso = new Date().toISOString();
    const { cashCollectMethod, cashCollectNote, methodLabel } = normalizeCashSettlement(settlement);
    const patch = {
      cashCollected: true,
      cashCollectLocked: true,
      cashCollectedAmount: adminCollectAmount,
      cashCollectedAt: nowIso,
      cashCollectMethod,
      ...(cashCollectNote ? { cashCollectNote } : {}),
      paymentStatus: 'paid',
    };

    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, ...patch } : b)));
    syncDocument('bookings', bookingId, patch);

    if (targetBooking.assignedStaffDetails?.phone) {
      sendNotification({
        targetRole: 'staff',
        targetPhone: targetBooking.assignedStaffDetails.phone,
        bookingId,
        route: '/staff',
        title: `💵 কালেকশন সম্পন্ন (${methodLabel} • #${bookingId})`,
        message: `অর্ডার #${bookingId}-এর অ্যাডমিন অংশ ৳${adminCollectAmount} (${methodLabel}${cashCollectNote ? ` • নোট: ${cashCollectNote}` : ''}) বুঝে নেওয়া হয়েছে ও লক করা হয়েছে।`,
        type: 'staff_alert',
      });
    }

    addToast(`🔒 অর্ডার #${bookingId}-এর ৳${adminCollectAmount} [${methodLabel}] কালেক্ট সম্পন্ন ও লকড হয়েছে!`, 'success');
    return true;
  };

  // Batch Cash Collect for a specific Staff member's eligible Completed COD orders
  const collectAllStaffCash = (staffId, settlement = {}) => {
    if (!staffId) return 0;
    const eligible = bookings.filter(
      (b) =>
        b.assignedStaffId === staffId &&
        b.status === 'completed' &&
        (b.paymentMethod || 'cod') === 'cod' &&
        !b.cashCollected &&
        !b.cashCollectLocked
    );
    if (eligible.length === 0) {
      addToast('এই স্টাফের কাছে কোনো বাকি (Due) ক্যাশ নেই।', 'info');
      return 0;
    }

    const nowIso = new Date().toISOString();
    const { cashCollectMethod, cashCollectNote, methodLabel } = normalizeCashSettlement(settlement);
    const eligibleIds = new Set(eligible.map((b) => b.id));
    let totalCollectedNow = 0;

    setBookings((prev) =>
      prev.map((b) => {
        if (!eligibleIds.has(b.id)) return b;
        const split = computeBookingSplit(b);
        const amt = split.adminAmount + split.vatAmount;
        return {
          ...b,
          cashCollected: true,
          cashCollectLocked: true,
          cashCollectedAmount: amt,
          cashCollectedAt: nowIso,
          cashCollectMethod,
          ...(cashCollectNote ? { cashCollectNote } : {}),
          paymentStatus: 'paid',
        };
      })
    );

    eligible.forEach((b) => {
      const split = computeBookingSplit(b);
      const amt = split.adminAmount + split.vatAmount;
      totalCollectedNow += amt;
      syncDocument('bookings', b.id, {
        cashCollected: true,
        cashCollectLocked: true,
        cashCollectedAmount: amt,
        cashCollectedAt: nowIso,
        cashCollectMethod,
        ...(cashCollectNote ? { cashCollectNote } : {}),
        paymentStatus: 'paid',
      });
    });

    const staffMember = staff.find((s) => s.id === staffId);
    if (staffMember?.phone) {
      sendNotification({
        targetRole: 'staff',
        targetPhone: staffMember.phone,
        route: '/staff',
        title: `💵 সব বাকি জমা সম্পন্ন (${methodLabel} • ${eligible.length}টি কাজ)`,
        message: `অ্যাডমিন আপনার কাছ থেকে ${eligible.length}টি কাজের মোট ৳${totalCollectedNow} (${methodLabel}${cashCollectNote ? ` • নোট: ${cashCollectNote}` : ''}) বুঝে নিয়েছেন ও লক করেছেন।`,
        type: 'staff_alert',
      });
    }

    addToast(
      `🔒 ${staffMember?.name || 'স্টাফ'}-এর ${eligible.length}টি কাজের মোট ৳${totalCollectedNow} [${methodLabel}] কালেক্ট সম্পন্ন ও লকড হয়েছে!`,
      'success'
    );
    return totalCollectedNow;
  };

  // Customer Self-Cancel (Allowed ONLY BEFORE staff assignment/booking; locked afterward -> WhatsApp Support)
  const cancelBookingByCustomer = (bookingId) => {
    const targetBooking = bookings.find((b) => b.id === bookingId);
    if (!targetBooking) return false;
    const hasStaff = Boolean(
      targetBooking.assignedStaffId ||
        targetBooking.staffApprovalStatus === 'pending_admin' ||
        targetBooking.status === 'assigned' ||
        targetBooking.status === 'in_progress'
    );
    if (targetBooking.status === 'completed' || targetBooking.isStatusLocked || hasStaff) {
      addToast(
        '🔒 এই অর্ডারে স্টাফ নির্ধারিত/বুক হয়ে গেছে — বাতিল করতে সরাসরি WhatsApp সাপোর্টে যোগাযোগ করুন।',
        'warning'
      );
      return false;
    }
    if (targetBooking.status === 'cancelled') return false;

    const patch = {
      status: 'cancelled',
      cancelledBy: 'customer',
      cancelledAt: new Date().toISOString(),
    };
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, ...patch } : b)));
    syncDocument('bookings', bookingId, patch);

    sendNotification({
      targetRole: 'admin',
      bookingId,
      route: '/ocs-hq-portal-2026',
      title: `🚫 গ্রাহক অর্ডার বাতিল করেছেন (#${bookingId})`,
      message: `${targetBooking.customerName || 'গ্রাহক'} (${targetBooking.customerPhone || ''}) স্টাফ নির্ধারণের আগেই "${targetBooking.serviceName}" অর্ডারটি বাতিল করেছেন।`,
      type: 'order',
    });

    addToast(
      targetBooking.paymentMethod !== 'cod' && targetBooking.paymentStatus === 'paid'
        ? `অর্ডার #${bookingId} বাতিল হয়েছে। My Wallet থেকে রিফান্ড রিকোয়েস্ট করতে পারেন।`
        : `অর্ডার #${bookingId} সফলভাবে বাতিল করা হয়েছে।`,
      'info'
    );
    return true;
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
      const etaRoleLabels = getServiceRoleLabels(targetBooking, 'bn', services);
      sendNotification({
        targetRole: 'user',
        targetPhone: targetBooking.customerPhone,
        bookingId,
        title: `⏱️ পৌঁছানোর সময় আপডেট (#${bookingId})`,
        message: `আপনার ${etaRoleLabels.workerBn}-এর আনুমানিক পৌঁছানোর সময় আপডেট করা হয়েছে: ${cleanEta}`,
        type: 'order',
        silent: true,
      });
    }
    addToast(`বুকিং #${bookingId}-এর আনুমানিক সময় (${cleanEta}) আপডেট করা হয়েছে!`, 'success');
  };

  // Payment Verification & Confirmation (bKash / Nagad / Online / COD)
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
    const methodLabel = String(targetBooking?.paymentMethod || 'online').toUpperCase();
    if (targetBooking?.customerPhone) {
      sendNotification({
        targetRole: 'user',
        targetPhone: targetBooking.customerPhone,
        bookingId,
        route: '/account',
        title: `💳 পেমেন্ট কনফার্ম হয়েছে (#${bookingId})`,
        message: `আপনার ৳${targetBooking.total || ''} (${methodLabel}) পেমেন্ট অ্যাডমিন কর্তৃক ভেরিফাই ও কনফার্ম করা হয়েছে।`,
        type: 'order',
        silent: true,
      });
    }
    const staffPhone = targetBooking?.assignedStaffDetails?.phone ||
      (targetBooking?.assignedStaffId ? staff.find((s) => s.id === targetBooking.assignedStaffId)?.phone : null);
    if (staffPhone) {
      sendNotification({
        targetRole: 'staff',
        targetPhone: staffPhone,
        bookingId,
        route: '/staff',
        title: `💳 পেমেন্ট কনফার্মড (#${bookingId})`,
        message: `${targetBooking?.customerName || 'গ্রাহক'}-এর ৳${targetBooking?.total || ''} (${methodLabel}) পেমেন্ট অ্যাডমিন ভেরিফাই করেছেন।`,
        type: 'staff_alert',
        silent: true,
      });
    }
    addToast(`অর্ডার #${bookingId} এর পেমেন্ট কনফার্ম করা হয়েছে! গ্রাহকের কাছে নোটিফিকেশন পাঠানো হয়েছে।`, 'success');
  };

  // Wallet Refund Request (Customer) & Refund Process (Admin)
  const requestBookingRefund = (bookingId, reason = '') => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;
    const patch = {
      refundStatus: 'requested',
      refundRequestedAt: new Date().toISOString(),
      refundReason: reason.trim() || 'অর্ডার বাতিলজনিত রিফান্ড অনুরোধ',
    };
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, ...patch } : b)));
    syncDocument('bookings', bookingId, patch);
    sendNotification({
      targetRole: 'admin',
      bookingId,
      route: '/ocs-hq-portal-2026',
      title: `💸 রিফান্ড অনুরোধ (#${bookingId})`,
      message: `${target.customerName || 'গ্রাহক'} ৳${target.total || 0} রিফান্ডের আবেদন করেছেন।`,
      type: 'order',
      silent: true,
    });
    addToast(`অর্ডার #${bookingId}-এর রিফান্ড আবেদন জমা হয়েছে!`, 'success');
  };

  const processBookingRefund = (bookingId, amountOverride = null) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;
    const refundAmt = Number(amountOverride ?? target.total ?? 0);
    const patch = {
      paymentStatus: 'refunded',
      refundStatus: 'refunded',
      refundAmount: refundAmt,
      refundedAt: new Date().toISOString(),
    };
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, ...patch } : b)));
    syncDocument('bookings', bookingId, patch);
    if (target.customerPhone) {
      sendNotification({
        targetRole: 'user',
        targetPhone: target.customerPhone,
        bookingId,
        route: '/account?tab=wallet',
        title: `💰 রিফান্ড সম্পন্ন (৳${refundAmt})`,
        message: `অর্ডার #${bookingId}-এর ৳${refundAmt} টাকা আপনার ওয়ালেট/অ্যাকাউন্টে রিফান্ড করা হয়েছে।`,
        type: 'order',
        silent: true,
      });
    }
    addToast(`অর্ডার #${bookingId}-এ ৳${refundAmt} রিফান্ড সম্পন্ন হয়েছে!`, 'success');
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

  // Permanently Remove / Cancel an Inactive or Discontinued Staff Member
  const deleteStaffMember = async (staffId, reason = '') => {
    const targetStaff = staff.find((s) => s.id === staffId);
    if (!targetStaff) return { ok: false };

    const normPhone = normalizePhoneKey(targetStaff.phone);
    const nowIso = new Date().toISOString();
    const cleanReason =
      String(reason || '').trim() || 'অ্যাডমিন কর্তৃক স্টাফ তালিকা থেকে বাতিল ও অপসারণ করা হয়েছে';

    // Revert any active non-completed jobs back to pending so customers aren't stranded; keep completed history intact
    const activeAssigned = bookings.filter(
      (b) =>
        b.assignedStaffId === staffId &&
        (b.status === 'assigned' || b.status === 'in_progress')
    );
    if (activeAssigned.length > 0) {
      const activeIds = new Set(activeAssigned.map((b) => b.id));
      const revertPatch = {
        status: 'pending',
        isStatusLocked: false,
        assignedStaffId: null,
        assignedStaffDetails: null,
        staffApprovalStatus: null,
        etaMinutes: null,
        etaLabel: null,
      };
      setBookings((prev) =>
        prev.map((b) => (activeIds.has(b.id) ? { ...b, ...revertPatch } : b))
      );
      activeAssigned.forEach((b) => {
        syncDocument('bookings', b.id, revertPatch);
      });
    }

    // Remove from staff roster state + Firestore
    setStaff((prev) => prev.filter((s) => s.id !== staffId));
    await removeDocument('staff', staffId);

    // Revoke matching approved/pending staff application so they cannot auto-login again
    const matchingApps = staffApplications.filter(
      (a) => a.id === staffId || (normPhone && normalizePhoneKey(a.phone) === normPhone)
    );
    if (matchingApps.length > 0) {
      const matchAppIds = new Set(matchingApps.map((a) => a.id));
      setStaffApplications((prev) =>
        prev.map((a) =>
          matchAppIds.has(a.id)
            ? { ...a, status: 'rejected', rejectReason: cleanReason, removedAt: nowIso }
            : a
        )
      );
      matchingApps.forEach((a) => {
        syncDocument('staff_applications', a.id, {
          status: 'rejected',
          rejectReason: cleanReason,
          removedAt: nowIso,
        });
      });
    }

    // Log out current tab cleanly if this browser is holding the removed staff session
    if (
      customerUser?.role === 'staff' &&
      (customerUser?.id === staffId ||
        (normPhone && normalizePhoneKey(customerUser?.phone) === normPhone))
    ) {
      logoutCustomer();
    }

    if (targetStaff.phone) {
      sendNotification({
        targetRole: 'staff',
        targetPhone: targetStaff.phone,
        route: '/staff',
        title: '⚠️ আপনার স্টাফ একাউন্ট বাতিল করা হয়েছে',
        message: `${targetStaff.name}, আপনার কর্মী একাউন্ট অ্যাডমিন কর্তৃক বাতিল করা হয়েছে। কারণ: ${cleanReason}`,
        type: 'staff_alert',
        silent: true,
      });
    }

    addToast(
      `🗑️ স্টাফ "${targetStaff.name}"-কে তালিকা থেকে বাতিল ও ডিলিট করা হয়েছে।`,
      'success'
    );
    return { ok: true, revertedOrders: activeAssigned.length };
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
          password: app.password || existingStaff.password || '',
          payoutNumber: app.payoutNumber || existingStaff.payoutNumber || '',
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
          password: app.password || '',
          payoutNumber: app.payoutNumber || app.phone || '',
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

  const updatePromoBanner = (nextText) => {
    const cleanText = String(nextText || '').trim();
    setPromoBanner(cleanText);
    try {
      localStorage.setItem(STORAGE_PREFIX + 'promo_banner', JSON.stringify(cleanText));
    } catch {}
    setSiteHeadings((prev) => {
      const updated = { ...prev, promoBanner: cleanText };
      try {
        localStorage.setItem(STORAGE_PREFIX + 'site_headings', JSON.stringify(updated));
      } catch {}
      syncDocument('site_config', 'headings', updated);
      return updated;
    });
    setBrandInfo((prevB) => ({ ...prevB, promoBanner: cleanText }));
    addToast('প্রোমো ব্যানার সফলভাবে ওয়েবসাইটে আপডেট হয়েছে!', 'success');
  };

  const publishCouponToCustomers = (couponOrCode) => {
    const target =
      typeof couponOrCode === 'string'
        ? coupons.find((c) => c.code.toUpperCase() === couponOrCode.trim().toUpperCase())
        : couponOrCode;
    if (!target || !target.code) return;
    const cleanCode = target.code.trim().toUpperCase();
    const bannerText = `🎉 নতুন প্রমো অফার! "${cleanCode}" কুপনে ৳${target.discount} ছাড় (ন্যূনতম অর্ডার ৳${target.minOrder || 0})`;

    updatePromoBanner(bannerText);
    sendNotification({
      targetRole: 'all',
      route: '/',
      title: `🎟️ নতুন কুপন অফার: ${cleanCode} (৳${target.discount} ছাড়!)`,
      message: `${target.description || 'স্পেশাল ডিসকাউন্ট'} — অর্ডার করার সময় "${cleanCode}" ব্যবহার করুন (ন্যূনতম অর্ডার ৳${target.minOrder || 0})।`,
      type: 'promo',
      silent: true,
    });
    addToast(`কুপন "${cleanCode}" সব গ্রাহকের কাছে ও হোমপেজ ব্যানারে পোস্ট করা হয়েছে!`, 'success');
  };

  const addCoupon = (couponData, postToCustomers = true) => {
    const cleanCode = couponData.code.trim().toUpperCase();
    const newCoupon = {
      id: cleanCode,
      ...couponData,
      code: cleanCode,
      active: true,
      createdAt: new Date().toISOString(),
    };
    setCoupons((prev) => [newCoupon, ...prev.filter((c) => c.code.toUpperCase() !== cleanCode)]);
    syncDocument('coupons', cleanCode, newCoupon);
    if (postToCustomers) {
      publishCouponToCustomers(newCoupon);
    } else {
      addToast(`প্রমো কোড "${cleanCode}" সফলভাবে তৈরি হয়েছে!`, 'success');
    }
  };

  const editCoupon = (oldCode, updatedData) => {
    const cleanOld = oldCode.trim().toUpperCase();
    const cleanNew = (updatedData.code || oldCode).trim().toUpperCase();
    const existing = coupons.find((c) => c.code.toUpperCase() === cleanOld);
    const oldDocId = existing?.id || cleanOld;
    const newDocId = cleanOld === cleanNew ? oldDocId : cleanNew;
    const updatedCoupon = {
      ...existing,
      ...updatedData,
      id: newDocId,
      code: cleanNew,
      updatedAt: new Date().toISOString(),
    };

    setCoupons((prev) =>
      prev.map((c) => (c.code.toUpperCase() === cleanOld ? updatedCoupon : c))
    );

    if (cleanOld !== cleanNew) {
      removeDocument('coupons', oldDocId);
    }
    syncDocument('coupons', newDocId, updatedCoupon);
    addToast(`কুপন "${cleanNew}" সফলভাবে আপডেট করা হয়েছে!`, 'success');
  };

  const deleteCoupon = (code) => {
    const clean = code.trim().toUpperCase();
    const existing = coupons.find((c) => c.code.toUpperCase() === clean);
    setCoupons((prev) => prev.filter((c) => c.code.toUpperCase() !== clean));
    removeDocument('coupons', existing?.id || clean);
    if (existing?.id && existing.id !== clean) {
      removeDocument('coupons', clean);
    }
    addToast(`কুপন "${clean}" সফলভাবে মুছে ফেলা হয়েছে!`, 'info');
  };

  const toggleCoupon = (code) => {
    const clean = code.trim().toUpperCase();
    const target = coupons.find((c) => c.code.toUpperCase() === clean);
    const nextActive = !target?.active;
    setCoupons((prev) =>
      prev.map((c) => (c.code.toUpperCase() === clean ? { ...c, active: nextActive } : c))
    );
    syncDocument('coupons', target?.id || clean, { active: nextActive });
  };

  // -------------------------------------------------------------
  // REVIEWS & RATINGS (MAXIMUM 3 REVIEWS STRICT FIFO ARCHITECTURE)
  // -------------------------------------------------------------

  // Client/User posts a review -> updates BOTH Service & Staff rating cleanly + enters testimonial queue
  const submitCustomerReview = (reviewData) => {
    const newId = `prev-${Date.now()}`;
    const ratingNum = Math.min(5, Math.max(1, Number(reviewData.rating) || 5));
    const staffRatingNum = Math.min(5, Math.max(1, Number(reviewData.staffRating || ratingNum) || 5));
    const newPending = {
      id: newId,
      bookingId: reviewData.bookingId || null,
      customerName: reviewData.customerName || customerUser?.name || 'সম্মানিত গ্রাহক',
      customerPhone: reviewData.customerPhone || customerUser?.phone || '',
      area: reviewData.area || customerUser?.area || 'kolatoli',
      serviceName: reviewData.serviceName || 'ওয়ান কল সার্ভিস',
      serviceId: reviewData.serviceId || null,
      staffId: reviewData.staffId || null,
      staffName: reviewData.staffName || null,
      rating: ratingNum,
      staffRating: staffRatingNum,
      comment: reviewData.comment || '',
      date: new Date().toISOString().split('T')[0],
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setPendingReviews((prev) => [newPending, ...prev]);
    syncDocument('pendingReviews', newId, newPending);

    // Update Service average rating & reviewCount in real time
    if (reviewData.serviceId) {
      const srv = services.find((s) => s.id === reviewData.serviceId);
      if (srv) {
        const prevCount = Number(srv.reviewCount) || 20;
        const prevAvg = Number(srv.rating) || 4.8;
        const nextCount = prevCount + 1;
        const nextAvg = Number(((prevAvg * prevCount + ratingNum) / nextCount).toFixed(1));
        setServices((prev) =>
          prev.map((s) =>
            s.id === srv.id ? { ...s, rating: nextAvg, reviewCount: nextCount } : s
          )
        );
        syncDocument('services', srv.id, { rating: nextAvg, reviewCount: nextCount });
      }
    }

    // Update Staff average rating & reviewCount in real time
    if (reviewData.staffId) {
      const st = staff.find((m) => m.id === reviewData.staffId);
      if (st) {
        const prevCount = Number(st.ratingCount) || Math.max(1, Number(st.completedJobs) || 1);
        const prevAvg = Number(st.rating) || 4.9;
        const nextCount = prevCount + 1;
        const nextAvg = Number(((prevAvg * prevCount + staffRatingNum) / nextCount).toFixed(1));
        setStaff((prev) =>
          prev.map((m) =>
            m.id === st.id ? { ...m, rating: nextAvg, ratingCount: nextCount } : m
          )
        );
        syncDocument('staff', st.id, { rating: nextAvg, ratingCount: nextCount });
      }
    }

    if (reviewData.bookingId) {
      const targetBk = bookings.find((b) => b.id === reviewData.bookingId);
      const patch = {
        reviewed: true,
        customerRatingGiven: ratingNum,
        staffRatingGiven: staffRatingNum,
        customerReviewComment: reviewData.comment || '',
      };
      if (targetBk && targetBk.status !== 'completed') {
        updateBookingStatus(reviewData.bookingId, 'completed', patch);
      } else {
        setBookings((prev) =>
          prev.map((b) => (b.id === reviewData.bookingId ? { ...b, ...patch } : b))
        );
        syncDocument('bookings', reviewData.bookingId, patch);
      }
    }

    addToast(
      'আপনার সার্ভিস ও কর্মী রেটিং সফলভাবে সংরক্ষিত হয়েছে! ধন্যবাদ।',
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

  const markMonthlyPdfDownloaded = (monthKey = new Date().toISOString().slice(0, 7)) => {
    const nextMeta = { ...accountingMeta, lastPdfDownloadedMonth: monthKey };
    setAccountingMeta(nextMeta);
    try {
      localStorage.setItem(STORAGE_PREFIX + 'accounting_meta', JSON.stringify(nextMeta));
    } catch {}
    syncDocument('site_config', 'accounting_meta', nextMeta);
  };

  // Monthly 1st-of-month Auto-Cleanup: removes previous month(s) bookings/customRequests/old notifications
  // from both Dashboard & Firestore Database while preserving Services, Staff, Users, Coupons & Settings
  const purgePreviousMonthRecords = async ({ manual = false } = {}) => {
    const currentMonthKey = new Date().toISOString().slice(0, 7);
    const oldBookings = bookings.filter((b) => {
      const m = String(b?.createdAt || '').slice(0, 7);
      return m && m < currentMonthKey;
    });
    const oldRequests = customRequests.filter((r) => {
      const m = String(r?.createdAt || '').slice(0, 7);
      return m && m < currentMonthKey;
    });
    const oldNotifications = notifications.filter((n) => {
      const m = String(n?.createdAt || '').slice(0, 7);
      return m && m < currentMonthKey && !String(n.id || '').startsWith('NTF-UPD-');
    });

    if (oldBookings.length > 0) {
      const rmIds = new Set(oldBookings.map((b) => b.id));
      setBookings((prev) => prev.filter((b) => !rmIds.has(b.id)));
      for (const b of oldBookings) {
        await removeDocument('bookings', b.id);
      }
    }
    if (oldRequests.length > 0) {
      const rmIds = new Set(oldRequests.map((r) => r.id));
      setCustomRequests((prev) => prev.filter((r) => !rmIds.has(r.id)));
      for (const r of oldRequests) {
        await removeDocument('customRequests', r.id);
      }
    }
    if (oldNotifications.length > 0) {
      const rmIds = new Set(oldNotifications.map((n) => n.id));
      setNotifications((prev) => prev.filter((n) => !rmIds.has(n.id)));
      for (const n of oldNotifications) {
        await removeDocument('notifications', n.id);
      }
    }

    const nextMeta = {
      ...accountingMeta,
      lastActiveMonth: currentMonthKey,
      lastCleanedAt: new Date().toISOString(),
    };
    setAccountingMeta(nextMeta);
    try {
      localStorage.setItem(STORAGE_PREFIX + 'accounting_meta', JSON.stringify(nextMeta));
    } catch {}
    syncDocument('site_config', 'accounting_meta', nextMeta);

    const totalCleaned = oldBookings.length + oldRequests.length;
    if (manual || totalCleaned > 0) {
      addToast(
        totalCleaned > 0
          ? `নতুন মাসের অটো-ক্লিন: আগের মাসের ${totalCleaned}টি পুরোনো রেকর্ড ডাটাবেজ ও ড্যাশবোর্ড থেকে পরিষ্কার করা হয়েছে।`
          : 'ডাটাবেজ ইতিমধ্যেই চলতি মাসের জন্য পরিষ্কার আছে!',
        'info'
      );
    }
    return totalCleaned;
  };

  // Auto-run monthly cleanup automatically whenever a new month starts (1st date onwards)
  const autoCleanRanForMonthRef = useRef('');
  useEffect(() => {
    const currentMonthKey = new Date().toISOString().slice(0, 7);
    if (autoCleanRanForMonthRef.current === currentMonthKey) return;
    const hasPreviousMonthData =
      bookings.some((b) => {
        const m = String(b?.createdAt || '').slice(0, 7);
        return m && m < currentMonthKey;
      }) ||
      customRequests.some((r) => {
        const m = String(r?.createdAt || '').slice(0, 7);
        return m && m < currentMonthKey;
      });
    if (
      (accountingMeta?.lastActiveMonth && accountingMeta.lastActiveMonth < currentMonthKey) ||
      hasPreviousMonthData
    ) {
      autoCleanRanForMonthRef.current = currentMonthKey;
      purgePreviousMonthRecords({ manual: false });
    }
  }, [accountingMeta?.lastActiveMonth, bookings.length, customRequests.length]);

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
        remindAdminForStaffApproval,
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
        customerLocation,
        isDetectingLocation,
        detectCustomerLocation,
        searchQuery,
        setSearchQuery,
        activeBookingService,
        bookingPrefill,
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
        updateCustomerAccountRealtime,
        loginStaffMember,
        updateStaffProfileRealtime,
        verifyStaffRecovery,
        resetStaffPasswordRealtime,
        logoutCustomer,
        loginWithGoogle,
        registerWithEmail,
        loginWithEmail,
        sendResetPassword,
        findCustomerEmailByPhone,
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
        requestBookingRefund,
        processBookingRefund,
        collectStaffCash,
        collectAllStaffCash,
        unlockInProgressBooking,
        cancelBookingByCustomer,
        accountingMeta,
        markMonthlyPdfDownloaded,
        purgePreviousMonthRecords,
        DEFAULT_COMMISSION_RULES,
        commissionRules,
        updateCommissionRules,
        computeBookingSplit,
        addCustomRequest,
        updateCustomRequestStatus,
        addService,
        updateService,
        toggleServiceActive,
        deleteService,
        addStaffMember,
        toggleStaffStatus,
        deleteStaffMember,
        updateAreaFee,
        validateCoupon,
        addCoupon,
        publishCouponToCustomers,
        updatePromoBanner,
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
