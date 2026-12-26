package market;
import java.util.*;
import javafx.application.Platform;
import javafx.scene.canvas.Canvas;
import javafx.scene.image.PixelFormat;
import javafx.scene.input.KeyCode;
import java.awt.image.BufferedImage;
import javax.imageio.ImageIO;
import java.io.File;
import static java.lang.Math.*;
import static market.Interface.Screen;
final class Illustrations {
 static Game fresh(int i){Game.Profile p=new Game.Profile();p.unlocked=i;return new Game(p,i);}
 static List<Village.Mark> marks(Game g,String kind){return g.marks.stream().filter(m->m.kind().equals(kind)).toList();}
 static Village.Mark find(Game g,String kind){return marks(g,kind).getFirst();}
 static void use(Game g,Village.Mark m){g.x=m.x();g.y=m.y();if(g.nearest()!=m)throw new Error(m.name());g.interact();}
 static void all(Game g,String k){for(var m:marks(g,k))use(g,m);}
 static void aim(Game g,Village.Mark m,int d){g.x=m.x();g.y=m.y()+d;g.yaw=0;g.tilt=.19;g.first=true;g.time=1;g.ttl=0;
 if(!g.used(m) && g.nearest()!=m)g.y=m.y()+24;}
 static Canvas c; static Interface ui;
 static void snap(Game g,String name)throws Exception{screen(g,name,Screen.PLAY);}
 static void screen(Game g,String name,Screen screen)throws Exception{
    ui.g=g;ui.go(screen);ui.frame(0);
    var pixels=c.snapshot(null,null).getPixelReader();
    var image=new BufferedImage(1280,720,BufferedImage.TYPE_INT_ARGB);
    int[] rgb=new int[1280*720];
    pixels.getPixels(0,0,1280,720,PixelFormat.getIntArgbInstance(),rgb,0,1280);
    image.setRGB(0,0,1280,720,rgb,0,1280);
    ImageIO.write(image,"png",new File("target/"+name+".png"));
 }
 static void explore()throws Exception{
    c=new Canvas(1280,720);ui=new Interface(c.getGraphicsContext2D(),()->{},()->{});
    ui.status="";
    Game g=fresh(0);g.x=362;g.y=450;g.yaw=0;g.time=1;
    snap(g,"third");g.first=true;g.tilt=.14;snap(g,"first");
    g.enter(find(g,"stall"));g.room.x=-112;g.room.y=93;g.stock=new int[]{1,0,1};g.select(6);
    System.out.println("At 93 "+g.room.nearby().kind());snap(g,"work");g.room.yaw=PI;System.out.println("Turned "+g.room.nearby().kind());snap(g,"turned");
    for(int y=75;y<130;y++)if(g.room.clear(-112,y,11)){
      g.room.y=y;g.room.yaw=0;var a=g.room.nearby();g.room.yaw=PI;var b=g.room.nearby();
      if(a!=null&&b!=null&&a.kind()!=b.kind()){System.out.println("difference "+y);if(y==96){g.select(0);g.stock=new int[]{2,3,3};g.bag[0]=1;snap(g,"south");g.room.yaw=0;g.select(6);snap(g,"north2");}}}
    g=fresh(0);all(g,"lamp");all(g,"page");g.bag=new int[]{3,3,3};g.enter(find(g,"stall"));g.room.x=-105;g.room.y=189;g.room.yaw=-.8;g.first=true;g.select(0);g.ttl=0;g.time=117;snap(g,"stock");g.deposit();screen(g,"won",Screen.WIN);screen(g,"upgrade",Screen.UPGRADES);g.buy(0);screen(g,"bought",Screen.UPGRADES);
    g=fresh(0);g.time=1;g.first=true;g.x=450;g.y=420;g.yaw=0;g.tilt=.1;g.stock=new int[]{1,2,3};g.craft(7,false);g.ttl=0;
    g.enemies.clear();g.enemies.add(new Game.Enemy(450,295));g.enemies.add(new Game.Enemy(888,552));
    for(int j=0;j<5;j++)g.tick(.025,0,0,false,true);snap(g,"bow");
    for(int j=0;j<8;j++)g.tick(.025,0,0,false,false);snap(g,"hit");
    g=fresh(1);all(g,"lamp");var m=marks(g,"firefly").get(1);aim(g,m,52);snap(g,"fly");g.interact();snap(g,"caught");
    g=fresh(6);all(g,"lamp");g.x=451;g.y=425;g.yaw=.88;g.time=35;g.ttl=0;snap(g,"orchard");
    g=fresh(3);g.marks.removeIf(obj->obj.kind().equals("item")||obj.kind().equals("page"));var rune=marks(g,"rune");use(g,marks(g,"lamp").get(0));use(g,marks(g,"lamp").get(2));aim(g,rune.get(0),49);snap(g,"leaf");use(g,rune.get(0));aim(g,rune.get(2),43);g.interact();if(g.runes!=0)throw new AssertionError("Wrong rune did not reset");snap(g,"mistake");all(g,"rune");aim(g,rune.get(2),48);snap(g,"song");
    g=fresh(5);var lamps=marks(g,"lamp");aim(g,lamps.get(0),65);g.interact();snap(g,"noCharm");g.stock=new int[]{20,20,20};
    for(var l:lamps){g.craft(5,false);use(g,l);}all(g,"page");all(g,"firefly");
    for(int j=0;j<4;j++){for(int k=0;k<110;k++)g.visitor.tick(.05);g.craft(g.visitor.order(),false);g.serve();}
    aim(g,find(g,"heartlight"),48);g.time=209;snap(g,"heart");g.interact();System.out.println("heart won "+g.won());
    g=fresh(7);Arrays.fill(g.profile.pages,0,14,true);all(g,"page");g.stock=new int[]{3,0,6};lamps=marks(g,"lamp");use(g,lamps.get(0));use(g,lamps.get(2));
    var signals=marks(g,"signal");for(var signal:signals){g.craft(5,false);if(signal==signals.get(2)){g.time=53;aim(g,signal,50);g.select(5);snap(g,"signal");}use(g,signal);}
    use(g,lamps.get(1));aim(g,find(g,"heartlight"),49);g.time=175;snap(g,"beacon");g.interact();g.enter(find(g,"stall"));g.room.reading=true;g.room.answer=0;g.solve(0);snap(g,"wrong");g.solve(1);System.out.println("beacon won "+g.won());screen(g,"end",Screen.WIN);
    g=fresh(1);g.time=1;for(int j=0;j<1500&&!g.dead();j++)g.tick(.025,0,0,false,false);
    screen(g,"loss",Screen.DEAD);
    g=fresh(0);ui.g=g;ui.go(Screen.PLAY);ui.key(KeyCode.M);System.out.println("M "+ui.screen);ui.key(KeyCode.ESCAPE);System.out.println("P "+ui.screen);screen(g,"pauses",Screen.PAUSE);
    ui.click(460,345);System.out.println("journey "+ui.screen);
 }
static void follow()throws Exception{
 for(boolean sprint:new boolean[]{false,true})for(boolean via:new boolean[]{false,true}){
  Game g=fresh(0);
  double[][] points=via?new double[][]{{480,422},{480,240},{559.5,200}}:new double[][]{{559.5,200}};
  int j=0,k=0;double path=0;double rem=0;
  while(k<200){
   double x=g.x,y=g.y,dx=points[j][0]-x,dy=points[j][1]-y;g.yaw=atan2(dx,-dy);
   g.tick(.025,0,1,sprint,false);k++;path+=hypot(x-g.x,y-g.y);
   rem=hypot(g.x-559.5,g.y-200);
   if(rem<33)break;
   if(j<points.length-1 && hypot(g.x-points[j][0],g.y-points[j][1])<=3)j++;
  }
  System.out.printf(Locale.US,"sprint %b via %b time %.3f walks %.2f ending %.2f,%.2f HP %d stamina %.1f remaining %.2f%n",sprint,via,k*.025,path,g.x,g.y,g.hp,g.stamina,rem);
  if(!sprint){g.first=false;g.tilt=.25;snap(g,via?"arrived":"blocked");}
 }
 Game g=fresh(7);Arrays.fill(g.profile.pages,0,14,true);all(g,"page");g.stock=new int[]{3,0,6};var lamps=marks(g,"lamp");use(g,lamps.get(0));use(g,lamps.get(2));
 var signals=marks(g,"signal");for(var m:signals){g.craft(5,false);if(m==signals.get(2)){g.x=m.x()-48;g.y=m.y()+16;g.yaw=atan2(48,16);g.tilt=.28;g.time=110;g.select(5);g.first=false;g.ttl=0;
 System.out.println("signal state "+g.map().clear(g.x,g.y,12)+" "+g.nearest().name());snap(g,"thirdsignal");g.first=true;g.tilt=.35;snap(g,"thirdsignal2");}use(g,m);}
 g=fresh(0);g.enter(find(g,"stall"));g.room.x=-112;g.room.y=93;g.stock=new int[]{1,0,1};g.select(6);g.first=false;snap(g,"work3");g.room.yaw=PI;snap(g,"turned3");
 g=fresh(0);g.enter(find(g,"stall"));g.room.x=119;g.room.y=82;g.room.reading=true;g.profile.pages[0]=true;snap(g,"partial");
 g=fresh(5);all(g,"page");g.stock=new int[]{12,12,12};for(var m:marks(g,"lamp")){g.craft(5,false);use(g,m);}all(g,"firefly");
 for(int j=0;j<4;j++){for(int k=0;k<110;k++)g.visitor.tick(.05);g.craft(g.visitor.order(),false);g.serve();}
 g.time=231;g.x=556;g.y=427;g.yaw=0;g.tilt=.22;g.ttl=0;System.out.println("heart state "+g.map().clear(g.x,g.y,12)+" "+g.nearest().name());snap(g,"festival");
} static void screens()throws Exception{
    c=new Canvas(1280,720);ui=new Interface(c.getGraphicsContext2D(),()->{},()->{});
    ui.status="";
    Game g=fresh(0);
    use(g,find(g,"page"));g.profile.coins=12;g.bag[0]=3;g.goods[3]=0;g.time=1;
    g.x=560;g.y=422;
    for(int k=0;k<2000&&!g.dead();k++)g.tick(.025,0,0,false,false);
    if(!g.dead())throw new Error();
    screen(g,"lostpage",Screen.DEAD);
    ui.click(640,500);
    System.out.println("retry "+ui.screen+" HP "+ui.g.hp+" pages "+ui.g.pages()+" tea "+ui.g.goods[3]+" coins "+ui.g.profile.coins+" bag "+ui.g.total()+" spawned pages "+marks(ui.g,"page").size()+" room "+ui.g.room);
    snap(ui.g,"retry");
    g=fresh(5);
    System.out.println("Guide: "+g.guide().name());
    g.stock[0]=1;System.out.println(g.guide().name());
    g.stock[2]=2;System.out.println(g.guide().name());
    snap(g,"gathered");
    g.craft(5,false);g.ttl=0;
    System.out.println(g.guide().name());snap(g,"forlamp");
    g.bag[0]=9;System.out.println(g.guide().name());
 }
 static void photos()throws Exception{
    c=new Canvas(1280,720);ui=new Interface(c.getGraphicsContext2D(),()->{},()->{});
    ui.status="";
    Game g=fresh(0);g.x=349;g.y=234;g.time=1;
    for(int j=0;j<1200;j++){
        g.tick(.025,0,0,false,false);
        Game.Enemy near=g.enemies.stream().min(Comparator.comparingDouble(e->Math.hypot(e.x-349,e.y-234))).get();
        if(Math.hypot(near.x-349,near.y-234)<100){g.yaw=Math.atan2(near.x-349,234-near.y);g.tilt=.18;snap(g,"chase2");break;}
    }
    g.interact();g.x=389;g.y=284;g.yaw=-.68;g.tilt=.25;
    for(int j=0;j<180;j++)g.tick(.025,0,0,false,false);
    g.first=true;g.tilt=.16;snap(g,"safe2");g.first=false;g.x=306;g.y=291;g.yaw=.75;g.tilt=.28;snap(g,"safe3");g.x=349;g.y=234;g.first=true;g.tilt=.08;g.yaw=Math.atan2(g.enemies.get(0).x-349,234-g.enemies.get(0).y);snap(g,"safe4");
    g=fresh(2);g.enter(find(g,"shop"));g.room.y=119;g.goods[3]=2;g.goods[4]=1;g.first=true;g.room.tilt=.14;snap(g,"nori");
    g=fresh(4);g.enter(find(g,"stall"));g.room.y=126;for(int j=0;j<130;j++)g.tick(.025,0,0,false,false);g.first=true;g.room.tilt=.14;snap(g,"service2");
    g=fresh(7);Arrays.fill(g.profile.pages,true);g.heart=true;
    g.enter(find(g,"stall"));g.room.reading=true;g.room.spread=2;g.room.answer=1;snap(g,"clue");
 }

}
