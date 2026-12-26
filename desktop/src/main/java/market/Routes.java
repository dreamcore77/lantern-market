package market;

import static java.lang.Math.*;

// One breadth-first distance field guides all pursuers around walls and lamp circles.
class Routes {
    private static final int COLS=70, ROWS=45, SIZE=COLS*ROWS;
    private static final int[] STEP={1,-1,COLS,-COLS};
    private final boolean[] open=new boolean[SIZE];
    private final int[] cost=new int[SIZE], queue=new int[SIZE];
    private double refresh;
    static int x(int i) { return i%COLS*16; }
    static int y(int i) { return i/COLS*16; }

    Routes(Village village) {
        for(int i=0;i<SIZE;i++) open[i]=village.clear(x(i),y(i),9);
    }

    private int nearest(double px,double py,boolean dark) {
        double best=Double.MAX_VALUE;
        int target=0;
        for (int i=0;i<SIZE;i++) {
            if (!open[i] || dark && cost[i]<0) continue;
            double dx=x(i)-px, dy=y(i)-py, d=dx*dx+dy*dy;
            if(d<best) { target=i; best=d; }
        }
        return target;
    }

    void update(Game g, double dt) {
        refresh-=dt;
        if(refresh>0) return;
        refresh=.24;
        for(int i=0;i<SIZE;i++)
            cost[i]=open[i] && !g.lit(x(i),y(i),109) ? SIZE : -1;
        int start=nearest(g.x,g.y,true);
        rebuild(start);
    }

    // Package hooks let tests exchange the planner while reusing movement and collision.
    int value(int cell) { return cost[cell]; }

    int waypoint(int p) {
        int best=p;
        for(int step:STEP)
            if(cost[p+step]>=0 && cost[p+step]<cost[best]) best=p+step;
        return best;
    }

    void rebuild(int start) {
        cost[start]=0;
        queue[0]=start;
        int end=1;
        for(int i=0;i<end;i++) {
            int p=queue[i];
            for(int step:STEP) if(cost[p+step]==SIZE) {
                cost[p+step]=cost[p]+1;
                queue[end++]=p+step;
            }
        }
    }

    void move(Game g,Game.Enemy e,double dt) {
        double dist=hypot(g.x-e.x,g.y-e.y);
        boolean flee=g.lit(e.x,e.y,105);
        double tx=g.x,ty=g.y;
        if(flee || dist>60 || g.safe() || !g.map().line(e.x,e.y,g.x,g.y,8)) {
            if(flee) {
                int p=nearest(e.x,e.y,true);
                tx=x(p); ty=y(p);
            } else {
                if(e.way<0 || cost[e.way]<0 || hypot(e.x-x(e.way),e.y-y(e.way))<1) {
                    int p=nearest(e.x,e.y,false);
                    if(cost[p]<0) p=nearest(e.x,e.y,true);
                    e.way=p;
                    if(hypot(e.x-x(p),e.y-y(p))<1)
                        e.way=waypoint(p);
                }
                tx=x(e.way); ty=y(e.way);
            }
        } else e.way=-1;
        double step=min(1,(flee?115:38+g.level*1.6)*dt/max(.001,hypot(tx-e.x,ty-e.y)));
        double nx=e.x+(tx-e.x)*step,ny=e.y+(ty-e.y)*step;
        if(!flee && g.lit(nx,ny,105)) { e.way=-1; return; }
        if(g.map().clear(nx,e.y,8)) e.x=nx;
        if(g.map().clear(e.x,ny,8)) e.y=ny;
    }
}
