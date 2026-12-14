package com.flowread.app;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.util.Base64;
import android.widget.Toast;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONException;

import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

/**
 * JS bridge for the reading-habit nudge (Claude.md section 9).
 *
 * Owns the three permission checks, the installed-app list the picker renders,
 * and the scoped unlock/dismissal writes. The detection itself lives in
 * FlowReadNudgeService, which runs independently of the WebView.
 */
@CapacitorPlugin(name = "FlowReadNudge")
public class FlowReadNudgePlugin extends Plugin {

    private static final int ICON_PX = 96;

    /* ── Installed apps ──────────────────────────────────────────────── */

    /**
     * Launchable apps only. This resolves through the <queries> element in the
     * manifest, deliberately NOT QUERY_ALL_PACKAGES — that is a Play-sensitive
     * permission needing a declaration form, and this app already carries one
     * policy rejection (Claude.md section 18).
     */
    /**
     * Icons and labels for a named handful of packages.
     *
     * listLaunchableApps() renders every launcher icon on the device, which is
     * the expensive call and the reason the nudge screen cannot make it: the
     * interception has to be on screen the moment the app comes to the front
     * (Claude.md section 8.1). This asks for the apps the user actually chose —
     * typically one — so the nudge can show the app's own icon rather than a
     * letter in a box, which is what people actually recognise.
     *
     * A package that is missing or has been uninstalled is simply absent from
     * the result; the caller keeps its fallback rather than being told an app
     * it can see in its own target list does not exist.
     */
    @PluginMethod
    public void getAppIcons(PluginCall call) {
        try {
            JSArray requested = call.getArray("packages");
            PackageManager pm = getContext().getPackageManager();
            JSObject icons = new JSObject();
            JSObject labels = new JSObject();

            if (requested != null) {
                List<String> list = requested.toList();
                for (Object item : list) {
                    if (!(item instanceof String)) continue;
                    String pkg = (String) item;
                    try {
                        ApplicationInfo info = pm.getApplicationInfo(pkg, 0);
                        String encoded = encodeIcon(pm.getApplicationIcon(info));
                        if (encoded != null && !encoded.isEmpty()) icons.put(pkg, encoded);
                        CharSequence label = pm.getApplicationLabel(info);
                        if (label != null) labels.put(pkg, label.toString());
                    } catch (Exception ignored) {
                        /* Uninstalled or not visible to us: leave it out. */
                    }
                }
            }

            JSObject ret = new JSObject();
            ret.put("icons", icons);
            ret.put("labels", labels);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Could not read app icons", e);
        }
    }

    @PluginMethod
    public void listLaunchableApps(PluginCall call) {
        try {
            Context ctx = getContext();
            PackageManager pm = ctx.getPackageManager();
            Intent launcher = new Intent(Intent.ACTION_MAIN, null);
            launcher.addCategory(Intent.CATEGORY_LAUNCHER);
            List<ResolveInfo> resolved = queryLaunchers(pm, launcher);

            List<JSObject> out = new ArrayList<>();
            String self = ctx.getPackageName();
            for (ResolveInfo ri : resolved) {
                if (ri == null || ri.activityInfo == null) continue;
                String pkg = ri.activityInfo.packageName;
                if (pkg == null || pkg.equals(self)) continue;

                JSObject o = new JSObject();
                o.put("packageName", pkg);
                CharSequence label = ri.loadLabel(pm);
                o.put("label", label != null ? label.toString() : pkg);
                o.put("system", isSystemApp(ri.activityInfo.applicationInfo));
                o.put("icon", encodeIcon(ri.loadIcon(pm)));
                out.add(o);
            }

            /* De-duplicate packages exposing several launcher activities. */
            List<JSObject> unique = new ArrayList<>();
            List<String> seen = new ArrayList<>();
            for (JSObject o : out) {
                String pkg = o.getString("packageName");
                if (seen.contains(pkg)) continue;
                seen.add(pkg);
                unique.add(o);
            }

            Collections.sort(unique, new Comparator<JSObject>() {
                @Override
                public int compare(JSObject a, JSObject b) {
                    String la = a.getString("label", "");
                    String lb = b.getString("label", "");
                    return la.compareToIgnoreCase(lb);
                }
            });

            JSObject ret = new JSObject();
            ret.put("apps", new JSArray(unique));
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Could not read the list of installed apps.", e);
        }
    }

