package com.egilchri.audiochart.watch;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * A route sent over from AudioChart as GPX (the web app's ⬇ Export writes a
 * <trk> of <trkpt>s; <rte>/<wpt> files work too). Keeps track of which
 * waypoint is next and words the "next waypoint" answer. Plain Java.
 */
final class Route {
    static final double ARRIVE_NM = 0.05;      // ~100 yards counts as there
    static final double SKIP_NM = 0.1;         // points this close together are passed as one
    static final double LOOKAHEAD_NM = 2;      // legs starting further along than this aren't considered yet
    static final int LEG_FIXES = 5;            // a later leg must be nearest this many fixes running (rides out GPS jumps)

    final String name;
    final double[] lat, lon;
    final String[] label;     // "off Owls Head", or the GPX point's own name
    int target = -1;          // index of the next waypoint; lat.length once finished
    double variationE = -15;  // magnetic variation, east positive; SailService sets it for the boat's position
    private int laterLeg = -1, laterLegFixes;

    private Route(String name, double[] lat, double[] lon, String[] label) {
        this.name = name; this.lat = lat; this.lon = lon; this.label = label;
    }

    int size() { return lat.length; }
    boolean finished() { return target >= lat.length; }

    private static final Pattern PT = Pattern.compile(
            "<(trkpt|rtept|wpt)\\b([^>]*?)(/>|>(.*?)</\\1>)", Pattern.DOTALL);
    private static final Pattern LAT = Pattern.compile("\\blat\\s*=\\s*\"([-0-9.]+)\"");
    private static final Pattern LON = Pattern.compile("\\blon\\s*=\\s*\"([-0-9.]+)\"");
    private static final Pattern NAME = Pattern.compile("<name>\\s*(.*?)\\s*</name>", Pattern.DOTALL);

    static Route parse(String xml) {
        // the route's name: the first <name> that isn't inside a point
        String head = xml;
        Matcher first = PT.matcher(xml);
        if (first.find()) head = xml.substring(0, first.start());
        Matcher nm = NAME.matcher(head);
        String name = nm.find() ? unescape(nm.group(1)) : "Route";

        // prefer track/route points; bare <wpt>s only if there are none
        List<double[]> pts = new ArrayList<>(); List<String> names = new ArrayList<>();
        for (String want : new String[]{"trkpt|rtept", "wpt"}) {
            Matcher m = PT.matcher(xml);
            while (m.find()) {
                if (!m.group(1).matches(want)) continue;
                Matcher la = LAT.matcher(m.group(2)), lo = LON.matcher(m.group(2));
                if (!la.find() || !lo.find()) continue;
                pts.add(new double[]{Double.parseDouble(la.group(1)), Double.parseDouble(lo.group(1))});
                Matcher n = m.group(4) == null ? null : NAME.matcher(m.group(4));
                names.add(n != null && n.find() ? unescape(n.group(1)) : null);
            }
            if (!pts.isEmpty()) break;
        }
        if (pts.isEmpty()) return null;
        double[] la = new double[pts.size()], lo = new double[pts.size()];
        for (int i = 0; i < la.length; i++) { la[i] = pts.get(i)[0]; lo[i] = pts.get(i)[1]; }
        return new Route(name, la, lo, names.toArray(new String[0]));
    }

    private static String unescape(String s) {
        return s.replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&apos;", "'").replace("&amp;", "&");
    }

    /** Points with no name of their own are named after the nearest charted place. */
    void nameWaypoints(ChartData c) {
        for (int i = 0; i < size(); i++) {
            if (label[i] != null && !label[i].isEmpty()) continue;
            double kx = 60 * Math.cos(Math.toRadians(lat[i]));
            int best = -1; double bd = 0.5;
            for (int p = 0; p < c.pLon.length; p++) {
                double d = Math.hypot((c.pLon[p] / 1e6 - lon[i]) * kx, (c.pLat[p] / 1e6 - lat[i]) * 60);
                if (d < bd) { bd = d; best = p; }
            }
            label[i] = best < 0 ? null : (bd < 0.05 ? "at " : "off ") + c.pName[best];
        }
    }

    // ---------------------------------------------------------------- following

    /** One fix in; returns an announcement (following started, waypoint reached or passed), or null. */
    String update(double la, double lo, double sogKn, double cogDeg) {
        if (finished()) return null;
        if (target < 0) {
            target = nearestLegEnd(la, lo);
            return "Following " + name + ". " + describe(la, lo, sogKn, cogDeg);
        }
        int from = target;
        double d = dist(la, lo, target);
        boolean reached = d <= ARRIVE_NM;
        // gone by it a little wide
        boolean passed = target > 0 && d < 0.25 && alongLeg(la, lo, target - 1, target) > 1;
        if (reached || passed) {
            target++;
            while (target < size() - 1 && dist(la, lo, target) < SKIP_NM) target++;
        } else {
            // gone by it well wide, or cut the corner: a later leg is now the nearest one
            // (same rule as the web app's _updateFollowProgress)
            int leg = nearestLegAhead(la, lo);
            laterLegFixes = leg == target ? 0 : leg == laterLeg ? laterLegFixes + 1 : 1;
            laterLeg = leg;
            if (laterLegFixes < LEG_FIXES) return null;
            target = leg;
        }
        laterLeg = -1; laterLegFixes = 0;
        if (finished()) return "Arriving, end of the route" + (destination().isEmpty() ? "" : ", " + destination()) + ".";
        String done = target - from > 1 && !reached
                ? "Waypoints " + (from + 1) + " to " + target + " passed"
                : "Waypoint " + (from + 1) + (reached ? " reached" : " passed");
        return done + ". Next, " + describe(la, lo, sogKn, cogDeg);
    }

