package com.onecallservicebd.app;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "OcsBridge")
public class OcsBridgePlugin extends Plugin {
    public static final String PREFS_NAME = "ocs_prefs";
    public static final String KEY_ROLE = "ocs_role";
    public static final String KEY_PHONE = "ocs_phone";
    public static volatile String pendingRoute = null;
    private static volatile OcsBridgePlugin activeInstance = null;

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

    private void emitRouteToJs(String route) {
        try {
            JSObject data = new JSObject();
            data.put("route", route);
            notifyListeners("ocsDeepLink", data, true);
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

    public static void startBackgroundMonitor(Context ctx) {
        try {
            Intent serviceIntent = new Intent(ctx, NotificationMonitorService.class);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                ContextCompat.startForegroundService(ctx, serviceIntent);
            } else {
                ctx.startService(serviceIntent);
            }
        } catch (Exception ignored) {}
    }
}
