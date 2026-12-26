package market;

import javafx.scene.canvas.GraphicsContext;
import java.util.*;
import static java.lang.Math.*;
import static market.Village.*;

final class View extends Projection {
    View(GraphicsContext c){super(c);}
    private void ring(double x,double y,double radius){
        Vertex[] edge=new Vertex[48];
        for(int i=0;i<48;i++){
            double a=PI*i/24;
            edge[i]=project(x+radius*cos(a),y+radius*sin(a),.2);
        }
        face("#ffe36b33",edge);
        for(int i=0;i<48;i++){
            double a=PI*i/24,b=PI*(i+1)/24;
            face("#ffda71be",edge[i],edge[(i+1)%48],project(x+(radius-2)*cos(b),y+(radius-2)*sin(b),.3),
                 project(x+(radius-2)*cos(a),y+(radius-2)*sin(a),.3));
        }
    }
    private void structure(Block b){
        double x=b.x(),y=b.y(),w=b.width(),h=b.height(),mid=x+w/2;
        String kind=b.kind();
        if(kind.equals("water")){
            floor("#285577",x,y,w,h,0);
            for(int j=0;j<h-10;j+=15)floor("#81c5da80",x+12+(j*9)%80+7*sin(clock+j),y+j,30,1,0);
            return;
        }
        boolean shop=kind.equals("shop"),stall=kind.equals("stall"),plant=kind.equals("planter");
        if(plant) {
            for(int i=0;i<8;i++){
                double sx=x+6+(w-12)*(i*3%8)/7,sy=y+5+(h-10)*(i*5%8)/7;
                int j=i;
                sprite(sx,sy,23,1,()->{
                    oval("#316a56",0,0,9,6);
                    oval("#78a761",-3,-2,6,4);
                    dot(j%2==0?"#f6ac80":"#ebc4e3",0,-6,2.4);
                });
            }
        }
        double top=switch(kind){case "shop"->85;case "stall"->61;case "planter"->23;case "fountain"->14; default->31;};
        String sides=plant?"#234c4b":shop?"#663d46":stall?"#733f37":"#434455";
        String front=plant?"#326454":shop?"#a25e51":stall?"#ad6340":"#626078";
        double fx=clamp(camX,x,x+w),fy=clamp(camY,y,y+h);
        double depth=project(fx,fy,0).depth();
        layers.add(new Layer(depth,()->{
            if(camX<x) wall(sides,x,y,0,h,0,top);
            if(camX>x+w) wall(sides,x+w,y,0,h,0,top);
            if(camY<y) wall(sides,x,y,w,0,0,top);
            if(camY>y+h) wall(front,x,y+h,w,0,0,top);
            if(eye>top)floor(plant?"#518963":"#79738b",x,y,w,h,top);
            if(kind.equals("fountain")) {
                floor("#61b6cb",x+5,y+5,w-10,h-10,top);
                for(int i=0;i<5;i++){
                    double a=clock*2+i*1.25;
                    wall("#94eeffad",mid+sin(a)*14,y+h/2,2,0,top,top+24+11*cos(a));
                }
            }
            if(shop || stall) {
                if(camY>y+h) {
                    double frontY=y+h;
                    for(int i=0;i<5;i++)wall("#4a2d37",x+i*(w-5)/4,frontY,5,0,0,top);
                    wall("#573040",x,frontY,w,0,0,6);
                    wall("#573040",x,frontY,w,0,top-12,top-4);
                    wall("#412138",mid-20,frontY,40,0,0,56);
                    wall("#713a39",mid-16,frontY,32,0,0,53);
                    for(int j=0;j<4;j++)wall("#995139",mid-14+j*8,frontY,1,0,0,52);
                    wall("#ffcf72",mid+9,frontY,3,0,22,25);
                    for(int d:new int[]{-1,1}) {
                        double wx=mid+w*.29*d;
                        wall("#4c2533",wx-23,frontY,46,0,16,56);
                        for(int i=0;i<3;i++) for(int j=0;j<2;j++)
                            wall(j==0?"#ffb964":"#ffe39a",wx-20+i*14,frontY,12,0,19+j*18,35+j*18);
                    }
                    wall("#ebad64",x-3,frontY,w+6,0,top-5,top);
                    for(int i=0;i<12;i++){
                        double a=x+w*i/12;
                        double z=top-8-7*sin(PI*i/12);
                        wall("#392436",a,frontY,w/12,0,z,z+1);
                        if(i%2==1){
                            wall("#f59847",a-3,frontY,6,0,z-8,z);
                            wall("#ffe59d",a-2,frontY,4,0,z-7,z-1);
                        }
                    }
                }
                double ridge=top+(shop?43:24);
                Vertex left=project(x-6,y+h/2,ridge), right=project(x+w+6,y+h/2,ridge);
                if(camX<x)face("#4d3647",left,project(x-6,y,top),project(x-6,y+h,top));
                if(camX>x+w)face("#4d3647",right,project(x+w+6,y,top),project(x+w+6,y+h,top));
                int sections=stall?11:1;
                for(int i=0;i<sections;i++) {
                    double a=x-6+(w+12)*i/sections,bx=x-6+(w+12)*(i+1)/sections;
                    String roof=stall?(i%2==0?"#c74c44":"#ffe1a3"):(x<300?"#3e6771":x<680?"#554872":"#764259");
                    double eave=camY>y+h/2?y+h+6:y-6;
                    face(roof,project(a,eave,top),project(bx,eave,top),project(bx,y+h/2,ridge),project(a,y+h/2,ridge));
                    wall(roof,a,eave,bx-a,0,top-5,top);
                }
                if(shop){
                    for(int i=0;i<6;i++) {
                        double a=(h/2+6)*i/6;
                        wall("#ffffff29",x-6,camY>y+h/2?y+h+6-a:y-6+a,w+12,0,top+i*43./6,top+2+i*43./6);
                    }
                }
            }
        }));
    }
    private void mark(Mark m){
        boolean used=g.used(m);
        if(used && !m.kind().equals("lamp") && !m.kind().equals("signal") && !m.kind().equals("rune")) return;
        if(m.kind().equals("lamp") && used) ring(m.x(),m.y(),105);
        sprite(m.x(),m.y(),0,1,()->{
            double bob=2*sin(clock*2.7+m.x());
            switch(m.kind()) {
                case "lamp" -> lamp(0,0,1,used);
                case "item","page" -> {
                    boolean page=m.kind().equals("page");
                    oval("#19233288",0,0,10,3);
                    glow(page?"#ffdd88":TINT[m.slot()],0,-16,22,.55);
                    icon(page?8:m.slot(),0,-15+bob,page?.78:.66);
                    spark(5,-30+bob,3,PAPER);
                }
                case "firefly" -> {
                    glow(GOLD,0,-28+bob,29,.84);dot("#ffff8f",0,-28+bob,4);
                    oval(PAPER,-4,-31+bob,4,1.8);oval(PAPER,4,-31+bob,4,1.8);
                }
                case "shop","stall" -> {
                    double width=m.name().length()*3.5+10;
                    box("#1b2032ed",-width/2,-56,width,12,4);
                    centerFit(m.name(),0,-48,6,PAPER,width-4);
                    spark(0,-38+bob,4,GOLD);
                }
                default -> {
                    box("#443f5b",-13,-37,26,37,5);
                    box(used?GOLD:"#8276a0",-11,-35,22,32,4);
                    spark(0,-22,8,used?PAPER:MINT);
                    centerFit(m.name(),0,-7,4,INK,20);
                }
            }
        });
    }

