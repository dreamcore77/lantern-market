package market;

import javafx.scene.canvas.GraphicsContext;
import static java.lang.Math.*;
import static market.Room.*;

/** Perspective rooms, sharing the village camera projection and world-space drawing. */
final class Interior extends Projection {
    private static final String WOOD="#763d35", DARK="#422633", OAK="#c67b4e", BRASS="#e6ac58";
    private static final String[] WALLS={"#456a61","#465076","#754548","#645569"};
    private static final String[] CLOTH={"#a74653","#3c7085","#516070","#b24b44"};
    private static final String[] COATS={"#b86088","#537da4","#bf7349","#8e76af"};
    private static final String[] SPINES={"#c8634a","#416475","#a67748","#734257","#509183","#e1a563"};
    private Room r;
    private static final int H=129;
    Interior(GraphicsContext c){super(c);}

    // u runs along the wall. The height is measured up from the floor.
    private void panel(int side,String color,double u,double width,double bottom,double top){
        switch(side){
            case 0 -> wall(color,u,0,width,0,bottom,top);
            case 1 -> wall(color,HALF,u,0,width,bottom,top);
            case 2 -> wall(color,u,LENGTH,width,0,bottom,top);
            case 3 -> wall(color,-HALF,u,0,width,bottom,top);
        }
    }
    private void window(int side,double u){
        panel(side,DARK,u-38,76,33,102);
        panel(side,OAK,u-35,70,37,100);
        for(int i=0;i<6;i++)panel(side,new String[]{"#977092","#775e8a","#4e5382","#354773","#263760","#1a294d"}[i],
            u-32,64,39+i*9.7,49+i*9.7);
        for(int i=0;i<14;i++){
            int h=61+i*31%33;
            panel(side,"#ffe7bd",u-29+i*23%56,.9,h,h+1.1);
        }
        for(int i=0;i<7;i++){
            double a=u-32+i*9,top=45+i*13%14;
            panel(side,"#2c2846",a,10,39,top);
            panel(side,"#ffbf74",a+3,2,top-5,top-2);
        }
        for(int i=-1;i<=1;i++)panel(side,WOOD,u-1.1+16*i,2.2,38,98);
        panel(side,WOOD,u-33,66,68,70);
        panel(side,BRASS,u-41,82,33,36);
        for(int d:new int[]{-1,1}){
            for(int j=0;j<7;j++){
                double w=9+abs(3-j)*2.8;
                panel(side,CLOTH[r.id],u+d*37-w/2,w,38+j*9,48+j*9);
            }
            panel(side,GOLD,u+d*37-6,12,65,68);
        }
    }

    private void shell(){
        rect(DARK,0,0,1280,720);
        floor("#512e39",-HALF,0,HALF*2,LENGTH,H);
        for(int y=0;y<LENGTH;y+=56)floor("#2b1d2b",-HALF,y,HALF*2,9,H-1);
        for(int j=0;j<21;j++){
            floor(j%2==0?"#905038":"#874937",-HALF,j*16,HALF*2,15.65,0);
            for(int i=0;i<3;i++){
                double a=-HALF+14+i*129+(j*39)%93;
                floor("#55303a",a,j*16,.7,16,0);
                floor("#db976537",a+3,j*16+6,21,1,0);
            }
        }
        // Woven runner between the entrance and the counter.
        floor("#4d2a35",-75,92,150,230,.1);
        floor(BRASS,-72,95,144,224,.2);
        floor(CLOTH[r.id],-70,97,140,220,.3);
        for(int d:new int[]{-1,1}){
            floor("#e7ad6c",61*d-1,98,2,217,.4);
            for(int i=0;i<16;i++){
                double x=d*66,y=103+i*13.8;
                face("#ffd48e",project(x-2,y,.5),project(x,y-4,.5),project(x+2,y,.5),project(x,y+4,.5));
            }
        }
        for(int i=0;i<3;i++){
            double y=139+i*67;
            for(int s=0;s<3;s++){
                double v=30-s*8;
                face(s==1?CLOTH[r.id]:"#d8a364",project(-v,y,.5),project(0,y-v,.5),project(v,y,.5),project(0,y+v,.5));
            }
        }

        for(int side=0;side<4;side++){
            double start=side%2==0?-HALF:0,width=side%2==0?2*HALF:LENGTH;
            panel(side,WALLS[r.id],start,width,0,H);
            panel(side,WOOD,start,width,0,31);
            for(int i=0;i<26;i++)panel(side,"#492730",start+width*i/26,1,0,31);
            for(int i=0;i<=6;i++){
                double a=start+(width-6)*i/6;
                panel(side,DARK,a,6,0,H);
                panel(side,"#9d573c",a+1,3,32,H-8);
            }
            for(int j:new int[]{2,31,110,124}){
                panel(side,DARK,start,width,j-2,j+4);
                panel(side,j==31?BRASS:OAK,start,width,j+2,j+3);
            }
            if(side==0)window(side,0);
            else if(side==2){
                window(side,-110);window(side,110);
                panel(side,DARK,-36,72,0,94);
                for(int i=0;i<6;i++)panel(side,WOOD,-30+i*10,9,0,87);
                panel(side,BRASS,-31,62,81,84);
                panel(side,BRASS,20,5,39,44);
                panel(side,GOLD,-30,60,0,1.3);
            }else {window(side,89);window(side,245);}
        }
    }

