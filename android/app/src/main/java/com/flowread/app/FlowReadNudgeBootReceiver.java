package com.flowread.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Brings the nudge watch back after a reboot or an app update.
 *
 * Claude.md 9.4 names the OEM battery managers -- Xiaomi, Realme, Oppo, Vivo,
 * Samsung -- as an expected failure state rather than an edge case, and a
 * reboot stops a foreground service on every device regardless. Without this
 * the user's nudges would simply stop one morning with nothing on screen
 * saying so, which is the silent failure Claude.md 1.5 forbids.
 *
 * This is a mitigation and not a fix: an OEM that kills the service while the
 * phone is running will still kill it, and some refuse to deliver
 * BOOT_COMPLETED to apps the user has not exempted. That is why the app checks
 * whether the service is actually running rather than trusting this to have
 * worked.
 *
 * MY_PACKAGE_REPLACED matters as much as BOOT_COMPLETED here: an app update
 * stops the service, and 1.5.9's users are updating into a build whose
 * detection backend changed entirely.
 */
public class FlowReadNudgeBootReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null || intent == null) return;
        String action = intent.getAction();
        if (!Intent.ACTION_BOOT_COMPLETED.equals(action)
                && !Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) {
            return;
        }
        /* sync() is the single place that decides whether there is work to do,
           so a reboot cannot start a service for a user who has switched the
           feature off or has no app selected (Claude.md 9.4 rule 3). */
        FlowReadNudgeService.sync(context);
    }
}
