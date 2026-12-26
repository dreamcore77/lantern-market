package market;

import static java.lang.Math.*;
import static market.Village.Mark;

/** Interior coordinates are separate so closing a door always restores the street camera. */
final class Room {
    static final int STALL=3;
    static final int HALF=190,LENGTH=336;
    static final String[] NAMES={"Nori’s Tea House","Memory House","Orlo’s Workshop","The keeper’s stall"};
    static final String[] SELLERS={"Nori","Sable","Orlo"};
    static final String[] OFFERS={"2 Moonberries for 1 tea","2 Glowshards for 1 Emberleaf","2 Emberleaves for 1 Glowshard"};

    enum Kind {BENCH, CHEST, SHELF, CUSTOMER, SELLER, DOOR, TABLE, STOVE, BOOKS, TOOLS, TEA, PLANT}
    record Fixture(Kind kind,double x,double y,double w,double d,String label) {
        double left(){return x-w/2;}
        double front(){return y+d/2;}
        double distance(double px,double py){
            return hypot(max(0,abs(px-x)-w/2),max(0,abs(py-y)-d/2));
        }
    }

    private static Fixture exit(){return new Fixture(Kind.DOOR,0,LENGTH,50,0,"Exit");}
    private static Fixture counter(){return new Fixture(Kind.SELLER,0,66,100,30,"Trade");}
    private static final Fixture[][] LAYOUTS={
        {exit(),counter(),new Fixture(Kind.STOVE,-123,26,82,44,""),
            new Fixture(Kind.TEA,123,24,80,40,""),new Fixture(Kind.TABLE,-136,163,66,60,""),
            new Fixture(Kind.TABLE,136,163,66,60,""),new Fixture(Kind.PLANT,158,295,36,36,"")},
        {exit(),counter(),new Fixture(Kind.BOOKS,-119,19,100,34,""),
            new Fixture(Kind.BOOKS,119,19,100,34,""),new Fixture(Kind.TABLE,128,165,83,56,""),
            new Fixture(Kind.PLANT,-156,112,38,38,""),new Fixture(Kind.BOOKS,-133,312,91,36,"")},
        {exit(),counter(),new Fixture(Kind.TOOLS,-118,29,97,46,""),
            new Fixture(Kind.STOVE,123,24,84,42,""),new Fixture(Kind.TOOLS,130,180,86,42,""),
            new Fixture(Kind.CHEST,-152,151,55,43,"")},
        {exit(),new Fixture(Kind.BENCH,-120,36,94,50,"Workplace"),
            new Fixture(Kind.CUSTOMER,0,65,88,27,"Counter"),
            new Fixture(Kind.SHELF,119,23,96,39,"Bookshelf"),
            new Fixture(Kind.CHEST,-148,151,62,46,"Storage"),
            new Fixture(Kind.PLANT,150,149,35,35,"")}
    };
    final int id;
    double x,y=216,yaw,tilt=.20,walk;
    boolean reading;
    int spread,answer;

    Room(Mark entrance,int level){
        id=entrance.kind().equals("stall")?STALL:entrance.slot();
        spread=level;
    }
    Fixture[] furniture(){return LAYOUTS[id];}
    boolean stall(){return id==STALL;}
    boolean clear(double px,double py,double radius){
        if(abs(px)>HALF-radius || py<radius || py>LENGTH-radius)return false;
        for(Fixture f:furniture()){
            if(f.kind!=Kind.DOOR && f.distance(px,py)<radius)return false;
            if((f.kind==Kind.SELLER || f.kind==Kind.CUSTOMER) && py<51 && abs(px)<radius+13)return false;
        }
        return true;
    }

    Fixture nearby(){
        Fixture closest=null;
        double best=Double.POSITIVE_INFINITY;
        for(Fixture f:furniture()){
            if(f.label.isEmpty()) continue;
            double distance=f.distance(x,y);
            if(distance>48)continue;
            // In a narrow aisle, prefer the station in view to one behind the keeper.
            double dx=f.x-x,dy=f.y-y;
            double facing=(dx*sin(yaw)-dy*cos(yaw))/max(1,hypot(dx,dy));
            double score=distance+36*max(0,-facing);
            if(score<best){best=score;closest=f;}
        }
        return closest;
    }

    void move(double dt,double side,double forward,boolean sprint){
        double len=hypot(side,forward);
        if(len==0 || reading)return;
        double step=dt*(sprint?133:88)/len;
        double a=x+(side*cos(yaw)+forward*sin(yaw))*step;
        double b=y+(side*sin(yaw)-forward*cos(yaw))*step;
        if(clear(a,y,11))x=a;
        if(clear(x,b,11))y=b;
        walk+=step*len*.11;
    }

    String prompt(Game g,Fixture f){
        if(f==null)return "";
        int item=g.selected();
        return switch(f.kind){
            case BENCH -> item<3?"Select a recipe with 1, 2, 6, 7 or 8":
                "E   "+(item>=6 && g.goods[item]>0?"Equip ":"Craft ")+Game.ITEMS[item]+
                    (item<6?"      R   Unpack":"");
            case CHEST -> (item<3?"E   Store "+Game.ITEMS[item]+"      R   Take one      ":"")+"F   Store all";
            case SHELF -> "E   Read the Book of Memories";
            case SELLER -> "E   Trade with "+SELLERS[id]+(id==0 && g.level==2 && !g.delivered?"     R   Deliver 2 teas + 1 jam":"");
            case CUSTOMER -> g.visitor.ready()?"E   Serve "+g.visitor.name()+"  •  "+Game.ITEMS[g.visitor.order()]:"Waiting for a visitor";
            case DOOR -> "E   Return to the village";
            default -> "";
        };
    }

    String detail(Game g,Fixture f){
        if(f==null)return "Walk up to "+(stall()?"a station or the counter":"the seller to trade");
        int item=g.selected();
        return switch(f.kind){
            case BENCH -> item<3?"The workbench uses carried and stored ingredients":g.recipe(item);
            case CHEST -> "Stored   •   "+g.stock[0]+" leaf     "+g.stock[1]+" berry     "+g.stock[2]+" shard     •     Satchel  "+g.total()+"/"+g.capacity();
            case SELLER -> OFFERS[id]+"     •     You have "+g.supply((id+1)%3)+" to trade";
            case SHELF -> g.pages()+" / 16 pages recovered";
            case CUSTOMER -> "Each order earns 3 glowcoins";
            default -> "";
        };
    }

    void interact(Game g,boolean alternate){
        Fixture f=nearby();
        if(f==null){g.say(detail(g,null));return;}
        switch(f.kind){
            case DOOR -> g.leave();
            case SELLER -> {
                if(alternate){
                    if(id==0 && g.level==2 && !g.delivered)g.deliver();
                } else g.trade(id);
            }
            case CUSTOMER -> g.serve();
            case SHELF -> reading=true;
            case CHEST -> g.transfer(alternate);
            case BENCH -> {
                if(g.selected()<3)g.say("Select the item you want to make on the hotbar.");
                else g.craft(g.selected(),alternate);
            }
        }
    }
}
