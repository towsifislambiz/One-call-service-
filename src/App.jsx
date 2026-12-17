import React, { Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { App as CapApp } from '@capacitor/app';
import { ServiceProvider, useService } from './context/ServiceContext';
import Navbar from './components/Navbar';
import NativeAppHeader from './components/NativeAppHeader';
import Footer from './components/Footer';
import { isNativeAndroidApp } from './utils/platform';
import {
  configureNativeStatusBar,
  requestNativeNotificationPermission,
  subscribeNativeDeepLinks,
} from './utils/nativeBridge';
import BookingModal from './components/BookingModal';
import CustomRequestModal from './components/CustomRequestModal';
import InstantSearchModal from './components/InstantSearchModal';
import AdminAccessModal from './components/AdminAccessModal';
import ToastContainer from './components/ToastContainer';

// Always scroll to top on every route / page change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    });
  }, [pathname]);

  return null;
}

// Eager HomePage for instant First Contentful Paint (FCP)
import HomePage from './pages/HomePage';

// Code-split pages for lightning-fast initial load
const ServicesPage = React.lazy(() => import('./pages/ServicesPage'));
const CategoryPage = React.lazy(() => import('./pages/CategoryPage'));
const BookingTrackingPage = React.lazy(() => import('./pages/BookingTrackingPage'));
const CustomerAccountPage = React.lazy(() => import('./pages/CustomerAccountPage'));
const StaffDashboard = React.lazy(() => import('./pages/staff/StaffDashboard'));
const AdminDashboard = React.lazy(() => import('./pages/admin/AdminDashboard'));
const AppUpdatePage = React.lazy(() => import('./pages/AppUpdatePage'));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage'));

import MobileBottomNav from './components/MobileBottomNav';

// Sleek Brand Page Loader
const PageLoader = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 p-8">
    <div className="w-10 h-10 border-3 border-brand-blue/20 border-t-brand-blue rounded-full animate-spin"></div>
    <span className="text-xs font-bold text-slate-500 animate-pulse">ওয়ান কল সার্ভিস লোড হচ্ছে...</span>
  </div>
);

function AppContent() {
  const {
    isSearchModalOpen,
    closeSearchModal,
    hasAppUpdate,
    updateDismissed,
    appUpdateConfig,
  } = useService();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isAdminPortal = pathname.startsWith('/ocs-hq-portal-2026');
  const isUpdatePage = pathname.startsWith('/app-update');
  const isStandaloneScreen = isAdminPortal || isUpdatePage;
  const isNativeApp = isNativeAndroidApp();

  // Redirect straight to Please Update Page on app open when an update is published
  useEffect(() => {
    if (isNativeApp && hasAppUpdate && !updateDismissed && !isAdminPortal && !isUpdatePage) {
      navigate('/app-update', { replace: true });
    }
  }, [isNativeApp, hasAppUpdate, updateDismissed, isAdminPortal, isUpdatePage, navigate]);

  // Initialize native Android StatusBar, Notification permissions, and Notification deep-link routing
  useEffect(() => {
    configureNativeStatusBar();
    requestNativeNotificationPermission();
    const unsubLinks = subscribeNativeDeepLinks((route) => {
      if (route) navigate(route);
    });
    return () => {
      unsubLinks();
    };
  }, [navigate]);

  // Native Android hardware Back button handling
  useEffect(() => {
    let listenerHandle = null;
    try {
      listenerHandle = CapApp.addListener('backButton', ({ canGoBack }) => {
        if (isUpdatePage && hasAppUpdate && appUpdateConfig?.forceUpdate) {
          CapApp.exitApp();
        } else if (pathname !== '/' && canGoBack) {
          navigate(-1);
        } else if (pathname !== '/') {
          navigate('/');
        } else {
          CapApp.exitApp();
        }
      });
    } catch {
      // Safe no-op in desktop/mobile web browsers
    }
    return () => {
      try {
        listenerHandle?.then?.((h) => h?.remove?.());
      } catch {}
    };
  }, [pathname, navigate, isUpdatePage, hasAppUpdate, appUpdateConfig?.forceUpdate]);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-slate-50 font-sans selection:bg-brand-blue selection:text-white">
      <ScrollToTop />
      {!isStandaloneScreen && (isNativeApp ? <NativeAppHeader /> : <Navbar />)}
      <main className={`flex-1 ${isStandaloneScreen ? '' : 'pb-24 md:pb-0'}`}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/category/:categoryId" element={<CategoryPage />} />
            <Route path="/track" element={<BookingTrackingPage />} />
            <Route path="/track/:bookingId" element={<BookingTrackingPage />} />
            <Route path="/account" element={<CustomerAccountPage />} />
            <Route path="/customer" element={<CustomerAccountPage />} />
            <Route path="/profile" element={<CustomerAccountPage />} />
            <Route path="/staff" element={<StaffDashboard />} />
            <Route path="/app-update" element={<AppUpdatePage />} />
            <Route path="/ocs-hq-portal-2026" element={<AdminDashboard />} />
            <Route path="/store" element={<Navigate to="/" replace />} />
            <Route path="/store/*" element={<Navigate to="/" replace />} />
            <Route path="/shop" element={<Navigate to="/" replace />} />
            <Route path="/shop/*" element={<Navigate to="/" replace />} />
            <Route path="/coming-soon" element={<Navigate to="/" replace />} />
            <Route path="/admin" element={<NotFoundPage />} />
            <Route path="/admin/*" element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      {!isStandaloneScreen && !isNativeApp && <Footer />}

      {/* Global Interactive Overlays */}
      <BookingModal />
      <CustomRequestModal />
      <InstantSearchModal isOpen={isSearchModalOpen} onClose={closeSearchModal} />
      <AdminAccessModal />
      <ToastContainer />
      <MobileBottomNav />
    </div>
  );
}

// Global resilient ErrorBoundary so a runtime render error never shows a blank white screen
class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }

  componentDidCatch(error, info) {
    console.error('[AppErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-5">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 border border-slate-200 shadow-lg text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#0B4F9E] font-black text-xl flex items-center justify-center mx-auto border border-sky-200">
              !
            </div>
            <h2 className="text-lg font-black text-slate-900">সাময়িক ত্রুটি দেখা দিয়েছে</h2>
            <p className="text-xs text-slate-500">
              চিন্তার কিছু নেই — নিচের বাটনে ক্লিক করলে অ্যাপটি আবার স্বাভাবিকভাবে চালু হবে।
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="w-full py-3 rounded-2xl bg-[#0B4F9E] hover:bg-[#062E5D] text-white font-bold text-xs shadow"
            >
              হোম পেজে ফিরে যান
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <ServiceProvider>
        <Router>
          <AppContent />
        </Router>
      </ServiceProvider>
    </AppErrorBoundary>
  );
}