    /** The "next waypoint" answer. */
    String next(double la, double lo, double sogKn, double cogDeg) {
        if (target < 0) target = nearestLegEnd(la, lo);
        if (finished()) return "End of the route" + (destination().isEmpty() ? "" : ", " + destination()) + ". No more waypoints.";
        return describe(la, lo, sogKn, cogDeg);
    }

    /** Short line for the screen: "WP 3/8 · 095°M · 1.4 nm". */
    String shortLine(double la, double lo) {
        if (target < 0 || finished()) return finished() ? "Route finished" : "";
        return String.format(Locale.US, "WP %d/%d · %s°M · %.1f nm", target + 1, size(),
                Words.course(magnetic(bearing(la, lo, target))), dist(la, lo, target));
    }

    private String describe(double la, double lo, double sogKn, double cogDeg) {
        int i = target;
        double d = dist(la, lo, i), brg = bearing(la, lo, i);
        StringBuilder s = new StringBuilder();
        if (i == size() - 1) s.append("Final waypoint").append(destination().isEmpty() ? "" : ", " + destination());
        else {
            s.append("Waypoint ").append(i + 1).append(" of ").append(size());
            if (label[i] != null) s.append(", ").append(label[i]);
        }
        s.append(". Bearing ").append(Words.course(magnetic(brg))).append(" magnetic, ").append(Words.distance(d)).append('.');
        if (sogKn >= Lookout.MIN_SOG_KN && !Double.isNaN(cogDeg)) {
            String side = Words.side(Words.relBearing(brg, cogDeg));
            s.append(' ').append(Character.toUpperCase(side.charAt(0))).append(side.substring(1));
            long min = Math.round(d / sogKn * 60);
            s.append(String.format(Locale.US, ", about %s at %.1f knots.", minutes(min), sogKn));
        }
        return s.toString();
    }

    /** "Rockland to Perry Creek" -> "Perry Creek"; else the last point's own name. */
    String destination() {
        int k = name.toLowerCase(Locale.US).lastIndexOf(" to ");
        if (k >= 0) return name.substring(k + 4).trim();
        String l = label[size() - 1];
        return l != null && !l.startsWith("off ") && !l.startsWith("at ") ? l : "";
    }

    private static String minutes(long m) {
        if (m < 1) return "less than a minute";
        if (m < 60) return m + (m == 1 ? " minute" : " minutes");
        long h = m / 60, r = m % 60;
        return h + (h == 1 ? " hour" : " hours") + (r == 0 ? "" : " " + r + (r == 1 ? " minute" : " minutes"));
    }

    double magnetic(double trueDeg) { return ((trueDeg - variationE) % 360 + 360) % 360; }

    // ---------------------------------------------------------------- geometry (flat, nm)

    private double dist(double la, double lo, int i) {
        double kx = 60 * Math.cos(Math.toRadians(la));
        return Math.hypot((lon[i] - lo) * kx, (lat[i] - la) * 60);
    }

    private double bearing(double la, double lo, int i) {
        double kx = 60 * Math.cos(Math.toRadians(la));
        return (Math.toDegrees(Math.atan2((lon[i] - lo) * kx, (lat[i] - la) * 60)) + 360) % 360;
    }

    /** Position along leg a->b: 0 at a, 1 at b. */
    private double alongLeg(double la, double lo, int a, int b) {
        double kx = 60 * Math.cos(Math.toRadians(la));
        double bx = (lon[b] - lon[a]) * kx, by = (lat[b] - lat[a]) * 60;
        double px = (lo - lon[a]) * kx, py = (la - lat[a]) * 60;
        double len2 = bx * bx + by * by;
        return len2 < 1e-12 ? 1 : (px * bx + py * by) / len2;
    }

    /** Distance from the leg ending at waypoint j, clamped to the leg's ends. */
    private double legDist(double la, double lo, int j) {
        if (j == 0) return dist(la, lo, 0);
        double kx = 60 * Math.cos(Math.toRadians(la));
        double t = Math.max(0, Math.min(1, alongLeg(la, lo, j - 1, j)));
        double x = lon[j - 1] + (lon[j] - lon[j - 1]) * t, y = lat[j - 1] + (lat[j] - lat[j - 1]) * t;
        return Math.hypot((x - lo) * kx, (y - la) * 60);
    }

    /**
     * The nearest leg among the current one and those starting within LOOKAHEAD_NM of route after it.
     * Near-ties keep the earlier leg, so out-and-back legs over the same water are taken in order.
     */
    private int nearestLegAhead(double la, double lo) {
        int best = target; double bd = legDist(la, lo, target), ahead = 0;
        for (int j = target + 1; j < size() && ahead <= LOOKAHEAD_NM; j++) {
            double d = legDist(la, lo, j);
            if (d < bd - 0.01) { best = j; bd = d; }
            ahead += dist(lat[j - 1], lon[j - 1], j);
        }
        return best;
    }

    /** Where to start: the end of the leg we're nearest to. */
    private int nearestLegEnd(double la, double lo) {
        if (size() == 1) return 0;
        int best = 1; double bd = Double.MAX_VALUE;
        for (int j = 1; j < size(); j++) {
            double d = legDist(la, lo, j);
            if (d < bd - 0.01) { bd = d; best = j; }
        }
        // standing on the very first point: head for the one after it
        if (best == 1 && dist(la, lo, 0) > ARRIVE_NM && alongLeg(la, lo, 0, 1) <= 0) return 0;
        return best;
    }
}
