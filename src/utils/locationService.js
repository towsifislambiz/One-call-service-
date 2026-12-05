import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';

const LOCATION_STORAGE_KEY = 'onecall_bd_last_location';

// Approximate center coordinates for Cox's Bazar service zones to auto-select area from GPS
const ZONE_COORDINATES = [
  { id: 'kolatoli', lat: 21.4148, lng: 91.9835, keywords: ['kolatoli', 'kalatoli', 'hotel motel', 'কলাতলী'] },
  { id: 'sugandha', lat: 21.4227, lng: 91.9765, keywords: ['sugandha', 'sugondha', 'সুগন্ধা'] },
  { id: 'laboni', lat: 21.4285, lng: 91.9708, keywords: ['laboni', 'jhawtola', 'ঝাউতলা', 'লাবণী'] },
  { id: 'cox-sadar', lat: 21.4395, lng: 91.9772, keywords: ['sadar', 'main town', 'bazarghata', 'বাজারঘাটা', 'সদর'] },
  { id: 'tekpara', lat: 21.4368, lng: 91.9854, keywords: ['tekpara', 'goldighi', 'টেকপাড়া', 'গোলদিঘি'] },
  { id: 'bus-terminal', lat: 21.4418, lng: 92.0085, keywords: ['bus terminal', 'bgb', 'বাস টার্মিনাল'] },
  { id: 'link-road', lat: 21.4214, lng: 92.0256, keywords: ['link road', 'muhuripara', 'লিংক রোড', 'লিংকরোড'] },
  { id: 'marine-drive', lat: 21.3536, lng: 92.0245, keywords: ['himchari', 'himchhari', 'marine drive', 'হিমছড়ি', 'মেরিন ড্রাইভ'] },
  { id: 'inani', lat: 21.2364, lng: 92.0493, keywords: ['inani', 'rezu', 'ইনানী', 'রেজুখাল'] },
  { id: 'ramu', lat: 21.4342, lng: 92.1008, keywords: ['ramu', 'cantonment', 'রামু'] },
  { id: 'ukhiya', lat: 21.2836, lng: 92.1038, keywords: ['ukhiya', 'court bazar', 'উখিয়া', 'কোটবাজার'] },
  { id: 'teknaf', lat: 20.8633, lng: 92.2974, keywords: ['teknaf', 'maheshkhali', 'টেকনাফ', 'মহেশখালী'] },
];

function isNativeApp() {
  try {
    return Capacitor && typeof Capacitor.isNativePlatform === 'function' && Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function buildGoogleMapsUrl(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number' || Number.isNaN(lat) || Number.isNaN(lng)) {
    return '';
  }
  return `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export function getSavedCustomerLocation() {
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCustomerLocation(loc) {
  try {
    if (loc) localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(loc));
  } catch {}
}

/**
 * Match coordinates and/or reverse-geocoded address text to the closest Cox's Bazar zone ID.
 */
export function matchZoneFromCoordinates(lat, lng, addressText = '', availableAreas = []) {
  const lower = (addressText || '').toLowerCase();
  const validIds = new Set((availableAreas || []).map((a) => a.id));

  for (const zone of ZONE_COORDINATES) {
    if (validIds.size && !validIds.has(zone.id)) continue;
    if (zone.keywords.some((kw) => lower.includes(kw))) {
      return zone.id;
    }
  }

  let bestId = availableAreas?.[0]?.id || 'kolatoli';
  let bestDist = Infinity;
  for (const zone of ZONE_COORDINATES) {
    if (validIds.size && !validIds.has(zone.id)) continue;
    const dist = haversineKm(lat, lng, zone.lat, zone.lng);
    if (dist < bestDist) {
      bestDist = dist;
      bestId = zone.id;
    }
  }
  return bestId;
}

/**
 * Reverse geocode coordinates into a clean human-readable address using OpenStreetMap Nominatim.
 */
async function reverseGeocodeNominatim(lat, lng, lang = 'bn') {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 5500) : null;
  try {
    const acceptLang = lang === 'bn' ? 'bn,en' : 'en,bn';
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lng)}&zoom=18&addressdetails=1`;
    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'Accept-Language': acceptLang,
      },
      signal: controller?.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    const a = data?.address || {};
    const parts = [
      a.house_number && a.road ? `${a.house_number}, ${a.road}` : a.road || a.pedestrian || a.amenity || a.building,
      a.neighbourhood || a.suburb || a.residential || a.quarter || a.village,
      a.town || a.city_district || a.city || a.county,
    ]
      .map((p) => (p ? String(p).trim() : ''))
      .filter(Boolean);

    const uniqueParts = Array.from(new Set(parts));
    if (uniqueParts.length > 0) {
      return uniqueParts.join(', ');
    }
    return data?.display_name ? String(data.display_name).split(',').slice(0, 3).join(', ').trim() : null;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Check if geolocation permission is already granted without prompting the user.
 */
export async function isLocationPermissionGranted() {
  try {
    if (isNativeApp()) {
      const perm = await Geolocation.checkPermissions();
      return perm?.location === 'granted' || perm?.coarseLocation === 'granted';
    }
    if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
      const status = await navigator.permissions.query({ name: 'geolocation' });
      return status.state === 'granted';
    }
  } catch {}
  return false;
}

