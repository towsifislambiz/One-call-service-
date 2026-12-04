import React, { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import {
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle,
  Headphones,
  Award,
} from 'lucide-react';

export default function Footer() {
  const { lang, t, getCategoryName, brandInfo, categories, openAdminControlModal } = useService();
  const isEn = lang === 'en';
  const navigate = useNavigate();
  const logoTapCountRef = useRef(0);
  const logoTapTimerRef = useRef(null);

  const handleSecretLogoClick = () => {
    if (logoTapTimerRef.current) clearTimeout(logoTapTimerRef.current);
    logoTapCountRef.current += 1;
    if (logoTapCountRef.current >= 5) {
      logoTapCountRef.current = 0;
      openAdminControlModal();
      return;
    }
    logoTapTimerRef.current = setTimeout(() => {
      logoTapCountRef.current = 0;
    }, 3000);
  };

  return (
    <footer className="bg-slate-900 text-slate-300 pt-14 pb-28 md:pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Trust Badges Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 pb-10 border-b border-slate-800">
          <div className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50">
            <div className="p-2 rounded-xl bg-brand-blue/20 text-brand-blue shrink-0">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h4 className="text-white font-bold text-xs sm:text-sm leading-snug">
                {isEn ? '100% Verified Team' : '১০০% ভেরিফাইড টিম'}
              </h4>
              <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
                {isEn ? 'Police & NID verified' : 'পুলিশ ভেরিফাইড টেকনিশিয়ান'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0">
              <Award className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h4 className="text-white font-bold text-xs sm:text-sm leading-snug">
                {isEn ? '7 Days Warranty' : '৭ দিনের ওয়ারেন্টি'}
              </h4>
              <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
                {isEn ? 'Work quality assurance' : 'কাজের মানের নিশ্চয়তা'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
              <Clock className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h4 className="text-white font-bold text-xs sm:text-sm leading-snug">
                {isEn ? '30-45 Mins Response' : '৩০-৪৫ মি. রেসপন্স'}
              </h4>
              <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
                {isEn ? 'Express service squad' : 'এক্সপ্রেস সার্ভিস স্কোয়াড'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-2xl bg-slate-800/60 border border-slate-700/50">
            <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400 shrink-0">
              <Headphones className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h4 className="text-white font-bold text-xs sm:text-sm leading-snug">
                {isEn ? '24/7 Support Team' : '২৪/৭ সাপোর্ট টিম'}
              </h4>
              <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
                {isEn ? 'Always ready to help' : 'যেকোনো সময় সহায়তায়'}
              </p>
            </div>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 py-12 border-b border-slate-800">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div
              onClick={handleSecretLogoClick}
              className="flex items-center gap-3 select-none cursor-pointer w-fit"
            >
              <img
                src="/assets/logo.svg"
                alt="One Call Service Logo"
                className="w-10 h-10 object-contain"
              />
              <div>
                <span className="text-xl font-black tracking-tight">
                  <span className="text-orange-400">One Call</span>{' '}
                  <span className="text-sky-400">Service</span>
                </span>
                <p className="text-xs text-slate-400">onecallservicebd.com</p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              {t('footer.aboutDesc')}
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <a
                href={`tel:${brandInfo.hotline}`}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-blue text-white text-xs font-bold hover:bg-brand-darkBlue transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                {brandInfo.hotline}
              </a>
              <a
                href={`https://wa.me/88${brandInfo.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                {isEn ? 'WhatsApp Support' : 'WhatsApp সাপোর্ট'}
              </a>
            </div>
          </div>

          {/* Quick Categories */}
          <div>
            <h4 className="text-white font-bold text-sm mb-4 tracking-wide">
              {t('footer.servicesTitle')}
            </h4>
            <ul className="space-y-2 text-xs">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.id}`}
                    className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <span className="w-1 h-1 rounded-full bg-brand-blue"></span>
                    {getCategoryName(cat)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links & Portals */}
          <div>
            <h4 className="text-white font-bold text-sm mb-4 tracking-wide">
              {t('footer.quickLinksTitle')}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="text-slate-400 hover:text-white transition-colors">
                  {t('nav.home')}
                </Link>
              </li>
              <li>
                <Link to="/account" className="text-slate-400 hover:text-white transition-colors">
                  {isEn ? 'Profile & Order Tracking' : 'অ্যাকাউন্ট ও অর্ডার ট্র্যাকিং'}
                </Link>
              </li>
              <li>
                <Link to="/staff" className="text-slate-400 hover:text-white transition-colors">
                  {isEn ? 'Field Staff Dashboard' : 'ফিল্ড স্টাফ ড্যাশবোর্ড'}
                </Link>
              </li>
              <li>
                <span className="text-slate-500">
                  {isEn ? 'Privacy Policy & Terms' : 'গোপনীয়তা নীতি ও শর্তাবলী'}
                </span>
              </li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm mb-4 tracking-wide">
              {t('footer.contactTitle')}
            </h4>
            <div className="flex items-start gap-2.5 text-xs text-slate-400">
              <MapPin className="w-4 h-4 text-brand-blue shrink-0 mt-0.5" />
              <span>{isEn ? "Kolatoli Hotel-Motel Zone, Cox's Bazar-4700" : brandInfo.address}</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-400">
              <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{brandInfo.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-400">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{isEn ? 'Open 24 Hours, 7 Days (Emergency Always Open)' : brandInfo.hours}</span>
            </div>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>{t('footer.copyright')}</p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>{isEn ? 'Cash on Delivery' : 'ক্যাশ অন ডেলিভারি'}</span>
            <span>•</span>
            <span>{isEn ? 'bKash / Nagad Payment' : 'বিকাশ / নগদ পেমেন্ট'}</span>
            <span>•</span>
            <span>{isEn ? '100% Safe Service' : 'নিরাপদ সেবা'}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
