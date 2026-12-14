package com.flowread.app;

import android.app.Activity;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.review.ReviewInfo;
import com.google.android.play.core.review.ReviewManager;
import com.google.android.play.core.review.ReviewManagerFactory;
import com.google.android.gms.tasks.OnCompleteListener;
import com.google.android.gms.tasks.Task;

/**
 * The in-app review ask (Claude.md section 28.7).
 *
 * Play's own dialog, shown in place. Three properties of the API that the
 * caller must not be allowed to forget, because they are easy to design
 * against and impossible to detect:
 *
 *  1. It tells you nothing. No rating comes back, no "the user reviewed",
 *     not even "the dialog appeared". A resolve here means the request was
 *     made, never that anything was shown.
 *  2. Play throttles it on its own invisible quota, so a correct call can do
 *     nothing at all, repeatedly. That is why the app keeps its own
 *     bookkeeping rather than trusting this to rate-limit itself.
 *  3. On a sideloaded or debug build it does nothing, which is correct and
 *     must never be reported as a failure.
 *
 * So: fire-and-forget, never blocking, and nothing in the UI may claim the
 * dialog was shown.
 */
@CapacitorPlugin(name = "FlowReadReview")
public class FlowReadReviewPlugin extends Plugin {

    @PluginMethod
    public void requestReview(final PluginCall call) {
        final Activity activity = getActivity();
        if (activity == null) {
            call.resolve(result(false, "no-activity"));
            return;
        }
        try {
            final ReviewManager manager = ReviewManagerFactory.create(activity);
            Task<ReviewInfo> request = manager.requestReviewFlow();
            request.addOnCompleteListener(new OnCompleteListener<ReviewInfo>() {
                @Override
                public void onComplete(Task<ReviewInfo> task) {
                    if (!task.isSuccessful()) {
                        /* Not an error worth a word to the user: an unavailable
                           flow is indistinguishable from a throttled one. */
                        call.resolve(result(false, "unavailable"));
                        return;
                    }
                    try {
                        manager.launchReviewFlow(activity, task.getResult())
                                .addOnCompleteListener(new OnCompleteListener<Void>() {
                                    @Override
                                    public void onComplete(Task<Void> ignored) {
                                        /* Completes whether or not anything was
                                           shown, and carries no rating. */
                                        call.resolve(result(true, "requested"));
                                    }
                                });
                    } catch (Exception e) {
                        call.resolve(result(false, "launch-failed"));
                    }
                }
            });
        } catch (Throwable t) {
            /* Play services missing entirely, for example. */
            call.resolve(result(false, "unsupported"));
        }
    }

    private JSObject result(boolean requested, String reason) {
        JSObject o = new JSObject();
        o.put("requested", requested);
        o.put("reason", reason);
        return o;
    }
}
