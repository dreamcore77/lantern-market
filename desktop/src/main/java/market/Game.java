package market;

import java.util.*;
import static java.lang.Math.*;
import static market.Village.*;

final class Game {
    static final String[] ITEMS={"Emberleaf","Moonberry","Glowshard","Tea","Jam","Charm","Spark wand","Sun bow"};
    static final int[][] COST={{2,1,0},{1,2,0},{1,0,2},{1,0,1},{1,2,3}};
    static final String[] VISITORS={"Mira","Orlo","Piko","Sable","Bran","Nia"};
    static final String[] UPGRADES={"Larger satchel","Wandering boots","Firefly lens"};
    static final int[] PRICE={25,30,35};
    static final String[] PAGES={
        "My name is Elian. I sell paper at the south stall. Tonight my shadow turned before I did.",
        "I lit the hearth lamp. The thing recoiled. From the other side of the glass, I heard someone say my name.",
        "Three lamps once held back the night. After the flood, we tried to keep them burning without oil.",
        "Orlo built a wheel under the fountain. He said it could burn a memory as brightly as a candle.",
        "Nori offered the first memory. Her mother's tea. By morning, she had forgotten the recipe.",
        "The machine took our memories, but the river gave them bodies. They come home to the market at dusk.",
        "The leaf is for what grew here. The moon is for what we lost. The star is for the way back.",
        "We carved the song into the river stones. A lantern can keep a shadow away. It cannot bring a memory home.",
        "Every seller wrote down a memory. I bound the pages in blue cloth and hid the book beneath my counter.",
        "The storm tore it apart. I saw pages flutter over the rooftops. No one would leave the light to fetch them.",
        "The Heartlight can reverse the wheel. It needs the voices of the people who fed it.",
        "Read our names at the fountain and the voices will return. I will try it tonight, after the last sale.",
        "I failed. The wheel is locked by three signal stations. Their keys are tiny lantern charms.",
        "The watchtower keeper sent a warning. A shadow has learned to follow me, even in the rain.",
        "If you find this, take my stall. Wake the beacon, then tell the book what the shadows really are.",
        "They know our names because we once carried them. Give back what we burned, and the village will remember."
    };

    static class Profile {
        int coins, unlocked;
        boolean solved;
        int[] stars=new int[8];
        boolean[] pages=new boolean[16], upgrades=new boolean[3];
    }
    static class Enemy {
        double x,y,stun;
        int hp=2, way=-1;
        Enemy(double x,double y){ this.x=x; this.y=y; }
    }
    static class Bolt {
        double x,y,dx,dy,life=1;
        int power;
        Bolt(Game g) {
            x=g.x; y=g.y; power=g.weapon==7?2:1;
            dx=440*sin(g.yaw); dy=-440*cos(g.yaw);
        }
    }
    static class Visitor {
        int serial;
        double x=908,wait=65;
        boolean leaving;
        int order(){ return 3+serial%3; }
        String name(){ return VISITORS[serial%VISITORS.length]; }
        boolean ready(){ return x<=671 && !leaving; }
        void tick(double dt) {
            if(leaving) {
                x+=95*dt;
                if(x>908){ leaving=false; serial++; wait=65; }
            } else if(!ready()) x=max(670,x-95*dt);
            else if((wait-=dt)<=0){ serial++; wait=65; }
        }
    }

    Profile profile;
    Room room;
    private Integer selection;
    int level,hp=100,weapon,served,runes,crafted,earned;
    double x=560,y=422,yaw=-.84,tilt=.24,stamina=100,time,immune,cooldown,finish=-1,walk;
    boolean first,exhausted,delivered,heart;
    int[] bag=new int[3],stock=new int[3],goods=new int[8];
    List<Mark> marks=new ArrayList<>();
    Set<String> done=new HashSet<>();
    List<Enemy> enemies=new ArrayList<>();
    List<Bolt> bolts=new ArrayList<>();
    double[] regrow=new double[3];
    Visitor visitor=new Visitor();
    transient Routes routes;
    transient String notice;
    transient double ttl;

