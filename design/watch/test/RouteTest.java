package com.egilchri.audiochart.watch;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Sails routes in a plain JVM and checks what gets said. Run with design/watch/test/run.sh. */
public class RouteTest {
    static int failed;
    static void check(String what, boolean ok, Object got) {
        System.out.println((ok ? "ok    " : "FAIL  ") + what + (ok ? "" : "  -> " + got));
        if (!ok) failed++;
    }

    static final double LAT0 = 44.1, LON0 = -69.0, KX = 60 * Math.cos(Math.toRadians(LAT0));

    /** Route from x,y pairs in nautical miles. */
    static Route route(double... xy) {
        StringBuilder s = new StringBuilder("<gpx><trk><name>Here to There</name><trkseg>");
        for (int i = 0; i < xy.length; i += 2) s.append(String.format(Locale.US,
                "<trkpt lat=\"%.7f\" lon=\"%.7f\"></trkpt>", LAT0 + xy[i + 1] / 60, LON0 + xy[i] / KX));
        return Route.parse(s + "</trkseg></trk></gpx>");
    }

    /** Sail straight lines between x,y pairs at about 6 knots, one fix every 5 s. */
    static List<String> sail(Route r, double... xy) {
        List<String> said = new ArrayList<>();
        for (int i = 0; i + 3 < xy.length; i += 2) {
            double dx = xy[i + 2] - xy[i], dy = xy[i + 3] - xy[i + 1], len = Math.hypot(dx, dy);
            double cog = (Math.toDegrees(Math.atan2(dx, dy)) + 360) % 360;
            for (double t = 0; t <= len; t += 0.00833) fix(r, xy[i] + dx * t / len, xy[i + 1] + dy * t / len, cog, said);
        }
        return said;
    }
    static void fix(Route r, double x, double y, double cog, List<String> said) {
        String s = r.update(LAT0 + y / 60, LON0 + x / KX, 6, cog);
        if (s != null) said.add(s);
    }
    static boolean starts(List<String> said, String... want) {
        if (said.size() != want.length) return false;
        for (int i = 0; i < want.length; i++) if (!said.get(i).startsWith(want[i])) return false;
        return true;
    }

    public static void main(String[] a) {
        double[] L = {0, 0, 2, 0, 2, 2, 4, 2};      // east, north, east
        List<String> s = sail(route(L), L);
        check("on the line: each waypoint, then the end", starts(s, "Following Here to There. Waypoint 2 of 4. Bearing 105 magnetic, 2.0",
                "Waypoint 2 reached. Next, Waypoint 3", "Waypoint 3 reached. Next, Final waypoint, There", "Arriving"), s);

        s = sail(route(0, 0, 2, 0, 4, 0), 0.2, 0.4, 4, 0.4);
        check("0.4 nm wide of a waypoint: moves on", starts(s, "Following", "Waypoint 2 passed. Next, Final"), s);

        s = sail(route(L), 0, 0, 1, 0, 2, 1, 2, 2, 4, 2);
        check("corner cut half a mile inside: moves on", starts(s, "Following", "Waypoint 2 passed", "Waypoint 3 reached", "Arriving"), s);

        double[] back = {0, 0, 2, 0, 2, 1.5, 2, 0, 0, 0};   // into a harbor and out over the same water
        s = sail(route(back), back);
        check("out and back over the same water: in order", starts(s, "Following Here to There. Waypoint 2", "Waypoint 2 reached. Next, Waypoint 3",
                "Waypoint 3 reached. Next, Waypoint 4", "Waypoint 4 reached. Next, Final", "Arriving"), s);

        Route r = route(L); s = new ArrayList<>();
        fix(r, 0.2, 0, 90, s); fix(r, 0.21, 0, 90, s);
        for (int i = 0; i < 3; i++) fix(r, 2, 1.2, 90, s);
        fix(r, 0.22, 0, 90, s);
        check("three-fix GPS jump: ignored", s.size() == 1 && r.target == 1, s);

        s = sail(route(L), 2, 1, 2, 2, 4, 2);
        check("started mid-route: picks the leg we're on", starts(s, "Following Here to There. Waypoint 3", "Waypoint 3 reached", "Arriving"), s);

        s = sail(route(0, 0, 3, 0, 6, 0), 0, 0, 1, 0.3, 2, -0.3, 3, 0.0, 6, 0);
        check("tacking along the leg: nothing extra", starts(s, "Following", "Waypoint 2 reached", "Arriving"), s);

        r = route(L); r.variationE = 13;            // e.g. San Francisco Bay
        s = new ArrayList<>(); fix(r, 0.1, 0, 90, s);
        check("east variation is subtracted", s.get(0).contains("Bearing 077 magnetic"), s);

        String w = Words.forSpeech("Bearing 095 magnetic, 1.4 nautical miles. Course 180 true. Rock 200 yards.");
        check("bearings read digit by digit", w.equals("Bearing zero nine five magnetic, 1.4 nautical miles. Course one eight zero true. Rock 200 yards."), w);

        Callouts c = new Callouts();
        check("no callout before a route is followed", !c.due(1L << 40), "");
        c.spoken(1000);
        check("due after 5 minutes, not before", !c.due(300_999) && c.due(301_000), "");
        c.repeatSoon(301_000);
        check("cut-off callout repeats after 8 s", !c.due(308_999) && c.due(309_000), "");
        StringBuilder seq = new StringBuilder();
        for (int i = 0; i < 6; i++) { c.everyMin = c.nextChoice(); seq.append(c.everyMin).append(' '); }
        check("interval button cycles", seq.toString().equals("10 15 0 1 2 5 "), seq);
        c.everyMin = 0; c.spoken(0);
        check("off means off", !c.due(1L << 40), "");

        System.out.println(failed == 0 ? "ALL PASSED" : failed + " FAILED");
        System.exit(failed == 0 ? 0 : 1);
    }
}
