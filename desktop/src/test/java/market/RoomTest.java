package market;

import com.google.gson.Gson;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class RoomTest {
    private Game enter(int id){
        Game.Profile p=new Game.Profile();p.unlocked=2;
        Game g=new Game(p,2);
        var entrance=g.marks.stream().filter(m->id==Room.STALL?
            m.kind().equals("stall"):m.kind().equals("shop") && m.slot()==id).findFirst().orElseThrow();
        g.x=entrance.x();g.y=entrance.y();g.yaw=.75;
        g.interact();
        assertNotNull(g.room);assertEquals(id,g.room.id);
        return g;
    }

    private void walk(Game g,double side,double forward,int steps){
        for(int i=0;i<steps;i++)g.tick(.025,side,forward,false,false);
    }

    @Test void sellerCountersAreReachableAndSafe(){
        for(int id=0;id<3;id++){
            Game g=enter(id);
            double x=g.x,y=g.y;
            g.enemies.add(new Game.Enemy(x,y));
            g.goods[7]=1;g.select(7);
            for(int i=0;i<80;i++)g.tick(.03,0,1,false,true);
            assertEquals(Room.Kind.SELLER,g.room.nearby().kind());
            assertTrue(g.room.y>=92);
            assertEquals(100,g.hp);assertEquals(0,g.time);assertTrue(g.bolts.isEmpty());
            int wanted=(id+1)%3;
            g.bag[wanted]=2;g.interact();
            assertEquals(0,g.bag[wanted]);
            if(id==0){
                assertEquals(2,g.goods[3]);g.goods[4]=1;
                g.room.interact(g,true);assertTrue(g.delivered);
            }else assertEquals(1,g.stock[id==1?0:2]);
            walk(g,0,-1,120);
            assertEquals(Room.Kind.DOOR,g.room.nearby().kind());
            g.interact();
            assertNull(g.room);assertEquals(x,g.x);assertEquals(y,g.y);assertEquals(.75,g.yaw);
            assertEquals(2,g.immune);
        }
    }

    @Test void chooseRecipesAndServeAtPhysicalStations(){
        Game g=enter(Room.STALL);
        g.stock=new int[]{3,1,1};
        walk(g,-1,0,54);
        walk(g,0,1,100);
        assertEquals(Room.Kind.CHEST,g.room.nearby().kind());
        g.select(0);
        g.room.interact(g,true);
        assertEquals(1,g.bag[0]);assertEquals(2,g.stock[0]);
        g.interact();
        assertEquals(0,g.bag[0]);assertEquals(3,g.stock[0]);
        // Pass along the open aisle between the storage chest and the main counter.
        walk(g,1,0,23);walk(g,0,1,36);walk(g,-1,0,18);
        assertEquals(Room.Kind.BENCH,g.room.nearby().kind());
        g.room.yaw=Math.PI;
        assertEquals(Room.Kind.CHEST,g.room.nearby().kind());
        g.room.yaw=0;
        walk(g,0,1,12);
        assertEquals(Room.Kind.BENCH,g.room.nearby().kind());
        g.select(6);g.interact();
        assertEquals(6,g.weapon);assertEquals(1,g.goods[6]);
        g.select(3);g.interact();assertEquals(2,g.goods[3]);
        g.room.interact(g,true);assertEquals(1,g.goods[3]);
        walk(g,0,-1,15);walk(g,1,0,52);
        assertEquals(Room.Kind.CUSTOMER,g.room.nearby().kind());
        g.interact();assertEquals(1,g.served);assertEquals(3,g.profile.coins);
    }

    @Test void bookshelfReadingAndSaves(){
        Game g=enter(Room.STALL);
        walk(g,1,0,37);walk(g,0,1,63);walk(g,1,0,18);
        assertEquals(Room.Kind.SHELF,g.room.nearby().kind());
        g.interact();assertTrue(g.room.reading);
        double x=g.room.x;walk(g,-1,0,12);
        assertEquals(x,g.room.x);
        Gson gson=new Gson();
        Game copy=gson.fromJson(gson.toJson(g),Game.class);
        assertEquals(x,copy.room.x);assertTrue(copy.room.reading);
        assertTrue(copy.room.stall());
        var old=gson.toJsonTree(g).getAsJsonObject();
        old.remove("room");old.remove("selection");old.addProperty("weapon",7);
        Game migrated=gson.fromJson(old,Game.class);
        assertNull(migrated.room);assertEquals(7,migrated.selected());
    }

    @Test void selectionDoesNotSpendAnything(){
        Game g=new Game(new Game.Profile(),0);
        g.hp=33;g.goods[7]=1;g.goods[6]=1;
        g.select(7);assertEquals(7,g.weapon);
        g.select(6);assertEquals(6,g.weapon);
        g.select(3);assertEquals(1,g.goods[3]);assertEquals(33,g.hp);
        g.tea();assertEquals(0,g.goods[3]);assertEquals(68,g.hp);
        g.select(1);assertEquals(-1,g.heldItem());
        g.tick(.01,0,0,false,true);assertEquals(6,g.selected());
        assertEquals(1,g.bolts.size());
    }
}
