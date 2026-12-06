package com.yct.wordworld;

import android.media.AudioAttributes;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Locale;
import java.util.Set;

@CapacitorPlugin(name = "WordWorldSpeech")
public class WordWorldSpeech extends Plugin {
    private final Handler main = new Handler(Looper.getMainLooper());
    private final Runnable initializationTimeout = this::engineFailed;
    private TextToSpeech engine;
    private boolean ready;
    private int initialization;
    private int utterances;
    private Playback active;
    private Runnable playbackTimeout;

    private record Playback(PluginCall call, String text, float rate, String id) {}

    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text", "").trim();
        float rate = call.getFloat("rate", 1f);
        if (text.isEmpty() || text.length() > TextToSpeech.getMaxSpeechInputLength()
                || !Float.isFinite(rate) || rate < 0.5f || rate > 2f) {
            call.reject("Invalid speech request", "input");
            return;
        }
        main.post(() -> {
            cancelPlayback();
            active = new Playback(call, text, rate, Integer.toString(++utterances));
            if (ready) startPlayback();
            else if (engine == null) initialize();
        });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        main.post(() -> {
            cancelPlayback();
            call.resolve();
        });
    }

    private void initialize() {
        int attempt = ++initialization;
        main.postDelayed(initializationTimeout, 8000);
        try {
            engine = new TextToSpeech(getContext().getApplicationContext(), status ->
                    main.post(() -> onInitialized(attempt, status)));
        } catch (RuntimeException unavailable) {
            engineFailed();
        }
    }

    private void onInitialized(int attempt, int status) {
        if (attempt != initialization) return;
        main.removeCallbacks(initializationTimeout);
        if (status != TextToSpeech.SUCCESS || engine == null) {
            engineFailed();
            return;
        }
        engine.setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
        int listenerStatus = engine.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) {}
            @Override public void onDone(String id) { main.post(() -> complete(id, null)); }
            @Override public void onStop(String id, boolean interrupted) { onDone(id); }
            @Override public void onError(String id) { onError(id, TextToSpeech.ERROR); }
            @Override public void onError(String id, int code) {
                main.post(() -> complete(id, code == TextToSpeech.ERROR_NOT_INSTALLED_YET ? "voice" : "synthesis"));
            }
        });
        if (listenerStatus != TextToSpeech.SUCCESS) {
            engineFailed();
            return;
        }
        ready = true;
        startPlayback();
    }

    private boolean selectEnglishVoice() {
        Voice preferred = null;
        Set<Voice> voices = engine.getVoices();
        if (voices != null) {
            for (Voice voice : voices) {
                if (!"en".equals(voice.getLocale().getLanguage()) || voice.isNetworkConnectionRequired()
                        || (voice.getFeatures() != null && voice.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))) continue;
                if (preferred == null || Locale.US.equals(voice.getLocale())) preferred = voice;
                if (Locale.US.equals(voice.getLocale())) break;
            }
        }
        if (preferred != null && engine.setVoice(preferred) == TextToSpeech.SUCCESS) return true;
        return engine.setLanguage(Locale.US) >= TextToSpeech.LANG_AVAILABLE
                || engine.setLanguage(Locale.ENGLISH) >= TextToSpeech.LANG_AVAILABLE;
    }

    private void startPlayback() {
        Playback request = active;
        if (request == null) return;
        try {
            if (!selectEnglishVoice()) {
                complete(request.id(), "voice");
                return;
            }
            if (engine.setSpeechRate(request.rate()) != TextToSpeech.SUCCESS
                    || engine.speak(request.text(), TextToSpeech.QUEUE_FLUSH, null, request.id()) != TextToSpeech.SUCCESS) {
                complete(request.id(), "synthesis");
                return;
            }
        } catch (RuntimeException unavailable) {
            complete(request.id(), "synthesis");
            return;
        }
        playbackTimeout = () -> {
            complete(request.id(), "synthesis");
            engine.stop();
        };
        main.postDelayed(playbackTimeout, Math.min(120000, 15000 + 300L * request.text().length()));
    }

    private void engineFailed() {
        if (active != null) complete(active.id(), "engine");
        shutDownEngine();
    }

    private void complete(String id, String error) {
        if (active == null || !active.id().equals(id)) return;
        PluginCall call = active.call();
        active = null;
        if (playbackTimeout != null) main.removeCallbacks(playbackTimeout);
        playbackTimeout = null;
        if (error == null) call.resolve();
        else call.reject("Speech playback unavailable", error);
    }

    private void cancelPlayback() {
        if (active == null) return;
        complete(active.id(), null);
        if (ready) engine.stop();
    }

    private void shutDownEngine() {
        ++initialization;
        main.removeCallbacks(initializationTimeout);
        if (engine != null) engine.shutdown();
        engine = null;
        ready = false;
    }

    @Override protected void handleOnPause() { main.post(this::cancelPlayback); }

    @Override protected void handleOnDestroy() {
        main.post(() -> {
            cancelPlayback();
            shutDownEngine();
        });
    }
}