    Game(Profile profile,int level) {
        if(level<0 || level>profile.unlocked || level>=ALL.length) throw new IllegalArgumentException();
        this.profile=profile; this.level=level;
        marks.addAll(List.of(map().points()));
        for(int i=0;i<2;i++) if(!profile.pages[2*level+i]) scatter("page",2*level+i);
        for(int i=0;i<18;i++) scatter("item",i%3);
        enemies.add(new Enemy(96,336));
        enemies.add(new Enemy(888,552));
        if(level>1) enemies.add(new Enemy(816,216));
        goods[3]=1;
    }

    Village map(){ return ALL[level]; }
    boolean dead(){ return hp<=0; }
    boolean won(){ return finish>=0; }
    int capacity(){ return profile.upgrades[0]?15:9; }
    int total(){ return bag[0]+bag[1]+bag[2]; }
    int supply(int i){ return i<3?bag[i]+stock[i]:goods[i]; }
    int carried(int i){return i<3?bag[i]:goods[i];}
    int selected(){return selection==null?(weapon>0?weapon:3):selection;}
    int heldItem(){return carried(selected())>0?selected():-1;}

    void select(int item){
        if(item<0 || item>=ITEMS.length)return;
        selection=item;
        if(item>=6 && goods[item]>0)weapon=item;
    }

    String recipe(int item){
        StringJoiner parts=new StringJoiner("     ");
        int[] cost=COST[item-3];
        for(int i=0;i<cost.length;i++) if(cost[i]>0)parts.add(ITEMS[i]+"  "+supply(i)+"/"+cost[i]);
        return "Available / needed     "+parts;
    }

    void enter(Mark entrance){
        room=new Room(entrance,level);
        ttl=0;
    }
    void leave(){room=null;immune=2;ttl=0;}
    int pages(){
        int n=0;
        for(boolean found:profile.pages) if(found) n++;
        return n;
    }
    int found(){ return (profile.pages[level*2]?1:0)+(profile.pages[level*2+1]?1:0); }
    double distance(Mark m){ return hypot(x-m.x(),y-m.y()); }
    boolean used(Mark m){ return done.contains(m.kind()+m.name()+m.slot()); }
    int count(String kind){
        int n=0;
        for(Mark m:marks) if(m.kind().equals(kind)&&used(m)) n++;
        return n;
    }
    boolean lit(double a,double b,double r){
        for(Mark m:marks) if(m.kind().equals("lamp") && used(m) && hypot(a-m.x(),b-m.y())<=r) return true;
        return false;
    }
    boolean safe(){ return lit(x,y,105); }
    void say(String text){ notice=text; ttl=3.4; }

    private void scatter(String kind,int slot) {
        Random random=new Random();
        for(int attempt=0;attempt<2000;attempt++) {
            double a=60+random.nextInt(866), b=204+random.nextInt(459);
            if(!map().clear(a,b,24) || hypot(a-560,b-422)<55) continue;
            boolean crowded=false;
            for(Mark m:marks) if(hypot(a-m.x(),b-m.y())<52){ crowded=true; break; }
            if(!crowded) {
                marks.add(new Mark(kind,kind.equals("page")?"Memory page "+(slot+1):ITEMS[slot],a,b,slot));
                return;
            }
        }
        throw new IllegalStateException("No room for pickup");
    }

