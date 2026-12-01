import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import {
  CURRENT_APP_VERSION,
  DEFAULT_APK_DOWNLOAD_URL,
  DEFAULT_APP_UPDATE_CONFIG,
} from '../utils/appVersion';
import {
  Rocket,
  Download,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

export default function AppUpdatePage() {
  const {
    lang,
    appUpdateConfig,
    hasAppUpdate,
    dismissAppUpdate,
    addToast,
  } = useService();

  const navigate = useNavigate();
  const isEn = lang === 'en';
  const cfg = appUpdateConfig || DEFAULT_APP_UPDATE_CONFIG;
  const downloadHref = cfg.downloadUrl || DEFAULT_APK_DOWNLOAD_URL;
  const notesList = String(cfg.releaseNotes || DEFAULT_APP_UPDATE_CONFIG.releaseNotes)
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  const handleDownloadClick = () => {
    addToast(
      isEn
        ? 'Downloading latest APK update! Open the downloaded file to install.'
        : 'নতুন অ্যাপ আপডেট (.apk) ডাউনলোড শুরু হয়েছে! ডাউনলোড শেষে ফাইলটিতে ট্যাপ করে Install দিন।',
      'success'
    );
  };

  const handleSkipOrHome = () => {
    if (hasAppUpdate && !cfg.forceUpdate) {
      dismissAppUpdate();
    }
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-950 via-brand-darkBlue to-slate-950 text-white flex flex-col justify-between p-5 sm:p-8 relative overflow-hidden">
      {/* Ambient Decorative Glows */}
      <div className="absolute -top-28 -right-24 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-28 -left-24 w-80 h-80 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Brand Header */}
      <div className="relative z-10 flex items-center justify-between max-w-md w-full mx-auto pt-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 p-1.5 shadow">
            <img src="/assets/logo.svg" alt="One Call Service" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="font-black text-base text-white tracking-tight block leading-none">
              One Call <span className="text-emerald-300">Service</span>
            </span>
            <span className="text-[10px] text-sky-300 font-semibold">Official Android App</span>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 font-mono text-[11px] font-bold text-sky-200">
          v{CURRENT_APP_VERSION}
        </span>
      </div>

      {/* Main Update Card */}
      <div className="relative z-10 max-w-md w-full mx-auto my-auto py-6 space-y-6 text-center">
        {/* Hero Rocket Icon */}
        <div className="relative w-24 h-24 mx-auto">
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-emerald-500 to-sky-500 blur-xl opacity-45 animate-pulse" />
          <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-sky-500 flex items-center justify-center shadow-2xl border border-white/30">
            <Rocket className="w-11 h-11 text-white animate-bounce" />
          </div>
        </div>

        {/* Version Comparison Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-black">
          <RefreshCw className="w-3.5 h-3.5" />
          <span>
            {hasAppUpdate
              ? `v${CURRENT_APP_VERSION} → v${cfg.latestVersion} ${isEn ? 'Available' : 'আপডেট এসেছে!'}`
              : isEn
              ? `Latest Version: v${cfg.latestVersion}`
              : `সর্বশেষ ভার্সন: v${cfg.latestVersion}`}
          </span>
        </div>

        {/* Main Title & Message */}
        <div className="space-y-2.5">
          <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
            {isEn
              ? cfg.titleEn || 'Please Update Your App'
              : cfg.titleBn || 'অ্যাপটি আপডেট করুন (Please Update)'}
          </h1>
          <p className="text-xs sm:text-sm text-sky-100/85 leading-relaxed">
            {isEn ? cfg.messageEn : cfg.messageBn}
          </p>
        </div>

        {/* What's New / Release Notes Card */}
        <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-4 sm:p-5 text-left space-y-2.5 shadow-lg">
          <div className="flex items-center gap-1.5 text-xs font-black text-emerald-300 uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>{isEn ? "What's New in This Update" : 'নতুন আপডেটে যা যা থাকছে'}</span>
          </div>
          <ul className="space-y-2 text-xs text-slate-100">
            {notesList.map((note, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{note.replace(/^[•\-*]\s*/, '')}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pt-1">
          <a
            href={downloadHref}
            target="_blank"
            rel="noopener noreferrer"
            download="OneCallService.apk"
            onClick={handleDownloadClick}
            className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 hover:from-emerald-400 hover:to-sky-400 text-slate-950 font-black text-sm sm:text-base shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            <Download className="w-5 h-5" />
            <span>{isEn ? 'Update Now (Download APK)' : 'এখনই আপডেট করুন (Update Now)'}</span>
          </a>

          {/* Show Skip only when NOT Force Update (or when previewing manually with no mandatory update) */}
          {(!hasAppUpdate || !cfg.forceUpdate) && (
            <button
              type="button"
              onClick={handleSkipOrHome}
              className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-sky-100 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>
                {hasAppUpdate
                  ? isEn
                    ? 'Remind Me Later'
                    : 'পরে আপডেট করবো (Skip)'
                  : isEn
                  ? 'Back to App / Home'
                  : 'অ্যাপে ফিরে যান'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {hasAppUpdate && cfg.forceUpdate && (
            <p className="text-[11px] text-amber-300/90 font-semibold flex items-center justify-center gap-1.5 pt-1">
              <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
              <span>
                {isEn
                  ? 'Mandatory update required to continue using the app.'
                  : 'অ্যাপ ব্যবহার চালিয়ে যেতে এই আপডেটটি ইনস্টল করা বাধ্যতামূলক।'}
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Footer Note */}
      <div className="relative z-10 text-center text-[11px] text-slate-400 pb-2">
        One Call Service BD • Safe & Verified Official Release
      </div>
    </div>
  );
}
