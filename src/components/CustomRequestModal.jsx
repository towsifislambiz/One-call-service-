import React, { useState, useEffect } from 'react';
import { useService } from '../context/ServiceContext';
import { useModalScrollLock } from '../utils/useModalScrollLock';
import confetti from 'canvas-confetti';
import {
  X,
  Sparkles,
  User,
  Phone,
  MapPin,
  Clock,
  Upload,
  CheckCircle2,
  PhoneCall,
  HelpCircle,
  LocateFixed,
  Loader2,
  ExternalLink,
} from 'lucide-react';

export default function CustomRequestModal() {
  const {
    lang,
    t,
    getAreaName,
    isCustomModalOpen,
    closeCustomModal,
    dhakaAreas,
    selectedArea,
    setSelectedArea,
    customerLocation,
    isDetectingLocation,
    detectCustomerLocation,
    addCustomRequest,
    brandInfo,
  } = useService();
  const isEn = lang === 'en';
  useModalScrollLock(isCustomModalOpen);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [gpsCoords, setGpsCoords] = useState(null);
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [urgency, setUrgency] = useState(isEn ? 'Emergency (As fast as possible)' : 'জরুরি (যত দ্রুত সম্ভব)');
  const [fileName, setFileName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  useEffect(() => {
    if (isCustomModalOpen && customerLocation?.lat && customerLocation?.lng) {
      setGpsCoords({
        lat: customerLocation.lat,
        lng: customerLocation.lng,
        mapsUrl: customerLocation.mapsUrl || '',
      });
      if (!customerAddress && customerLocation.address) {
        setCustomerAddress(customerLocation.address);
      }
    }
  }, [isCustomModalOpen, customerLocation]);

  const handleAutoDetectLocation = async () => {
    const res = await detectCustomerLocation({ silent: false, autoSelectArea: true });
    if (res?.ok) {
      setGpsCoords({ lat: res.lat, lng: res.lng, mapsUrl: res.mapsUrl || '' });
      setCustomerAddress(res.address);
    }
  };

  if (!isCustomModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !description.trim()) {
      alert('দয়া করে আপনার নাম, মোবাইল নম্বর এবং কী সেবা চান তা বিস্তারিত লিখুন।');
      return;
    }

    setIsSubmitting(true);

    const payload = {
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      customerLat: gpsCoords?.lat ?? null,
      customerLng: gpsCoords?.lng ?? null,
      locationUrl: gpsCoords?.mapsUrl || null,
      area: selectedArea,
      description: description.trim(),
      estimatedBudget: budget.trim() || 'আলোচনা সাপেক্ষে',
      urgency,
      attachment: fileName ? `uploaded_${fileName}` : null,
    };

    setTimeout(() => {
      const created = addCustomRequest(payload);
      setIsSubmitting(false);
      setSubmittedData(created);

      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#10B981', '#0284C7', '#34D399'],
        });
      } catch (e) {
        console.error(e);
      }
    }, 500);
  };

  const handleClose = () => {
    setSubmittedData(null);
    closeCustomModal();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/75 overscroll-none animate-fade-in">
      <div className="relative w-full max-w-xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-100 overflow-hidden h-[90dvh] sm:h-auto max-h-[90dvh] sm:max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-4 sm:p-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-sm">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-snug">
                {submittedData
                  ? (isEn ? 'Request Received!' : 'রিকুয়েস্ট গৃহীত হয়েছে!')
                  : (isEn ? 'Request Anything (Custom On-Demand)' : 'কাস্টম সার্ভিস ও যেকোনো ডেলিভারি')}
              </h3>
              <p className="text-xs text-emerald-100">
                {isEn
                  ? 'Any legal task or item purchase—tell us, we will do it for you'
                  : 'যেকোনো বৈধ কাজ—আমাদের বলুন, আমরা আপনার হয়ে করে দেব'}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedData ? (
          /* Success Screen */
          <div className="p-8 text-center space-y-6">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-12 h-12" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                {isEn ? 'Request Submitted' : 'রিকুয়েস্ট জমা হয়েছে'}
              </span>
              <h2 className="text-2xl font-black text-slate-800 mt-2">
                {isEn ? `Thank you, ${submittedData.customerName}!` : `ধন্যবাদ, ${submittedData.customerName}!`}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {isEn ? 'Tracking ID:' : 'রিকুয়েস্ট ট্র্যাকিং কোড:'}{' '}
                <strong className="text-emerald-600">{submittedData.id}</strong>
              </p>
              <p className="text-xs text-slate-500 mt-2 max-w-md mx-auto">
                {isEn
                  ? 'Our specialized team will review your requirement and call you within 10-15 minutes with time & quote details.'
                  : 'আমাদের বিশেষ টিম আপনার কাজের বিবরণ দেখে আগামী ১০-১৫ মিনিটের মধ্যে ফোনে বিস্তারিত কোটেশন ও সময় জানিয়ে নিশ্চিত করবে।'}
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs space-y-2">
              <p className="text-slate-700">
                <strong>{isEn ? 'Description:' : 'কাজের বিবরণ:'}</strong> {submittedData.description}
              </p>
              <p className="text-slate-700">
                <strong>{isEn ? 'Urgency:' : 'জরুরিতা:'}</strong> {submittedData.urgency}
              </p>
              <p className="text-slate-700">
                <strong>{isEn ? 'Estimated Budget:' : 'বাজেট ধারণা:'}</strong> {submittedData.estimatedBudget}
              </p>
            </div>

            <button
              onClick={handleClose}
              className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all"
            >
              {isEn ? 'Okay, Thank You' : 'ঠিক আছে, ধন্যবাদ'}
            </button>
          </div>
        ) : (
          /* Custom Request Form */
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto overscroll-contain touch-pan-y flex-1 min-h-0">
            <div className="bg-emerald-50/60 p-3.5 rounded-2xl border border-emerald-100 text-xs text-emerald-800 leading-relaxed">
              {isEn
                ? '💡 Can\'t find your needed service in the catalog? Need custom item purchase, transport, line standing, or personal errand? Write here, our squad will handle it!'
                : '💡 তালিকায় আপনার প্রয়োজনীয় সার্ভিস খুঁজে পাচ্ছেন না? বা কোনো বিশেষ মালামাল আনা-নেওয়া, লাইনে দাঁড়ানো বা অদ্ভুত কোনো কাজ? এখানে লিখুন, আমাদের টিম দায়িত্ব নিয়ে শেষ করবে!'}
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                {t('customModal.descLabel')}
              </label>
              <textarea
                rows="3"
                required
                placeholder={t('customModal.descPlaceholder')}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              ></textarea>
            </div>

            {/* Customer Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('customModal.nameLabel')}
                </label>
                <input
                  type="text"
                  required
                  placeholder={t('customModal.namePlaceholder')}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('customModal.phoneLabel')}
                </label>
                <input
                  type="tel"
                  required
                  placeholder={t('customModal.phonePlaceholder')}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Area and Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('customModal.areaLabel')}
                </label>
                <select
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                >
                  {dhakaAreas.map((area) => (
                    <option key={area.id} value={area.id}>
                      {getAreaName(area)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('customModal.urgencyLabel')}
                </label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                >
                  <option value={isEn ? 'Emergency Express (30-45 mins)' : 'জরুরি (যত দ্রুত সম্ভব)'}>
                    {isEn ? 'Emergency Express (30-45 mins)' : 'জরুরি (যত দ্রুত সম্ভব)'}
                  </option>
                  <option value={isEn ? 'Anytime Today' : 'আজকের মধ্যেই'}>
                    {isEn ? 'Anytime Today' : 'আজকের মধ্যেই'}
                  </option>
                  <option value={isEn ? 'Tomorrow Scheduled' : 'আগামীকাল'}>
                    {isEn ? 'Tomorrow Scheduled' : 'আগামীকাল'}
                  </option>
                  <option value={isEn ? 'Discuss with support' : 'সময় নিয়ে কথা বলব'}>
                    {isEn ? 'Discuss with support' : 'সময় নিয়ে কথা বলব'}
                  </option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  {isEn ? 'Address (Pickup or Delivery Location)' : 'ঠিকানা (পিকআপ বা ডেলিভারি লোকেশন)'}
                </label>
                <button
                  type="button"
                  disabled={isDetectingLocation}
                  onClick={handleAutoDetectLocation}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-[11px] transition-colors disabled:opacity-60 shrink-0"
                >
                  {isDetectingLocation ? <Loader2 className="w-3 h-3 animate-spin" /> : <LocateFixed className="w-3 h-3" />}
                  <span>{isEn ? 'Auto Location' : '📍 অটো লোকেশন'}</span>
                </button>
              </div>
              <input
                type="text"
                placeholder={isEn ? 'House, road, landmark...' : 'বাড়ি, রোড বা সুনির্দিষ্ট ল্যান্ডমার্ক...'}
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
              {gpsCoords?.lat && gpsCoords?.lng && (
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] bg-emerald-50/80 border border-emerald-200 text-emerald-800 px-2.5 py-1 rounded-xl">
                  <span className="font-bold truncate">
                    ✓ GPS ({gpsCoords.lat.toFixed(4)}, {gpsCoords.lng.toFixed(4)})
                  </span>
                  {gpsCoords.mapsUrl && (
                    <a
                      href={gpsCoords.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-brand-blue hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      <span>{isEn ? 'Map' : 'ম্যাপ'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Budget & File Upload */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('customModal.budgetLabel')}
                </label>
                <input
                  type="text"
                  placeholder={t('customModal.budgetPlaceholder')}
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {isEn ? 'Photo or Prescription (Optional)' : 'ছবি বা প্রেসক্রিপশন (ঐচ্ছিক)'}
                </label>
                <div className="relative border border-dashed border-slate-300 rounded-xl p-2.5 text-center hover:bg-slate-50 transition-colors cursor-pointer">
                  <input
                    type="file"
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setFileName(e.target.files[0].name);
                      }
                    }}
                  />
                  <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Upload className="w-4 h-4 text-emerald-600" />
                    <span className="truncate max-w-[240px]">
                      {fileName || (isEn ? 'Upload Photo' : 'ছবি আপলোড করুন')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Action */}
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-sm shadow-lg hover:shadow-xl active:scale-[0.99] transition-all disabled:opacity-60"
              >
                {isSubmitting ? t('customModal.submitting') : (isEn ? 'Submit Custom Request' : 'রিকুয়েস্ট জমা দিন (Submit Request)')}
              </button>

              <a
                href={`tel:${brandInfo.hotline}`}
                className="w-full sm:w-auto py-3.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <PhoneCall className="w-4 h-4 text-emerald-600" />
                {isEn ? 'Speak to Agent' : 'সরাসরি কথা বলুন'}
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