    private void block(double x,double y,double w,double d,double base,double h,String front,String side,String top){
        if(camX<x) wall(side,x,y,0,d,base,base+h);
        if(camX>x+w) wall(side,x+w,y,0,d,base,base+h);
        if(camY<y) wall(side,x,y,w,0,base,base+h);
        if(camY>y+d) wall(front,x,y+d,w,0,base,base+h);
        if(eye>base+h)floor(top,x,y,w,d,base+h);
    }

    private void shelf(Fixture f){
        double x=f.left(),y=f.front(),w=f.w();
        block(x,y-f.d(),w,f.d(),0,94,DARK,"#5f3333",OAK);
        if(camY<=y)return;
        for(int row=0;row<4;row++){
            double z=4+row*22;
            for(int i=0;i<12;i++){
                double u=x+5+i*(w-10)/12;
                if(row==1 && f.kind()==Kind.SHELF && i>=4 && i<8)continue;
                double h=11+(i*17+row*31)%8;
                wall(SPINES[(row*7+i)%6],u,y,(w-10)/12-.7,0,z,z+h);
                wall("#eeb577",u,y,(w-10)/12-.7,0,z+h-4,z+h-3);
            }
            wall(OAK,x,y,w,0,z-3,z);
        }
        for(double a:new double[]{x,x+w-5})wall(WOOD,a,y,5,0,0,94);
        wall(BRASS,x-2,y,w+4,0,90,93);
        if(f.kind()==Kind.SHELF){
            wall("#33737a",f.x()-9,y,18,0,26,46);
            wall(GOLD,f.x()-8,y,2,0,26,46);
            wall(GOLD,f.x()-1,y,2,0,30,42);
            wall(GOLD,f.x()-4,y,8,0,35,37);
        }
    }

