import React from 'react';
import { Link } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import { Home, Search, AlertTriangle } from 'lucide-react';

export default function NotFoundPage() {
  const { lang } = useService();
  const isEn = lang === 'en';

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-slate-50">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-lg text-center space-y-5 animate-scale-up">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto border border-slate-200">
          <AlertTriangle className="w-8 h-8 text-amber-500" />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-600 font-mono text-xs font-black tracking-widest">
            404 • NOT FOUND
          </span>
          <h1 className="text-2xl font-black text-slate-900">
            {isEn ? 'Page Not Found' : 'দুঃখিত! পেজটি পাওয়া যায়নি'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            {isEn
              ? 'The page you are looking for does not exist or has been moved.'
              : 'আপনি যে ঠিকানাটি খুঁজছেন তা এই ওয়েবসাইটে নেই অথবা সরিয়ে ফেলা হয়েছে।'}
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
          <Link
            to="/"
            className="flex-1 py-3 px-4 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white font-bold text-xs flex items-center justify-center gap-2 shadow transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>{isEn ? 'Back to Home' : 'হোমপেজে ফিরে যান'}</span>
          </Link>
          <Link
            to="/track"
            className="flex-1 py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Search className="w-4 h-4" />
            <span>{isEn ? 'Track Order' : 'অর্ডার ট্র্যাক করুন'}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
