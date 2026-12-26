package market;

import org.junit.jupiter.api.Test;
import java.util.*;
import static market.Village.*;
import static org.junit.jupiter.api.Assertions.*;

class GameTest {
    Game fresh(int level) {
        Game.Profile p=new Game.Profile();p.unlocked=level;
        return new Game(p,level);
    }
    void use(Game g,Mark m) {
        g.x=m.x();g.y=m.y();
        assertSame(m,g.nearest(),m.toString());
        g.interact();
    }
    List<Mark> marks(Game g,String kind){
        return g.marks.stream().filter(m->m.kind().equals(kind)).toList();
    }

    @Test void allEveningsAndBook() {
        var p=new Game.Profile();
        for(int i=0;i<8;i++){
            Game g=new Game(p,i);
            marks(g,"page").forEach(m->use(g,m));
            g.stock=new int[]{50,50,50};
            if(i==2){g.craft(3,false);g.craft(4,false);g.deliver();}
            if(i==3 || i==7) {
                use(g,marks(g,"lamp").get(1));assertEquals(0,g.count("lamp"));
                if(i==3){
                    use(g,marks(g,"rune").get(2));assertEquals(0,g.runes);
                    marks(g,"rune").forEach(m->use(g,m));
                } else for(Mark m:marks(g,"signal")){g.craft(5,false);use(g,m);}
            }
            if(i==5) {
                use(g,marks(g,"lamp").getFirst());assertEquals(0,g.count("lamp"));
            }
            for(Mark m:marks(g,"lamp")){
                if(i==5)g.craft(5,false);
                use(g,m);
            }
            assertTrue(g.enemies.isEmpty());
            marks(g,"firefly").forEach(m->use(g,m));
            for(int j=0;j<g.map().serve();j++){
                for(int k=0;k<110;k++)g.visitor.tick(.05);
                assertTrue(g.visitor.ready());
                g.craft(g.visitor.order(),false);g.serve();
            }
            if(i==5 || i==7){
                assertFalse(g.won());
                use(g,marks(g,"heartlight").getFirst());
            }
            if(i==7){
                g.solve(0);assertFalse(g.won());g.solve(1);
            }
            assertTrue(g.won(),"Evening "+(i+1));
            int coins=p.coins;g.check();assertEquals(coins,p.coins);
        }
        assertTrue(p.solved);assertEquals(16,new Game(p,7).pages());
    }

    @Test void pickupsReachableAndRandom(){
        for(int i=0;i<8;i++){
            Game g=fresh(i);
            boolean[][] seen=new boolean[141][91];
            var q=new ArrayDeque<int[]>();
            q.add(new int[]{70,53});seen[70][53]=true;
            while(!q.isEmpty()){
                int[] a=q.remove();
                for(int[] d:new int[][]{{1,0},{-1,0},{0,1},{0,-1}}){
                    int x=a[0]+d[0],y=a[1]+d[1];
                    if(!seen[x][y] && g.map().clear(8*x,8*y,12)){
                        seen[x][y]=true;q.add(new int[]{x,y});
                    }
                }
            }
            for(int turn=0;turn<20;turn++){
                Game other=fresh(i);
                assertNotEquals(marks(g,"page"),marks(other,"page"));
                for(Mark m:other.marks) {
                    boolean reachable=false;
                    for(int x=(int)m.x()/8-4;x<=(int)m.x()/8+4 && !reachable;x++)
                        for(int y=(int)m.y()/8-4;y<=(int)m.y()/8+4 && !reachable;y++){
                            other.x=x*8;other.y=y*8;
                            reachable=seen[x][y] && other.nearest()==m;
                        }
                    assertTrue(reachable,m.toString());
                }
            }
        }
    }

    @Test void combatShelterAndTea(){
        Game g=fresh(0);g.enemies.clear();g.time=1;
        g.enemies.add(new Game.Enemy(g.x,g.y));
        g.tick(.01,0,0,false,false);assertEquals(80,g.hp);
        g.tick(.01,0,0,false,false);assertEquals(80,g.hp);
        g.hp=40;g.tea();assertEquals(75,g.hp);assertEquals(0,g.goods[3]);
        use(g,marks(g,"lamp").getFirst());
        g.enemies.clear();g.enemies.add(new Game.Enemy(g.x,g.y+10));
        for(int i=0;i<160;i++)g.tick(.03,0,0,false,false);
        assertEquals(75,g.hp);assertTrue(g.safe());
        g.x=450;g.y=420;g.yaw=0;
        g.stock=new int[]{2,2,4};g.craft(6,false);g.craft(7,false);
        assertEquals(7,g.weapon);
        g.enemies.clear();g.enemies.add(new Game.Enemy(450,325));
        for(int i=0;i<10;i++)g.tick(.03,0,0,false,true);
        assertTrue(g.enemies.isEmpty());assertEquals(75,g.hp);
    }

    @Test void storageTradeAndRegrowth(){
        Game g=fresh(0);
        use(g,marks(g,"item").getFirst());g.deposit();
        assertEquals(1,g.stock[0]);assertEquals(0,g.total());
        g.craft(3,false);assertEquals(1,g.stock[0]);
        g.bag[1]=2;g.trade(0);assertEquals(2,g.goods[3]);
        g.craft(3,true);assertEquals(3,g.stock[0]);
        g.time=1;g.enemies.clear();
        for(int i=0;i<300;i++)g.tick(.05,0,0,false,false);
        assertEquals(18,marks(g,"item").size());
    }

    @Test void pursuitAndRestart(){
        Game g=fresh(1);g.time=1;
        for(int i=0;i<2000 && !g.dead();i++)g.tick(.033,0,0,false,false);
        assertTrue(g.dead());
        g.profile.coins=40;g.profile.pages[2]=true;
        Game again=new Game(g.profile,1);
        assertEquals(100,again.hp);assertEquals(1,again.found());assertEquals(1,marks(again,"page").size());
        again.buy(0);assertEquals(15,again.capacity());assertEquals(15,again.profile.coins);
    }
}
