package market;

import javafx.scene.canvas.GraphicsContext;
import static java.lang.Math.*;

final class Prologue extends Art {
    static final double LENGTH=6;
    static final String[] TITLES={"The road to Lumenfall","A cold welcome","The first bell","Under the lamp","Elian’s last wish"};
    static final String[] LINES={
        "In the rain, I pushed my cart up the last hill. A hundred windows glowed below.",
        "I raised my awning and asked about the empty streets. The sellers backed away.",
        "When the bell rang, everyone bolted their doors. I had nowhere to run.",
        "I struck a light. The shadows stopped at its edge. Across the square, one took Elian’s life.",
        "I built my stall where his stood. Inside his book, a note asked me to find the missing pages."
    };

    Prologue(GraphicsContext c){super(c);}
    void draw(double elapsed){
        int n=min(4,(int)(elapsed/LENGTH));
        double t=elapsed/LENGTH-n,p=clamp(t,0,1);
        sky(380,n*.9+p*.12,elapsed,n<2);
        if(n==0){
            fade("#516983","#b2c7cb",64,205);
            for(int i=0;i<12;i++){
                double cx=i*140-106-p*85,cy=95+35*cos(i*13.9);
                oval("#5b7088",cx,cy,137,47);oval("#50667e",cx-54,cy-24,85,58);
                poly("#455a71",cx-156,286,cx,212+29*cos(i),cx+149,286);
            }
        }
        rect("#273246",0,373,1280,380);
        for(int i=0;i<9;i++) house(i*158-10,395+sin(i)*10,1.12,n!=3 && (n!=2 || p<.35));
        for(int i=0;i<90;i++) {
            double x=(i*483.71)%1280,y=407+i*49%200;
            oval("#a1c6e427",x,y,5+i%28,1.4);
        }
        switch(n) {
            case 0 -> {
                for(int i=0;i<7;i++) house(595+105*i,451+18*cos(i),.78,true);
                poly("#1d2b37",0,512,330,427,550,392,720,445,1280,583,1280,720,0,720);
                line("#977361",8,0,516,550,392);
                double x=173+295*p,y=512-x*.221;
                at(x,y,1);c.rotate(-12);
                cart(0,-21,2.1,900*p,.08);
                person(-143,-8,2.85,35*p,"#429d98",p>.68);
                line("#ab6541",9,-122,-58,-87,-57);
                end();
            }
            case 1 -> {
                cart(403,518,2.4,0,min(1,p*2.7));
                person(528+110*p,526,3.3,17*p,"#499e9a",false);
                person(828+155*p,507,3.1,p*20,"#936397",p>.54);
                person(991+134*p,531,3.1,p*20,"#c4785e",p>.62);
                if(p>.28) {
                    box(PAPER,525,288,176,47,24);mid("Good evening?",613,318,19,INK);
                    if(p>.51){box(INK,885,285,233,46,22);mid("Get inside. Now.",1001,314,18,PAPER);}
                }
            }
            case 2 -> {
                cart(313,516,2.25,0,1);
                for(int i=0;i<3;i++) {
                    double a=min(1,p*2.1-i*.12);
                    if(a<1) person(570+i*173-100*a,503-108*a,3-1.6*a,42*p,"#b96866",true);
                }
                for(int i=0;i<3;i++) monster(-200-i*170+1000*p,491+sin(i)*40,3.4,elapsed+i,false);
                person(390+p*922,546,3.6,49*p,"#479e98",false);
                if(p<.29)mid("?",425+p*922,330,53,PAPER);
            }
            case 3 -> {
                boolean on=p>.19;
                darken(.35);
                if(on){glow(GOLD,339,432,305,.53);oval("#ffe29540",339,519,235,34);}
                lamp(330,516,3.85,on);
                person(223+min(p,.25)*560,529,3.2,min(p,.25)*39,"#458d92",true);
                monster(673-170*min(p,.21)+110*max(0,p-.22),523,3.45,elapsed,false);
                double fall=clamp((p-.57)*5,0,1);
                at(962,507,1);c.rotate(fall*90);
                person(0,0,3.1,0,fall>.3?"#242035":"#99639a",true);end();
                monster(1320-355*min(1,p/.58),503,3.5,elapsed+.9,false);
                if(p>.6){icon(8,918,465+sin(p*8)*23,1.55);glow(GOLD,918,446,42,.49);}
            }
            case 4 -> {
                lamp(322,518,3.8,true);
                cart(676,519,2.98,0,min(1,p*2));
                person(458+75*p,537,3.5,p*12,"#499e97",false);
                if(p>.38){
                    box("#523635",856,353,128,172,8);
                    for(int i=0;i<3;i++)rect("#b67249",864,366+i*52,112,9);
                    rect("#286177",889,380,45,38);spark(911,399,11,GOLD);
                    glow(GOLD,911,399,75,.38);
                    for(int i=0;i<3;i++)icon(8,735+166*i+35*sin(11*p+i),496-(p-.38)*524-i*48,1.5);
                    box("#101b2af0",805,287,218,40,13);
                    mid("Book of Memories",914,314,19,GOLD);
                }
            }
        }
        if(n<4)rain(elapsed);
        fade("#10192a00","#080f20ff",490,163);
        rect("#080f20",0,652,1280,68);
        rect("#080f20",0,0,1280,64);
        left("L A N T E R N    M A R K E T",48,41,17,GOLD);
        mid(TITLES[n],640,594,38,PAPER);
        mid(LINES[n],640,633,21,PAPER);
        for(int i=0;i<5;i++){
            int a=450+i*78;
            box("#475163",a,679,68,4,4);
            box(GOLD,a,679,68*(i<n?1:i==n?p:0),4,4);
        }
        darken(clamp((abs(p-.5)-.43)*11,0,.8));
    }
    void darken(double opacity){
        c.save();c.setGlobalAlpha(opacity);rect("#070d21",0,0,1280,720);end();
    }
}
