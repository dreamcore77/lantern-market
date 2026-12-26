package market;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.junit.jupiter.api.io.TempDir;
import java.nio.file.*;
import static org.junit.jupiter.api.Assertions.*;

class MySqlTest {
    @Test @EnabledIfSystemProperty(named="mysql.test",matches="true")
    void roundTripWithoutBackup(@TempDir Path home) throws Exception {
        assertNull(System.getenv("LANTERN_JDBC_URL"),"This test requires an isolated MySQL instance");
        try(SaveStore store=new SaveStore(home)){
            Game g=store.load();
            assertEquals("MySQL connected",store.status,()->log(home));
            g.hp=40;g.profile.pages[1]=true;g.goods[7]=1;
            g.select(7);
            g.enter(g.marks.stream().filter(m->m.kind().equals("stall")).findFirst().orElseThrow());
            g.room.x=44;
            store.save(g);
        }
        Files.delete(home.resolve("journey.json"));
        try(SaveStore store=new SaveStore(home)){
            Game g=store.load();
            assertEquals("MySQL connected",store.status,()->log(home));
            assertEquals(40,g.hp);
            assertTrue(g.profile.pages[1]);
            assertEquals(1,g.goods[7]);
            assertEquals(7,g.selected());
            assertTrue(g.room.stall());
            assertEquals(44,g.room.x);
            g.tick(.02,1,0,false,false);
            assertTrue(g.room.x>44);
        }
    }
    private String log(Path home){
        try{return Files.readString(home.resolve("mysql.log"));}
        catch(Exception ex){return ex.toString();}
    }
}
