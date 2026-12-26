package market;

import javafx.scene.canvas.GraphicsContext;
import javafx.scene.paint.*;
import javafx.scene.text.*;
import java.util.*;
import static java.lang.Math.*;

class Art {
    static final String INK="#10192a", PAPER="#fff0ce", GOLD="#ffc56c", MINT="#86dfbf", DIM="#adbdc5", RED="#ff8073";
    static final String[] TINT={"#89dc97","#dab0ff","#ffca6c","#91d7ce","#ef98ad",GOLD};
    final GraphicsContext c;
    private static final Map<String,Color> colors=new HashMap<>();
    private static final Map<String,Font> fonts=new HashMap<>();
    Art(GraphicsContext c){this.c=c;}

    static Color col(String s){return colors.computeIfAbsent(s,Color::web);}
    void rect(String s,double x,double y,double w,double h){c.setFill(col(s));c.fillRect(x,y,w,h);}
    void box(String s,double x,double y,double w,double h,double r){c.setFill(col(s));c.fillRoundRect(x,y,w,h,r,r);}
    void oval(String s,double x,double y,double rx,double ry){c.setFill(col(s));c.fillOval(x-rx,y-ry,rx*2,ry*2);}
    void dot(String s,double x,double y,double r){oval(s,x,y,r,r);}
    void line(String s,double w,double x,double y,double a,double b){
        c.setStroke(col(s));c.setLineWidth(w);c.strokeLine(x,y,a,b);
    }
    void poly(String s,double... xy){
        c.setFill(col(s));c.beginPath();c.moveTo(xy[0],xy[1]);
        for(int i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
        c.closePath();c.fill();
    }
    void glow(String s,double x,double y,double r,double alpha) {
        Color color=col(s);
        c.setFill(new RadialGradient(0,0,x,y,r,false,CycleMethod.NO_CYCLE,
            new Stop(0,color.deriveColor(0,1,1,alpha)),new Stop(1,color.deriveColor(0,1,1,0))));
        c.fillOval(x-r,y-r,2*r,2*r);
    }
    void fade(String a,String b,double y,double h){
        c.setFill(new LinearGradient(0,y,0,y+h,false,CycleMethod.NO_CYCLE,new Stop(0,col(a)),new Stop(1,col(b))));
        c.fillRect(0,y,1280,h);
    }
    void text(String t,double x,double y,int size,String color,TextAlignment align,double width){
        if(t==null)return;
        c.setFont(fonts.computeIfAbsent(""+size,k->Font.font(size>=28?"Georgia":"Segoe UI",
            size>=28?FontWeight.NORMAL:FontWeight.SEMI_BOLD,size)));
        c.setTextAlign(align);c.setFill(col(color));c.fillText(t,x,y,width);
    }
    void mid(String t,double x,double y,int size,String color){text(t,x,y,size,color,TextAlignment.CENTER,1250);}
    void left(String t,double x,double y,int size,String color){text(t,x,y,size,color,TextAlignment.LEFT,1220);}
    void centerFit(String t,double x,double y,int size,String color,double width){text(t,x,y,size,color,TextAlignment.CENTER,width);}
    void at(double x,double y,double s){c.save(); c.translate(x,y); c.scale(s,s);}
    void end(){c.restore();}
    void spark(double x,double y,double r,String s){
        poly(s,x,y-r,x+r*.22,y-r*.2,x+r*.74,y,x+r*.22,y+r*.2,x,y+r,x-r*.22,y+r*.2,x-r*.74,y,x-r*.22,y-r*.2);
    }

    void sky(double horizon,double offset,double time,boolean rain){
        double h=max(20,horizon);
        fade(rain?"#13233c":"#172340",rain?"#758598":"#db8791",0,h+5);
        for(int i=0;i<100;i++){
            double x=(i*373.3+offset*70+12800)%1280,y=(i*71.7)%max(10,h*.78);
            dot("#fff4d3ad",x,y,1+.5*sin(time+i));
        }
        double moon=925+180*sin(offset);
        glow("#ffce99",moon,h*.43,155,.53);
        dot("#fff0c8",moon,h*.43,42);
        for(int j=0;j<3;j++){
            String color=new String[]{"#645777","#3c4264","#263653"}[j];
            for(int i=-2;i<18;i++){
                double x=i*92+offset*35%92, y=h-100+30*j+sin(i*13.8+j*4)*39;
                poly(color,x-110,h+2,x,y,x+127,h+2);
            }
        }
        for(int i=-1;i<47;i++){
            double x=30*i+offset*55%30, top=h-33+17*sin(i*321.2);
            rect("#202b46",x,top,32,h-top+2);
            poly("#202b46",x-3,top,x+14,top-18,x+35,top);
            rect("#efb276",x+5,top+5,4,7);
        }
    }
    void rain(double t) {
        for(int i=0;i<234;i++){
            double y=(i*83.43+t*610)%765-35,x=(i*327.17-y*.24+1400)%1400;
            line("#c0e0ff60",1.3,x,y,x-5,y+22);
        }
    }

    void person(double x,double y,double s,double step,String coat,boolean back) {
        at(x,y,s);
        oval("#110f254d",0,0,15,3);
        for(int d:new int[]{-1,1}){
            double foot=d*(4+sin(step)*3.5);
            line("#2c263b",5,d*4,-12,foot,-3);
            box("#462c36",foot-3,-4,7,5,2);
        }
        poly("#1d283c",-8,-28,8,-28,13,-7,0,-5,-13,-7);
        poly(coat,-7,-28,7,-28,11,-9,0,-7,-11,-9);
        line("#e6b35a",1.3,-10,-11,10,-11);
        for(int d:new int[]{-1,1}){
            double arm=d*(11-sin(step)*2);
            line(coat,5,d*7,-24,arm,-16);
            dot("#f2ad78",arm,-15,2.4);
        }
        dot("#382336",0,-34,11);
        if(!back){
            oval("#ffcb90",0,-32,8,7.5);
            dot(INK,-3,-32,1.3);dot(INK,3,-32,1.3);
            oval("#ec9477",-5,-30,1.8,.8);oval("#ec9477",5,-30,1.8,.8);
        }
        poly("#d86a3f",5,-25,19,-22+sin(step),23,-15+sin(step),11,-18);
        box("#ffb44d",-9,-27,18,4,3);
        if(back){
            box("#5e3734",-7,-22,14,12,4);box("#aa6240",-6,-21,12,6,3);dot(GOLD,0,-16,1.5);
        }
        oval("#432d36",0,-39,15,3.8);
        poly("#985238",-14,-39,-9,-42,-6,-48,5,-50,10,-42,15,-39);
        poly("#dc9050",-14,-40,-6,-48,4,-49,-3,-42);
        line("#ffc771",2,-9,-43,9,-43);
        spark(6,-44,3.3,PAPER);
        end();
    }
    void monster(double x,double y,double s,double t,boolean hit){
        at(x,y,s);
        oval("#17112688",0,0,19,5);
        c.translate(0,2*sin(t*4));
        glow("#c05bd2",0,-24,40,.34);
        String black=hit?"#824875":"#180f2b";
        for(int i=0;i<5;i++){
            double a=sin(t*4+i);
            poly(black,(i-2)*6-5,-24,(i-2)*6+5,-22,(i-2)*8+6*a,-3+4*a);
        }
        poly(black,-13,-27,-19,-53,-6,-42,6,-42,19,-55,13,-27);
        oval(black,0,-29,16,19);
        for(int d:new int[]{-1,1}){
            poly("#ff627d",d*2,-28,d*12,-34,d*9,-27,d*4,-26);
            glow("#ff4157",d*6,-29,12,.64);
            dot("#fff3c2",d*6,-29,1.4);
        }
        end();
    }
    void lamp(double x,double y,double s,boolean lit){
        at(x,y,s);
        oval("#13223177",0,0,14,4);
        box("#302936",-8,-7,16,8,2);rect("#453345",-3,-52,6,47);
        rect("#a26241",-2,-45,1.6,38);
        for(int i=0;i<3;i++)rect("#db9354",-5,-46+14*i,10,2);
        glow(lit?GOLD:"#93cfff",0,-60,lit?65:32,lit?.85:.33);
        box("#472f43",-11,-75,22,28,5);
        box(lit?"#fff1a7":"#8fbad1",-9,-72,18,22,6);
        for(int d:new int[]{-1,1})line("#7c4438",1.3,d*6,-73,d*6,-49);
        poly("#623949",-16,-73,0,-85,16,-73);
        line("#f6ac61",2,-15,-73,15,-73);dot(GOLD,0,-84,3);
        spark(0,-61,8,lit?"#ffffff":"#e6f4ff");end();
    }

    void icon(int i,double x,double y,double s){
        at(x,y,s);
        switch(i) {
            case 0 -> {poly("#54ae79",-10,9,-12,-4,-1,-10,12,-12,9,1,1,9);
                poly("#b4ed85",-10,9,-12,-4,-1,-10,12,-12);line("#367c5c",2,-12,12,8,-8);}
            case 1 -> {line(MINT,3,0,0,5,-12);oval("#97e6a8",8,-9,6,3);
                dot("#965ece",-6,0,7);dot("#c085ed",6,1,7);dot("#ab79de",0,7,7);
                dot("#ffe3ff",-7,-3,2);dot("#ffe3ff",4,-1,2);}
            case 2 -> {poly("#e88937",0,14,-10,-1,1,-15,10,0);poly("#fff29c",-10,-1,1,-15,1,5);
                poly(GOLD,1,-15,10,0,1,5);}
            case 3 -> {dot("#98d1c5",9,2,6);dot(INK,9,2,3);box("#bcf3dc",-12,-4,21,15,7);
                oval("#ffbc60",-1,-4,10,3);line("#c0fff2",2,-4,-9,-2,-15);}
            case 4 -> {box("#de6787",-10,-7,20,19,6);box("#ecb879",-9,-11,18,5,2);
                rect(PAPER,-9,-1,18,7);dot(RED,0,2,3);}
            case 5 -> {poly("#ec814a",0,-14,12,0,0,14,-12,0);spark(0,0,11,PAPER);}
            case 6 -> {line("#c58851",4,-10,12,7,-7);spark(6,-6,10,GOLD);}
            case 7 -> {poly(GOLD,-11,-13,4,-7,10,0,4,7,-11,13,5,0);line(PAPER,1,-11,-13,-11,13);}
            default -> { c.rotate(12);box("#ffefd0",-10,-13,20,26,2);rect("#e9bb7b",-10,-13,3,26);
                for(int j=0;j<3;j++)line("#98634b",1.3,-4,-6+j*4,7,-6+j*4);dot("#ca5344",4,7,4);}
        }
        end();
    }
    void cart(double x,double y,double scale,double roll,double build){
        at(x,y,scale);
        for(int d:new int[]{-1,1}){
            at(32*d,0,1);c.rotate(roll);dot("#382538",0,0,11);dot("#ba7343",0,0,8);
            for(int j=0;j<3;j++){line("#5d3b39",2,-8,0,8,0);c.rotate(60);}
            dot(GOLD,0,0,2);end();
            rect("#704138",d*41-2,-30-build*44,4,45*build+21);
        }
        box("#633536",-52,-32,104,27,3);
        for(int j=0;j<3;j++)rect(j==1?"#a76141":"#bb7448",-50,-29+j*8,100,7);
        rect("#fba957",-56,-34,112,5);
        for(int j=0;j<4;j++)icon(j,-35+j*23,-41,.67);
        at(0,-52-build*29,1);
        for(int i=0;i<9;i++){
            double a=-58.5+i*13;
            String s=i%2==0?"#bd4643":"#ffe1a3";
            poly(s,a,0,a+13,0,(a+13)*.75,-19,a*.75,-19);
            oval(s,a+6.5,0,6.6,6);
        }
        end();end();
    }
    void house(double x,double y,double scale,boolean warm){
        at(x,y,scale);
        rect("#382c43",-60,-72,120,72);
        rect("#94504b",-56,-68,112,68);
        box("#352339",-13,-45,26,45,6);
        for(int d:new int[]{-1,1}){
            rect("#46293d",d*35-14,-52,28,36);
            if(warm)glow("#ff9e50",d*35,-33,55,.52);
            for(int i=0;i<2;i++) for(int j=0;j<2;j++)
                rect(warm?"#ffda82":"#4e4a68",d*35-11+12*i,-49+16*j,10,14);
        }
        poly("#35304b",-76,-65,-43,-102,43,-102,76,-65);
        for(int j=0;j<4;j++) line("#76405a",2,-47-j*7,-99+j*9,47+j*7,-99+j*9);
        line("#e1965c",3,-75,-65,75,-65);
        end();
    }
}
