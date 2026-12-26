package market;

import java.util.concurrent.FutureTask;
import java.util.concurrent.TimeUnit;
import javafx.application.Platform;
import javafx.scene.canvas.Canvas;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/** Recreate the prepared evening-six view used for Figure 4-6. */
class LanternCaptureTest {
    @Test void attemptWithoutCharm() throws Exception {
        Platform.startup(() -> {});
        FutureTask<Void> task = new FutureTask<>(() -> {
            Illustrations.c = new Canvas(1280,720);
            Illustrations.ui = new Interface(Illustrations.c.getGraphicsContext2D(), () -> {}, () -> {});
            Illustrations.ui.status = "";
            Game g = Illustrations.fresh(5);
            // Keep the framing repeatable without random items blocking the interaction.
            g.marks.removeIf(m -> m.kind().equals("item") || m.kind().equals("page"));
            g.marks.add(new Village.Mark("item", Game.ITEMS[0], 465, 396, 0));
            var lamp = Illustrations.find(g, "lamp");
            g.x = 319; g.y = 299; g.time = 1; g.first = false;
            g.yaw = -.33; g.tilt = .32;
            assertTrue(g.map().clear(g.x, g.y, 12));
            assertSame(lamp, g.nearest());
            assertEquals(0, g.goods[5]);
            g.interact();
            assertFalse(g.used(lamp));
            assertEquals("Make a charm at the stall first.", g.notice);
            Illustrations.snap(g, "noCharm");
            return null;
        });
        Platform.runLater(task);
        try { task.get(60,TimeUnit.SECONDS); } finally { Platform.exit(); }
    }
}