    /* The int-flag overloads are deprecated from API 33; minSdk is 24, so both
       paths have to stay. */
    @SuppressWarnings("deprecation")
    private static List<ResolveInfo> queryLaunchers(PackageManager pm, Intent launcher) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            return pm.queryIntentActivities(launcher,
                    PackageManager.ResolveInfoFlags.of(0));
        }
        return pm.queryIntentActivities(launcher, 0);
    }

    @SuppressWarnings("deprecation")
    private static ApplicationInfo applicationInfo(PackageManager pm, String pkg)
            throws PackageManager.NameNotFoundException {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            return pm.getApplicationInfo(pkg, PackageManager.ApplicationInfoFlags.of(0));
        }
        return pm.getApplicationInfo(pkg, 0);
    }

    private boolean isSystemApp(ApplicationInfo info) {
        if (info == null) return false;
        return (info.flags & ApplicationInfo.FLAG_SYSTEM) != 0
                && (info.flags & ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) == 0;
    }

    /** Small PNG data URI. Returns "" rather than failing the whole list. */
    private String encodeIcon(Drawable icon) {
        try {
            if (icon == null) return "";
            Bitmap bmp;
            if (icon instanceof BitmapDrawable && ((BitmapDrawable) icon).getBitmap() != null) {
                bmp = Bitmap.createScaledBitmap(
                        ((BitmapDrawable) icon).getBitmap(), ICON_PX, ICON_PX, true);
            } else {
                bmp = Bitmap.createBitmap(ICON_PX, ICON_PX, Bitmap.Config.ARGB_8888);
                Canvas canvas = new Canvas(bmp);
                icon.setBounds(0, 0, ICON_PX, ICON_PX);
                icon.draw(canvas);
            }
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            bmp.compress(Bitmap.CompressFormat.PNG, 100, baos);
            return "data:image/png;base64,"
                    + Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP);
        } catch (Exception e) {
            return "";
        }
    }

    static String labelForPackage(Context ctx, String pkg) {
        try {
            PackageManager pm = ctx.getPackageManager();
            ApplicationInfo info = applicationInfo(pm, pkg);
            CharSequence label = pm.getApplicationLabel(info);
            if (label != null && label.length() > 0) return label.toString();
        } catch (Exception ignored) {}
        return pkg;
    }

    /* ── Target selection ────────────────────────────────────────────── */

    /**
     * Persists the chosen packages and brings the watch into line immediately,
     * so the service never watches an app the user just removed -- and does not
     * exist at all once they have removed the last one (Claude.md 9.4 rule 3).
     */
    @PluginMethod
    public void setTargetApps(PluginCall call) {
        try {
            JSArray packages = call.getArray("packages");
            JSONArray arr = packages != null ? new JSONArray(packages.toList()) : new JSONArray();
            NudgeGate.prefs(getContext()).edit()
                    .putString(NudgeGate.KEY_APPS, arr.toString()).apply();
            /* Claude.md 9.4 rule 3: the service must not exist when there is
               nothing to watch for. Choosing the first app starts it; removing
               the last one stops it and takes the notification down. */
            FlowReadNudgeService.sync(getContext());
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not save the selected apps.", e);
        }
    }

    /* ── Permissions ─────────────────────────────────────────────────── */

    /**
     * Two separate questions, and Claude.md 9.4 forbids collapsing them.
     *
     * "usageAccess" is the grant. "serviceRunning" is whether the watch is
     * actually alive, which on Xiaomi, Realme, Oppo, Vivo and Samsung is a
     * different answer: those battery managers stop foreground services while
     * leaving every permission in place. Reporting the feature as working on
     * the strength of the permission alone is exactly the silent failure 1.5
     * forbids, so the UI gets both and says which is missing.
     */
    @PluginMethod
    public void getPermissionState(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("overlay", hasOverlay());
        ret.put("usageAccess", hasUsageAccess());
        ret.put("serviceRunning", FlowReadNudgeService.isRunning());
        ret.put("serviceWanted", FlowReadNudgeService.shouldRun(getContext()));
        call.resolve(ret);
    }

    /**
     * Ask the service to start or stop to match the current settings.
     *
     * Exposed because the WebView is the only thing that notices the user
     * coming back from a settings screen, or returning to the app at all --
     * which is the moment an OEM-killed service can be revived without the user
     * being told anything (Claude.md 9.4).
     */
    @PluginMethod
    public void syncService(PluginCall call) {
        try {
            FlowReadNudgeService.sync(getContext());
        } catch (Exception ignored) { }
        JSObject ret = new JSObject();
        ret.put("running", FlowReadNudgeService.isRunning());
        ret.put("wanted", FlowReadNudgeService.shouldRun(getContext()));
        call.resolve(ret);
    }

    private boolean hasOverlay() {
        try {
            return Settings.canDrawOverlays(getContext());
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Delegates to NudgeGate, which is where the check has to live: the gate and
     * the nudge service both need it to tell "permission denied" apart from
     * "nothing recorded yet", and neither can reach a Plugin instance.
     */
    private boolean hasUsageAccess() {
        return NudgeGate.hasUsageAccess(getContext());
    }

    /**
     * Posted to the UI thread and deliberately after startActivity, so it lands
     * on top of the settings screen rather than the page the user is leaving.
     *
     * Kept after the accessibility route was deleted (Claude.md 9.4): the usage
     * access list has exactly the same problem that justified it -- it is a bare
     * list of every app on the phone, with nothing pointing at FlowRead.
     */
    private void toastOverSettings(final String text) {
        try {
            new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
                @Override
                public void run() {
                    try {
                        Toast.makeText(getContext(), text, Toast.LENGTH_LONG).show();
                    } catch (Exception ignored) { }
                }
            }, 400L);
        } catch (Exception ignored) { }
    }

    /**
     * The grant the whole feature now rests on (Claude.md 9.4 rule 1).
     *
     * ACTION_USAGE_ACCESS_SETTINGS lands on an unsorted list of every app on the
     * device with no way to deep-link to one row, so the hint is not a nicety:
     * it is the difference between three taps and an abandoned grant. It must be
     * a platform toast rather than an in-app one, because the settings screen
     * covers the WebView immediately and anything drawn in the page is shown to
     * nobody. The text arrives from JS because that is where i18n lives (17).
     */
    @PluginMethod
    public void openUsageAccessSettings(PluginCall call) {
        String hint = call.getString("listHint");
        openSettings(call, new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS));
        if (hint != null && !hint.isEmpty()) toastOverSettings(hint);
    }

    @PluginMethod
    public void openOverlaySettings(PluginCall call) {
        Intent i = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:" + getContext().getPackageName()));
        openSettings(call, i);
    }

    /**
     * Resolves { opened } rather than rejecting when no such settings screen
     * exists — some OEM builds hide them, and Claude.md 1.5 wants that explained
     * rather than surfaced as a crash.
     */
    private void openSettings(PluginCall call, Intent intent) {
        JSObject ret = new JSObject();
        try {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            ret.put("opened", true);
        } catch (Exception e) {
            ret.put("opened", false);
        }
        ret.put("deepLinked", false);
        call.resolve(ret);
    }

    /* ── Nudge outcomes ──────────────────────────────────────────────── */

    /**
     * The escape hatch, and the reward for reading. Both suppress this one
     * package only — every other target keeps its own counters (section 9.7).
     */
    @PluginMethod
    public void launchApp(PluginCall call) {
        String pkg = call.getString("packageName");
        if (pkg == null || pkg.isEmpty()) {
            call.reject("No app was specified.");
            return;
        }
        int minutes = call.getInt("suppressMinutes", 10);
        boolean dismissed = Boolean.TRUE.equals(call.getBoolean("dismissed", Boolean.TRUE));
        /* Set when the skipped nudge came from the minutes threshold: the gap
           before the next one is that threshold again, measured from now, not
           a fixed silence that lapses while the user is still over the limit. */
        boolean restartSitting = Boolean.TRUE.equals(call.getBoolean("restartSitting", Boolean.FALSE));
        NudgeGate.suppress(getContext(), pkg, minutes * 60_000L, dismissed, restartSitting);
        /* The arrival we are about to cause is ours, not the user's (see
           NudgeGate.noteHandoff). suppressApp deliberately does not do this --
           there the user stays in FlowRead and opens the app later, or not. */
        NudgeGate.noteHandoff(getContext(), pkg);

        try {
            Intent launch = getContext().getPackageManager().getLaunchIntentForPackage(pkg);
            if (launch == null) {
                call.reject("That app could not be opened.");
                return;
            }
            launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(launch);
            call.resolve();
        } catch (Exception e) {
            call.reject("That app could not be opened.", e);
        }
    }

    /** Suppress without launching — used when the user reads on past the threshold. */
    @PluginMethod
    public void suppressApp(PluginCall call) {
        String pkg = call.getString("packageName");
        if (pkg == null || pkg.isEmpty()) { call.resolve(); return; }
        int minutes = call.getInt("minutes", 60);
        boolean dismissed = Boolean.TRUE.equals(call.getBoolean("dismissed", Boolean.FALSE));
        NudgeGate.suppress(getContext(), pkg, minutes * 60_000L, dismissed);
        call.resolve();
    }

    /** Everything the gate would decide on, for the Settings diagnostic. */
    @PluginMethod
    public void getNudgeStatus(PluginCall call) {
        String pkg = call.getString("packageName");
        if (pkg == null || pkg.isEmpty()) { call.resolve(new JSObject()); return; }
        try {
            call.resolve(JSObject.fromJSONObject(NudgeGate.statusFor(getContext(), pkg)));
        } catch (JSONException e) {
            call.resolve(new JSObject());
        }
    }

    /**
     * The user read what was asked, so the clock goes back to zero.
     *
     * Separate from suppressApp because the two mean different things: a
     * suppression is "not now", a credit is "that time is paid for". Only the
     * paths where the reading actually happened call this — leaving a nudged read
     * early does not, or the threshold would mean nothing.
     */
    @PluginMethod
    public void creditRead(PluginCall call) {
        String pkg = call.getString("packageName");
        if (pkg == null || pkg.isEmpty()) { call.resolve(new JSObject()); return; }
        try {
            call.resolve(JSObject.fromJSONObject(NudgeGate.creditRead(getContext(), pkg)));
        } catch (JSONException e) {
            call.resolve(new JSObject());
        }
    }

    /** Clears today's counters for one app — undoes a back-off or a suppression. */
    @PluginMethod
    public void resetNudgeState(PluginCall call) {
        NudgeGate.resetApp(getContext(), call.getString("packageName"));
        call.resolve();
    }

    @PluginMethod
    public void getForegroundMinutesToday(PluginCall call) {
        String pkg = call.getString("packageName");
        JSObject ret = new JSObject();
        ret.put("minutes", pkg == null ? -1 : NudgeGate.foregroundMinutesToday(getContext(), pkg));
        call.resolve(ret);
    }

    /**
     * Reads the handoff WITHOUT clearing it.
     *
     * Three independent paths pull it — cold start, the hot nudge event, and
     * every resume — precisely so none of them has to fire in the right order.
     * A destructive read reintroduces that ordering dependency: whichever path
     * arrived first would consume it and the others would silently find nothing.
     * JS clears it with clearPendingNudge once the screen has actually rendered.
     */
    @PluginMethod
    public void peekPendingNudge(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("pending", NudgeGate.prefs(getContext()).getString("fr_pending_nudge", null));
        /* N19. The service writes the handoff BEFORE starting the activity, and
           that start can be dropped — Android blocks background activity starts
           without SYSTEM_ALERT_WINDOW, and blocks some of them regardless. When
           that happens the handoff survives with nobody to show it, and the next
           time the user opens FlowRead for their own reasons they are ambushed
           by a nudge about an app they left minutes ago.

           MainActivity sets this flag only when it actually receives
           ACTION_NUDGE, so JS can tell "the service brought us to the front" from
           "the user opened us". An undelivered handoff is discarded rather than
           banked. */
        ret.put("delivered", NudgeGate.prefs(getContext()).getBoolean("fr_nudge_delivered", false));
        call.resolve(ret);
    }

    @PluginMethod
    public void clearPendingNudge(PluginCall call) {
        NudgeGate.prefs(getContext()).edit()
                .remove("fr_pending_nudge")
                .remove("fr_nudge_delivered")
                .apply();
        call.resolve();
    }

    /** Read-and-clear. Superseded by peek/clear; kept so an older bundle paired
     *  with this build still behaves. */
    @PluginMethod
    public void consumePendingNudge(PluginCall call) {
        SharedPreferences p = NudgeGate.prefs(getContext());
        String raw = p.getString("fr_pending_nudge", null);
        p.edit().remove("fr_pending_nudge").apply();
        JSObject ret = new JSObject();
        ret.put("pending", raw);
        call.resolve(ret);
    }
}
