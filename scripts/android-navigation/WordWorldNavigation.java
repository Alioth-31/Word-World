package com.yct.wordworld;

import androidx.activity.BackEventCompat;
import androidx.activity.OnBackPressedCallback;
import androidx.annotation.NonNull;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "WordWorldNavigation")
public class WordWorldNavigation extends Plugin {
    private final OnBackPressedCallback back = new OnBackPressedCallback(false) {
        @Override
        public void handleOnBackStarted(@NonNull BackEventCompat event) {
            emit("start", event);
        }

        @Override
        public void handleOnBackProgressed(@NonNull BackEventCompat event) {
            emit("progress", event);
        }

        @Override
        public void handleOnBackCancelled() {
            emit("cancel", null);
        }

        @Override
        public void handleOnBackPressed() {
            emit("commit", null);
        }
    };

    private void emit(String phase, BackEventCompat event) {
        JSObject message = new JSObject();
        message.put("phase", phase);
        if (event != null) {
            message.put("progress", event.getProgress());
            message.put("right", event.getSwipeEdge() == BackEventCompat.EDGE_RIGHT);
        }
        notifyListeners("backGesture", message);
    }

    private boolean attached;

    @PluginMethod
    public void setActive(PluginCall call) {
        boolean active = call.getBoolean("active", false);
        getActivity().runOnUiThread(() -> {
            if (!attached) {
                getActivity().getOnBackPressedDispatcher().addCallback(getActivity(), back);
                attached = true;
            }
            // At the root let Android handle the system animation and task lifecycle.
            back.setEnabled(active);
            call.resolve();
        });
    }
}
