package com.onecallservicebd.app;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

@CapacitorPlugin(name = "OcsBridge")
public class OcsBridgePlugin extends Plugin {
    public static final String PREFS_NAME = "ocs_prefs";
    public static final String KEY_ROLE = "ocs_role";
    public static final String KEY_PHONE = "ocs_phone";
    public static volatile String pendingRoute = null;
    private static volatile OcsBridgePlugin activeInstance = null;
    private static volatile File pendingInstallApk = null;

    @Override
    public void load() {
        super.load();
        activeInstance = this;
        if (pendingRoute != null) {
            emitRouteToJs(pendingRoute);
        }
    }

    public static void dispatchPendingRoute(String route) {
        if (route == null || route.trim().isEmpty()) return;
        pendingRoute = route.trim();
        if (activeInstance != null) {
            activeInstance.emitRouteToJs(pendingRoute);
        }
    }

    public static void resumePendingApkInstall(Context ctx) {
        if (pendingInstallApk == null || !pendingInstallApk.exists()) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (!ctx.getPackageManager().canRequestPackageInstalls()) {
                return;
            }
        }
        File fileToInstall = pendingInstallApk;
        pendingInstallApk = null;
        if (activeInstance != null) {
            activeInstance.emitUpdateProgress("installing", 100, null);
        }
        launchApkInstaller(ctx, fileToInstall);
    }

    private void emitRouteToJs(String route) {
        try {
            JSObject data = new JSObject();
            data.put("route", route);
            notifyListeners("ocsDeepLink", data, true);
        } catch (Exception ignored) {}
    }

    private void emitUpdateProgress(String status, int percent, String errorMsg) {
        try {
            JSObject data = new JSObject();
            data.put("status", status);
            data.put("percent", percent);
            if (errorMsg != null) data.put("error", errorMsg);
            notifyListeners("ocsUpdateProgress", data, true);
        } catch (Exception ignored) {}
    }

    @PluginMethod
    public void syncDeviceRole(PluginCall call) {
        String role = call.getString("role", "user");
        String phone = call.getString("phone", "");
        Context ctx = getContext();
        SharedPreferences prefs = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        prefs.edit()
                .putString(KEY_ROLE, role != null ? role.trim().toLowerCase() : "user")
                .putString(KEY_PHONE, phone != null ? phone.trim() : "")
                .apply();

        startBackgroundMonitor(ctx);

        JSObject ret = new JSObject();
        ret.put("ok", true);
        ret.put("role", role);
        call.resolve(ret);
    }

    @PluginMethod
    public void getPendingRoute(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("route", pendingRoute);
        pendingRoute = null;
        call.resolve(ret);
    }

    @PluginMethod
    public void startService(PluginCall call) {
        startBackgroundMonitor(getContext());
        JSObject ret = new JSObject();
        ret.put("started", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void downloadAndInstallUpdate(PluginCall call) {
        String rawUrl = call.getString("url", "");
        if (rawUrl == null || rawUrl.trim().isEmpty()) {
            call.reject("Missing update URL");
            return;
        }
        final String downloadUrl = rawUrl.trim();
        final Context ctx = getContext();

        new Thread(() -> {
            HttpURLConnection conn = null;
            try {
                emitUpdateProgress("downloading", 1, null);

                String currentUrl = downloadUrl;
                int redirects = 0;
                while (redirects < 6) {
                    URL url = new URL(currentUrl);
                    conn = (HttpURLConnection) url.openConnection();
                    conn.setInstanceFollowRedirects(false);
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(30000);
                    conn.setRequestProperty("User-Agent", "OneCallServiceBD-Android/1.0");
                    int code = conn.getResponseCode();
                    if (code == HttpURLConnection.HTTP_MOVED_PERM
                            || code == HttpURLConnection.HTTP_MOVED_TEMP
                            || code == HttpURLConnection.HTTP_SEE_OTHER
                            || code == 307
                            || code == 308) {
                        String nextLoc = conn.getHeaderField("Location");
                        conn.disconnect();
                        if (nextLoc == null || nextLoc.isEmpty()) break;
                        currentUrl = nextLoc;
                        redirects++;
                        continue;
                    }
                    break;
                }

                if (conn == null || conn.getResponseCode() < 200 || conn.getResponseCode() >= 300) {
                    int code = conn != null ? conn.getResponseCode() : -1;
                    emitUpdateProgress("error", 0, "HTTP " + code);
                    call.reject("Failed to download APK: HTTP " + code);
                    return;
                }

                long totalBytes = conn.getContentLengthLong();
                File updatesDir = new File(ctx.getCacheDir(), "updates");
                if (!updatesDir.exists()) updatesDir.mkdirs();
                File apkFile = new File(updatesDir, "OneCallService-update.apk");
                if (apkFile.exists()) apkFile.delete();

                InputStream in = conn.getInputStream();
                FileOutputStream out = new FileOutputStream(apkFile);
                byte[] buffer = new byte[16384];
                int bytesRead;
                long downloaded = 0;
                int lastPercent = 1;

                while ((bytesRead = in.read(buffer)) != -1) {
                    out.write(buffer, 0, bytesRead);
                    downloaded += bytesRead;
                    if (totalBytes > 0) {
                        int pct = (int) Math.min(99, (downloaded * 100L) / totalBytes);
                        if (pct >= lastPercent + 2) {
                            lastPercent = pct;
                            emitUpdateProgress("downloading", pct, null);
                        }
                    }
                }
                out.flush();
                out.close();
                in.close();
                conn.disconnect();

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                        && !ctx.getPackageManager().canRequestPackageInstalls()) {
                    pendingInstallApk = apkFile;
                    emitUpdateProgress("permission_needed", 100, null);
                    Intent settingsIntent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES);
                    settingsIntent.setData(Uri.parse("package:" + ctx.getPackageName()));
                    settingsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    ctx.startActivity(settingsIntent);
                    JSObject ret = new JSObject();
                    ret.put("started", true);
                    ret.put("permissionNeeded", true);
                    call.resolve(ret);
                    return;
                }

                emitUpdateProgress("installing", 100, null);
                launchApkInstaller(ctx, apkFile);

                JSObject ret = new JSObject();
                ret.put("started", true);
                ret.put("permissionNeeded", false);
                call.resolve(ret);
            } catch (Exception e) {
                emitUpdateProgress("error", 0, e.getMessage());
                call.reject("Update error: " + e.getMessage());
            } finally {
                if (conn != null) {
                    try {
                        conn.disconnect();
                    } catch (Exception ignored) {}
                }
            }
        }).start();
    }

    private static void launchApkInstaller(Context ctx, File apkFile) {
        try {
            Uri apkUri = FileProvider.getUriForFile(
                    ctx,
                    ctx.getPackageName() + ".fileprovider",
                    apkFile
            );
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(apkUri, "application/vnd.android.package-archive");
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(intent);
        } catch (Exception ignored) {}
    }

    public static void startBackgroundMonitor(Context ctx) {
        if (ctx == null) return;
        try {
            Context appCtx = ctx.getApplicationContext();
            if (NotificationMonitorService.isServiceRunning) return;
            // On Android 12+ only launch foreground service while app is in foreground
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !NotificationMonitorService.isAppInForeground) {
                return;
            }
            Intent serviceIntent = new Intent(appCtx, NotificationMonitorService.class);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                ContextCompat.startForegroundService(appCtx, serviceIntent);
            } else {
                appCtx.startService(serviceIntent);
            }
        } catch (Throwable ignored) {}
    }
}
