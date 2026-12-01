/* global __APP_VERSION__ */
export const CURRENT_APP_VERSION =
  typeof __APP_VERSION__ !== 'undefined' && __APP_VERSION__ ? __APP_VERSION__ : '1.0.0';

export const DEFAULT_APK_DOWNLOAD_URL =
  'https://github.com/towsifislambiz/One-call-service-/raw/main/downloads/OneCallService.apk';

export const DEFAULT_APP_UPDATE_CONFIG = {
  latestVersion: CURRENT_APP_VERSION,
  forceUpdate: false,
  titleBn: 'নতুন আপডেট পাওয়া গেছে! দয়া করে আপডেট করুন',
  titleEn: 'Please Update Your App',
  messageBn:
    'আরও ফাস্ট সার্ভিস বুকিং, নতুন ফিচার এবং রিয়েল-টাইম অ্যালার্ট পেতে অনুগ্রহ করে One Call Service অ্যাপের সর্বশেষ ভার্সনটি ইনস্টল করুন।',
  messageEn:
    'A newer version of One Call Service is ready with faster performance, live notifications, and improvements. Please update to continue.',
  releaseNotes:
    '• সুপার ফাস্ট পারফরম্যান্স ও উন্নত অ্যাপ ডিজাইন\n• রিয়েল-টাইম অর্ডার ও স্টাফ পপ-আপ নোটিফিকেশন\n• সহজ সার্ভিস সার্চ ও তাৎক্ষণিক বুকিং সিস্টেম',
  downloadUrl: DEFAULT_APK_DOWNLOAD_URL,
};

/**
 * Compares two semver strings (e.g. "1.1.0" vs "1.0.0").
 * Returns true if latest > current.
 */
export function isUpdateAvailable(latestVersion, currentVersion = CURRENT_APP_VERSION) {
  if (!latestVersion || !currentVersion) return false;
  const parse = (v) =>
    String(v)
      .replace(/^v/i, '')
      .split('.')
      .map((n) => parseInt(n, 10) || 0);

  const a = parse(latestVersion);
  const b = parse(currentVersion);
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const numA = a[i] || 0;
    const numB = b[i] || 0;
    if (numA > numB) return true;
    if (numA < numB) return false;
  }
  return false;
}