    private void stove(Fixture f){
        double x=f.left(),y=f.front(),w=f.w();
        block(x+12,y-f.d(),w-24,f.d()-8,0,H,"#714345","#4d2a35","#52343a");
        block(x,y-f.d(),w,f.d(),0,63,"#9e5945","#613444",OAK);
        if(camY<y)return;
        for(int i=0;i<6;i++){
            wall("#734443",x,y,w,0,i*10,i*10+1);
            for(int j=0;j<3;j++)wall("#734443",x+(i%2*10+j*22),y,1,0,i*10,i*10+10);
        }
        wall(DARK,x+12,y,w-24,0,3,45);
        for(int i=0;i<7;i++){
            double u=x+16+i*(w-32)/7;
            double h=22+sin(clock*6+i*7)*9;
            wall("#eb713c",u,y,(w-32)/7,0,5,h);
            wall("#ffd96c",u,y,(w-32)/7,0,5,h*.65);
        }
        wall(OAK,x-4,y,w+8,0,60,65);
    }
    private void chest(Fixture f){
        double x=f.left(),y=f.front(),w=f.w();
        block(x,y-f.d(),w,f.d(),0,31,"#ae6038",WOOD,"#dc8752");
        if(camY>y){
            wall(DARK,x,y,w,0,21,23);
            for(double u:new double[]{x+7,x+w-11})wall(DARK,u,y,4,0,0,31);
            wall(BRASS,x+w/2-5,y,10,0,17,26);
            wall(DARK,x+w/2-1,y,2,0,19,23);
        }
        if(eye>31)for(double u:new double[]{x+7,x+w-11})floor(DARK,u,y-f.d(),4,f.d(),31);
    }
    private void table(Fixture f){
        double x=f.left(),y=f.front(),w=f.w();
        block(x+2,y-f.d()+2,w-4,f.d()-4,0,24,WOOD,DARK,WOOD);
        block(x-1,y-f.d()-1,w+2,f.d()+2,24,4,OAK,"#894635","#da8a56");
        if(camY>y) {
            for(int i=0;i<8;i++)wall("#4e2935",x+3+i*(w-6)/8,y,(w-6)/8-.8,0,3,21);
            wall(BRASS,x,y,w,0,23,25);
            wall(CLOTH[r.id],x+w*.31,y,w*.38,0,6,24);
            wall(GOLD,x+w*.31,y,w*.38,0,8,10);
        }
        if(eye>28)floor(CLOTH[r.id],x+w*.31,y-f.d(),w*.38,f.d(),28.1);
    }

    private void furniture(Fixture f){
        double x=f.x(),y=f.y();
        if(f.kind()==Kind.DOOR)return;
        floor("#30142a55",f.left()-4,y-f.d()/2,f.w()+8,f.d()+7,.5);
        // Keep the cabinet faces and their inlaid details in one depth layer.
        Vertex center=project(x,y,0);
        if(center.depth()<-80)return;
        layers.add(new Layer(center.depth(),()->{
            switch(f.kind()){
                case SHELF,BOOKS -> shelf(f);
                case CHEST -> chest(f);
                case STOVE -> stove(f);
                case PLANT -> block(x-10,y-10,20,20,0,20,"#c47550","#844b42",DARK);
                default -> table(f);
            }
        }));
        switch(f.kind()){
            case CUSTOMER,SELLER -> {
                boolean seller=f.kind()==Kind.SELLER;
                if(seller || g.visitor.ready()){
                    sprite(x,y-24,0,1.35,()->person(0,0,1,0,COATS[r.id],false));
                    sprite(x+23,y+5,36,.55,()->icon(seller?new int[]{3,0,2}[r.id]:g.visitor.order(),0,0,1));
                }
                candle(x-32,y+4,28);
            }
            case PLANT -> sprite(x,y+8,18,1,()->{
                for(int i=-3;i<=3;i++){
                    at(0,0,1);c.rotate(i*21);
                    oval(i%2==0?"#6aa873":"#477a5c",0,-19,6,20);
                    line("#9bc980",.7,0,0,0,-33);end();
                }
            });
            case STOVE -> sprite(x,f.front()+1,21,1,()->glow("#ffab4b",0,0,54,.44));
            case SHELF -> sprite(x,f.front()+1,37,1,()->{
                glow(GOLD,0,0,19,.49);spark(0,0,4,PAPER);
            });
            case TEA,TABLE -> {
                if(r.id==1){
                    sprite(x,y+5,35,1,()->icon(8,0,0,.68));candle(x+22,y+3,28);
                }else {
                    sprite(x-12,y+4,34,1,()->icon(3,0,0,.54));
                    sprite(x+12,y+4,34,1,()->icon(3,0,0,.54));
                }
            }
            case BENCH,TOOLS -> {
                boolean bench=f.kind()==Kind.BENCH;
                candle(x-33,y+10,28);
                sprite(x,y+8,40,1,()->icon(bench && g.selected()>=3?g.selected():6,0,0,.87));
                sprite(x+28,y+5,37,1,()->icon(bench?2:7,0,0,.7));
            }
        }
    }

