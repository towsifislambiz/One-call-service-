import { Capacitor } from '@capacitor/core';

/**
 * Detects whether the app is running inside the native Android (Capacitor) wrapper,
 * or in explicit app preview mode (?app=1) for QA verification.
 */
export function isNativeAndroidApp() {
  try {
    if (Capacitor && typeof Capacitor.isNativePlatform === 'function' && Capacitor.isNativePlatform()) {
      return true;
    }
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('app') === '1') {
        sessionStorage.setItem('ocs_preview_app_mode', 'true');
        return true;
      }
      if (params.get('app') === '0') {
        sessionStorage.removeItem('ocs_preview_app_mode');
        return false;
      }
      if (sessionStorage.getItem('ocs_preview_app_mode') === 'true') {
        return true;
      }
    }
  } catch {
    // Fallback safely to web mode
  }
  return false;
}
