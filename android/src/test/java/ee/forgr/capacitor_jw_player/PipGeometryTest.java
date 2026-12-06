package ee.forgr.capacitor_jw_player;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

public class PipGeometryTest {

    @Test
    public void supportedAspectRatios() {
        assertTrue(PipGeometry.isSupportedAspectRatio(1920, 1080));
        assertTrue(PipGeometry.isSupportedAspectRatio(1080, 1920));
        assertTrue(PipGeometry.isSupportedAspectRatio(1, 1));
        assertFalse(PipGeometry.isSupportedAspectRatio(2400, 1000));
        assertFalse(PipGeometry.isSupportedAspectRatio(1000, 2400));
        assertFalse(PipGeometry.isSupportedAspectRatio(0, 1080));
        assertFalse(PipGeometry.isSupportedAspectRatio(1920, 0));
    }

    @Test
    public void letterboxesVideoOnPortraitCoverScreen() {
        // Pixel 9 Pro Fold cover screen, 16:9 video: full width, vertically centered.
        assertArrayEquals(new int[] { 0, 908, 1080, 1516 }, PipGeometry.fitCentered(0, 0, 1080, 2424, 1920, 1080));
    }

    @Test
    public void followsTheNewBoundsAfterUnfolding() {
        // Same video on the near-square inner screen: still full width, but a different rect.
        assertArrayEquals(new int[] { 0, 492, 2076, 1660 }, PipGeometry.fitCentered(0, 0, 2076, 2152, 1920, 1080));
    }

    @Test
    public void pillarboxesVideoOnWideBounds() {
        // Landscape bounds wider than 16:9: full height, horizontally centered.
        assertArrayEquals(new int[] { 172, 0, 2092, 1080 }, PipGeometry.fitCentered(0, 0, 2264, 1080, 1920, 1080));
    }

    @Test
    public void honoursBoundsOffset() {
        assertArrayEquals(new int[] { 10, 20, 110, 120 }, PipGeometry.fitCentered(10, 20, 110, 120, 500, 500));
    }

    @Test
    public void rejectsEmptySizes() {
        assertNull(PipGeometry.fitCentered(0, 0, 0, 100, 16, 9));
        assertNull(PipGeometry.fitCentered(0, 0, 100, 100, 0, 9));
    }
}