/**
 * Fetch exact customer coordinates across Capacitor Android App and Web Browser,
 * reverse-geocode into an address, and match the nearest service zone.
 */
export async function getCurrentCustomerLocation({ lang = 'bn', availableAreas = [] } = {}) {
  const isBn = lang === 'bn';
  let coords = null;

  if (isNativeApp()) {
    try {
      const perm = await Geolocation.checkPermissions();
      if (perm?.location !== 'granted' && perm?.coarseLocation !== 'granted') {
        const req = await Geolocation.requestPermissions();
        if (req?.location !== 'granted' && req?.coarseLocation !== 'granted') {
          return {
            ok: false,
            code: 'permission_denied',
            error: isBn
              ? 'লোকেশন পারমিশন দেওয়া হয়নি। ফোনের সেটিংস থেকে Location Allow করুন।'
              : 'Location permission denied. Please allow location access in app settings.',
          };
        }
      }
      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 60000,
      });
      if (pos?.coords) {
        coords = {
          lat: Number(pos.coords.latitude),
          lng: Number(pos.coords.longitude),
          accuracy: Math.round(pos.coords.accuracy || 0),
        };
      }
    } catch {
      // Fall through to web navigator.geolocation if WebView fallback is available
      if (!navigator?.geolocation) {
        return {
          ok: false,
          code: 'gps_error',
          error: isBn
            ? 'ফোনের GPS অন আছে কিনা চেক করে আবার চেষ্টা করুন।'
            : 'Please turn on device GPS and try again.',
        };
      }
    }
  }

  if (!coords) {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return {
        ok: false,
        code: 'unsupported',
        error: isBn
          ? 'এই ব্রাউজার বা ডিভাইসে অটো লোকেশন সাপোর্ট করে না।'
          : 'Auto location is not supported on this browser/device.',
      };
    }

    try {
      const pos = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 60000,
        });
      });
      coords = {
        lat: Number(pos.coords.latitude),
        lng: Number(pos.coords.longitude),
        accuracy: Math.round(pos.coords.accuracy || 0),
      };
    } catch (err) {
      if (err?.code === 1) {
        return {
          ok: false,
          code: 'permission_denied',
          error: isBn
            ? 'লোকেশন পারমিশন ব্লক করা আছে। ব্রাউজার/অ্যাপ থেকে Allow দিয়ে আবার চেষ্টা করুন।'
            : 'Location permission denied. Please allow location access and retry.',
        };
      }
      return {
        ok: false,
        code: 'gps_error',
        error: isBn
          ? 'লোকেশন পাওয়া যায়নি। GPS চালু আছে কিনা দেখে আবার চেষ্টা করুন।'
          : 'Could not get location. Ensure GPS/location is enabled and retry.',
      };
    }
  }

  const mapsUrl = buildGoogleMapsUrl(coords.lat, coords.lng);
  const resolvedAddress = await reverseGeocodeNominatim(coords.lat, coords.lng, lang);
  const areaId = matchZoneFromCoordinates(coords.lat, coords.lng, resolvedAddress || '', availableAreas);
  const areaObj = (availableAreas || []).find((a) => a.id === areaId);
  const areaFallback = areaObj ? (isBn ? areaObj.nameBn || areaObj.name : areaObj.nameEn || areaObj.name) : '';

  const address =
    resolvedAddress ||
    (areaFallback
      ? `${areaFallback} (GPS: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)})`
      : `GPS Location (${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)})`);

  const result = {
    ok: true,
    lat: coords.lat,
    lng: coords.lng,
    accuracy: coords.accuracy,
    mapsUrl,
    address,
    areaId,
    capturedAt: new Date().toISOString(),
  };

  saveCustomerLocation(result);
  return result;
}
