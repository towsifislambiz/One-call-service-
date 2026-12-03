package com.onecallservicebd.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.SystemClock;
import androidx.core.content.ContextCompat;

/**
 * Keeps One Call Service real-time alerts alive even when the app is swiped away,
 * device reboots, APK is replaced in-place, or Android enters Doze standby.
 */
public class MonitorWatchdogReceiver extends BroadcastReceiver {
    public static final String ACTION_WATCHDOG_POLL = "com.onecallservicebd.app.ACTION_WATCHDOG_POLL";
    private static final int WATCHDOG_REQ_CODE = 88401;

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null) return;
        final Context appCtx = context.getApplicationContext();

        // Only start the foreground service when not already running (avoids main-thread FGS IPC churn / ANR)
        if (!NotificationMonitorService.isServiceRunning) {
            try {
                Intent svc = new Intent(appCtx, NotificationMonitorService.class);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    ContextCompat.startForegroundService(appCtx, svc);
                } else {
                    appCtx.startService(svc);
                }
            } catch (Exception ignored) {
                // Android 12+ may restrict background FGS start outside boot/alarm; direct poll still runs below
            }
        }

        // Skip redundant REST polling while WebView is active in foreground (Firebase onSnapshot handles <1s alerts)
        if (NotificationMonitorService.isAppInForeground) {
            scheduleNextWatchdog(appCtx, 60000L);
            return;
        }

        // Poll Firestore in background executor when app is backgrounded or swiped away
        final PendingResult pendingResult = goAsync();
        NotificationMonitorService.runPollAsync(appCtx, () -> {
            scheduleNextWatchdog(appCtx, 60000L);
            try {
                pendingResult.finish();
            } catch (Exception ignored) {}
        });
    }

    public static void scheduleNextWatchdog(Context context, long delayMs) {
        if (context == null) return;
        try {
            Context appCtx = context.getApplicationContext();
            AlarmManager am = (AlarmManager) appCtx.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;

            Intent intent = new Intent(appCtx, MonitorWatchdogReceiver.class);
            intent.setAction(ACTION_WATCHDOG_POLL);

            PendingIntent pi = PendingIntent.getBroadcast(
                    appCtx,
                    WATCHDOG_REQ_CODE,
                    intent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            long triggerAt = SystemClock.elapsedRealtime() + Math.max(2000L, delayMs);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, triggerAt, pi);
            } else {
                am.set(AlarmManager.ELAPSED_REALTIME_WAKEUP, triggerAt, pi);
            }
        } catch (Exception ignored) {}
    }
}
