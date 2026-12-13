import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useService } from '../context/ServiceContext';
import { compressImageToDataUrl } from '../utils/imageCompress';
import { isDeliveryCategory } from '../utils/serviceRoles';
import { useModalScrollLock } from '../utils/useModalScrollLock';
import { isLocationPermissionGranted } from '../utils/locationService';
import confetti from 'canvas-confetti';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  FileText,
  CreditCard,
  Banknote,
  CheckCircle2,
  Sparkles,
  PhoneCall,
  Upload,
  Navigation,
  Car,
  ChevronDown,
  Search,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  AlertCircle,
  LocateFixed,
  Loader2,
  ExternalLink,
} from 'lucide-react';

export default function BookingModal() {
  const {
    lang,
    t,
    getServiceName,
    getServiceDesc,
    getUnitLabel,
    getAreaName,
    getTimeSlotLabel,
    isBookingModalOpen,
    closeBookingModal,
    activeBookingService,
    bookingPrefill,
    services,
    dhakaAreas,
    timeSlots,
    selectedArea,
    setSelectedArea,
    customerLocation,
    isDetectingLocation,
    detectCustomerLocation,
    addNewBooking,
    validateCoupon,
    customerUser,
    brandInfo,
  } = useService();
  const isEn = lang === 'en';
  useModalScrollLock(isBookingModalOpen);

  const navigate = useNavigate();

  // Selected service state ('select' | 'details' | 'confirm')
  const [modalStep, setModalStep] = useState('select');
  const [detailsError, setDetailsError] = useState('');
  const [serviceSearch, setServiceSearch] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [gpsCoords, setGpsCoords] = useState(() =>
    customerLocation?.lat && customerLocation?.lng
      ? {
          lat: customerLocation.lat,
          lng: customerLocation.lng,
          mapsUrl: customerLocation.mapsUrl || '',
        }
      : null
  );
  const [rentalType, setRentalType] = useState('ড্রাইভার সহ - দৈনিক প্যাকেজ');
  const [travelPackage, setTravelPackage] = useState('সেন্ট মার্টিন শিপ টিকেট ও ট্যুর প্যাকেজ');
  const [attachmentName, setAttachmentName] = useState('');

  // Parcel & Courier Dedicated Fields (Book a Parcel Delivery)
  const [pickupLandmark, setPickupLandmark] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [deliveryLandmark, setDeliveryLandmark] = useState('');
  const [parcelType, setParcelType] = useState('General Parcel');
  const [parcelDescription, setParcelDescription] = useState('');
  const [assistDuration, setAssistDuration] = useState('2 Hours');

  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date().toISOString().split('T')[0];
    return today;
  });

  const initialSlotLabel =
    timeSlots && timeSlots.length > 0
      ? typeof timeSlots[0] === 'string'
        ? timeSlots[0]
        : timeSlots[0].label
      : 'সকাল ৯:০০ - ১১:০০ টা';
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(initialSlotLabel);

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [transactionId, setTransactionId] = useState('');
  const [paymentSenderNumber, setPaymentSenderNumber] = useState('');
  const [paymentScreenshot, setPaymentScreenshot] = useState(null);
  const [paymentScreenshotPreview, setPaymentScreenshotPreview] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [notes, setNotes] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponMessage, setCouponMessage] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccessData, setBookingSuccessData] = useState(null);

  useEffect(() => {
    if (isBookingModalOpen) {
      setDetailsError('');
      setPaymentError('');
      if (activeBookingService) {
        setSelectedServiceId(activeBookingService.id);
        if (activeBookingService.id === 'travel-saint-martin') {
          setTravelPackage(isEn ? 'Saint Martin — Ship Ticket & Full Tour Package' : 'সেন্ট মার্টিন শিপ টিকেট ও ট্যুর প্যাকেজ');
        } else if (activeBookingService.id === 'travel-hotel-booking') {
          setTravelPackage(isEn ? "Cox's Bazar — Verified Hotel / Resort Booking" : 'কক্সবাজার — হোটেল ও রিসোর্ট বুকিং');
        } else if (activeBookingService.id === 'travel-bus-tickets') {
          setTravelPackage(isEn ? 'Long Distance AC / Sleeper Bus Ticket' : 'দূরপাল্লার এসি / স্লিপার বাস টিকেট');
        } else if (activeBookingService.id === 'travel-air-tickets') {
          setTravelPackage(isEn ? 'Domestic / International Flight Ticket' : 'অভ্যন্তরীণ ও আন্তর্জাতিক বিমান টিকেট');
        }
        setModalStep('details');
      } else {
        setModalStep('select');
      }
    }
  }, [activeBookingService, isBookingModalOpen]);

  // Pre-fill saved user details or Rebook prefill if logged in / rebooking
  useEffect(() => {
    if (isBookingModalOpen) {
      if (bookingPrefill) {
        if (bookingPrefill.customerName) setCustomerName(bookingPrefill.customerName);
        if (bookingPrefill.customerPhone) setCustomerPhone(bookingPrefill.customerPhone);
        if (bookingPrefill.customerAddress) setCustomerAddress(bookingPrefill.customerAddress);
        if (bookingPrefill.pickupAddress) setPickupAddress(bookingPrefill.pickupAddress);
        if (bookingPrefill.notes) setNotes(bookingPrefill.notes);
      }
      if (customerUser) {
        if (!customerName && customerUser.name) setCustomerName(customerUser.name);
        if (!customerPhone && customerUser.phone) setCustomerPhone(customerUser.phone);
        if (!bookingPrefill?.customerAddress && !customerAddress && customerUser.address) {
          setCustomerAddress(customerUser.address);
        }
      }
      try {
        const savedUserStr = localStorage.getItem('ocs_v2_customer_user');
        if (savedUserStr) {
          const savedUser = JSON.parse(savedUserStr);
          if (!customerName && savedUser.name) setCustomerName(savedUser.name);
          if (!customerPhone && savedUser.phone) setCustomerPhone(savedUser.phone);
          if (!bookingPrefill?.customerAddress && !customerAddress && savedUser.address) {
            setCustomerAddress(savedUser.address);
          }
        }
      } catch (e) {}
    }
  }, [customerUser, isBookingModalOpen, bookingPrefill]);

  // Auto-fill cached GPS or silently fetch GPS once on Step 2 if permission was already granted
  useEffect(() => {
    if (!isBookingModalOpen || modalStep !== 'details') return;
    if (customerLocation?.lat && customerLocation?.lng) {
      setGpsCoords({
        lat: customerLocation.lat,
        lng: customerLocation.lng,
        mapsUrl: customerLocation.mapsUrl || '',
      });
      if (!customerAddress && customerLocation.address) {
        setCustomerAddress(customerLocation.address);
      }
      return;
    }
    let cancelled = false;
    isLocationPermissionGranted().then((granted) => {
      if (!granted || cancelled) return;
      detectCustomerLocation({ silent: true, autoSelectArea: true }).then((res) => {
        if (cancelled || !res?.ok) return;
        setGpsCoords({ lat: res.lat, lng: res.lng, mapsUrl: res.mapsUrl || '' });
        if (!customerAddress && res.address) setCustomerAddress(res.address);
      });
    });
    return () => {
      cancelled = true;
    };
  }, [isBookingModalOpen, modalStep]);

  const handleAutoFillGps = async (targetField = 'delivery') => {
    const res = await detectCustomerLocation({ silent: false, autoSelectArea: targetField === 'delivery' });
    if (res?.ok) {
      setGpsCoords({ lat: res.lat, lng: res.lng, mapsUrl: res.mapsUrl || '' });
      if (targetField === 'pickup') {
        setPickupAddress(res.address);
      } else {
        setCustomerAddress(res.address);
      }
      setDetailsError('');
    }
  };

  // Reset coupon when modal reopens for a new service
  useEffect(() => {
    if (isBookingModalOpen) {
      setCouponCode('');
      setDiscountAmount(0);
      setCouponApplied(false);
      setCouponMessage('');
      setBookingSuccessData(null);
    }
  }, [isBookingModalOpen]);

  if (!isBookingModalOpen) return null;

  const currentService =
    services.find((s) => s.id === selectedServiceId) || activeBookingService || services[0];

  const isDeliveryService = isDeliveryCategory(currentService, services);

  const isParcelCategory = currentService?.categoryId === 'parcel-courier';
  const isPersonalAssistance = currentService?.categoryId === 'personal-assistance';

  const isPickupDropCategory = [
    'parcel-courier',
    'anything-delivery',
    'moving-services',
    'vehicle-rental',
  ].includes(currentService?.categoryId);

  const isVehicleRental = currentService?.categoryId === 'vehicle-rental';
  const isTravelTourism = currentService?.categoryId === 'travel-tourism';
  const isEmergencyOrGrocery = [
    'emergency-delivery',
    'grocery-shopping',
    'food-delivery',
  ].includes(currentService?.categoryId);

  const currentAreaObj = dhakaAreas.find((a) => a.id === selectedArea) || dhakaAreas[0];
  const rawAreaCharge = currentAreaObj
    ? currentAreaObj.fee || currentAreaObj.deliveryCharge || 60
    : 60;
  const areaCharge = isDeliveryService ? rawAreaCharge : 0;
  const areaDisplayName = currentAreaObj ? currentAreaObj.name || currentAreaObj.nameBn : 'কক্সবাজার';

  const basePrice = currentService && currentService.price ? currentService.price : 0;
  const isQuotePrice = currentService && currentService.priceType === 'quote';
  const subTotal = isQuotePrice ? areaCharge : basePrice + areaCharge;
  const totalPrice = Math.max(0, subTotal - discountAmount);

  const categoryChips = [
    { id: 'all', label: isEn ? '🌟 All Services' : '🌟 সব সেবা' },
    { id: 'food-delivery', label: isEn ? '🍽️ Food Delivery' : '🍽️ খাবার ডেলিভারি' },
    { id: 'grocery-shopping', label: isEn ? '🧺 Grocery' : '🧺 কাঁচাবাজার' },
    { id: 'emergency-delivery', label: isEn ? '💊 Medicine' : '💊 জরুরি ওষুধ' },
    { id: 'vehicle-rental', label: isEn ? '🚗 Vehicle Rental' : '🚗 গাড়ি ভাড়া' },
    { id: 'travel-tourism', label: isEn ? '✈️ Travel & Saint Martin' : '✈️ ট্রাভেল ও সেন্ট মার্টিন' },
    { id: 'home-repair', label: isEn ? '❄️ Home Repair' : '❄️ এসি ও মেরামত' },
    { id: 'parcel-courier', label: isEn ? '📦 Parcel & Courier' : '📦 পার্সেল ও কুরিয়ার' },
    { id: 'vehicle-repair', label: isEn ? '🔧 Vehicle Service' : '🔧 বাইক ও গাড়ি সার্ভিস' },
    { id: 'personal-assistance', label: isEn ? '🧹 Assistant' : '🧹 পার্সোনাল অ্যাসিস্ট্যান্ট' },
    { id: 'moving-services', label: isEn ? '🚚 Moving' : '🚚 বাসা বদল' },
  ];

  const filteredServicesForPicker = services.filter((srv) => {
    const matchCat =
      selectedCategoryFilter === 'all' || srv.categoryId === selectedCategoryFilter;
    const q = serviceSearch.trim().toLowerCase();
    const matchSearch =
      !q ||
      (srv.name && srv.name.toLowerCase().includes(q)) ||
      (srv.nameBn && srv.nameBn.includes(q)) ||
      (srv.shortDesc && srv.shortDesc.includes(q));
    return matchCat && matchSearch;
  });

  const handleScreenshotChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPaymentScreenshot(file);
    try {
      const compressed = await compressImageToDataUrl(file, 900, 0.72);
      setPaymentScreenshotPreview(compressed);
      setPaymentError('');
    } catch {
      setPaymentError('ছবি প্রসেস করতে সমস্যা হয়েছে, আবার চেষ্টা করুন।');
    }
  };

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    const phoneOrId =
      customerPhone.trim() ||
      customerUser?.phone ||
      customerUser?.email ||
      customerUser?.uid ||
      customerUser?.id;
    const res = validateCoupon(couponCode, subTotal, phoneOrId);
    if (res.valid) {
      setDiscountAmount(res.coupon.discount);
      setCouponApplied(true);
      setCouponMessage(`✓ অভিনন্দন! ৳${res.coupon.discount} টাকা ডিসকাউন্ট যুক্ত হয়েছে।`);
    } else {
      setDiscountAmount(0);
      setCouponApplied(false);
      setCouponMessage(res.message);
    }
  };

  const handleProceedToConfirm = () => {
    setDetailsError('');
    if (isParcelCategory) {
      if (
        !customerName.trim() ||
        !customerPhone.trim() ||
        !pickupAddress.trim() ||
        !receiverName.trim() ||
        !receiverPhone.trim() ||
        !customerAddress.trim() ||
        !parcelDescription.trim()
      ) {
        setDetailsError(
          isEn
            ? 'Please fill Sender Name, Sender Mobile, Pickup Location, Receiver Name, Receiver Mobile, Delivery Location & Parcel Description.'
            : 'পার্সেল বুকিংয়ের জন্য প্রেরক ও প্রাপকের নাম, মোবাইল, পিকআপ-ডেলিভারি ঠিকানা ও পার্সেলের বিবরণ পূরণ করুন।'
        );
        return;
      }
      setModalStep('confirm');
      return;
    }
    if (isVehicleRental && !pickupAddress.trim()) {
      setDetailsError(
        isEn
          ? 'Please enter From (pickup location) and To (destination) to continue.'
          : 'গাড়ি ভাড়ার জন্য কোথা থেকে উঠবেন (From) এবং কোথায় যাবেন (To) দুটি ঠিকানাই লিখুন।'
      );
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setDetailsError(
        isEn
          ? 'Please enter your name, mobile number, and full address to continue.'
          : 'পরবর্তী ধাপে যেতে আপনার নাম, মোবাইল নম্বর এবং সম্পূর্ণ ঠিকানা পূরণ করুন।'
      );
      return;
    }
    setModalStep('confirm');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setPaymentError('');
    setDetailsError('');

    if (isVehicleRental && !pickupAddress.trim()) {
      setDetailsError(
        isEn
          ? 'Please enter From (pickup location) and To (destination) to continue.'
          : 'গাড়ি ভাড়ার জন্য কোথা থেকে উঠবেন (From) এবং কোথায় যাবেন (To) দুটি ঠিকানাই লিখুন।'
      );
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setModalStep('details');
      setDetailsError(
        isEn
          ? 'Please enter your name, mobile number, and full address.'
          : 'দয়া করে আপনার নাম, মোবাইল নম্বর এবং সম্পূর্ণ ঠিকানা পূরণ করুন।'
      );
      return;
    }

    // Online Payment Proof validation (bKash / Nagad / Rocket)
    if (paymentMethod !== 'cod') {
      if (!paymentSenderNumber.trim()) {
        setPaymentError(
          isEn
            ? 'Please enter the sender phone number or last 4 digits.'
            : 'দয়া করে যে বিকাশ/নগদ নম্বর থেকে টাকা পাঠিয়েছেন তার সম্পূর্ণ নম্বর বা শেষ ৪ ডিজিট লিখুন।'
        );
        return;
      }
      if (!paymentScreenshotPreview) {
        setPaymentError(
          isEn
            ? 'Please upload a screenshot of your transaction.'
            : 'দয়া করে পেমেন্টের স্ক্রিনশট বা ট্রানজেকশন স্লিপের ছবি আপলোড করুন।'
        );
        return;
      }
    }

    // Re-validate coupon strictly per Account/User ID before final confirmation
    if (couponApplied && couponCode.trim()) {
      const phoneOrId =
        customerPhone.trim() ||
        customerUser?.phone ||
        customerUser?.email ||
        customerUser?.uid ||
        customerUser?.id;
      const recheck = validateCoupon(couponCode, subTotal, phoneOrId);
      if (!recheck.valid) {
        setDiscountAmount(0);
        setCouponApplied(false);
        setCouponMessage(recheck.message);
        setPaymentError(recheck.message);
        return;
      }
    }

    setIsSubmitting(true);

    let combinedNotes = notes.trim();
    if (isParcelCategory) {
      const parcelSummary = `[পার্সেল: ${parcelType} | বিবরণ: ${parcelDescription.trim()}] [প্রাপক: ${receiverName.trim()} (${receiverPhone.trim()})]${pickupLandmark.trim() ? ` [পিকআপ ল্যান্ডমার্ক: ${pickupLandmark.trim()}]` : ''}${deliveryLandmark.trim() ? ` [ডেলিভারি ল্যান্ডমার্ক: ${deliveryLandmark.trim()}]` : ''}`;
      combinedNotes = `${parcelSummary} ${combinedNotes}`.trim();
    } else if (isPersonalAssistance) {
      combinedNotes = `[সময়কাল/Duration: ${assistDuration}] ${combinedNotes}`.trim();
    } else if (isPickupDropCategory && currentService?.categoryId !== 'vehicle-rental' && pickupAddress.trim()) {
      combinedNotes = `[পিকআপ: ${pickupAddress.trim()}] ` + combinedNotes;
    }
    if (isVehicleRental) {
      combinedNotes = `[ভাড়ার ধরন: ${rentalType}]${pickupAddress.trim() ? ` [From (উঠবেন): ${pickupAddress.trim()} → To (যাবেন): ${customerAddress.trim()}]` : ''} ` + combinedNotes;
    }
    if (isTravelTourism) {
      combinedNotes = `[ট্রাভেল / প্যাকেজ: ${travelPackage}] ` + combinedNotes;
    }
    if (attachmentName) {
      combinedNotes += ` [ফাইল সংযুক্ত: ${attachmentName}]`;
    }

    const bookingPayload = {
      customerId: customerUser?.uid || customerUser?.id || null,
      customerEmail: customerUser?.email || null,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      pickupAddress: pickupAddress.trim() || null,
      ...(isParcelCategory
        ? {
            senderName: customerName.trim(),
            senderPhone: customerPhone.trim(),
            pickupLandmark: pickupLandmark.trim() || null,
            receiverName: receiverName.trim(),
            receiverPhone: receiverPhone.trim(),
            deliveryLandmark: deliveryLandmark.trim() || null,
            parcelType,
            parcelDescription: parcelDescription.trim(),
          }
        : {}),
      customerLat: gpsCoords?.lat ?? null,
      customerLng: gpsCoords?.lng ?? null,
      locationUrl: gpsCoords?.mapsUrl || null,
      area: selectedArea,
      serviceId: currentService.id,
      serviceName: currentService.nameBn || currentService.name,
      category: currentService.categoryId,
      price: basePrice,
      serviceCharge: areaCharge,
      discount: discountAmount,
      couponCode: couponApplied ? couponCode.trim().toUpperCase() : null,
      total: totalPrice,
      date: selectedDate,
      timeSlot: selectedTimeSlot,
      paymentMethod,
      paymentSenderNumber: paymentSenderNumber.trim() || null,
      paymentScreenshot: paymentScreenshotPreview || null,
      transactionId: transactionId.trim() || null,
      paymentStatus: paymentMethod === 'cod' ? 'unpaid' : 'pending_verification',
      notes: combinedNotes.trim(),
    };

    setTimeout(() => {
      try {
        const created = addNewBooking(bookingPayload);
        const safeBooking =
          created && typeof created.then !== 'function'
            ? created
            : { id: `OCS-${Math.floor(1000 + Math.random() * 9000)}`, ...bookingPayload };
        setIsSubmitting(false);
        setBookingSuccessData(safeBooking);

        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#0284C7', '#10B981', '#38BDF8', '#F59E0B'],
          });
        } catch (err) {
          console.error(err);
        }
      } catch (err) {
        console.error('Booking submit error:', err);
        setIsSubmitting(false);
        setPaymentError(isEn ? 'Could not complete booking. Please try again.' : 'বুকিং সম্পন্ন করতে সমস্যা হয়েছে, আবার চেষ্টা করুন।');
      }
    }, 500);
  };

  const handleCloseAndReset = () => {
    setBookingSuccessData(null);
    closeBookingModal();
  };

  const handleViewTracking = () => {
    handleCloseAndReset();
    navigate('/account');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/75 overscroll-none animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-100 overflow-hidden h-[90dvh] sm:h-auto max-h-[90dvh] sm:max-h-[92vh] flex flex-col">
        {/* Header + Stepper */}
        <div className="bg-gradient-to-r from-[#062E5D] via-brand-darkBlue to-[#0B4F9E] p-4 sm:p-5 text-white shrink-0 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-emerald-300" />
              </div>
              <div className="min-w-0">
                <h3 className="font-black text-sm sm:text-lg leading-snug truncate">
                  {bookingSuccessData
                    ? (isEn ? 'Booking Confirmed!' : 'বুকিং সফল হয়েছে!')
                    : modalStep === 'select'
                    ? (isEn ? 'Step 1: Select Service' : 'ধাপ ১: সেবা নির্বাচন করুন')
                    : modalStep === 'details'
                    ? isParcelCategory
                      ? (isEn ? 'Book a Parcel Delivery' : 'পার্সেল ডেলিভারি ফর্ম')
                      : isPersonalAssistance
                      ? (isEn ? 'Personal Assistance Booking' : 'পার্সোনাল অ্যাসিস্ট্যান্স বুকিং')
                      : (isEn ? 'Step 2: Location, Address & Time' : 'ধাপ ২: ঠিকানা ও সময় দিন')
                    : (isEn ? 'Step 3: Price & Confirm Booking' : 'ধাপ ৩: মূল্য ও কনফার্ম বুকিং')}
                </h3>
                <p className="text-[11px] sm:text-xs text-sky-100 truncate">
                  {bookingSuccessData
                    ? (isEn ? 'Our support team will contact you shortly' : 'আমাদের প্রতিনিধি দ্রুত যোগাযোগ করবেন')
                    : (isEn ? 'Quick 3-step booking in Cox\'s Bazar' : 'সহজ ৩ ধাপে দ্রুত বুকিং সম্পন্ন করুন')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCloseAndReset}
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {!bookingSuccessData && (
            <div className="grid grid-cols-3 gap-1.5 text-[10px] sm:text-xs font-bold">
              <button
                type="button"
                onClick={() => setModalStep('select')}
                className={`py-1.5 px-2 rounded-xl flex items-center justify-center gap-1 transition-all truncate ${
                  modalStep === 'select'
                    ? 'bg-white text-[#062E5D] shadow-xs'
                    : 'bg-emerald-500/30 text-emerald-100 hover:bg-emerald-500/40'
                }`}
              >
                <span>{isEn ? '1. Service' : '১. সেবা'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (currentService) setModalStep('details');
                }}
                className={`py-1.5 px-2 rounded-xl flex items-center justify-center gap-1 transition-all truncate ${
                  modalStep === 'details'
                    ? 'bg-white text-[#062E5D] shadow-xs'
                    : modalStep === 'confirm'
                    ? 'bg-emerald-500/30 text-emerald-100 hover:bg-emerald-500/40'
                    : 'bg-white/10 text-sky-200/70'
                }`}
              >
                <span>{isEn ? '2. Details' : '২. ঠিকানা ও সময়'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (customerName.trim() && customerPhone.trim() && customerAddress.trim()) {
                    setModalStep('confirm');
                  }
                }}
                className={`py-1.5 px-2 rounded-xl flex items-center justify-center gap-1 transition-all truncate ${
                  modalStep === 'confirm'
                    ? 'bg-white text-[#062E5D] shadow-xs'
                    : 'bg-white/10 text-sky-200/70'
                }`}
              >
                <span>{isEn ? '3. Confirm' : '৩. মূল্য ও কনফার্ম'}</span>
              </button>
            </div>
          )}
        </div>

        {bookingSuccessData ? (
          /* Success Screen */
          <div className="p-6 sm:p-8 text-center space-y-5 overflow-y-auto overscroll-contain touch-pan-y flex-1 min-h-0">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-12 h-12" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                {isEn ? 'Booking Confirmed' : 'বুকিং কনফার্মড'}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-800 mt-2">
                {isEn ? `Thank you, ${bookingSuccessData.customerName}!` : `ধন্যবাদ, ${bookingSuccessData.customerName}!`}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {t('bookingModal.bookingIdLabel')}{' '}
                <strong className="text-brand-blue font-black">{bookingSuccessData.id}</strong>
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left text-xs sm:text-sm space-y-2 max-w-md mx-auto">
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">{isEn ? 'Service:' : 'সার্ভিস:'}</span>
                <span className="font-bold text-slate-800 text-right">
                  {bookingSuccessData.serviceName}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">{isEn ? 'Time Slot:' : 'সময়:'}</span>
                <span className="font-semibold text-slate-700 text-right">
                  {getTimeSlotLabel(bookingSuccessData.timeSlot) || bookingSuccessData.timeSlot}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">{isEn ? 'Address:' : 'ঠিকানা:'}</span>
                <span className="font-semibold text-slate-700 text-right">
                  {bookingSuccessData.customerAddress}
                </span>
              </div>
              <div className="flex justify-between pt-1 font-bold text-slate-900">
                <span>{isEn ? 'Total Payable:' : 'সর্বমোট বিল:'}</span>
                <span className="text-brand-blue text-base font-black">
                  ৳{bookingSuccessData.total ?? 0} ({String(bookingSuccessData.paymentMethod || 'cod').toUpperCase()})
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={handleViewTracking}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-brand-blue hover:bg-brand-darkBlue text-white font-bold text-sm shadow-md transition-all"
              >
                {isEn ? 'View Order & Tracking in Profile' : 'প্রোফাইলে অর্ডার ও ট্র্যাকিং দেখুন'}
              </button>
              <button
                onClick={handleCloseAndReset}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-all"
              >
                {t('bookingModal.closeBtn')}
              </button>
            </div>
          </div>
        ) : modalStep === 'select' ? (
          /* STEP 1: SERVICE SELECTION GRID VIEW */
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto overscroll-contain touch-pan-y flex-1 min-h-0 animate-fade-in">
            {/* Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder={isEn ? "Search service (e.g. AC, Electric, Plumber, Fridge, Car)..." : "সার্ভিস খুঁজুন (যেমন: এসি, কারেন্ট, প্লাম্বার, ফ্রিজ, গাড়ি, ওষুধ)..."}
                value={serviceSearch}
                onChange={(e) => setServiceSearch(e.target.value)}
                className="w-full pl-10 pr-9 py-2.5 rounded-xl border-2 border-slate-200 focus:border-brand-blue text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 shadow-sm"
              />
              {serviceSearch && (
                <button
                  type="button"
                  onClick={() => setServiceSearch('')}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Category Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
              {categoryChips.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all text-[11px] ${
                    selectedCategoryFilter === cat.id
                      ? 'bg-brand-blue text-white shadow-sm scale-105'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-b border-slate-100 pb-2">
              <span className="font-bold text-slate-700">কক্সবাজার জেলা সার্ভিস তালিকা ({filteredServicesForPicker.length}টি)</span>
              <span className="text-[11px] text-brand-blue font-bold">পছন্দের সার্ভিসে ক্লিক করুন ▾</span>
            </div>

            {/* Visual Service Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredServicesForPicker.map((srv) => (
                <div
                  key={srv.id}
                  onClick={() => {
                    setSelectedServiceId(srv.id);
                    setDetailsError('');
                    setModalStep('details');
                  }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group active:scale-[0.98] ${
                    selectedServiceId === srv.id
                      ? 'border-brand-blue bg-sky-50/80 shadow-md ring-2 ring-brand-blue/20'
                      : 'border-slate-200 bg-white hover:border-brand-blue/60 hover:bg-sky-50/30 hover:shadow-md'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                        {srv.categoryId}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                        {srv.time || '৩০-৪৫ মিনিট'}
                      </span>
                    </div>
                    <h4 className="font-black text-slate-900 text-sm group-hover:text-brand-blue transition-colors leading-snug mt-1">
                      {getServiceName(srv)}
                    </h4>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                      {getServiceDesc(srv)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 block">{isEn ? 'Price:' : 'মূল্য:'}</span>
                      <span className="text-sm font-black text-slate-900">
                        {srv.priceType === 'quote' ? (isEn ? 'Quotation' : 'কোটেশন') : `৳${srv.price}`}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-brand-blue group-hover:text-brand-darkBlue flex items-center gap-1 group-hover:translate-x-1 transition-all">
                      {isEn ? 'Select Service' : 'বেছে নিন'} <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : modalStep === 'details' ? (
          /* STEP 2: LOCATION, ADDRESS & PREFERRED TIME */
          <div className="p-4 sm:p-6 space-y-4 overflow-y-auto overscroll-contain touch-pan-y flex-1 min-h-0 animate-fade-in">
            {/* Compact Selected Service Bar */}
            <div className="bg-sky-50/80 p-3.5 rounded-2xl border border-sky-200 flex items-center justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <span className="text-[10px] font-black text-[#0B4F9E] uppercase tracking-wider flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isEn ? 'Selected Service' : 'নির্বাচিত সেবা'}</span>
                </span>
                <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                  {currentService ? getServiceName(currentService) : (isEn ? 'Service Selected' : 'সার্ভিস নির্ধারিত')}
                </h4>
                <span className="text-xs font-black text-[#062E5D] block">
                  {isQuotePrice ? t('brand.quote') : `মূল্য: ৳${basePrice}`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setModalStep('select')}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#0B4F9E] hover:text-white border border-sky-300 text-[#0B4F9E] font-bold text-[11px] transition-all shrink-0"
              >
                {isEn ? 'Change' : 'পরিবর্তন'}
              </button>
            </div>

            {detailsError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{detailsError}</span>
              </div>
            )}

            {/* Context-Aware Rental Options */}
            {isVehicleRental && (
              <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200 space-y-2">
                <label className="block text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <Car className="w-4 h-4 text-amber-600" />
                  {isEn ? 'Select Rental Package & Type' : 'গাড়ি ভাড়ার প্যাকেজ ও ধরন নির্বাচন করুন'}
                </label>
                <select
                  value={rentalType}
                  onChange={(e) => setRentalType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 text-xs font-bold bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400/50"
                >
                  <option value={isEn ? 'With Driver - Daily Package (10 hours)' : 'ড্রাইভার সহ - দৈনিক প্যাকেজ (১০ ঘণ্টা)'}>
                    {isEn ? 'With Driver - Daily Package (10 hours)' : 'ড্রাইভার সহ - দৈনিক প্যাকেজ (১০ ঘণ্টা)'}
                  </option>
                  <option value={isEn ? 'Hourly Rental' : 'ঘণ্টাভিত্তিক ভাড়া (Hourly Rental)'}>
                    {isEn ? 'Hourly Rental' : 'ঘণ্টাভিত্তিক ভাড়া (Hourly Rental)'}
                  </option>
                  <option value={isEn ? 'One-Way Trip' : 'ওয়ান-ওয়ে ট্রিপ (One-Way Trip)'}>
                    {isEn ? 'One-Way Trip' : 'ওয়ান-ওয়ে ট্রিপ (One-Way Trip)'}
                  </option>
                  <option value={isEn ? 'Round-Trip' : 'রাউন্ড-ট্রিপ (Round-Trip)'}>
                    {isEn ? 'Round-Trip' : 'রাউন্ড-ট্রিপ (Round-Trip)'}
                  </option>
                  <option value={isEn ? 'Airport Pickup / Drop-off' : 'এয়ারপোর্ট পিকআপ / ড্রপ-অফ'}>
                    {isEn ? 'Airport Pickup / Drop-off' : 'এয়ারপোর্ট পিকআপ / ড্রপ-অফ'}
                  </option>
                </select>
              </div>
            )}

            {/* Context-Aware Travel & Saint Martin Package Options */}
            {isTravelTourism && (
              <div className="bg-sky-50/80 p-4 rounded-2xl border border-sky-200 space-y-2">
                <label className="block text-xs font-bold text-[#062E5D]">
                  {isEn ? 'Select Destination / Travel Package' : 'গন্তব্য ও ট্রাভেল প্যাকেজ নির্বাচন করুন'}
                </label>
                <select
                  value={travelPackage}
                  onChange={(e) => setTravelPackage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 text-xs font-bold bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400/50"
                >
                  <option value={isEn ? 'Saint Martin — Ship Ticket & Full Tour Package' : 'সেন্ট মার্টিন শিপ টিকেট ও ট্যুর প্যাকেজ'}>
                    {isEn ? 'Saint Martin — Ship Ticket & Full Tour Package' : 'সেন্ট মার্টিন শিপ টিকেট ও ট্যুর প্যাকেজ'}
                  </option>
                  <option value={isEn ? 'Saint Martin — Beach Resort Room Only' : 'সেন্ট মার্টিন — বিচ রিসোর্ট বুকিং'}>
                    {isEn ? 'Saint Martin — Beach Resort Room Only' : 'সেন্ট মার্টিন — বিচ রিসোর্ট বুকিং'}
                  </option>
                  <option value={isEn ? "Cox's Bazar — Verified Hotel / Resort Booking" : 'কক্সবাজার — হোটেল ও রিসোর্ট বুকিং'}>
                    {isEn ? "Cox's Bazar — Verified Hotel / Resort Booking" : 'কক্সবাজার — হোটেল ও রিসোর্ট বুকিং'}
                  </option>
                  <option value={isEn ? 'Long Distance AC / Sleeper Bus Ticket' : 'দূরপাল্লার এসি / স্লিপার বাস টিকেট'}>
                    {isEn ? 'Long Distance AC / Sleeper Bus Ticket' : 'দূরপাল্লার এসি / স্লিপার বাস টিকেট'}
                  </option>
                  <option value={isEn ? 'Domestic / International Flight Ticket' : 'অভ্যন্তরীণ ও আন্তর্জাতিক বিমান টিকেট'}>
                    {isEn ? 'Domestic / International Flight Ticket' : 'অভ্যন্তরীণ ও আন্তর্জাতিক বিমান টিকেট'}
                  </option>
                </select>
              </div>
            )}

            {/* Dedicated Parcel Delivery Form OR Personal Assistance Booking OR Standard Details */}
            {isParcelCategory ? (
              <div className="space-y-4">
                <div className="bg-sky-50/90 border border-sky-200 rounded-2xl p-3.5 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-black text-[#0B4F9E] uppercase tracking-wider block">
                      One Call Service · Parcel &amp; Courier
                    </span>
                    <h4 className="font-black text-base text-[#062E5D]">
                      {isEn ? 'Book a Parcel Delivery' : 'পার্সেল ডেলিভারি বুকিং ফরম'}
                    </h4>
                  </div>
                  <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                    Instant Parcel
                  </span>
                </div>

                {/* Step 1 — Pickup Information */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                  <h5 className="font-black text-xs sm:text-sm text-[#062E5D] border-b border-slate-100 pb-2">
                    {isEn ? 'Step 1 — Pickup Information' : 'ধাপ ১ — পিকআপ ও প্রেরকের তথ্য'}
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {isEn ? 'Sender Name *' : 'প্রেরকের নাম (Sender Name) *'}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={isEn ? "Enter sender's full name" : 'প্রেরকের পূর্ণ নাম'}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {isEn ? 'Sender Mobile Number *' : 'প্রেরকের মোবাইল নম্বর *'}
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="01XXXXXXXXX"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label className="block text-xs font-bold text-slate-700">
                        {isEn ? 'Pickup Location *' : 'পিকআপ ঠিকানা (Pickup Location) *'}
                      </label>
                      <button
                        type="button"
                        disabled={isDetectingLocation}
                        onClick={() => handleAutoFillGps('pickup')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#0B4F9E] border border-sky-200 font-bold text-[11px]"
                      >
                        {isDetectingLocation ? <Loader2 className="w-3 h-3 animate-spin" /> : <LocateFixed className="w-3 h-3" />}
                        <span>{isEn ? 'Auto GPS' : 'অটো GPS'}</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      placeholder={isEn ? 'Area, Road, House / Building' : 'এলাকা, রোড, বাসা / বিল্ডিং'}
                      value={pickupAddress}
                      onChange={(e) => setPickupAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isEn ? 'Pickup Landmark' : 'পিকআপ ল্যান্ডমার্ক (ঐচ্ছিক)'}
                    </label>
                    <input
                      type="text"
                      placeholder={isEn ? 'Nearby landmark (optional)' : 'পাশের পরিচিত স্থান (ঐচ্ছিক)'}
                      value={pickupLandmark}
                      onChange={(e) => setPickupLandmark(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                    />
                  </div>
                </div>

                {/* Step 2 — Receiver Information */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                  <h5 className="font-black text-xs sm:text-sm text-[#062E5D] border-b border-slate-100 pb-2">
                    {isEn ? 'Step 2 — Receiver Information' : 'ধাপ ২ — প্রাপকের তথ্য (Receiver Info)'}
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {isEn ? 'Receiver Name *' : 'প্রাপকের নাম (Receiver Name) *'}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={isEn ? "Enter receiver's name" : 'প্রাপকের পূর্ণ নাম'}
                        value={receiverName}
                        onChange={(e) => setReceiverName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {isEn ? 'Receiver Mobile Number *' : 'প্রাপকের মোবাইল নম্বর *'}
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="01XXXXXXXXX"
                        value={receiverPhone}
                        onChange={(e) => setReceiverPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label className="block text-xs font-bold text-slate-700">
                        {isEn ? 'Delivery Location *' : 'ডেলিভারি ঠিকানা (Delivery Location) *'}
                      </label>
                      <button
                        type="button"
                        disabled={isDetectingLocation}
                        onClick={() => handleAutoFillGps('delivery')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-[11px]"
                      >
                        {isDetectingLocation ? <Loader2 className="w-3 h-3 animate-spin" /> : <LocateFixed className="w-3 h-3" />}
                        <span>{isEn ? 'Auto GPS' : 'অটো GPS'}</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      placeholder={isEn ? 'Area, Road, House / Building' : 'এলাকা, রোড, বাসা / বিল্ডিং'}
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isEn ? 'Delivery Landmark' : 'ডেলিভারি ল্যান্ডমার্ক (ঐচ্ছিক)'}
                    </label>
                    <input
                      type="text"
                      placeholder={isEn ? 'Nearby landmark (optional)' : 'পাশের পরিচিত স্থান (ঐচ্ছিক)'}
                      value={deliveryLandmark}
                      onChange={(e) => setDeliveryLandmark(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                    />
                  </div>
                </div>

                {/* Step 3 — Parcel Details */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                  <h5 className="font-black text-xs sm:text-sm text-[#062E5D] border-b border-slate-100 pb-2">
                    {isEn ? 'Step 3 — Parcel Details' : 'ধাপ ৩ — পার্সেলের বিবরণ'}
                  </h5>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      {isEn ? 'Parcel Type *' : 'পার্সেলের ধরন *'}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {['General Parcel', 'Document', 'Gift', 'Food / Cake', 'Other'].map((type) => (
                        <label
                          key={type}
                          className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-pointer text-xs font-bold transition-all ${
                            parcelType === type
                              ? 'border-[#0B4F9E] bg-sky-50 text-[#062E5D] ring-1 ring-[#0B4F9E]/20'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="parcelType"
                            checked={parcelType === type}
                            onChange={() => setParcelType(type)}
                            className="accent-[#0B4F9E]"
                          />
                          <span>{type}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isEn ? 'Parcel Description *' : 'পার্সেলের বিবরণ (ওজন / কী আইটেম) *'}
                    </label>
                    <textarea
                      rows="2"
                      required
                      placeholder={isEn ? 'e.g. Document envelope, 1kg gift box, fragile care...' : 'যেমন: জরুরি ফাইল, ১ কেজি বক্স বা সাবধানে নিতে হবে...'}
                      value={parcelDescription}
                      onChange={(e) => setParcelDescription(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {t('bookingModal.areaLabel')}
                      </label>
                      <select
                        value={selectedArea}
                        onChange={(e) => setSelectedArea(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        {dhakaAreas.map((area) => (
                          <option key={area.id} value={area.id}>
                            {getAreaName(area)} (৳{area.fee || area.deliveryCharge || 60})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {t('bookingModal.dateLabel')}
                      </label>
                      <input
                        type="date"
                        required
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : isPersonalAssistance ? (
              <div className="space-y-4">
                <div className="bg-sky-50/90 border border-sky-200 rounded-2xl p-3.5">
                  <h4 className="font-black text-base text-[#062E5D]">
                    {isEn ? 'Personal Assistance Booking' : 'পার্সোনাল অ্যাসিস্ট্যান্স বুকিং'}
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {isEn ? 'Book your assistance service in a few steps.' : 'সহজ কয়েকটি ধাপে আপনার প্রয়োজনীয় সহায়তা বুক করুন।'}
                  </p>
                </div>

                {/* ১. Select Service */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
                  <h5 className="font-black text-xs sm:text-sm text-[#062E5D]">
                    {isEn ? '১. Select Service' : '১. সার্ভিস নির্বাচন করুন (Select Service)'}
                  </h5>
                  <div className="space-y-2">
                    {[
                      { id: 'assist-errands', label: 'Bill Payment', labelBn: 'বিল পরিশোধ (Bill Payment)' },
                      { id: 'assist-elderly-hospital', label: 'Hospital Escort', labelBn: 'হাসপাতাল সঙ্গী (Hospital Escort)' },
                      { id: 'assist-queue-paper', label: 'Queue Support', labelBn: 'লাইনে দাঁড়ানো সহায়তা (Queue Support)' },
                    ].map((opt) => {
                      const matchedSrv = services.find((s) => s.id === opt.id);
                      const isChecked = currentService?.id === opt.id;
                      return (
                        <label
                          key={opt.id}
                          className={`flex items-center justify-between gap-2.5 p-3 rounded-xl border cursor-pointer text-xs font-bold transition-all ${
                            isChecked
                              ? 'border-[#0B4F9E] bg-sky-50 text-[#062E5D] ring-1 ring-[#0B4F9E]/25'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <input
                              type="radio"
                              name="assistServiceOpt"
                              checked={isChecked}
                              onChange={() => setSelectedServiceId(opt.id)}
                              className="accent-[#0B4F9E]"
                            />
                            <span>{isEn ? opt.label : opt.labelBn}</span>
                          </div>
                          {matchedSrv && (
                            <span className="text-[11px] font-black text-[#0B4F9E]">৳{matchedSrv.price}</span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* ২. Customer Information */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                  <h5 className="font-black text-xs sm:text-sm text-[#062E5D]">
                    {isEn ? '২. Customer Information' : '২. গ্রাহকের তথ্য (Customer Information)'}
                  </h5>
                  <input
                    type="text"
                    required
                    placeholder={isEn ? 'Customer Name' : 'আপনার নাম লিখুন'}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                  />
                  <input
                    type="tel"
                    required
                    placeholder={isEn ? 'Mobile Number' : 'মোবাইল নম্বর (018xxxxxxxx)'}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                  />
                </div>

                {/* ৩. Service Location */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h5 className="font-black text-xs sm:text-sm text-[#062E5D]">
                      {isEn ? '৩. Service Location' : '৩. সেবার স্থান (Service Location)'}
                    </h5>
                    <button
                      type="button"
                      disabled={isDetectingLocation}
                      onClick={() => handleAutoFillGps('delivery')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-[11px]"
                    >
                      {isDetectingLocation ? <Loader2 className="w-3 h-3 animate-spin" /> : <LocateFixed className="w-3 h-3" />}
                      <span>{isEn ? 'Auto GPS' : '📍 বর্তমান লোকেশন'}</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder={isEn ? 'Full Address / Hospital / Office' : 'পূর্ণ ঠিকানা / হাসপাতাল / অফিসের নাম'}
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                  />
                </div>

                {/* ৪. Booking Date */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
                  <h5 className="font-black text-xs sm:text-sm text-[#062E5D]">
                    {isEn ? '৪. Booking Date' : '৪. বুকিংয়ের তারিখ (Booking Date)'}
                  </h5>
                  <input
                    type="date"
                    required
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                  />
                </div>

                {/* ৫. Preferred Time */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
                  <h5 className="font-black text-xs sm:text-sm text-[#062E5D]">
                    {isEn ? '৫. Preferred Time' : '৫. পছন্দের সময় (Preferred Time)'}
                  </h5>
                  <select
                    value={selectedTimeSlot}
                    onChange={(e) => setSelectedTimeSlot(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                  >
                    {timeSlots.map((slot, idx) => {
                      const lbl = getTimeSlotLabel(slot);
                      return (
                        <option key={idx} value={lbl}>
                          {lbl}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* ৬. Duration */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
                  <h5 className="font-black text-xs sm:text-sm text-[#062E5D]">
                    {isEn ? '৬. Duration' : '৬. সময়কাল (Duration)'}
                  </h5>
                  <select
                    value={assistDuration}
                    onChange={(e) => setAssistDuration(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                  >
                    <option value="1 Hour">{isEn ? '1 Hour' : '১ ঘণ্টা (1 Hour)'}</option>
                    <option value="2 Hours">{isEn ? '2 Hours' : '২ ঘণ্টা (2 Hours)'}</option>
                    <option value="3 Hours">{isEn ? '3 Hours' : '৩ ঘণ্টা (3 Hours)'}</option>
                    <option value="Half Day (4 Hours)">{isEn ? 'Half Day (4 Hours)' : 'হাফ-ডে / ৪ ঘণ্টা'}</option>
                    <option value="Full Day (8 Hours)">{isEn ? 'Full Day (8 Hours)' : 'ফুল-ডে / ৮ ঘণ্টা'}</option>
                  </select>
                </div>

                {/* ৭. Additional Instructions */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
                  <h5 className="font-black text-xs sm:text-sm text-[#062E5D]">
                    {isEn ? '৭. Additional Instructions' : '৭. অতিরিক্ত নির্দেশনা (Additional Instructions)'}
                  </h5>
                  <textarea
                    rows="3"
                    placeholder={isEn ? 'Describe what assistance you need...' : 'কী ধরনের সহায়তা প্রয়োজন বিস্তারিত লিখুন...'}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]/30"
                  />
                </div>

                {/* ৮. Payment Method */}
                <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
                  <h5 className="font-black text-xs sm:text-sm text-[#062E5D]">
                    {isEn ? '৮. Payment Method' : '৮. পেমেন্ট পদ্ধতি (Payment Method)'}
                  </h5>
                  <div className="space-y-2">
                    <label
                      className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer text-xs font-bold transition-all ${
                        paymentMethod === 'cod'
                          ? 'border-[#0B4F9E] bg-sky-50 text-[#062E5D] ring-1 ring-[#0B4F9E]/25'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="assistPayMethod"
                        checked={paymentMethod === 'cod'}
                        onChange={() => setPaymentMethod('cod')}
                        className="accent-[#0B4F9E]"
                      />
                      <span>{isEn ? 'Cash / Pay After Service' : 'ক্যাশ / কাজ শেষে পরিশোধ (Cash)'}</span>
                    </label>
                    <label
                      className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer text-xs font-bold transition-all ${
                        paymentMethod !== 'cod'
                          ? 'border-[#0B4F9E] bg-sky-50 text-[#062E5D] ring-1 ring-[#0B4F9E]/25'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="assistPayMethod"
                        checked={paymentMethod !== 'cod'}
                        onChange={() => setPaymentMethod('bkash')}
                        className="accent-[#0B4F9E]"
                      />
                      <span>{isEn ? 'Online Payment (bKash / Nagad / Rocket)' : 'অনলাইন পেমেন্ট (বিকাশ / নগদ / রকেট)'}</span>
                    </label>
                  </div>
                </div>
              </div>
            ) : (
            <div className="space-y-3.5">
              <h5 className="font-bold text-sm text-slate-800 flex items-center gap-1.5 border-b pb-2 border-slate-100">
                <User className="w-4 h-4 text-brand-blue" />
                {isEn ? 'Your Contact & Location Details' : 'আপনার ও ঠিকানার তথ্য'}
              </h5>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('bookingModal.nameLabel')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t('bookingModal.namePlaceholder')}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('bookingModal.phoneLabel')}
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder={t('bookingModal.phonePlaceholder')}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
                  />
                </div>
              </div>

              <div className={`grid grid-cols-1 ${isDeliveryService ? 'sm:grid-cols-2' : ''} gap-3.5`}>
                {isDeliveryService && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t('bookingModal.areaLabel')}
                    </label>
                    <select
                      value={selectedArea}
                      onChange={(e) => setSelectedArea(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
                    >
                      {dhakaAreas.map((area) => (
                        <option key={area.id} value={area.id}>
                          {getAreaName(area)} ({t('nav.fee')} ৳{area.fee || area.deliveryCharge || 60})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('bookingModal.dateLabel')}
                  </label>
                  <input
                    type="date"
                    required
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
                  />
                </div>
              </div>

              {/* Context-Aware From / Pickup Location for Vehicle Rental, Moving, Anything */}
              {isPickupDropCategory && (
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-bold text-indigo-800 flex items-center gap-1">
                      <Navigation className="w-3.5 h-3.5 text-indigo-600" />
                      {isVehicleRental
                        ? (isEn ? 'From — Pickup Location (Where to pick up) *' : 'From — কোথা থেকে উঠবেন (পিকআপ ঠিকানা) *')
                        : (isEn ? 'Pickup Address (Where to collect from)' : 'পিকআপ ঠিকানা (যেখান থেকে মালামাল তোলা হবে)')}
                    </label>
                    <button
                      type="button"
                      disabled={isDetectingLocation}
                      onClick={() => handleAutoFillGps('pickup')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold text-[11px] transition-colors disabled:opacity-60 shrink-0"
                    >
                      {isDetectingLocation ? <Loader2 className="w-3 h-3 animate-spin" /> : <LocateFixed className="w-3 h-3" />}
                      <span>{isEn ? 'Use GPS' : 'অটো GPS'}</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    required={isVehicleRental}
                    placeholder={
                      isVehicleRental
                        ? (isEn ? "e.g. Kolatoli Mor, Hotel Motel Zone, Cox's Bazar..." : 'যেমন: কলাতলী মোড়, হোটেল-মোটেল জোন, কক্সবাজার...')
                        : (isEn ? 'e.g. Kolatoli Road, Coxs Bazar...' : 'যেমন: কলাতলী রোড, হোটেল-মোটেল জোন...')
                    }
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50/30 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400/40"
                  />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                  <label className="block text-xs font-semibold text-slate-700">
                    {isVehicleRental
                      ? (isEn ? 'To — Drop-off / Destination *' : 'To — কোথায় যাবেন (গন্তব্যের ঠিকানা) *')
                      : isPickupDropCategory
                      ? (isEn ? 'Delivery / Destination Address *' : 'ডেলিভারি / গন্তব্যের পূর্ণ ঠিকানা *')
                      : t('bookingModal.addressLabel')}
                  </label>
                  <button
                    type="button"
                    disabled={isDetectingLocation}
                    onClick={() => handleAutoFillGps('delivery')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-[11px] transition-all active:scale-95 disabled:opacity-60 shrink-0"
                  >
                    {isDetectingLocation ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <LocateFixed className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isDetectingLocation
                        ? (isEn ? 'Detecting GPS...' : 'লোকেশন খুঁজছে...')
                        : (isEn ? 'Auto Detect Location' : '📍 বর্তমান লোকেশন নিন')}
                    </span>
                  </button>
                </div>
                <textarea
                  rows="2"
                  required
                  placeholder={t('bookingModal.addressPlaceholder')}
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
                ></textarea>
                {gpsCoords?.lat && gpsCoords?.lng && (
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] bg-emerald-50/80 border border-emerald-200 text-emerald-800 px-2.5 py-1.5 rounded-xl">
                    <span className="font-bold flex items-center gap-1 truncate">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        {isEn ? 'Live GPS pin attached' : 'অটো GPS পিন যুক্ত হয়েছে'} ({gpsCoords.lat.toFixed(4)}, {gpsCoords.lng.toFixed(4)})
                      </span>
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
            </div>
            )}

            {/* Context-Aware Prescription / Shopping List Upload */}
            {isEmergencyOrGrocery && (
              <div className="bg-emerald-50/50 p-3.5 rounded-2xl border border-emerald-200 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <strong className="text-emerald-900 block">
                    {isEn ? 'Prescription or Grocery List Image (Optional)' : 'প্রেসক্রিপশন বা বাজারের লিস্ট ছবি (ঐচ্ছিক)'}
                  </strong>
                  <span className="text-[11px] text-emerald-700">
                    {attachmentName
                      ? `${isEn ? 'Attached: ' : 'সংযুক্ত: '}${attachmentName}`
                      : (isEn ? 'Attach prescription or list photo if applicable' : 'ওষুধের প্রেসক্রিপশন বা বাজারের লিস্ট থাকলে ছবি দিন')}
                  </span>
                </div>
                <label className="relative px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-emerald-700 font-bold text-xs cursor-pointer hover:bg-emerald-50 shrink-0 flex items-center gap-1.5 shadow-sm">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Upload Photo' : 'ছবি দিন'}</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) setAttachmentName(e.target.files[0].name);
                    }}
                  />
                </label>
              </div>
            )}

            {/* Time Slot Selection & Special Instructions (hidden for Personal Assistance which has its own 5-8 sections) */}
            {!isPersonalAssistance && (
              <>
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-brand-blue" />
                    {t('bookingModal.timeSlotLabel')}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {timeSlots.map((slot, index) => {
                      const label = getTimeSlotLabel(slot);
                      const isSelected = selectedTimeSlot === label;
                      const isExpress =
                        label &&
                        (label.includes('জরুরি') ||
                          label.includes('Emergency') ||
                          label.includes('Express'));
                      return (
                        <button
                          key={index}
                          type="button"
                          onClick={() => setSelectedTimeSlot(label)}
                          className={`text-left p-2.5 sm:p-3 rounded-xl border text-xs font-medium transition-all ${
                            isSelected
                              ? 'border-brand-blue bg-brand-ice/80 text-brand-darkBlue ring-2 ring-brand-blue/30 font-bold'
                              : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span>{label}</span>
                            {isExpress && (
                              <span className="text-[9px] bg-rose-500 text-white font-bold px-1.5 py-0.5 rounded-full shrink-0">
                                Express
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Special Instructions */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('bookingModal.notesLabel')}
                  </label>
                  <input
                    type="text"
                    placeholder={t('bookingModal.notesPlaceholder')}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
                  />
                </div>
              </>
            )}

            {/* Step 2 Navigation Buttons */}
            <div className="flex items-center gap-2.5 pt-2 pb-1">
              <button
                type="button"
                onClick={() => setModalStep('select')}
                className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isEn ? 'Back' : 'পেছনে'}</span>
              </button>
              <button
                type="button"
                onClick={handleProceedToConfirm}
                className="flex-1 py-3 px-4 rounded-xl bg-[#0B4F9E] hover:bg-[#062E5D] text-white font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-1.5 transition-all active:scale-95"
              >
                <span>{isEn ? 'Next: Estimated Price & Confirm' : 'পরবর্তী ধাপ: মূল্য দেখুন'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* STEP 3: ESTIMATED PRICE, PAYMENT & CONFIRM BOOKING */
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 overflow-y-auto overscroll-contain touch-pan-y flex-1 min-h-0 animate-fade-in">
            {/* Booking Summary Snapshot */}
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">{isEn ? 'Service:' : 'সেবা:'}</span>
                <strong className="text-slate-900 text-right">{currentService ? getServiceName(currentService) : ''}</strong>
              </div>
              {isDeliveryService && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">{isEn ? 'Delivery Area:' : 'ডেলিভারি এরিয়া:'}</span>
                  <span className="font-semibold text-slate-800 text-right">{getAreaName(currentAreaObj)}</span>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">{isEn ? 'Address:' : 'ঠিকানা:'}</span>
                <span className="font-semibold text-slate-800 text-right line-clamp-1">{customerAddress}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">{isEn ? 'Time:' : 'সময়:'}</span>
                <span className="font-semibold text-slate-800 text-right">{selectedDate} • {selectedTimeSlot}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Banknote className="w-4 h-4 text-emerald-600" />
                {t('bookingModal.paymentMethodLabel')}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    paymentMethod === 'cod'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20 font-bold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <Banknote className="w-4 h-4 mx-auto mb-1 text-emerald-600" />
                  <span className="text-[11px] block">{isEn ? 'Cash on Delivery' : 'কাজ শেষে ক্যাশ'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('bkash')}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    paymentMethod === 'bkash'
                      ? 'border-pink-500 bg-pink-50 text-pink-900 ring-2 ring-pink-500/20 font-bold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <CreditCard className="w-4 h-4 mx-auto mb-1 text-pink-600" />
                  <span className="text-[11px] block">bKash</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('nagad')}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    paymentMethod === 'nagad'
                      ? 'border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-500/20 font-bold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <CreditCard className="w-4 h-4 mx-auto mb-1 text-amber-600" />
                  <span className="text-[11px] block">Nagad</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('rocket')}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    paymentMethod === 'rocket'
                      ? 'border-purple-500 bg-purple-50 text-purple-900 ring-2 ring-purple-500/20 font-bold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <CreditCard className="w-4 h-4 mx-auto mb-1 text-purple-600" />
                  <span className="text-[11px] block">Rocket</span>
                </button>
              </div>

              {paymentMethod !== 'cod' && (() => {
                const methodNumber =
                  paymentMethod === 'nagad'
                    ? brandInfo.nagad || brandInfo.bkash || brandInfo.hotline || '01869544724'
                    : paymentMethod === 'rocket'
                    ? brandInfo.rocket || brandInfo.bkash || brandInfo.hotline || '01869544724'
                    : brandInfo.bkash || brandInfo.hotline || '01869544724';
                return (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs space-y-3 animate-fade-in">
                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">
                        {paymentMethod.toUpperCase()} পার্সোনাল / মার্চেন্ট নম্বর:
                      </span>
                      <strong className="text-slate-900 font-mono text-sm">
                        {methodNumber}
                      </strong>
                      <span className="text-[10px] text-emerald-600 font-bold block">
                        (Send Money অথবা Make Payment করুন)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(methodNumber);
                        alert('নম্বরটি কপি করা হয়েছে: ' + methodNumber);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold shrink-0 transition-colors"
                    >
                      কপি করুন
                    </button>
                  </div>

                  {/* 1. Sender Phone Number / Last 4 Digits (Required) */}
                  <div className="space-y-1">
                    <label className="block text-slate-800 font-bold text-xs">
                      ১. প্রেরক নম্বর (যে নম্বর থেকে টাকা পাঠিয়েছেন - সম্পূর্ণ নম্বর বা শেষ ৪ ডিজিট) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="যেমন: 01812345678 অথবা শেষ ৪ ডিজিট (যেমন: 5678)"
                      value={paymentSenderNumber}
                      onChange={(e) => {
                        setPaymentSenderNumber(e.target.value);
                        setPaymentError('');
                      }}
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                    />
                  </div>

                  {/* 2. Transaction Screenshot Upload (Required) */}
                  <div className="space-y-1">
                    <label className="block text-slate-800 font-bold text-xs">
                      ২. পেমেন্ট ট্রানজেকশনের স্ক্রিনশট / মানি স্লিপ আপলোড করুন <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex items-center gap-3">
                      <label className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border-2 border-dashed border-slate-300 hover:border-brand-blue bg-white cursor-pointer transition-colors text-slate-600 font-semibold text-xs">
                        <Upload className="w-4 h-4 text-brand-blue" />
                        <span>{paymentScreenshot ? 'অন্য ছবি বাছাই করুন' : 'স্ক্রিনশট ছবি নির্বাচন করুন'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleScreenshotChange}
                          className="hidden"
                        />
                      </label>
                      {paymentScreenshotPreview && (
                        <div className="relative w-14 h-14 rounded-xl overflow-hidden border-2 border-emerald-500 shrink-0 shadow-sm">
                          <img
                            src={paymentScreenshotPreview}
                            alt="Payment Proof"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                    {paymentScreenshot && (
                      <p className="text-[10px] text-emerald-600 font-bold">
                        ✓ স্ক্রিনশট সফলভাবে সংযুক্ত হয়েছে ({paymentScreenshot.name})
                      </p>
                    )}
                  </div>

                  {/* 3. Transaction ID (Optional) */}
                  <div className="space-y-1">
                    <label className="block text-slate-700 font-semibold text-[11px]">
                      ৩. ট্রানজেকশন আইডি (TrxID - যদি থাকে, ঐচ্ছিক):
                    </label>
                    <input
                      type="text"
                      placeholder={t('bookingModal.trxIdPlaceholder')}
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                    />
                  </div>

                  {/* Error Notification */}
                  {paymentError && (
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                      <span>{paymentError}</span>
                    </div>
                  )}

                  <p className="text-[10px] text-slate-500 leading-relaxed italic">
                    ℹ️ অর্ডার সাবমিট করার পর আমাদের অ্যাডমিন পেমেন্ট স্লিপ ও প্রেরক নম্বর ভেরিফাই করে আপনার পেমেন্ট নিশ্চিত (Confirm) করবেন।
                  </p>
                </div>
                );
              })()}
            </div>

            {/* Promo Code Input */}
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  placeholder={t('bookingModal.couponPlaceholder')}
                  value={couponCode}
                  disabled={couponApplied}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs font-bold uppercase focus:outline-none focus:ring-2 focus:ring-brand-blue/30"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={couponApplied || !couponCode.trim()}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs disabled:opacity-50 transition-colors shrink-0"
                >
                  {couponApplied ? (isEn ? 'Applied ✓' : 'প্রযুক্ত ✓') : t('bookingModal.applyCoupon')}
                </button>
              </div>
              {couponMessage && (
                <p
                  className={`text-[11px] font-semibold mt-1.5 ${
                    couponApplied ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {couponMessage}
                </p>
              )}
            </div>

            {/* Bill Summary */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>{t('bookingModal.basePrice')}</span>
                <span>{isQuotePrice ? (isEn ? 'According to Quote' : 'কোটেশন অনুযায়ী') : `৳${basePrice}`}</span>
              </div>
              {isDeliveryService && areaCharge > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>{t('bookingModal.deliveryFee')} ({getAreaName(currentAreaObj)}):</span>
                  <span>৳{areaCharge}</span>
                </div>
              )}
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>{t('bookingModal.couponDiscount')}</span>
                  <span>-৳{discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-sm text-slate-900 border-t pt-2 border-slate-200">
                <span>{t('bookingModal.totalPayable')}</span>
                <span className="text-brand-blue text-base font-black">
                  {isQuotePrice
                    ? totalPrice > 0
                      ? (isEn ? `৳${totalPrice} (Visit Fee)` : `৳${totalPrice} (ভিজিট ফি)`)
                      : (isEn ? 'Quotation Based' : 'কোটেশন অনুযায়ী')
                    : `৳${totalPrice}`}
                </span>
              </div>
            </div>

            {/* Submit & Call Actions */}
            <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1 pb-2">
              <button
                type="button"
                onClick={() => setModalStep('details')}
                className="w-full sm:w-auto px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isEn ? 'Edit Details' : 'তথ্য পরিবর্তন'}</span>
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl bg-[#0B4F9E] hover:bg-[#062E5D] text-white font-bold text-sm shadow-lg active:scale-[0.99] transition-all disabled:opacity-60"
              >
                {isSubmitting ? t('bookingModal.submitting') : (isEn ? 'Confirm Booking ✓' : 'বুকিং নিশ্চিত করুন (Confirm Booking)')}
              </button>

              <a
                href={`tel:${brandInfo.hotline}`}
                className="w-full sm:w-auto py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs shrink-0"
              >
                <PhoneCall className="w-4 h-4" />
                {isEn ? 'Call' : 'কল দিন'}
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