    void draw(Game game,double t){
        g=game;clock=t;layers.clear();
        sn=sin(g.yaw);cs=cos(g.yaw);
        double boom=0;
        if(!g.first) for(int i=4;i<=112;i+=4){
            if(!g.map().clear(g.x-i*sn,g.y+i*cs,5))break;
            boom=i;
        }
        eye=36+boom*.30;camX=g.x-boom*sn;camY=g.y+boom*cs;
        horizon=360-g.tilt*F;
        sky(horizon,-g.yaw,t,g.level==3);
        fade(g.level==6?"#395454":"#4d5160","#233a40",horizon,724-horizon);
        for(int i=0;i<600;i++){
            double x=32+(i*429.3)%1050,y=36+(i*91.53)%652;
            Vertex p=project(x,y,0);
            if(p.depth()>25 && abs(p.x())<p.depth()+12)
                floor(i%2==0?"#9ac2ae26":"#1119313d",x,y,3+i%9,1+i%3,0);
        }
        for(int i=0;i<43;i++) {
            double x=30+i*25;
            floor("#d39d7844",x,405,23,20,0);
            floor("#d39d7844",x,430,23,20,0);
        }
        for(int i=0;i<27;i++) floor("#d39d7844",440,43+i*24,44,21,0);
        for(int j=0;j<4;j++)for(int i=0;i<(j<2?45:29);i++){
            double x=j<2?i*26:j==2?22:1098, y=j<2?(j==0?25:703):i*26;
            double size=.85+sin(i*83.1)*.25;
            sprite(x,y,0,size,()->{
                rect("#392e3c",-4,-42,8,42);
                for(int k=0;k<3;k++){
                    double a=-11-k*18,b=35-k*6;
                    poly(k==0?"#1e3941":k==1?"#285052":"#35605c",-b,a,0,a-54,b,a);
                }
            });
        }
        for(Block b:g.map().blocks())structure(b);
        for(Mark m:g.marks)mark(m);
        sprite(g.visitor.x,646,0,1,()->person(0,0,1,g.visitor.ready()?0:t*9,"#a979a3",false));
        for(Game.Enemy e:g.enemies) sprite(e.x,e.y,0,1,()->monster(0,0,1,t+e.x*.01,e.stun>0));
        for(Game.Bolt b:g.bolts) sprite(b.x,b.y,26,1,()->{glow(GOLD,0,0,12,1);spark(0,0,5,PAPER);});
        if(boom>=77)sprite(g.x,g.y,0,.85,()->{
            person(0,0,1,g.walk,"#389891",true);
            bar.held(g,false);
        });
        paintLayers();
        if(boom<77)bar.held(g,true);
        if(g.level==3)rain(t);
        if(g.immune>1.3)fade("#ff4f4900","#ff44447a",460,260);
        fade("#071123a6","#07112300",0,145);
        fade("#06112400","#061122a8",540,180);
        hud();
    }

