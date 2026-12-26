package market;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import java.io.*;
import java.util.*;
import static java.lang.Math.*;
import static org.junit.jupiter.api.Assertions.*;
import static market.PursuitTest.*;

@EnabledIfSystemProperty(named="study",matches="true")
class ReportChecksTest {
    static Village.Mark lamp(Game g){
        return g.marks.stream().filter(m->m.kind().equals("lamp")).findFirst().orElseThrow();
    }
    @Test void fieldComparison()throws Exception{
        try(PrintWriter f=new PrintWriter("target/fields.csv")){
            f.println("map,cell,dark,lit");
            for(int m=0;m<8;m++){
                Routes[] routes=new Routes[2];
                for(int l=0;l<=1;l++){
                    Game g=fresh(m,l==1);g.x=560;g.y=422;
                    Routes b=new Routes(g.map());b.update(g,1);routes[l]=b;
                    assertEquals(0,b.value(1855));
                }
                for(int i=0;i<N;i++){
                    int a=routes[0].value(i),b=routes[1].value(i);
                    assertTrue(b==-1 || (a>=0&&b>=a&&b<N));
                    f.println((m+1)+","+i+","+a+","+b);
                }
            }
        }
    }
    @Test void timingAndThresholds()throws Exception{
        try(PrintWriter f=new PrintWriter("target/contact.csv")){
            f.println("step,first,second,third,fourth,last,span");
            for(double dt:new double[]{.01,1./60,.02,.025,1./30,.04,.05}){
                Game g=fresh(0,false);g.enemies.clear();g.enemies.add(new Game.Enemy(g.x,g.y));
                int k=0,hits=0;f.print(dt);
                while(!g.dead()&&k<1500){
                    int hp=g.hp;g.tick(dt,0,0,false,false);k++;
                    if(g.hp!=hp){assertEquals(20,hp-g.hp);hits++;f.print(","+k);}
                }
                assertEquals(5,hits);f.println(","+dt*(k-1));
            }
        }
        Game g=fresh(0,true);
        for(double r:new double[]{104.9,105,105.1,109,109.1}){
            g.x=lamp(g).x()+r;
            assertEquals(r<=105,g.safe());assertEquals(r<=109,g.lit(g.x,g.y,109));
        }
        for(double d:new double[]{20.9,21,21.1}){
            g=fresh(0,false);g.enemies.clear();g.enemies.add(new Game.Enemy(g.x+d,g.y));
            g.tick(0,0,0,false,false);assertEquals(d<21?80:100,g.hp);
        }
    }
    @Test void stationary()throws Exception{
        try(PrintWriter f=new PrintWriter("target/stationary.csv")){
            f.println("map,lit,repeat,firstHitOrZero,elapsed,hp");
            for(int m=0;m<8;m++)for(int l=0;l<2;l++)for(int repeat=0;repeat<5;repeat++){
                Game g=fresh(m,l==1);
                g.x=lamp(g).x();g.y=lamp(g).y()+16;
                if(m==5&&l==0)g.goods[5]=1;
                assertTrue(g.map().clear(g.x,g.y,12));assertEquals(l==1,g.safe());
                int k=0,first=0;
                while(k<1200&&!g.dead()){
                    g.tick(.025,0,0,false,false);k++;if(first==0&&g.hp<100)first=k;
                }
                assertEquals(100*l,g.hp);
                f.printf(Locale.US,"%d,%d,%d,%.3f,%.3f,%d%n",m+1,l,repeat,.025*first,.025*k,g.hp);
            }
        }
    }
    @Test void fountainAndVisitor()throws Exception{
        try(PrintWriter f=new PrintWriter("target/fountain.csv")){
            f.println("sprint,via,elapsed,remaining,hp");
            for(boolean sprint:new boolean[]{false,true})for(boolean via:new boolean[]{false,true}){
                Game g=fresh(0,false);g.time=0;
                double[][] path=via?new double[][]{{480,422},{480,240},{559.5,200}}:new double[][]{{559.5,200}};
                double d=222;int k=0,j=0;
                while(k<200&&d>=33){
                    g.yaw=atan2(path[j][0]-g.x,g.y-path[j][1]);g.tick(.025,0,1,sprint,false);k++;
                    d=hypot(g.x-559.5,g.y-200);
                    if(j<path.length-1&&hypot(g.x-path[j][0],g.y-path[j][1])<=3)j++;
                }
                assertEquals(via,d<33);f.printf(Locale.US,"%b,%b,%.3f,%.3f,%d%n",sprint,via,.025*k,d,g.hp);
            }
        }
        Game g=fresh(0,false);
        for(int i=0;i<100;i++){assertFalse(g.visitor.ready());g.visitor.tick(.025);}
        assertTrue(g.visitor.ready());assertEquals(670.5,g.visitor.x);
        g.serve();g.serve();assertEquals(1,g.served);assertEquals(3,g.profile.coins);
        assertEquals(0,g.goods[3]);assertTrue(g.visitor.leaving);
    }
}
