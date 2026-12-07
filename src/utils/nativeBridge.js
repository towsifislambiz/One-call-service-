import { Capacitor, registerPlugin } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { StatusBar, Style } from '@capacitor/status-bar';

const OcsBridge = registerPlugin('OcsBridge');

const isNative = () => {
  try {
    return Capacitor && typeof Capacitor.isNativePlatform === 'function' && Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

export async function configureNativeStatusBar() {
  if (!isNative()) return;
  try {
    await StatusBar.setBackgroundColor({ color: '#020617' });
    await StatusBar.setStyle({ style: Style.Dark });
  } catch {}
}

let channelReady = false;
let audioCtxRef = null;

/**
 * Plays a clear three-note notification chime inside active app/website tabs
 * so incoming alerts ring immediately even when OS suppresses foreground channel audio.
 */
export function playInAppAlertChime() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef) audioCtxRef = new AudioCtx();
    if (audioCtxRef.state === 'suspended') {
      audioCtxRef.resume().catch(() => {});
    }
    const now = audioCtxRef.currentTime;
    const notes = [
      { freq: 1046.5, start: 0, dur: 0.16 },
      { freq: 1318.51, start: 0.11, dur: 0.18 },
      { freq: 1567.98, start: 0.22, dur: 0.34 },
    ];
    notes.forEach(({ freq, start, dur }) => {
      const osc = audioCtxRef.createOscillator();
      const gain = audioCtxRef.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(0.001, now + start);
      gain.gain.exponentialRampToValueAtTime(0.22, now + start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
      osc.connect(gain);
      gain.connect(audioCtxRef.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.02);
    });
  } catch {}
}

export async function ensureNativeNotificationChannel() {
  if (!isNative() || channelReady) return;
  channelReady = true;
  try {
    await LocalNotifications.createChannel({
      id: 'onecall_messenger_alerts_v3',
      name: 'One Call Alert Chimes',
      description: 'নতুন অর্ডার, স্টাফ অ্যাসাইন ও গুরুত্বপূর্ণ অ্যালার্ট',
      importance: 5,
      visibility: 1,
      sound: 'onecall_alert.wav',
      vibration: true,
      lights: true,
      lightColor: '#0284C7',
    });
  } catch {}
}

export async function requestNativeNotificationPermission() {
  if (isNative()) {
    try {
      const perm = await LocalNotifications.checkPermissions();
      if (perm?.display !== 'granted') {
        await LocalNotifications.requestPermissions();
      }
      await ensureNativeNotificationChannel();
    } catch {}
  } else if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
    try {
      await Notification.requestPermission();
    } catch {}
  }
}

let lastSyncedRoleKey = null;

export async function syncNativeDeviceRole(role = 'user', phone = '') {
  try {
    const cleanRole = role || 'user';
    const cleanPhone = phone || '';
    const key = `${cleanRole}:${cleanPhone}`;
    if (typeof window !== 'undefined') {
      localStorage.setItem('onecall_bd_device_role', cleanRole);
      if (cleanPhone) localStorage.setItem('onecall_bd_device_phone', cleanPhone);
    }
    if (isNative() && key !== lastSyncedRoleKey) {
      lastSyncedRoleKey = key;
      await OcsBridge.syncDeviceRole({
        role: cleanRole,
        phone: cleanPhone,
      });
    }
  } catch {}
}

export function getSavedDeviceRole() {
  try {
    return {
      role: localStorage.getItem('onecall_bd_device_role') || 'user',
      phone: localStorage.getItem('onecall_bd_device_phone') || '',
    };
  } catch {
    return { role: 'user', phone: '' };
  }
}

export async function triggerNativePopupNotification({
  id = '',
  title = 'One Call Service',
  message = '',
  route = '/',
}) {
  if (!title) return;
  const numericId = Math.abs(
    String(id || Date.now())
      .split('')
      .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 7)
  ) % 1000000 + 2000;

  // Play foreground audio chime across both Web & Native WebView
  playInAppAlertChime();

  if (isNative()) {
    try {
      await ensureNativeNotificationChannel();
      await LocalNotifications.schedule({
        notifications: [
          {
            id: numericId,
            title,
            body: message,
            smallIcon: 'ic_stat_onecall',
            iconColor: '#0284C7',
            channelId: 'onecall_messenger_alerts_v3',
            sound: 'onecall_alert.wav',
            extra: { route },
            schedule: { at: new Date(Date.now() + 100) },
          },
        ],
      });
      return;
    } catch {}
  }

  // Web fallback Notification API if permitted
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      const notif = new Notification(title, {
        body: message,
        icon: '/assets/icon-192.png',
      });
      notif.onclick = () => {
        window.focus();
        if (route) window.location.href = route;
      };
    } catch {}
  }
}

export function subscribeNativeDeepLinks(onNavigate) {
  if (!isNative() || typeof onNavigate !== 'function') return () => {};

  const cleanups = [];

  try {
    OcsBridge.getPendingRoute().then((res) => {
      if (res?.route) onNavigate(res.route);
    }).catch(() => {});

    const bridgeListener = OcsBridge.addListener('ocsDeepLink', (data) => {
      if (data?.route) onNavigate(data.route);
    });
    cleanups.push(() => bridgeListener?.then?.((h) => h?.remove?.()));
  } catch {}

  try {
    const localListener = LocalNotifications.addListener('localNotificationActionPerformed', (event) => {
      const route = event?.notification?.extra?.route;
      if (route) onNavigate(route);
    });
    cleanups.push(() => localListener?.then?.((h) => h?.remove?.()));
  } catch {}

  return () => {
    cleanups.forEach((fn) => {
      try {
        fn();
      } catch {}
    });
  };
}

/**
 * Downloads the updated APK natively and opens Android's Package Installer so the app updates in-place.
 * Emits progress via onProgress({ status, percent, error }).
 */
export async function installInAppUpdate(url, onProgress) {
  if (!isNative()) return { native: false };

  let progressListener = null;
  try {
    progressListener = await OcsBridge.addListener('ocsUpdateProgress', (data) => {
      if (typeof onProgress === 'function') {
        onProgress(data || {});
      }
    });
  } catch {}

  try {
    const res = await OcsBridge.downloadAndInstallUpdate({ url });
    return { native: true, ...res, cleanup: () => progressListener?.remove?.() };
  } catch (err) {
    try {
      progressListener?.remove?.();
    } catch {}
    throw err;
  }
}