    private void candle(double x,double y,double z){
        sprite(x,y,z,1,()->{
            rect("#f4cc8a",-2,-10,4,10);
            glow("#ffbc53",0,-12,26,.61);
            oval("#fff4b7",0,-12,1.6,3+.6*cos(clock*7+x));
        });
    }

    private void lantern(double x,double y,double z){
        sprite(x,y,z,1,()->{
            line("#342338",1,0,0,0,z-H);
            glow("#ffac58",0,0,61,.38+.04*cos(clock*2+x));
            box("#f07e40",-9,-13,18,26,10);
            box("#ffcd68",-7,-12,14,24,10);
            rect(DARK,-7,-15,14,3);rect(DARK,-7,12,14,3);
            spark(0,0,7,PAPER);
            line("#e1914a",1.3,0,15,0,22);dot(GOLD,0,22,1.8);
        });
    }

    private void label(Fixture f){
        if(f.label().isEmpty())return;
        double height=switch(f.kind()){
            case SHELF->99;case SELLER,CUSTOMER->76;case DOOR->84;case CHEST->46;default->65;
        };
        Vertex p=project(f.x(),f.y(),height);
        if(p.depth()<48)return;
        double x=640+F*p.x()/p.depth(),y=horizon+F*p.height()/p.depth();
        if(x<55 || x>1225 || y<100 || y>460)return;
        String s=f.kind()==Kind.SELLER?SELLERS[r.id]:f.label();
        double w=30+s.length()*8.5;
        box("#1b2032ed",x-w/2,y-17,w,33,14);
        mid(s,x,y+5,16,PAPER);spark(x,y+24+sin(clock*3)*2,6,GOLD);
    }

    void draw(Game game,double t){
        g=game;r=g.room;clock=t;layers.clear();
        sn=sin(r.yaw);cs=cos(r.yaw);
        double boom=0;
        if(!g.first)for(int i=4;i<=112;i+=4){
            if(!r.clear(r.x-i*sn,r.y+i*cs,4))break;
            boom=i;
        }
        eye=39+boom*.23;camX=r.x-boom*sn;camY=r.y+boom*cs;
        horizon=360-r.tilt*F;
        shell();
        for(Fixture f:r.furniture())furniture(f);
        for(int d:new int[]{-1,1}){
            lantern(d*59,49,94);lantern(d*130,220,100);
        }
        if(boom>=77)sprite(r.x,r.y,0,.83,()->{
            person(0,0,1,r.walk,"#389891",true);
            bar.held(g,false);
        });
        paintLayers();
        fade("#120f2399","#160b1700",0,153);
        fade("#160b1700","#100b20c2",515,205);
        if(r.reading)return;
        for(Fixture f:r.furniture())label(f);
        if(boom<77)bar.held(g,true);
        box("#101b2dee",24,22,296,82,22);
        left(NAMES[r.id],43,56,22,PAPER);
        left("Sheltered     •     "+g.profile.coins+" glowcoins",43,85,16,MINT);
        box("#101b2dee",497,23,286,42,19);
        mid("Esc   Leave     /     E   Interact",640,50,16,PAPER);
        if(r.stall()){
            box("#101b2dee",24,115,296,41,17);
            mid(g.visitor.ready()?g.visitor.name()+" wants "+Game.ITEMS[g.visitor.order()]:"Next visitor approaching",172,141,16,GOLD);
        }
        Fixture f=r.nearby();
        String action=r.prompt(g,f),detail=r.detail(g,f);
        if(action.isEmpty()){
            box("#101b2de8",24,628,326,50,16);
            centerFit(detail,187,659,16,PAPER,300);
        }else{
            if(!detail.isEmpty()){
                box("#101b2de8",354,477,572,38,16);
                centerFit(detail,640,502,16,PAPER,542);
            }
            box("#ffe2a4",385,521,510,44,21);
            centerFit(action,640,550,18,INK,480);
        }
        if(g.ttl>0){
            box("#101b2df5",394,417,492,41,17);
            centerFit(g.notice,640,444,17,GOLD,450);
        }
    }
}
