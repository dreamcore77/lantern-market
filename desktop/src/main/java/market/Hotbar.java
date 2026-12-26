package market;

import javafx.scene.canvas.GraphicsContext;
import javafx.scene.input.KeyCode;
import static java.lang.Math.*;

/** One layout for drawing, hit-testing and keyboard navigation in both scenes. */
final class Hotbar extends Art {
    private static final int[] SLOTS={6,7,0,1,2,3,4,5};
    private static final int X=384,Y=622,STEP=64;
    private static final String[] TIPS={
        "Ingredient  •  Tea, jam, charms and weapons",
        "Ingredient  •  Tea, jam and sun bow",
        "Ingredient  •  Charms and weapons",
        "T   Drink for up to 35 HP",
        "Serve at your counter or deliver to Nori",
        "Use at festival lamps or signal stations",
        "Space   Fire   •   1 damage","Space   Fire   •   2 damage"
    };
    Hotbar(GraphicsContext c){super(c);}
    static int atPoint(double x,double y){
        if(y<Y || y>=Y+67 || x<X || x>=X+STEP*SLOTS.length)return -1;
        return SLOTS[(int)((x-X)/STEP)];
    }
    static int key(KeyCode key){
        return switch(key){
            case DIGIT1,NUMPAD1 -> SLOTS[0];
            case DIGIT2,NUMPAD2 -> SLOTS[1];
            case DIGIT3,NUMPAD3 -> SLOTS[2];
            case DIGIT4,NUMPAD4 -> SLOTS[3];
            case DIGIT5,NUMPAD5 -> SLOTS[4];
            case DIGIT6,NUMPAD6 -> SLOTS[5];
            case DIGIT7,NUMPAD7 -> SLOTS[6];
            case DIGIT8,NUMPAD8 -> SLOTS[7];
            default -> -1;
        };
    }
    static int next(int item,int delta){
        for(int i=0;i<SLOTS.length;i++)
            if(SLOTS[i]==item)return SLOTS[floorMod(i+delta,SLOTS.length)];
        return SLOTS[0];
    }
    void draw(Game g,double mx,double my){
        int hover=atPoint(mx,my),selected=g.selected();
        box("#101b2df5",374,579,532,120,23);
        int display=hover>=0?hover:selected;
        String tip=TIPS[display];
        if(display<3 && g.room!=null)tip=g.bag[display]+" carried   •   "+g.stock[display]+" stored";
        if(display>=3 && g.goods[display]==0)tip="Make at your workbench";
        if(g.room!=null && display>=6 && g.goods[display]>0)tip="Outdoor weapon   •   "+(display-5)+" damage";
        centerFit(Game.ITEMS[display]+"     "+tip,640,606,16,hover>=0?PAPER:GOLD,492);
        for(int i=0;i<SLOTS.length;i++){
            int item=SLOTS[i],x=X+STEP*i,n=g.carried(item);
            boolean active=selected==item;
            box(active?GOLD:hover==item?MINT:"#324458",x+2,Y,60,67,16);
            box(active?"#59402f":"#1d3043",x+5,Y+3,54,61,12);
            left(""+(i+1),x+10,Y+17,12,active?GOLD:DIM);
            if(n==0)c.setGlobalAlpha(.48);
            icon(item,x+31,Y+31,1.02);
            c.setGlobalAlpha(1);
            mid(""+n,x+46,Y+58,15,n>0?PAPER:DIM);
            if(active)poly(GOLD,x+25,Y-5,x+39,Y-5,x+32,Y+3);
        }
    }

    void held(Game g,boolean first){
        int item=g.heldItem();
        if(item<0)return;
        if(first){
            at(966,546+sin(g.room==null?g.walk:g.room.walk)*5,1);
            poly("#287272",-2,26,38,19,132,195,32,195);
            poly("#389891",2,41,23,36,82,195,40,195);
            oval("#f2ad78",10,18,21,24);
            icon(item,item==6?31:1,0,2.4);
            oval("#ffca85",0,17,14,7);
            line(GOLD,7,0,49,47,37);
            end();
        }else icon(item,13,-17,.57);
    }
}