    private void hud(){
        box("#101b2de8",24,22,292,142,24);
        left("EVENING  0"+(g.level+1)+"    /    08",44,49,14,GOLD);
        text(g.map().title(),44,79,25,PAPER,javafx.scene.text.TextAlignment.LEFT,250);
        left("Lamps    "+g.count("lamp")+"/3        Pages    "+g.found()+"/2",44,113,17,MINT);
        left(g.task(),44,142,17,PAPER);
        Mark target=g.guide();
        if(target!=null){
            box("#101b2de8",480,21,320,49,24);
            at(510,45,1);
            c.rotate(toDegrees(atan2(target.x()-g.x,g.y-target.y())-g.yaw));
            poly(GOLD,0,-13,10,10,0,6,-10,10);end();
            centerFit(target.name()+"    "+round(g.distance(target))+" m",656,52,18,PAPER,243);
        }
        if(g.safe()) {box("#153c3bea",555,82,170,34,17);mid("In lamplight",640,105,16,MINT);}
        Game.Enemy near=null;double best=170;
        for(var e:g.enemies) {
            double d=hypot(e.x-g.x,e.y-g.y);
            if(d<best){best=d;near=e;}
        }
        if(near!=null && !g.safe()){
            at(640,350,1);c.rotate(toDegrees(atan2(near.x-g.x,g.y-near.y)-g.yaw));
            poly(RED,0,-103,13,-86,0,-91,-13,-86);end();
        }
        if(g.selected()>=6 && g.heldItem()>=6){
            double cy=horizon+(eye-26)*F/(150+hypot(g.x-camX,g.y-camY));
            dot(INK,640,cy,4);dot(PAPER,640,cy,2.5);
            for(int d:new int[]{-1,1})line(PAPER,2,640+7*d,cy,640+13*d,cy);
        }
        box("#101b2de8",24,601,292,96,23);
        left("HEALTH   "+g.hp+" / 100",44,630,16,PAPER);
        left("T    Tea ×"+g.goods[3],210,630,15,GOLD);
        box("#482d3b",44,642,251,13,9);box(RED,44,642,g.hp*2.51,13,9);
        box("#263d4c",44,666,251,7,6);box(MINT,44,666,g.stamina*2.51,7,6);
        Mark m=g.nearest();
        if(m!=null){
            box("#ffe2a4",492,522,296,44,22);mid("E    "+m.name(),640,551,19,INK);
        }
        if(g.ttl>0){box("#101b2dee",386,466,508,42,19);centerFit(g.notice,640,493,17,PAPER,480);}
        box("#101b2de8",1034,539,223,158,22);
        at(1043,551,.182);
        for(Block b:g.map().blocks())
            rect(b.kind().equals("water")?"#285780":b.kind().equals("stall")?"#d18a61":"#506377",b.x(),b.y(),b.width(),b.height());
        for(Mark a:g.marks){
            if(a.kind().equals("lamp")){
                if(g.used(a)) dot("#ffcd5c55",a.x(),a.y(),105);
                dot(GOLD,a.x(),a.y(),21);
            } else if(!g.used(a)) {
                if(a.kind().equals("item"))dot(TINT[a.slot()],a.x(),a.y(),10);
                else if(a.kind().equals("page"))rect(PAPER,a.x()-14,a.y()-19,28,38);
                else dot(MINT,a.x(),a.y(),15);
            }
        }
        for(var e:g.enemies)dot(RED,e.x,e.y,24);
        at(g.x,g.y,1);c.rotate(toDegrees(g.yaw));
        poly("#ffffff",0,-46,30,30,0,19,-30,30);end();end();
        if(g.time==0 && g.ttl<=0){
            box("#111a2be6",308,465,664,43,20);
            mid("W A S D    Move      •      Drag to look      •      E    Interact      •      H    Guide",640,493,18,PAPER);
        }
    }
}