    void tick(double dt,double side,double forward,boolean shift,boolean shooting) {
        if(dead()) return;
        ttl-=dt;
        if(room!=null){
            room.move(dt,side,forward,shift);
            if(room.stall())visitor.tick(dt);
            return;
        }
        cooldown-=dt;
        immune-=dt;
        double len=hypot(side,forward);
        if(shooting && cooldown<=0) shoot();
        if(time==0 && len==0 && bolts.isEmpty()) return;
        time+=dt;
        if(!shift) exhausted=false;
        boolean sprint=shift && len>0 && !exhausted;
        stamina=clamp(stamina+(sprint?-32:24)*dt,0,100);
        if(stamina==0) exhausted=true;
        if(len>0) {
            double speed=110*(profile.upgrades[1]?1.2:1)*(sprint?1.5:1)*dt/len;
            double nx=x+(side*cos(yaw)+forward*sin(yaw))*speed;
            double ny=y+(side*sin(yaw)-forward*cos(yaw))*speed;
            if(map().clear(nx,y,12)) x=nx;
            if(map().clear(x,ny,12)) y=ny;
            walk+=speed*len*.11;
        }
        visitor.tick(dt);
        for(int i=0;i<3;i++) if(regrow[i]>0 && (regrow[i]-=dt)<=0) {
            int amount=0;
            for(Mark m:marks) if(m.kind().equals("item") && m.slot()==i) amount++;
            if(amount<6) scatter("item",i);
            if(amount<5) regrow[i]=map().regrow();
        }
        for(int i=0;i<marks.size();i++) {
            Mark m=marks.get(i);
            if(!m.kind().equals("firefly") || used(m)) continue;
            double a=m.x()+dt*11*cos(time*.7+m.slot()), b=m.y()-dt*8*sin(time*.6+m.slot());
            if(map().clear(a,b,4)) marks.set(i,new Mark(m.kind(),m.name(),a,b,m.slot()));
        }
        combat(dt);
    }

    private void shoot() {
        cooldown=.36;
        if(selected()>=6 && heldItem()<0){say("Make the "+ITEMS[selected()]+" at your workbench first.");return;}
        if(weapon==0){ say("Craft a spark wand or sun bow inside your stall."); return; }
        select(weapon);
        bolts.add(new Bolt(this));
    }
    private void combat(double dt) {
        for(Iterator<Bolt> it=bolts.iterator();it.hasNext();) {
            Bolt b=it.next();
            double nx=b.x+b.dx*dt,ny=b.y+b.dy*dt;
            if((b.life-=dt)<0 || !map().line(b.x,b.y,nx,ny,1)) { it.remove(); continue; }
            b.x=nx;b.y=ny;
            for(Enemy e:enemies) if(hypot(b.x-e.x,b.y-e.y)<19) {
                e.hp-=b.power; e.stun=.52; it.remove(); break;
            }
        }
        if(enemies.removeIf(e->e.hp<=0)) say("Shadow dispersed");
        if(enemies.isEmpty()) return;
        if(routes==null) routes=new Routes(map());
        routes.update(this,dt);
        for(Enemy e:enemies) {
            if((e.stun-=dt)>0) continue;
            routes.move(this,e,dt);
            if(immune<=0 && !safe() && hypot(e.x-x,e.y-y)<21 && map().line(x,y,e.x,e.y,0)) {
                hp=max(0,hp-20); immune=1.65; e.stun=1.1;
                say("Shadow strike   −20 HP     •     T to drink tea");
            }
        }
    }

    Mark nearest() {
        Mark best=null;
        double dist=Double.MAX_VALUE;
        for(Mark m:marks) {
            if(used(m)) continue;
            double reach=switch(m.kind()){case "lamp"->78;case "stall"->72;default->54;};
            double d=distance(m);
            if(d<=reach+(profile.upgrades[2]?14:0) && d<dist && map().line(x,y,m.x(),m.y(),0)){
                best=m; dist=d;
            }
        }
        return best;
    }

    boolean sealed(Mark m) {
        return m.name().equals("River Lantern") && (level==3 && runes<3 || level==7 && count("signal")<3);
    }

