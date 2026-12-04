package com.onecallservicebd.app;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorFilter;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.graphics.Rect;
import android.graphics.drawable.Drawable;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.WebView;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final int REQ_NOTIF_PERMISSION = 4001;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(OcsBridgePlugin.class);
        super.onCreate(savedInstanceState);

        applySafeSystemBars();
        handleNotificationIntent(getIntent());
        requestNotificationPermissionIfNeeded();
        try {
            NotificationMonitorService.isAppInForeground = true;
            OcsBridgePlugin.startBackgroundMonitor(this);
            MonitorWatchdogReceiver.scheduleNextWatchdog(this, 60000L);
        } catch (Throwable ignored) {}
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && getBridge() != null && getBridge().getWebView() != null) {
                getBridge().getWebView().setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
            }
        } catch (Throwable ignored) {}
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleNotificationIntent(intent);
    }

    @Override
    public void onResume() {
        super.onResume();
        NotificationMonitorService.isAppInForeground = true;
        View rootView = findViewById(android.R.id.content);
        if (rootView != null) {
            ViewCompat.requestApplyInsets(rootView);
        }
        OcsBridgePlugin.resumePendingApkInstall(this);
        MonitorWatchdogReceiver.scheduleNextWatchdog(this, 60000L);
    }

    @Override
    public void onPause() {
        NotificationMonitorService.isAppInForeground = false;
        super.onPause();
    }

    private void applySafeSystemBars() {
        Window window = getWindow();
        WindowCompat.setDecorFitsSystemWindows(window, false);
        window.setStatusBarColor(Color.parseColor("#020617"));
        window.setNavigationBarColor(Color.parseColor("#FFFFFF"));

        // On Android 11+ (API 30+), use ADJUST_NOTHING so WindowInsetsCompat.Type.ime()
        // alone resizes the WebView to the exact top of the keyboard with zero black gap.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_NOTHING);
        } else {
            window.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        }

        View decorView = window.getDecorView();
        decorView.setBackgroundColor(Color.parseColor("#020617"));

        WindowInsetsControllerCompat controller = new WindowInsetsControllerCompat(window, decorView);
        controller.setAppearanceLightStatusBars(false);
        controller.setAppearanceLightNavigationBars(true);

        View rootView = findViewById(android.R.id.content);
        if (rootView != null) {
            rootView.setBackground(new Drawable() {
                private final Paint paint = new Paint();

                @Override
                public void draw(Canvas canvas) {
                    Rect b = getBounds();
                    int midY = b.height() / 2;
                    paint.setColor(Color.parseColor("#020617"));
                    canvas.drawRect(b.left, b.top, b.right, midY, paint);
                    paint.setColor(Color.WHITE);
                    canvas.drawRect(b.left, midY, b.right, b.bottom, paint);
                }

                @Override
                public void setAlpha(int alpha) {}

                @Override
                public void setColorFilter(ColorFilter colorFilter) {}

                @Override
                public int getOpacity() {
                    return PixelFormat.OPAQUE;
                }
            });
            ViewCompat.setOnApplyWindowInsetsListener(rootView, (v, windowInsets) -> {
                Insets sysBars = windowInsets.getInsets(
                        WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
                );
                int bottomInset = sysBars.bottom;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    Insets ime = windowInsets.getInsets(WindowInsetsCompat.Type.ime());
                    bottomInset = Math.max(sysBars.bottom, ime.bottom);
                }
                v.setPadding(sysBars.left, sysBars.top, sysBars.right, bottomInset);
                return WindowInsetsCompat.CONSUMED;
            });
            ViewCompat.requestApplyInsets(rootView);
        }
    }

    private void handleNotificationIntent(Intent intent) {
        if (intent == null) return;
        String route = intent.getStringExtra("ocs_route");
        if (route != null && !route.trim().isEmpty()) {
            OcsBridgePlugin.dispatchPendingRoute(route);
        }
    }

    private void requestNotificationPermissionIfNeeded() {
        if (Build.VERSION.SDK_INT >= 33) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                    != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(
                        this,
                        new String[]{Manifest.permission.POST_NOTIFICATIONS},
                        REQ_NOTIF_PERMISSION
                );
            }
        }
    }
}
