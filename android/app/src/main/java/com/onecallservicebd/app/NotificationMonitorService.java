package com.onecallservicebd.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import androidx.core.app.NotificationCompat;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.TimeZone;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONArray;
import org.json.JSONObject;

public class NotificationMonitorService extends Service {
    private static final String CHANNEL_BG_ID = "onecall_bg_monitor";
    private static final String CHANNEL_ALERT_ID = "onecall_messenger_alerts_v3";
    private static final String LEGACY_CHANNEL_ALERT_V2 = "onecall_messenger_alerts_v2";
    private static final int BG_NOTIF_ID = 1001;
    private static final int UPDATE_NOTIF_ID = 2099;
    private static final String KEY_SEEN_IDS = "ocs_seen_notif_ids";
    private static final String KEY_LAST_NOTIFIED_VERSION = "ocs_last_notified_ver";
    private static final long POLL_INTERVAL_BG_MS = 60000L; // 60s background poll (safe within Firebase Spark quota)
    private static final long POLL_INTERVAL_FG_MS = 60000L; // 60s idle heartbeat while foreground WebView onSnapshot is active
    private static final long UPDATE_CHECK_INTERVAL_MS = 1800000L; // 30m remote update check

    public static volatile boolean isServiceRunning = false;
    public static volatile boolean isAppInForeground = false;

    private static final ExecutorService POLL_EXECUTOR = Executors.newSingleThreadExecutor();
    private static final AtomicBoolean IS_POLLING = new AtomicBoolean(false);
    private static volatile long lastUpdateCheckMs = 0L;
    private static volatile long quotaBackoffUntilMs = 0L;
    private static volatile Bitmap cachedLargeIcon = null;

