package ee.forgr.capacitor_jw_player;

/**
 * Pure geometry helpers for Picture-in-Picture. Kept free of Android framework types so they can be
 * unit tested on the JVM.
 */
final class PipGeometry {

    /** Android rejects PiP aspect ratios outside 1:2.39 .. 2.39:1; stay slightly inside that range. */
    static final float MAX_ASPECT_RATIO = 2.38f;

    private PipGeometry() {}

    /** Whether a {@code width x height} video can be used as a PiP aspect ratio. */
    static boolean isSupportedAspectRatio(int width, int height) {
        if (width <= 0 || height <= 0) {
            return false;
        }
        float ratio = (float) width / height;
        return ratio <= MAX_ASPECT_RATIO && ratio >= 1f / MAX_ASPECT_RATIO;
    }

    /**
     * Returns the rectangle {@code {left, top, right, bottom}} that a {@code videoWidth x videoHeight}
     * video occupies when it is letterboxed (fit, centered) inside the given player bounds.
     * Used as the PiP source rect hint. It must be recomputed whenever the player bounds change
     * (fold/unfold, rotation, window resize), so callers pass the current bounds every time.
     * Returns {@code null} when any size is not positive.
     */
    static int[] fitCentered(int left, int top, int right, int bottom, int videoWidth, int videoHeight) {
        int boundsWidth = right - left;
        int boundsHeight = bottom - top;
        if (boundsWidth <= 0 || boundsHeight <= 0 || videoWidth <= 0 || videoHeight <= 0) {
            return null;
        }
        // Compare boundsWidth / boundsHeight with videoWidth / videoHeight without floating point.
        long lhs = (long) boundsWidth * videoHeight;
        long rhs = (long) videoWidth * boundsHeight;
        int width;
        int height;
        if (lhs > rhs) {
            // Bounds are wider than the video: full height, pillarboxed.
            height = boundsHeight;
            width = (int) Math.round(((double) boundsHeight * videoWidth) / videoHeight);
        } else {
            // Bounds are taller (or equal): full width, letterboxed.
            width = boundsWidth;
            height = (int) Math.round(((double) boundsWidth * videoHeight) / videoWidth);
        }
        int offsetX = left + (boundsWidth - width) / 2;
        int offsetY = top + (boundsHeight - height) / 2;
        return new int[] { offsetX, offsetY, offsetX + width, offsetY + height };
    }
}
