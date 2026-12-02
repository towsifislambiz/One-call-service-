/**
 * Publishes a new Android app version to Firestore (app_config/android_update)
 * and sends a real-time broadcast notification to all app users & staff.
 * Run automatically by GitHub Actions on every push to `main`.
 */

const PROJECT_ID = 'onecallservice';
const BASE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
const DEFAULT_APK_URL =
  'https://github.com/towsifislambiz/One-call-service-/raw/main/downloads/OneCallService.apk';

const appVersion = String(process.env.APP_VERSION || '').trim();
if (!appVersion) {
  console.error('APP_VERSION environment variable is required.');
  process.exit(1);
}

const rawCommitMsg = String(process.env.COMMIT_MSG || '').trim();
const cleanCommitMsg = rawCommitMsg
  .split('\n')[0]
  .replace(/\[skip ci\]/gi, '')
  .replace(/^[a-z]+(\([^)]+\))?:\s*/i, '')
  .trim();
const apkUrl = String(process.env.APK_URL || DEFAULT_APK_URL).trim();
const nowIso = new Date().toISOString();

async function getExistingConfig() {
  try {
    const res = await fetch(`${BASE_URL}/app_config/android_update`);
    if (!res.ok) return {};
    const json = await res.json();
    const f = json?.fields || {};
    return {
      forceUpdate: Boolean(f.forceUpdate?.booleanValue),
      titleBn: f.titleBn?.stringValue || 'নতুন আপডেট পাওয়া গেছে! দয়া করে আপডেট করুন',
      titleEn: f.titleEn?.stringValue || 'Please Update Your App',
      messageBn:
        f.messageBn?.stringValue ||
        'আরও ফাস্ট সার্ভিস বুকিং, নতুন ফিচার এবং রিয়েল-টাইম অ্যালার্ট পেতে অনুগ্রহ করে One Call Service অ্যাপের সর্বশেষ ভার্সনটি ইনস্টল করুন।',
      messageEn:
        f.messageEn?.stringValue ||
        'A newer version of One Call Service is ready with faster performance, live notifications, and improvements. Please update to continue.',
    };
  } catch {
    return {};
  }
}

async function main() {
  const existing = await getExistingConfig();
  const releaseNotesLines = [
    `• সর্বশেষ ভার্সন v${appVersion} স্বয়ংক্রিয়ভাবে রিলিজ হয়েছে`,
    cleanCommitMsg ? `• নতুন পরিবর্তন: ${cleanCommitMsg}` : null,
    '• ১-ক্লিকে সরাসরি অ্যাপের ভেতর থেকেই আপডেট ইনস্টল হবে',
  ].filter(Boolean);

  const configPayload = {
    fields: {
      id: { stringValue: 'android_update' },
      latestVersion: { stringValue: appVersion },
      forceUpdate: { booleanValue: Boolean(existing.forceUpdate) },
      titleBn: { stringValue: existing.titleBn || 'নতুন আপডেট পাওয়া গেছে! দয়া করে আপডেট করুন' },
      titleEn: { stringValue: existing.titleEn || 'Please Update Your App' },
      messageBn: {
        stringValue:
          existing.messageBn ||
          'আরও ফাস্ট সার্ভিস বুকিং, নতুন ফিচার এবং রিয়েল-টাইম অ্যালার্ট পেতে অনুগ্রহ করে One Call Service অ্যাপের সর্বশেষ ভার্সনটি ইনস্টল করুন।',
      },
      messageEn: {
        stringValue:
          existing.messageEn ||
          'A newer version of One Call Service is ready with faster performance, live notifications, and improvements. Please update to continue.',
      },
      releaseNotes: { stringValue: releaseNotesLines.join('\n') },
      downloadUrl: { stringValue: apkUrl },
      updatedAt: { stringValue: nowIso },
    },
  };

  const patchRes = await fetch(`${BASE_URL}/app_config/android_update`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(configPayload),
  });

  if (!patchRes.ok) {
    const errText = await patchRes.text();
    throw new Error(`Failed to update app_config/android_update (${patchRes.status}): ${errText}`);
  }
  console.log(`Published app_config/android_update -> latestVersion: ${appVersion}`);

  const notifId = `NTF-UPD-${Date.now().toString().slice(-6)}`;
  const notifPayload = {
    fields: {
      id: { stringValue: notifId },
      targetRole: { stringValue: 'all' },
      bookingId: { stringValue: '' },
      route: { stringValue: '/app-update' },
      type: { stringValue: 'promo' },
      title: { stringValue: `🚀 নতুন অ্যাপ আপডেট (v${appVersion})` },
      message: {
        stringValue: cleanCommitMsg
          ? `নতুন আপডেট (${cleanCommitMsg}) এসেছে — ট্যাপ করে ১-ক্লিকে আপডেট করুন।`
          : 'অ্যাপের নতুন ভার্সন এসেছে — ট্যাপ করে ১-ক্লিকে আপডেট করুন।',
      },
      createdAt: { stringValue: nowIso },
      updatedAt: { stringValue: nowIso },
      readBy: { arrayValue: { values: [] } },
    },
  };

  const notifRes = await fetch(
    `${BASE_URL}/notifications?documentId=${encodeURIComponent(notifId)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(notifPayload),
    }
  );

  if (!notifRes.ok) {
    const errText = await notifRes.text();
    console.warn(`Warning: notification broadcast failed (${notifRes.status}): ${errText}`);
  } else {
    console.log(`Broadcast update notification ${notifId} -> all devices`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