    private static final ThreadLocal<SimpleDateFormat> ISO_FMT_MS = new ThreadLocal<SimpleDateFormat>() {
        @Override
        protected SimpleDateFormat initialValue() {
            SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US);
            sdf.setTimeZone(TimeZone.getTimeZone("UTC"));
            return sdf;
        }
    };
    private static final ThreadLocal<SimpleDateFormat> ISO_FMT_SEC = new ThreadLocal<SimpleDateFormat>() {
        @Override
        protected SimpleDateFormat initialValue() {
            SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US);
            sdf.setTimeZone(TimeZone.getTimeZone("UTC"));
            return sdf;
        }
    };

    private static final String FIRESTORE_NOTIF_URL =
            "https://firestore.googleapis.com/v1/projects/onecallservice/databases/(default)/documents/notifications?orderBy=createdAt%20desc&pageSize=5";
    private static final String FIRESTORE_UPDATE_URL =
            "https://firestore.googleapis.com/v1/projects/onecallservice/databases/(default)/documents/app_config/android_update";

    private Handler handler;
    private volatile boolean isRunning = false;

    private final Runnable pollTask = new Runnable() {
        @Override
        public void run() {
            if (!isRunning) return;
            // While MainActivity WebView is open in foreground, live onSnapshot already delivers notifications in <300ms
            if (!isAppInForeground) {
                runPollAsync(getApplicationContext(), null);
            }
            long nextDelay = isAppInForeground ? POLL_INTERVAL_FG_MS : POLL_INTERVAL_BG_MS;
            handler.postDelayed(this, nextDelay);
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        try {
            createNotificationChannels(this);
            handler = new Handler(Looper.getMainLooper());
            Notification bgNotification = buildBackgroundNotification();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                startForeground(BG_NOTIF_ID, bgNotification, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
            } else {
                startForeground(BG_NOTIF_ID, bgNotification);
            }
            isServiceRunning = true;
        } catch (Throwable t) {
            // Prevents ForegroundServiceStartNotAllowedException / SecurityException crash on Android 12-15
            isServiceRunning = false;
            try {
                stopSelf();
            } catch (Throwable ignored) {}
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (handler == null) {
            handler = new Handler(Looper.getMainLooper());
        }
        try {
            if (!isServiceRunning) {
                Notification bgNotification = buildBackgroundNotification();
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    startForeground(BG_NOTIF_ID, bgNotification, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
                } else {
                    startForeground(BG_NOTIF_ID, bgNotification);
                }
                isServiceRunning = true;
            }
        } catch (Throwable t) {
            isServiceRunning = false;
            try {
                stopSelf();
            } catch (Throwable ignored) {}
            return START_NOT_STICKY;
        }

        if (!isRunning) {
            isRunning = true;
            MonitorWatchdogReceiver.scheduleNextWatchdog(this, 60000L);
            handler.removeCallbacks(pollTask);
            handler.postDelayed(pollTask, isAppInForeground ? POLL_INTERVAL_FG_MS : 4000L);
        }
        return START_STICKY;
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        // Re-schedule immediately so swiping the app out of Recent Apps keeps notifications alive like Messenger
        isAppInForeground = false;
        MonitorWatchdogReceiver.scheduleNextWatchdog(getApplicationContext(), 3000L);
        super.onTaskRemoved(rootIntent);
    }

    @Override
    public void onDestroy() {
        isRunning = false;
        isServiceRunning = false;
        if (handler != null) handler.removeCallbacks(pollTask);
        MonitorWatchdogReceiver.scheduleNextWatchdog(getApplicationContext(), 4000L);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    public static void createNotificationChannels(Context ctx) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;

            NotificationChannel bgChannel = new NotificationChannel(
                    CHANNEL_BG_ID,
                    "One Call Live Connection",
                    NotificationManager.IMPORTANCE_MIN
            );
            bgChannel.setDescription("অর্ডার ও কাজের তাৎক্ষণিক অ্যালার্টের জন্য ব্যাকগ্রাউন্ড সংযোগ");
            bgChannel.setShowBadge(false);
            nm.createNotificationChannel(bgChannel);

            try {
                nm.deleteNotificationChannel(LEGACY_CHANNEL_ALERT_V2);
            } catch (Throwable ignored) {}

            Uri soundUri;
            try {
                soundUri = Uri.parse("android.resource://" + ctx.getPackageName() + "/" + R.raw.onecall_alert);
            } catch (Throwable ignored) {
                soundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            }
            AudioAttributes audioAttr = new AudioAttributes.Builder()
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                    .build();

            NotificationChannel alertChannel = new NotificationChannel(
                    CHANNEL_ALERT_ID,
                    "One Call Alert Chimes",
                    NotificationManager.IMPORTANCE_HIGH
            );
            alertChannel.setDescription("নতুন অর্ডার, স্টাফ অ্যাসাইন ও অ্যাপ আপডেটের সাউন্ডসহ অ্যালার্ট");
            alertChannel.enableVibration(true);
            alertChannel.setVibrationPattern(new long[]{0, 350, 150, 350});
            alertChannel.enableLights(true);
            alertChannel.setLightColor(Color.parseColor("#0284C7"));
            alertChannel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            alertChannel.setShowBadge(true);
            alertChannel.setSound(soundUri, audioAttr);
            nm.createNotificationChannel(alertChannel);
        }
    }

    private Notification buildBackgroundNotification() {
        Intent openIntent = new Intent(this, MainActivity.class);
        PendingIntent pi = PendingIntent.getActivity(
                this,
                0,
                openIntent,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
        );

        return new NotificationCompat.Builder(this, CHANNEL_BG_ID)
                .setSmallIcon(R.drawable.ic_stat_onecall)
                .setColor(Color.parseColor("#0284C7"))
                .setContentTitle("One Call Service লাইভ অ্যালার্ট চালু")
                .setContentText("অর্ডার ও কাজের নোটিফিকেশন মেসেঞ্জারের মতো রিয়েল-টাইমে আসছে")
                .setPriority(NotificationCompat.PRIORITY_MIN)
                .setOngoing(true)
                .setContentIntent(pi)
                .build();
    }

    private static boolean isNetworkAvailable(Context ctx) {
        try {
            ConnectivityManager cm = (ConnectivityManager) ctx.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return false;
            NetworkInfo active = cm.getActiveNetworkInfo();
            return active != null && active.isConnected();
        } catch (Exception e) {
            return true;
        }
    }

    public static void runPollAsync(Context ctx, Runnable onComplete) {
        if (ctx == null) {
            if (onComplete != null) onComplete.run();
            return;
        }
        final Context appCtx = ctx.getApplicationContext();
        try {
            POLL_EXECUTOR.execute(() -> {
                try {
                    pollAllNow(appCtx);
                } catch (Throwable ignored) {
                } finally {
                    if (onComplete != null) {
                        try {
                            onComplete.run();
                        } catch (Throwable ignored) {}
                    }
                }
            });
        } catch (Throwable t) {
            if (onComplete != null) {
                try {
                    onComplete.run();
                } catch (Throwable ignored) {}
            }
        }
    }

    public static void pollAllNow(Context ctx) {
        if (ctx == null || !isNetworkAvailable(ctx)) return;
        long now = System.currentTimeMillis();
        if (now < quotaBackoffUntilMs) return;
        if (!IS_POLLING.compareAndSet(false, true)) return;
        try {
            createNotificationChannels(ctx);
            checkFirestoreNotifications(ctx);
            if (now - lastUpdateCheckMs >= UPDATE_CHECK_INTERVAL_MS) {
                lastUpdateCheckMs = now;
                checkRemoteAppUpdate(ctx);
            }
        } catch (Throwable ignored) {
        } finally {
            IS_POLLING.set(false);
        }
    }

    private static String httpGet(String rawUrl) {
        HttpURLConnection conn = null;
        try {
            URL url = new URL(rawUrl);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(4000);
            conn.setReadTimeout(4500);
            int code = conn.getResponseCode();
            if (code == 429 || code == 403) {
                // Back off 10 minutes on quota limit so app never loops against Firebase 429
                quotaBackoffUntilMs = System.currentTimeMillis() + 600000L;
                return null;
            }
            if (code != 200) return null;

            BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream(), "UTF-8"));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
                if (sb.length() > 262144) break;
            }
            reader.close();
            return sb.toString();
        } catch (Throwable ignored) {
            return null;
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private static long parseIsoMillis(String iso) {
        if (iso == null || iso.isEmpty()) return 0L;
        try {
            SimpleDateFormat sdf = ISO_FMT_MS.get();
            if (sdf != null) return sdf.parse(iso).getTime();
        } catch (Exception ignored) {}
        try {
            SimpleDateFormat sdfSec = ISO_FMT_SEC.get();
            if (sdfSec != null) return sdfSec.parse(iso).getTime();
        } catch (Exception ignored) {}
        return 0L;
    }

    private static void checkFirestoreNotifications(Context ctx) {
        try {
            String body = httpGet(FIRESTORE_NOTIF_URL);
            if (body == null) return;

            JSONObject root = new JSONObject(body);
            JSONArray docs = root.optJSONArray("documents");
            if (docs == null || docs.length() == 0) return;

            SharedPreferences prefs = ctx.getSharedPreferences(OcsBridgePlugin.PREFS_NAME, Context.MODE_PRIVATE);
            String myRole = prefs.getString(OcsBridgePlugin.KEY_ROLE, "user");
            String myPhone = prefs.getString(OcsBridgePlugin.KEY_PHONE, "");
            String seenRaw = prefs.getString(KEY_SEEN_IDS, "");

            List<String> seenList = new ArrayList<>();
            if (!seenRaw.isEmpty()) {
                seenList.addAll(Arrays.asList(seenRaw.split(",")));
            }
            Set<String> seenSet = new HashSet<>(seenList);

            long nowMs = System.currentTimeMillis();
            boolean updatedSeen = false;

            // Process oldest-to-newest from the fetched 25 so heads-up order is chronological
            for (int i = docs.length() - 1; i >= 0; i--) {
                JSONObject doc = docs.getJSONObject(i);
                JSONObject fields = doc.optJSONObject("fields");
                if (fields == null) continue;

                String id = extractStr(fields, "id");
                if (id.isEmpty()) {
                    String name = doc.optString("name", "");
                    int slash = name.lastIndexOf('/');
                    id = slash >= 0 ? name.substring(slash + 1) : String.valueOf(i);
                }

                String roleScopedKey = myRole + ":" + id;
                if (seenSet.contains(roleScopedKey)) continue;

                String createdAt = extractStr(fields, "createdAt");
                long createdMs = parseIsoMillis(createdAt);

                // Ignore stale notifications older than 15 minutes on a fresh install/role switch
                if (createdMs > 0 && (nowMs - createdMs) > 15 * 60 * 1000L) {
                    seenSet.add(roleScopedKey);
                    seenList.add(roleScopedKey);
                    updatedSeen = true;
                    continue;
                }

                String targetRole = extractStr(fields, "targetRole").toLowerCase();
                String targetPhone = extractStr(fields, "targetPhone");
                String bookingId = extractStr(fields, "bookingId");
                String customRoute = extractStr(fields, "route");
                String title = extractStr(fields, "title");
                String message = extractStr(fields, "message");

                String normTargetPhone = normPhone(targetPhone);
                String normMyPhone = normPhone(myPhone);

                boolean matches;
                if ("admin".equals(myRole)) {
                    matches = "admin".equals(targetRole) || "all".equals(targetRole);
                } else if ("staff".equals(myRole)) {
                    boolean roleOk = "staff".equals(targetRole) || "all".equals(targetRole);
                    boolean phoneOk = normTargetPhone.isEmpty() || (!normMyPhone.isEmpty() && normTargetPhone.equals(normMyPhone));
                    matches = roleOk && phoneOk;
                } else {
                    boolean roleOk = "user".equals(targetRole) || "all".equals(targetRole);
                    boolean phoneOk = normTargetPhone.isEmpty() || (!normMyPhone.isEmpty() && normTargetPhone.equals(normMyPhone));
                    matches = roleOk && phoneOk;
                }

                if (matches && !title.isEmpty()) {
                    String route = "/";
                    if (!customRoute.isEmpty()) {
                        route = customRoute;
                    } else if ("admin".equals(targetRole)) {
                        route = "/ocs-hq-portal-2026";
                    } else if ("staff".equals(targetRole)) {
                        route = "/staff";
                    } else if (!bookingId.isEmpty()) {
                        route = "/track/" + bookingId;
                    }
                    int popupId = (id.startsWith("NTF-UPD-") || "/app-update".equals(route))
                            ? UPDATE_NOTIF_ID
                            : id.hashCode();
                    showHeadsUpPopup(ctx, popupId, title, message, route);
                    seenSet.add(roleScopedKey);
                    seenList.add(roleScopedKey);
                    updatedSeen = true;
                }
            }

            if (updatedSeen) {
                while (seenList.size() > 120) {
                    seenList.remove(0);
                }
                prefs.edit().putString(KEY_SEEN_IDS, android.text.TextUtils.join(",", seenList)).apply();
            }
        } catch (Exception ignored) {}
    }

    private static void checkRemoteAppUpdate(Context ctx) {
        try {
            String body = httpGet(FIRESTORE_UPDATE_URL);
            if (body == null) return;
            JSONObject doc = new JSONObject(body);
            JSONObject fields = doc.optJSONObject("fields");
            if (fields == null) return;

            String latestVersion = extractStr(fields, "latestVersion");
            if (latestVersion.isEmpty()) return;

            PackageInfo pInfo = ctx.getPackageManager().getPackageInfo(ctx.getPackageName(), 0);
            String installedVersion = pInfo.versionName != null ? pInfo.versionName : "1.0.0";

            if (!isSemverGreater(latestVersion, installedVersion)) return;

            SharedPreferences prefs = ctx.getSharedPreferences(OcsBridgePlugin.PREFS_NAME, Context.MODE_PRIVATE);
            String alreadyNotified = prefs.getString(KEY_LAST_NOTIFIED_VERSION, "");
            if (latestVersion.equals(alreadyNotified)) return;

            prefs.edit().putString(KEY_LAST_NOTIFIED_VERSION, latestVersion).apply();
            showHeadsUpPopup(
                    ctx,
                    UPDATE_NOTIF_ID,
                    "🚀 নতুন অ্যাপ আপডেট (v" + latestVersion + ") এসেছে!",
                    "১-ক্লিকে সরাসরি অ্যাপের ভেতর থেকে আপডেট ইনস্টল করতে ট্যাপ করুন।",
                    "/app-update"
            );
        } catch (Exception ignored) {}
    }

    private static boolean isSemverGreater(String latest, String current) {
        String[] a = latest.replaceFirst("^v", "").split("\\.");
        String[] b = current.replaceFirst("^v", "").split("\\.");
        int len = Math.max(a.length, b.length);
        for (int i = 0; i < len; i++) {
            int numA = 0;
            int numB = 0;
            try {
                if (i < a.length) numA = Integer.parseInt(a[i].replaceAll("[^0-9]", ""));
            } catch (Exception ignored) {}
            try {
                if (i < b.length) numB = Integer.parseInt(b[i].replaceAll("[^0-9]", ""));
            } catch (Exception ignored) {}
            if (numA > numB) return true;
            if (numA < numB) return false;
        }
        return false;
    }

    private static String normPhone(String p) {
        if (p == null) return "";
        String digits = p.replaceAll("[^\\d]", "");
        if (digits.startsWith("8801") && digits.length() >= 13) {
            return "0" + digits.substring(3);
        }
        return digits;
    }

    private static String extractStr(JSONObject fields, String key) {
        JSONObject obj = fields.optJSONObject(key);
        if (obj == null) return "";
        if (obj.has("stringValue")) return obj.optString("stringValue", "");
        return "";
    }

    public static void showHeadsUpPopup(Context ctx, int notifId, String title, String message, String route) {
        try {
            if (Build.VERSION.SDK_INT >= 33) {
                if (androidx.core.content.ContextCompat.checkSelfPermission(ctx, android.Manifest.permission.POST_NOTIFICATIONS)
                        != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                    return;
                }
            }
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;

            Intent tapIntent = new Intent(ctx, MainActivity.class);
            tapIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            tapIntent.putExtra("ocs_route", route);

            PendingIntent pi = PendingIntent.getActivity(
                    ctx,
                    notifId,
                    tapIntent,
                    PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
            );

            if (cachedLargeIcon == null) {
                try {
                    cachedLargeIcon = BitmapFactory.decodeResource(ctx.getResources(), R.mipmap.ic_launcher);
                } catch (Throwable ignored) {}
            }
            Bitmap largeIcon = cachedLargeIcon;

            Uri alertSoundUri;
            try {
                alertSoundUri = Uri.parse("android.resource://" + ctx.getPackageName() + "/" + R.raw.onecall_alert);
            } catch (Throwable ignored) {
                alertSoundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            }

            NotificationCompat.Builder builder = new NotificationCompat.Builder(ctx, CHANNEL_ALERT_ID)
                    .setSmallIcon(R.drawable.ic_stat_onecall)
                    .setColor(Color.parseColor("#0284C7"))
                    .setContentTitle(title)
                    .setContentText(message)
                    .setTicker(title)
                    .setStyle(new NotificationCompat.BigTextStyle().bigText(message))
                    .setPriority(NotificationCompat.PRIORITY_MAX)
                    .setCategory(NotificationCompat.CATEGORY_MESSAGE)
                    .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                    .setAutoCancel(true)
                    .setOnlyAlertOnce(false)
                    .setSound(alertSoundUri)
                    .setDefaults(NotificationCompat.DEFAULT_VIBRATE | NotificationCompat.DEFAULT_LIGHTS)
                    .setContentIntent(pi);

            if (largeIcon != null) {
                builder.setLargeIcon(largeIcon);
            }

            nm.notify(notifId, builder.build());
        } catch (Throwable ignored) {}
    }
}