    void interact() {
        if(room!=null){room.interact(this,false);return;}
        Mark m=nearest();
        if(m==null) {say("Walk closer to interact.");return;}
        switch(m.kind()) {
            case "stall","shop" -> enter(m);
            case "item" -> {
                if(total()>=capacity()){say("Satchel full. Visit your stall to store supplies.");return;}
                bag[m.slot()]++; marks.remove(m);
                if(regrow[m.slot()]<=0) regrow[m.slot()]=map().regrow();
                say("+1  "+m.name());
            }
            case "page" -> {
                profile.pages[m.slot()]=true; marks.remove(m);
                say("Page "+(m.slot()+1)+" saved in the Book of Memories.");
            }
            case "lamp" -> {
                if(sealed(m)){say(level==3?"Touch Leaf, Moon and Star first.":"Restore all three signals first.");return;}
                if(level==5 && goods[5]==0){say("Make a charm at the stall first.");return;}
                if(level==5) goods[5]--;
                complete(m); routes=null;
                if(count("lamp")==3) {enemies.clear();say("All lamps lit. The shadows are gone.");}
                else say("Stay in the golden circle for shelter.");
            }
            case "rune" -> {
                if(m.slot()!=runes){runes=0;done.removeIf(k->k.startsWith("rune"));say("Begin again. Leaf, Moon, Star.");}
                else {runes++;complete(m);}
            }
            case "signal" -> {
                if(goods[5]==0){say("Each signal needs a charm.");return;}
                goods[5]--;complete(m);
            }
            case "heartlight" -> {
                if(!ready()){say("Finish the evening’s checklist first.");return;}
                heart=true;complete(m);
                if(level==7) say("Now return to the book at your stall.");
            }
            case "firefly" -> complete(m);
        }
        check();
    }
    private void complete(Mark m){ done.add(m.kind()+m.name()+m.slot());say(m.name()+"  ✓"); }

    void deposit(){
        for(int i=0;i<3;i++){stock[i]+=bag[i];bag[i]=0;}
        say("Ingredients moved to storage.");check();
    }

    void transfer(boolean withdraw){
        int i=selected();
        if(i>=3){say("Select an ingredient with 3, 4 or 5.");return;}
        if(withdraw){
            if(total()>=capacity()){say("Your satchel is full.");return;}
            if(stock[i]==0){say("No "+ITEMS[i]+" in storage.");return;}
            stock[i]--;bag[i]++;
            say("Took one "+ITEMS[i]+".");
        }else{
            if(bag[i]==0){say("You have no "+ITEMS[i]+" to store.");return;}
            stock[i]+=bag[i];bag[i]=0;
            say(ITEMS[i]+" moved to storage.");
        }
        check();
    }

    private void spend(int item,int n){
        if(item>=3) goods[item]-=n;
        else {
            int carried=min(bag[item],n);
            bag[item]-=carried; stock[item]-=n-carried;
        }
    }

    void craft(int item,boolean unpack) {
        int[] cost=COST[item-3];
        if(unpack) {
            if(goods[item]==0 || item>=6){ say("No product to unpack.");return; }
            goods[item]--;
            for(int i=0;i<3;i++) stock[i]+=cost[i];
            say("Ingredients returned to storage.");check();return;
        }
        if(item>=6 && goods[item]>0){ select(item);say(ITEMS[item]+" equipped.");return; }
        if(item<6 && goods[3]+goods[4]+goods[5]>=12){say("Product tray full. Unpack a product first.");return;}
        for(int i=0;i<3;i++) if(supply(i)<cost[i]){say("Need more "+ITEMS[i]+".");return;}
        for(int i=0;i<3;i++) spend(i,cost[i]);
        goods[item]++;
        select(item);
        if(item<6) crafted++;
        say("Made "+ITEMS[item]+(item>=6?" and equipped it.":"."));
        check();
    }
    void tea(){
        if(hp==100 || dead()){say("Health is already full.");return;}
        if(goods[3]==0){say("Brew tea in your stall or trade with Nori.");return;}
        goods[3]--;hp=min(100,hp+35);say("Warm tea  •  Health restored");
    }

    void trade(int shop) {
        int[] wants={1,2,0},offers={3,0,2};
        int want=wants[shop],offer=offers[shop];
        if(supply(want)<2){say("Bring two "+ITEMS[want]+".");return;}
        if(offer==3 && goods[3]+goods[4]+goods[5]>=12){say("Product tray full.");return;}
        spend(want,2);
        if(offer==3) goods[3]++; else stock[offer]++;
        say("Received "+ITEMS[offer]+(offer==3?".":" in storage."));check();
    }

    void deliver(){
        if(level!=2 || delivered) return;
        if(goods[3]<2 || goods[4]<1){say("Nori needs two teas and one jam.");return;}
        goods[3]-=2; goods[4]--; delivered=true;
        say("Nori remembers her mother’s recipe.");check();
    }

