package market;

import javafx.scene.input.KeyCode;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static market.Interface.Screen;

class JourneyTest {
    @Test void journeyShortcutRespectsScreenAndBook() {
        Interface ui = new Interface(null, () -> {}, () -> {});
        ui.g = new Game(new Game.Profile(), 0);
        ui.go(Screen.PLAY);
        ui.keys.add(KeyCode.W);
        ui.key(KeyCode.M);
        assertEquals(Screen.JOURNEY, ui.screen);
        assertTrue(ui.keys.isEmpty());
        ui.key(KeyCode.ESCAPE);
        assertEquals(Screen.PAUSE, ui.screen);
        ui.key(KeyCode.M);
        assertEquals(Screen.PAUSE, ui.screen);
        ui.key(KeyCode.P);
        ui.g.enter(ui.g.marks.stream().filter(m -> m.kind().equals("stall")).findFirst().orElseThrow());
        ui.g.room.reading = true;
        ui.key(KeyCode.M);
        assertTrue(ui.reading());
    }
}
