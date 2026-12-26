package market;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;
import java.nio.file.*;
import java.io.*;
import static java.lang.Math.*;

/** Paired experiments. Only planner hooks change. All movement goes through Game.tick. */
class PursuitTest {
    static final int N=3150, W=70;
    static final int[] STEP={1,-1,W,-W};
    static final String[] NAMES={"BFS","Greedy","Astar"};
    static int h(int p,int q){return abs(p%W-q%W)+abs(p/W-q/W);}
    static class Greedy extends Routes {
        int goal;
        Greedy(Village v){super(v);}
        @Override void rebuild(int p){goal=p;}
        @Override int waypoint(int p) {
            int best=p;
            for(int s:STEP) if(value(p+s)>=0 && h(p+s,goal)<h(best,goal)) best=p+s;
            return best;
        }
    }
    static class AStar extends Greedy {
        record Node(int cell,int g,int f) {}
        final PriorityQueue<Node> pq=new PriorityQueue<>(Comparator.comparingInt(Node::f)
            .thenComparingInt(a->-a.g()).thenComparingInt(Node::cell));
        final int[] d=new int[N], first=new int[N];
        AStar(Village v){super(v);}
        @Override int waypoint(int p) {
            Arrays.fill(d,N); pq.clear(); d[p]=0; first[p]=p;
            pq.add(new Node(p,0,h(p,goal)));
            while(!pq.isEmpty()){
                Node n=pq.remove();
                int u=n.cell();
                if(d[u]!=n.g())continue;
                if(u==goal)return first[u];
                for(int s:STEP){
                    int v=u+s;
                    if(value(v)<0 || d[v]<=d[u]+1)continue;
                    d[v]=d[u]+1; first[v]=u==p?v:first[u];
                    pq.add(new Node(v,d[v],d[v]+h(v,goal)));
                }
            }
            return p;
        }
    }
    static Routes planner(int k,Village v){
        return k==0?new Routes(v):k==1?new Greedy(v):new AStar(v);
    }
    static Game fresh(int map,boolean lit){
        Game.Profile p=new Game.Profile();p.unlocked=map;Game g=new Game(p,map);
        if(lit){
            var l=g.marks.stream().filter(m->m.kind().equals("lamp")).findFirst().orElseThrow();
            g.x=l.x();g.y=l.y();if(map==5)g.goods[5]=1;g.interact();
            if(g.count("lamp")!=1)throw new AssertionError();
        }
        g.time=1;return g;
    }
    static int[] starts(Game lit,Random r) {
        int[] cells=new int[13];
        for(int i=0;i<cells.length;i++){
            int p;
            do{p=r.nextInt(N);}while(!valid(lit,p,cells,i));
            cells[i]=p;
        }
        return cells;
    }
    static boolean valid(Game lit,int p,int[] a,int i) {
        int x=Routes.x(p),y=Routes.y(p);
        if(!lit.map().clear(x,y,12)||lit.lit(x,y,109))return false;
        for(int j=0;j<i;j++)
            if(hypot(x-Routes.x(a[j]),y-Routes.y(a[j]))<(j==0?96:64))return false;
        return true;
    }
    static void reset(Game g,int[] cells){
        g.x=Routes.x(cells[0]);g.y=Routes.y(cells[0]);g.enemies.clear();
        for(int j=1;j<=(g.level<2?2:3);j++)g.enemies.add(new Game.Enemy(Routes.x(cells[j]),Routes.y(cells[j])));
    }
    @Test void pathsAgreeAtSampledCells(){
        for(int m=0;m<8;m++) for(boolean light:new boolean[]{false,true}){
            Game g=fresh(m,light);int[] a=starts(fresh(m,true),new Random(340+m));reset(g,a);
            Routes b=new Routes(g.map());AStar astar=new AStar(g.map());
            b.update(g,1);astar.update(g,1);
            for(int p:a){
                int q=astar.waypoint(p);
                assertEquals(b.value(p),astar.d[astar.goal]);
                assertEquals(max(0,b.value(p)-1),b.value(q));
                assertEquals(max(0,b.value(p)-1),b.value(b.waypoint(p)));
            }
        }
    }
    @Test @EnabledIfSystemProperty(named="study",matches="true")
    void moving() throws Exception{
        try(PrintWriter out=new PrintWriter("target/moving.csv")){
            out.println("map,id,seed,light,method,keeper,e1,e2,e3,minSteps,meanSteps,greedyOK,firstHitOr20,hp,elapsed,walk,safeSeconds");
            for(int m=0;m<8;m++){
                Game light=fresh(m,true);
                for(int id=0;id<100;id++){
                    long seed=20261223L+1000*m+id;
                    Random r=new Random(seed);
                    int[] a=starts(light,r);
                    double[] angle=r.doubles(20,-PI,PI).toArray();
                    for(int t=0;t<2;t++){
                        Game probe=fresh(m,t==1);reset(probe,a);
                        Routes b=new Routes(probe.map());b.update(probe,1);
                        AStar astar=new AStar(probe.map());astar.update(probe,1);
                        Greedy greedy=new Greedy(probe.map());greedy.update(probe,1);
                        int best=N,greedyOK=0,sum=0,agents=probe.enemies.size();
                        for(int j=1;j<=agents;j++){
                            int p=a[j],d=b.value(p);best=min(best,d);sum+=d;
                            assertTrue(d>0&&d<N);
                            int q=astar.waypoint(p);
                            assertEquals(d,astar.d[astar.goal]);
                            assertEquals(d-1,b.value(q));
                            while(true){int next=greedy.waypoint(p);if(p==next)break;p=next;}
                            if(p==a[0])greedyOK++;
                        }
                        double reference=-1;
                        for(int k=0;k<3;k++){
                            Game g=fresh(m,t==1);reset(g,a);g.routes=planner(k,g.map());
                            // No pickups or room transitions. Remove unrelated items and fireflies.
                            g.marks.removeIf(mark->!mark.kind().equals("lamp"));
                            int n=0,hit=400,safe=0;double walk=0;
                            while(n<400&&!g.dead()){
                                double x=g.x,y=g.y;g.yaw=angle[n/20];
                                g.tick(.05,0,n%20<12?1:0,false,false);n++;
                                walk+=hypot(g.x-x,g.y-y);
                                if(g.safe())safe++;
                                if(g.hp<100&&n<hit)hit=n;
                            }
                            if(n==400){if(reference>=0)assertEquals(reference,walk,1e-8);reference=walk;}
                            out.printf(Locale.US,"%d,%d,%d,%d,%s,%d,%d,%d,%d,%d,%.5f,%d,%.2f,%d,%.2f,%.2f,%.2f%n",
                                m+1,id,seed,t,NAMES[k],a[0],a[1],a[2],agents==2?-1:a[3],best,sum/(double)agents,greedyOK,
                                .05*hit,g.hp,n*.05,walk,.05*safe);
                        }
                    }
                }
                out.flush();
            }
        }
    }
    static volatile int sink;
    @Test @EnabledIfSystemProperty(named="study",matches="true")
    void timing()throws Exception{
        try(PrintWriter out=new PrintWriter("target/timing.csv")){
            out.println("map,id,light,agents,method,ns");
            for(int round=-1;round<2;round++)for(int m=0;m<8;m++){
                Game light=fresh(m,true),dark=fresh(m,false);
                Routes[] engines={planner(0,light.map()),planner(1,light.map()),planner(2,light.map())};
                for(int i=0;i<50;i++){
                    int id=i+round*50;
                    Random r=new Random(20261223L+1000*m+id);
                    int[] a=starts(light,r);Game g=(i%2==0?dark:light);reset(g,a);
                    for(int count:new int[]{0,1,3,12})for(int j=0;j<3;j++){
                        int k=(i+j)%3;if(count==0&&k!=0)continue;
                        Routes route=engines[k];int checksum=0;
                        long start=System.nanoTime();
                        route.update(g,1);
                        for(int l=1;l<=count;l++)checksum+=route.waypoint(a[l]);
                        long ns=System.nanoTime()-start;
                        sink=checksum+route.value(a[1]);
                        if(round>=0)out.println((m+1)+","+id+","+(i%2)+","+count+","+NAMES[k]+","+ns);
                    }
                }
            }
        }
    }
}
