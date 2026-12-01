package com.onecallservicebd.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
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
import java.util.HashSet;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

public class NotificationMonitorService extends Service {
    private static final String CHANNEL_BG_ID = "onecall_bg_monitor";
    private static final String CHANNEL_ALERT_ID = "onecall_live_alerts";
    private static final int BG_NOTIF_ID = 1001;
    private static final String KEY_LAST_SEEN_TS = "ocs_last_seen_ts";
    private static final long POLL_INTERVAL_MS = 10000L; // 10 seconds

    private static final String FIRESTORE_NOTIF_URL =
            "https://firestore.googleapis.com/v1/projects/onecallservice/databases/(default)/documents/notifications?orderBy=createdAt%20desc&pageSize=25";

    private Handler handler;
    private volatile boolean isRunning = false;
    private final Set<String> deliveredIds = new HashSet<>();

    private final Runnable pollTask = new Runnable() {
        @Override
        public void run() {
            if (!isRunning) return;
            new Thread(() -> checkFirestoreNotifications()).start();
            handler.postDelayed(this, POLL_INTERVAL_MS);
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannels();
        handler = new Handler(Looper.getMainLooper());

        Notification bgNotification = buildBackgroundNotification();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(BG_NOTIF_ID, bgNotification, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        } else {
            startForeground(BG_NOTIF_ID, bgNotification);
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (!isRunning) {
            isRunning = true;
            handler.removeCallbacks(pollTask);
            handler.postDelayed(pollTask, 2000L);
        }
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        isRunning = false;
        if (handler != null) handler.removeCallbacks(pollTask);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void createNotificationChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;

            NotificationChannel bgChannel = new NotificationChannel(
                    CHANNEL_BG_ID,
                    "One Call Live Connection",
                    NotificationManager.IMPORTANCE_MIN
            );
            bgChannel.setDescription("অর্ডার ও কাজের তাৎক্ষণিক অ্যালার্টের জন্য ব্যাকগ্রাউন্ড সংযোগ");
            bgChannel.setShowBadge(false);
            nm.createNotificationChannel(bgChannel);

            Uri soundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            AudioAttributes audioAttr = new AudioAttributes.Builder()
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                    .build();

            NotificationChannel alertChannel = new NotificationChannel(
                    CHANNEL_ALERT_ID,
                    "One Call Instant Alerts",
                    NotificationManager.IMPORTANCE_HIGH
            );
            alertChannel.setDescription("নতুন অর্ডার, স্টাফ অ্যাসাইন ও কাজের কনফার্মেশন নোটিফিকেশন");
            alertChannel.enableVibration(true);
            alertChannel.setVibrationPattern(new long[]{0, 350, 150, 350});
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
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle("One Call Service লাইভ অ্যালার্ট চালু")
                .setContentText("নতুন অর্ডার ও কাজের নোটিফিকেশন রিয়েল-টাইমে আসছে")
                .setPriority(NotificationCompat.PRIORITY_MIN)
                .setOngoing(true)
                .setContentIntent(pi)
                .build();
    }

    private boolean isNetworkAvailable() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return false;
            NetworkInfo active = cm.getActiveNetworkInfo();
            return active != null && active.isConnected();
        } catch (Exception e) {
            return true;
        }
    }

    private void checkFirestoreNotifications() {
        if (!isNetworkAvailable()) return;

        HttpURLConnection conn = null;
        try {
            URL url = new URL(FIRESTORE_NOTIF_URL);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(7000);
            conn.setReadTimeout(7000);

            int code = conn.getResponseCode();
            if (code != 200) return;

            BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream(), "UTF-8"));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
            reader.close();

            JSONObject root = new JSONObject(sb.toString());
            JSONArray docs = root.optJSONArray("documents");
            if (docs == null || docs.length() == 0) return;

