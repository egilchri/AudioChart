package com.egilchri.audiochart.watch;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioDeviceCallback;
import android.media.AudioDeviceInfo;
import android.media.AudioFocusRequest;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioTrack;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Log;

import java.util.ArrayDeque;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Everything the watch says out loud, and where it comes out.
 *
 * With earbuds connected, ordinary speech plays as navigation guidance:
 * earbuds only, with any music turned down while it talks. Urgent warnings
 * always play as an alarm, which Android sends to the watch's own speaker as
 * well as the earbuds. With no earbuds everything plays as an alarm, so it's
 * heard on the watch speaker even when the media volume is down.
 */
final class Voice {
    interface Events {
        /** Earbuds connected or went away (not called for ones already there at the start). */
        void onEarbuds(boolean connected);
        /** An ordinary utterance was stopped before it finished. */
        void onCutOff(String text);
    }

    /** Bluetooth takes a moment to wake up and would swallow the first word. */
    private static final int WAKE_MS = 700;

    private static final class Item {
        final String text; final boolean urgent;
        Item(String text, boolean urgent) { this.text = text; this.urgent = urgent; }
    }

    private static final AudioAttributes ALARM = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
    private static final AudioAttributes GUIDANCE = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();

    private final Handler main = new Handler(Looper.getMainLooper());
    private final AudioManager audio;
    private final Events events;
    private final TextToSpeech tts;
    private final AudioFocusRequest focus;
    private final ArrayDeque<Item> waiting = new ArrayDeque<>();        // said before the voice was ready
    private final Map<String, Item> speaking = new LinkedHashMap<>();   // handed to the voice, not finished
    private boolean ready, haveFocus, closed;
    private boolean earbuds;
    private int nextId = 1;
    private AudioTrack wakeTrack;

    Voice(Context ctx, Events events) {
        this.events = events;
        audio = ctx.getSystemService(AudioManager.class);
        focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                .setAudioAttributes(GUIDANCE).build();
        earbuds = findEarbuds();
        Log.i(SailService.TAG, "voice: earbuds " + (earbuds ? "connected" : "not connected"));
        audio.registerAudioDeviceCallback(devices, main);
        tts = new TextToSpeech(ctx, status -> main.post(() -> onReady(status)));
    }

    private void onReady(int status) {
        if (closed) return;
        if (status != TextToSpeech.SUCCESS) { Log.e(SailService.TAG, "TTS init failed: " + status); return; }
        tts.setLanguage(Locale.US);
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { }
            @Override public void onDone(String id) { main.post(() -> finished(id, false)); }
            // not a cut-off: repeating at once into a broken voice would only buzz the wrist over and over
            @Override public void onError(String id) { Log.w(SailService.TAG, "voice error on " + id); main.post(() -> finished(id, false)); }
            @Override public void onStop(String id, boolean interrupted) { main.post(() -> finished(id, true)); }
        });
        ready = true;
        while (!waiting.isEmpty()) speak(waiting.poll());
    }

    boolean earbuds() { return earbuds; }

    void say(String text, boolean urgent) {
        Item it = new Item(text, urgent);
        if (ready) speak(it); else waiting.add(it);
    }

    private void speak(Item it) {
        int mode = TextToSpeech.QUEUE_ADD;
        if (it.urgent) {
            // don't make a warning wait behind a waypoint callout; other warnings do keep their turn
            boolean warningQueued = false;
            for (Item s : speaking.values()) warningQueued |= s.urgent;
            if (!warningQueued) mode = TextToSpeech.QUEUE_FLUSH;
        } else if (earbuds && speaking.isEmpty()) {
            wakeEarbuds();
            tts.playSilentUtterance(WAKE_MS, TextToSpeech.QUEUE_ADD, null);
        }
        if (!haveFocus) haveFocus = audio.requestAudioFocus(focus) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
        String id = "u" + nextId++;
        speaking.put(id, it);
        boolean guidance = earbuds && !it.urgent;
        tts.setAudioAttributes(guidance ? GUIDANCE : ALARM);
        Log.i(SailService.TAG, "voice " + id + " as " + (guidance ? "guidance (earbuds)" : "alarm"));
        if (tts.speak(Words.forSpeech(it.text), mode, null, id) != TextToSpeech.SUCCESS) finished(id, false);
    }

    private void finished(String id, boolean cutOff) {
        Item it = speaking.remove(id);
        if (it == null || closed) return;
        if (speaking.isEmpty() && haveFocus) { audio.abandonAudioFocusRequest(focus); haveFocus = false; }
        if (cutOff && !it.urgent) events.onCutOff(it.text);
    }

    /** Play real silence: TTS's own "silent utterance" only waits, it doesn't start the Bluetooth stream. */
    private void wakeEarbuds() {
        try {
            if (wakeTrack == null) {
                int rate = 16000, bytes = rate * WAKE_MS / 1000 * 2;
                wakeTrack = new AudioTrack.Builder()
                        .setAudioAttributes(GUIDANCE)
                        .setAudioFormat(new AudioFormat.Builder().setSampleRate(rate)
                                .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                                .setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
                        .setBufferSizeInBytes(bytes)
                        .setTransferMode(AudioTrack.MODE_STATIC).build();
                wakeTrack.write(new byte[bytes], 0, bytes);
            } else {
                wakeTrack.stop();
                wakeTrack.reloadStaticData();
            }
            wakeTrack.play();
        } catch (RuntimeException e) {
            Log.w(SailService.TAG, "couldn't wake the earbuds first", e);   // the callout still plays
        }
    }

    // ------------------------------------------------------------ earbuds coming and going

    private final AudioDeviceCallback devices = new AudioDeviceCallback() {
        @Override public void onAudioDevicesAdded(AudioDeviceInfo[] added) { refresh(); }
        @Override public void onAudioDevicesRemoved(AudioDeviceInfo[] removed) { refresh(); }
    };

    private void refresh() {
        boolean now = findEarbuds();
        if (now == earbuds || closed) return;
        earbuds = now;
        Log.i(SailService.TAG, "voice: earbuds " + (now ? "connected" : "disconnected"));
        events.onEarbuds(now);
    }

    private boolean findEarbuds() {
        for (AudioDeviceInfo d : audio.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) {
            switch (d.getType()) {
                case AudioDeviceInfo.TYPE_BLUETOOTH_A2DP:
                case AudioDeviceInfo.TYPE_BLE_HEADSET:
                case AudioDeviceInfo.TYPE_BLE_SPEAKER:
                case AudioDeviceInfo.TYPE_HEARING_AID:
                case AudioDeviceInfo.TYPE_WIRED_HEADSET:
                case AudioDeviceInfo.TYPE_WIRED_HEADPHONES:
                case AudioDeviceInfo.TYPE_USB_HEADSET:
                    return true;
                default:
            }
        }
        return false;
    }

    void close() {
        closed = true;
        audio.unregisterAudioDeviceCallback(devices);
        tts.stop(); tts.shutdown();
        if (haveFocus) audio.abandonAudioFocusRequest(focus);
        if (wakeTrack != null) wakeTrack.release();
    }
}