    void serve(){
        if(!visitor.ready()) {say("The next visitor is on the way.");return;}
        int item=visitor.order();
        if(goods[item]==0){say("Make "+ITEMS[item]+" at the workbench first.");return;}
        goods[item]--; served++; visitor.leaving=true;
        profile.coins+=3; say(visitor.name()+" paid 3 glowcoins."); check();
    }

    void buy(int i){
        if(profile.upgrades[i]) return;
        if(profile.coins<PRICE[i]){say("You need more glowcoins.");return;}
        profile.coins-=PRICE[i]; profile.upgrades[i]=true;say(UPGRADES[i]+" acquired.");
    }
    int stocked(){return min(3,stock[0])+min(3,stock[1])+min(3,stock[2]);}
    boolean ready(){
        return count("lamp")==3 && found()==2 && count("firefly")>=map().flies()
            && served>=map().serve() && switch(level) {
                case 0 -> stocked()==9;
                case 2 -> delivered;
                case 3 -> runes==3;
                case 4 -> crafted>=6;
                case 7 -> count("signal")==3;
                default -> true;
            };
    }
    void solve(int answer){
        if(level!=7 || pages()!=16 || !heart){say("Collect all 16 pages and wake the Dawn Beacon.");return;}
        if(answer!=1){say("Read Elian’s sixth page again.");return;}
        profile.solved=true; check();
    }
    void check(){
        if(won() || dead() || !ready() || (level==5 || level==7) && !heart ||
            level==7 && !profile.solved) return;
        finish=time;
        int stars=time<=map().par()?3:2;
        int best=profile.stars[level];
        earned=(best==0?20:0)+max(0,stars-best)*5;
        profile.coins+=earned;
        profile.stars[level]=max(stars,best);
        profile.unlocked=max(profile.unlocked,min(7,level+1));
    }

    String task(){
        return switch(level) {
            case 0 -> "Stock 3 of each    "+stock[0]+" / "+stock[1]+" / "+stock[2];
            case 1,6 -> "Fireflies     "+count("firefly")+" / 5";
            case 2 -> delivered?"Nori’s order delivered":"To Nori    2 teas + 1 jam";
            case 3 -> "Runes   "+runes+"/3      Flies   "+count("firefly")+"/3";
            case 4 -> "Make   "+crafted+"/6      Serve   "+served+"/6";
            case 5 -> "Flies   "+count("firefly")+"/5      Serve   "+served+"/4";
            default -> "Signals    "+count("signal")+" / 3";
        };
    }

    private Mark closest(String kind,int slot) {
        Mark best=null;
        for(Mark m:marks) if(m.kind().equals(kind) && !used(m) && !sealed(m)
            && (slot<0 || m.slot()==slot) && (best==null || distance(m)<distance(best))) best=m;
        return best;
    }
    Mark guide(){
        Mark stall=closest("stall",-1);
        if(ready() && (level==5 || level==7) && !heart) return closest("heartlight",-1);
        if(total()==capacity()) return stall;
        if(level==3 && count("lamp")==2 && runes<3) return closest("rune",runes);
        if((level==5 && count("lamp")<3 || level==7 && count("lamp")==2 && count("signal")<3)) {
            if(goods[5]==0) return ingredients(5,stall);
            if(level==7) return closest("signal",-1);
        }
        if(count("lamp")<3) return closest("lamp",-1);
        if(found()<2) return closest("page",-1);
        if(count("firefly")<map().flies()) return closest("firefly",-1);
        if(level==0) for(int i=0;i<3;i++) if(supply(i)<3) return closest("item",i);
        if(level==2 && !delivered){
            if(goods[3]<2) return ingredients(3,stall);
            if(goods[4]<1) return ingredients(4,stall);
            return closest("shop",0);
        }
        if(map().serve()>served && goods[visitor.order()]==0) return ingredients(visitor.order(),stall);
        return stall;
    }
    private Mark ingredients(int item,Mark stall){
        for(int i=0;i<3;i++) if(supply(i)<COST[item-3][i]) return closest("item",i);
        return stall;
    }
}