            SharedPreferences prefs = getSharedPreferences(OcsBridgePlugin.PREFS_NAME, Context.MODE_PRIVATE);
            String myRole = prefs.getString(OcsBridgePlugin.KEY_ROLE, "user");
            String myPhone = prefs.getString(OcsBridgePlugin.KEY_PHONE, "");
            String lastSeenIso = prefs.getString(KEY_LAST_SEEN_TS, "");

            // First time boot: record newest timestamp so old historical messages don't flood
            if (lastSeenIso.isEmpty()) {
                String maxTs = "";
                for (int i = 0; i < docs.length(); i++) {
                    JSONObject fields = docs.getJSONObject(i).optJSONObject("fields");
                    if (fields == null) continue;
                    String createdAt = extractStr(fields, "createdAt");
                    if (createdAt.compareTo(maxTs) > 0) {
                        maxTs = createdAt;
                    }
                }
                if (!maxTs.isEmpty()) {
                    prefs.edit().putString(KEY_LAST_SEEN_TS, maxTs).apply();
                }
                return;
            }

            String newestSeen = lastSeenIso;

            for (int i = 0; i < docs.length(); i++) {
                JSONObject doc = docs.getJSONObject(i);
                JSONObject fields = doc.optJSONObject("fields");
                if (fields == null) continue;

                String id = extractStr(fields, "id");
                if (id.isEmpty()) {
                    String name = doc.optString("name", "");
                    int slash = name.lastIndexOf('/');
                    id = slash >= 0 ? name.substring(slash + 1) : String.valueOf(i);
                }

                String createdAt = extractStr(fields, "createdAt");
                if (createdAt.isEmpty() || createdAt.compareTo(lastSeenIso) <= 0) {
                    continue;
                }
                if (createdAt.compareTo(newestSeen) > 0) {
                    newestSeen = createdAt;
                }
                if (deliveredIds.contains(id)) continue;

                String targetRole = extractStr(fields, "targetRole").toLowerCase();
                String targetPhone = extractStr(fields, "targetPhone");
                String bookingId = extractStr(fields, "bookingId");
                String title = extractStr(fields, "title");
                String message = extractStr(fields, "message");

                boolean matches = false;
                if ("admin".equals(myRole)) {
                    matches = "admin".equals(targetRole) || "all".equals(targetRole);
                } else if ("staff".equals(myRole)) {
                    boolean roleOk = "staff".equals(targetRole) || "all".equals(targetRole);
                    boolean phoneOk = targetPhone.isEmpty() || myPhone.isEmpty() || targetPhone.equals(myPhone);
                    matches = roleOk && phoneOk;
                } else {
                    boolean roleOk = "user".equals(targetRole) || "all".equals(targetRole);
                    boolean phoneOk = targetPhone.isEmpty() || myPhone.isEmpty() || targetPhone.equals(myPhone);
                    matches = roleOk && phoneOk;
                }

                if (matches && !title.isEmpty()) {
                    deliveredIds.add(id);
                    String customRoute = extractStr(fields, "route");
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
                    showHeadsUpPopup(id.hashCode(), title, message, route);
                }
            }

            if (newestSeen.compareTo(lastSeenIso) > 0) {
                prefs.edit().putString(KEY_LAST_SEEN_TS, newestSeen).apply();
            }
        } catch (Exception ignored) {
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private String extractStr(JSONObject fields, String key) {
        JSONObject obj = fields.optJSONObject(key);
        if (obj == null) return "";
        if (obj.has("stringValue")) return obj.optString("stringValue", "");
        return "";
    }

    private void showHeadsUpPopup(int notifId, String title, String message, String route) {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        Intent tapIntent = new Intent(this, MainActivity.class);
        tapIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        tapIntent.putExtra("ocs_route", route);

        PendingIntent pi = PendingIntent.getActivity(
                this,
                notifId,
                tapIntent,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
        );

        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL_ALERT_ID)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title)
                .setContentText(message)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(message))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_MESSAGE)
                .setAutoCancel(true)
                .setDefaults(NotificationCompat.DEFAULT_ALL)
                .setContentIntent(pi);

        nm.notify(notifId, builder.build());
    }
}
