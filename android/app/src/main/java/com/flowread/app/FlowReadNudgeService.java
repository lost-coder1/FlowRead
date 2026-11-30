package com.flowread.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Notices when one of the user's chosen apps is in front of them.
 *
 * Until 1.5.9 this was an AccessibilityService. It is now an ordinary
 * foreground service polling UsageStatsManager, because Google Pay (and any
 * other app reading Play Integrity's appAccessRiskVerdict) refuses to work
 * while an accessibility service is enabled. The full reasoning, including the
 * alternatives that were rejected, is Claude.md 9.4 -- read it before changing
 * the shape of this class.
 *
 * What that swap cost us, and what this class therefore has to do that its
 * predecessor did not:
 *
 *  1. Nothing wakes us when an app comes to the front. The accessibility build
 *     was handed TYPE_WINDOW_STATE_CHANGED for free; here, finding the open is
 *     the poll's job, which is why there are two cadences rather than one.
 *  2. Nothing keeps us alive. startForeground() does, which is the entire
 *     reason this is a foreground service and not a plain one.
 *  3. The system no longer filters events to the user's picks. isTarget() is
 *     now the only thing standing between us and a package name the user never
 *     selected, and the answer is compared and dropped (Claude.md 1.4).
 *
 * Battery (Claude.md 21 forbids tight polling, so the terms are fixed in 9.3):
 * the poll runs only while the screen is on -- with the screen off nothing is
 * in the foreground and there is nothing to find -- and queryEvents is a binder
 * read of a ring buffer the system already maintains. No wakelock, no alarm.
 */
public class FlowReadNudgeService extends Service {

    private static final String TAG = "FlowReadNudge";

    static final String CHANNEL_ID = "flowread_nudge_watch";
    static final int NOTIFICATION_ID = 2001;

    /** Stop everything and take the notification down. */
    static final String ACTION_STOP = "com.flowread.app.NUDGE_STOP";

    /* ONE cadence, deliberately (owner-reported defect, 2026-11-30).
     *
     * This first shipped with two: a 15s idle look, and a longer sleep aimed at
     * the moment the threshold could next be met, inherited from the
     * accessibility build's pending check. That inheritance was wrong, and it
     * broke the feature outright.
     *
     * The accessibility build could afford to sleep because window events woke
     * it: whatever happened during the sleep, the next open announced itself.
     * A poll has no such safety net. Asleep for up to ten minutes with a target
     * in front, it cannot see the user leave, cannot see them open the OTHER
     * target, and -- worst -- when it finally wakes it finds the same package it
     * last saw and concludes nothing happened. So "every time I open it" simply
     * stopped firing after the first nudge, which is exactly what was reported.
     *
     * At a fixed interval, comparing against the previous look is a sound test
     * for "they have just arrived", because the previous look was 15 seconds
     * ago. That is the whole reason the cadence has to be constant.
     *
     * 15s is the compromise: the reflexive opener (Claude.md 10) is the user
     * this trigger exists for, and a minute's latency misses a thirty-second
     * visit entirely. Screen-on only, and queryEvents is a ring-buffer read, so
     * four binder calls a minute is far below the cost of the lit screen it
     * rides along with. Do not lower it without measuring, and do not
     * reintroduce a second cadence. */
    private static final long POLL_INTERVAL_MS = 15_000L;

    private static FlowReadNudgeService instance = null;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private Runnable pendingPoll = null;

    /* The package we last saw in front. Compared against the current reading to
       tell "they just opened it" from "they are still in there", which is the
       distinction the accessibility build got from the event itself and which
       decides whether NudgeGate counts an open. Never persisted. */
    private String lastFront = null;

    private boolean screenOn = true;
    private BroadcastReceiver screenReceiver = null;

    static boolean isRunning() {
        return instance != null;
    }

    /**
     * Start the service if the feature is on and has at least one target, stop
     * it otherwise.
     *
     * Claude.md 9.4 rule 3 makes "stops when it has nothing to do" a binding
     * constraint rather than tidiness: it is one of the five criteria Play's
     * specialUse review scores, and the filed declaration claims it. Every
     * caller that changes the target list or the enabled flag owes this call.
     */
    static void sync(Context ctx) {
        if (ctx == null) return;
        Context app = ctx.getApplicationContext();
        if (shouldRun(app)) {
            Intent i = new Intent(app, FlowReadNudgeService.class);
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    app.startForegroundService(i);
                } else {
                    app.startService(i);
                }
            } catch (Exception e) {
                /* Android throws if a background start is disallowed. Nothing we
                   can do from here, and the home screen's own check (Claude.md
                   9.4) is what tells the user the watch is not running. */
                Log.w(TAG, "could not start nudge service", e);
            }
        } else {
            app.stopService(new Intent(app, FlowReadNudgeService.class));
        }
    }

    /** The service has work only when the feature is on and an app is chosen. */
    static boolean shouldRun(Context ctx) {
        try {
            SharedPreferences p = NudgeGate.prefs(ctx);
            if (!NudgeGate.isEnabled(p)) return false;
            if (!NudgeGate.hasUsageAccess(ctx)) return false;
            JSONArray arr = new JSONArray(p.getString(NudgeGate.KEY_APPS, "[]"));
            return arr.length() > 0;
        } catch (Exception e) {
            return false;
        }
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            stopSelf();
            return START_NOT_STICKY;
        }

        instance = this;

        /* startForeground must happen within a few seconds of the start request
           or the system kills us with ForegroundServiceDidNotStartInTimeException,
           so it goes first, before any of the work. */
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                startForeground(NOTIFICATION_ID, buildNotification(),
                        ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
            } else {
                startForeground(NOTIFICATION_ID, buildNotification());
            }
        } catch (Exception e) {
            /* Claude.md 1.5: failing here means the watch is not running, and the
               home screen check is what has to say so. Dying quietly is the one
               thing that is not allowed. */
            Log.w(TAG, "startForeground refused", e);
            stopSelf();
            return START_NOT_STICKY;
        }

        /* A second start request while already running is routine -- every target
           change calls sync(). Re-arm rather than stacking a second poll. */
        if (!shouldRun(this)) {
            stopSelf();
            return START_NOT_STICKY;
        }

        registerScreenReceiver();
        screenOn = isScreenOn();
        lastFront = null;
        schedulePoll(POLL_INTERVAL_MS);

        /* START_STICKY asks the system to bring us back if it kills us for
           memory. It does not survive the OEM battery managers Claude.md 9.4
           names, which is why the app checks separately rather than trusting
           this. */
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        if (instance == this) instance = null;
        cancelPoll();
        unregisterScreenReceiver();
        super.onDestroy();
    }

    /* ── The notification ────────────────────────────────────────────── */

    /**
     * Calm, honest, and deliberately NOT ongoing.
     *
     * Claude.md 9.4: the original 2026-09-20 decision rejected a foreground
     * service because Android 8 made its notification undismissable. Android 13
     * made it dismissable by default and setOngoing(true) opts back in, so
     * calling it would reinstate the exact cost this section was decided on.
     * Do not add it.
     */
    private Notification buildNotification() {
        ensureChannel();

        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent tap = PendingIntent.getActivity(this, 0, open, flags);

        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            b = new Notification.Builder(this, CHANNEL_ID);
        } else {
            b = new Notification.Builder(this);
        }
        return b.setContentTitle(getString(R.string.nudge_watch_title))
                .setContentText(getString(R.string.nudge_watch_text))
                .setSmallIcon(R.drawable.ic_stat_notify)
                .setContentIntent(tap)
                .setOngoing(false)
                .setShowWhen(false)
                .build();
    }

    private void ensureChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm =
                (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null || nm.getNotificationChannel(CHANNEL_ID) != null) return;
        /* IMPORTANCE_LOW: no sound, no heads-up. This notification exists because
           Android requires one and because the user is owed the knowledge that
           the watch is on -- not to be noticed (Claude.md 16: calm, not
           alarming). */
        NotificationChannel ch = new NotificationChannel(CHANNEL_ID,
                getString(R.string.nudge_watch_channel), NotificationManager.IMPORTANCE_LOW);
        ch.setDescription(getString(R.string.nudge_watch_channel_desc));
        ch.setShowBadge(false);
        nm.createNotificationChannel(ch);
    }

    /* ── Screen state ───────────────────────────────────────────────── */

    /* With the screen off there is no foreground app, so polling can only burn
       battery confirming that. This is the single biggest thing keeping the poll
       honest against Claude.md 21. */
    private void registerScreenReceiver() {
        if (screenReceiver != null) return;
        screenReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                if (intent == null || intent.getAction() == null) return;
                if (Intent.ACTION_SCREEN_OFF.equals(intent.getAction())) {
                    screenOn = false;
                    cancelPoll();
                    /* The session is not over, but we stop being able to see it.
                       Forgetting the front app means the next look after unlock
                       is read as an open, which is what it is from the user's
                       side. */
                    lastFront = null;
                } else if (Intent.ACTION_SCREEN_ON.equals(intent.getAction())) {
                    screenOn = true;
                    schedulePoll(POLL_INTERVAL_MS);
                }
            }
        };
        IntentFilter f = new IntentFilter();
        f.addAction(Intent.ACTION_SCREEN_OFF);
        f.addAction(Intent.ACTION_SCREEN_ON);
        try {
            registerReceiver(screenReceiver, f);
        } catch (Exception e) {
            /* Without the receiver the poll simply keeps running; worse for
               battery, not broken. */
            Log.w(TAG, "screen receiver not registered", e);
            screenReceiver = null;
        }
    }

    private void unregisterScreenReceiver() {
        if (screenReceiver == null) return;
        try { unregisterReceiver(screenReceiver); } catch (Exception ignored) { }
        screenReceiver = null;
    }

    private boolean isScreenOn() {
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm == null) return true;
            return Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT_WATCH
                    ? pm.isInteractive() : pm.isScreenOn();
        } catch (Exception e) {
            return true;
        }
    }

    /* ── The poll ───────────────────────────────────────────────────── */

    private void cancelPoll() {
        if (pendingPoll != null) {
            handler.removeCallbacks(pendingPoll);
            pendingPoll = null;
        }
    }

    private void schedulePoll(long delayMs) {
        cancelPoll();
        if (!screenOn) return;
        pendingPoll = new Runnable() {
            @Override
            public void run() {
                pendingPoll = null;
                poll();
            }
        };
        handler.postDelayed(pendingPoll, delayMs);
    }

    /**
     * One look at what is in front, and the decision that follows from it.
     *
     * This carries both of the jobs the accessibility build split between an
     * event and a timer: noticing that a target app came to the front, and
     * re-testing the threshold while it stays there. Which of the two this is
     * comes from comparing against lastFront, and it matters, because only the
     * first should count as an open (NudgeGate.decide's fromTimer).
     */
    private void poll() {
        if (!shouldRun(this)) {
            /* Switched off, last app removed, or usage access revoked from under
               us. Claude.md 9.4 rule 3: go away rather than idle. */
            stopSelf();
            return;
        }

        String front = NudgeGate.currentForegroundPackage(this);

        /* Our own windows must never trigger anything -- the nudge screen itself
           is one of them, and without this the nudge would re-trigger off its own
           appearance. */
        if (front != null && getPackageName().equals(front)) {
            lastFront = front;
            schedulePoll(POLL_INTERVAL_MS);
            return;
        }

        /* Either nothing could be read, or someone the user never picked is in
           front. Both are dropped here, which is where Claude.md 1.4's guarantee
           now lives: the package name goes no further than this comparison. */
        if (front == null || !NudgeGate.isTarget(NudgeGate.prefs(this), front)) {
            lastFront = front;
            schedulePoll(POLL_INTERVAL_MS);
            return;
        }

        boolean sameSitting = front.equals(lastFront);
        lastFront = front;

        /* fromTimer=true says "this is not a fresh user action": it must not
           touch lastSeen and must not count as an open. A look that finds the
           same app we found last time is exactly that. */
        NudgeGate.Decision decision = NudgeGate.decide(this, front, sameSitting);
        if (decision.nudge) {
            launchNudge(front, FlowReadNudgePlugin.labelForPackage(this, front), decision);
        }

        /* Same interval whether or not anything fired. The gate owns every
           reason not to nudge -- cap, back-off, suppression, mode -- and it is
           cheap to ask; what must never happen again is this loop deciding it
           can stop looking. */
        schedulePoll(POLL_INTERVAL_MS);
    }

    private void launchNudge(String pkg, String label, NudgeGate.Decision decision) {
        try {
            /* Handed to JS, which reads it on cold start (no live WebView to
               receive an event), on the hot nudge event, and on every resume.
               Mirrors the fr_pending_pdf_open handoff.

               JSONObject, not string concatenation: a label containing a quote,
               a backslash or a newline would otherwise produce invalid JSON and
               the whole handoff would vanish into a JSON.parse catch. The key is
               "packageName" to match the vocabulary the plugin uses everywhere
               else — a mismatch here is invisible and stops the nudge dead. */
            JSONObject payload = new JSONObject();
            payload.put("packageName", pkg);
            payload.put("label", label);
            payload.put("minutes", decision.minutes);
            payload.put("opens", decision.opens);
            payload.put("everyOpen", decision.everyOpen);
            payload.put("inSession", decision.inSession);
            payload.put("at", System.currentTimeMillis());
            NudgeGate.prefs(this).edit()
                    .putString("fr_pending_nudge", payload.toString())
                    .apply();

            Intent intent = new Intent(this, MainActivity.class);
            intent.setAction(MainActivity.ACTION_NUDGE);
            intent.putExtra(MainActivity.EXTRA_NUDGE_PACKAGE, pkg);
            intent.putExtra(MainActivity.EXTRA_NUDGE_LABEL, label);
            /* SYSTEM_ALERT_WINDOW is what makes this background activity start
               legal from Android 10 onward — without that grant it is dropped.
               Still required after the detection swap (Claude.md 9.4 rule 2),
               and still not a payment-app trigger, because it only draws at this
               moment and never over a payment app. */
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK
                    | Intent.FLAG_ACTIVITY_SINGLE_TOP
                    | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
            startActivity(intent);
        } catch (Exception e) {
            Log.w(TAG, "could not show nudge", e);
        }
    }
}
