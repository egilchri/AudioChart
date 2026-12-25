package com.egilchri.audiochart.watch;

/** When the next timed "next waypoint" callout is due. Plain Java; times are milliseconds on any steady clock. */
final class Callouts {
    /** The choices the watch's button steps through, in minutes; 0 = off. */
    static final int[] CHOICES = {1, 2, 5, 10, 15, 0};
    static final int DEFAULT_MIN = 5;

    int everyMin = DEFAULT_MIN;
    private long dueAt = Long.MAX_VALUE;

    /** Next waypoint was just spoken, for whatever reason: start the wait again. */
    void spoken(long now) { dueAt = everyMin == 0 ? Long.MAX_VALUE : now + everyMin * 60_000L; }

    /** The last callout was cut off: say it again shortly, whatever the interval. */
    void repeatSoon(long now) { dueAt = now + 8_000; }

    boolean due(long now) { return now >= dueAt; }

    int nextChoice() {
        for (int i = 0; i < CHOICES.length; i++) if (CHOICES[i] == everyMin) return CHOICES[(i + 1) % CHOICES.length];
        return DEFAULT_MIN;
    }

    String label() { return everyMin == 0 ? "Callouts off" : "Callouts: " + everyMin + " min"; }

    String spokenSetting() {
        return everyMin == 0 ? "Timed callouts off." : "Callouts every " + (everyMin == 1 ? "minute." : everyMin + " minutes.");
    }
}
