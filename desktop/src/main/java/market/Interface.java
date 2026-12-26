package market;

import javafx.scene.canvas.GraphicsContext;
import javafx.scene.input.KeyCode;
import java.util.*;
import static java.lang.Math.*;
import static market.Village.*;

final class Interface extends Art {
    enum Screen {INTRO, START, PLAY, PAUSE, GUIDE, JOURNEY, RESTART, WIN, DEAD, UPGRADES}
    record Button(double x,double y,double w,double h,Runnable action){
        boolean contains(double a,double b){return a>=x && a<=x+w && b>=y && b<=y+h;}
    }
    final View view;
    final Interior inside;
    final Prologue intro;
    final List<Button> buttons=new ArrayList<>();
    final Set<KeyCode> keys=EnumSet.noneOf(KeyCode.class);
    final Runnable save,fullscreen;
    Chimes audio;
    Game g;
    Screen screen=Screen.INTRO;
    double elapsed,clock,mx,my;
    int requested,focus=-1;
    boolean replayIntro;
    boolean pointerHover=true;
    String status="Opening archive",failure;
    Interface(GraphicsContext c,Runnable save,Runnable fullscreen){
        super(c);view=new View(c);inside=new Interior(c);intro=new Prologue(c);this.save=save;this.fullscreen=fullscreen;
    }
    void go(Screen to){
        screen=to; focus=-1;keys.clear();buttons.clear();
        if(g==null)return;
        if(audio!=null && to==Screen.WIN)audio.play(523,659,784,1046);
        if(to!=Screen.PLAY)save.run();
    }
    void back(){
        if(screen==Screen.INTRO){elapsed=30;return;}
        switch(screen) {
            case GUIDE,JOURNEY,UPGRADES,RESTART -> go(g.dead()?Screen.DEAD:g.won()?Screen.WIN:Screen.PAUSE);
            case PAUSE,START -> go(Screen.PLAY);
            case PLAY -> go(Screen.PAUSE);
        }
    }
    void activate(Runnable r){
        Screen before=screen;
        boolean alreadyWon=g!=null && g.won();
        r.run();
        if(audio!=null && g!=null && before!=Screen.INTRO)audio.play(before==Screen.PLAY?784:523);
        if(g!=null && g.won() && !alreadyWon)
            go(Screen.WIN);
        if(screen==before && g!=null && screen!=Screen.INTRO)save.run();
    }
    boolean reading(){
        return screen==Screen.PLAY && g.room!=null && g.room.reading;
    }
    boolean click(double x,double y){
        if(screen==Screen.PLAY && !reading()){
            int item=Hotbar.atPoint(x,y);
            if(item>=0){activate(()->g.select(item));return true;}
        }
        for(Button b:buttons) if(b.contains(x,y)){activate(b.action);return true;}
        return false;
    }
    void scroll(double delta){
        if(screen!=Screen.PLAY || delta==0)return;
        int direction=delta>0?-1:1;
        if(reading())page(direction);
        else {pointerHover=false;g.select(Hotbar.next(g.selected(),direction));}
    }
    void page(int delta){
        g.room.spread=floorMod(g.room.spread+delta,8);
    }
    void closeBook(){g.room.reading=false;keys.clear();buttons.clear();save.run();}
    void key(KeyCode key) {
        if(key==KeyCode.F11){fullscreen.run();return;}
        if(screen==Screen.INTRO){
            if(key==KeyCode.ESCAPE||key==KeyCode.SPACE||key==KeyCode.ENTER)elapsed=30;
            return;
        }
        if(g==null)return;
        if(screen==Screen.PLAY && key==KeyCode.P){go(Screen.PAUSE);return;}
        if(reading()){
            if(!keys.add(key))return;
            switch(key){
                case ESCAPE,E -> closeBook();
                case RIGHT,D -> page(1);
                case LEFT,A -> page(-1);
                case UP,DOWN -> g.room.answer=floorMod(g.room.answer+(key==KeyCode.UP?-1:1),3);
                case ENTER -> activate(()->g.solve(g.room.answer));
            }
            return;
        }
        if(key==KeyCode.ESCAPE && screen==Screen.PLAY && g.room!=null){
            keys.clear();activate(g::leave);return;
        }
        if(key==KeyCode.ESCAPE || key==KeyCode.P){back();return;}
        if(screen!=Screen.PLAY){
            if(buttons.isEmpty())return;
            switch(key){
                case TAB,DOWN,RIGHT -> focus=(focus+1)%buttons.size();
                case UP,LEFT -> focus=Math.floorMod(focus-1,buttons.size());
                case ENTER,SPACE -> activate(buttons.get(max(0,focus)).action);
            }
            return;
        }
        if(!keys.add(key))return;
        int item=Hotbar.key(key);
        if(item>=0){pointerHover=false;activate(()->g.select(item));return;}
        switch(key){
            case E -> {
                Room previous=g.room;
                activate(g::interact);
                if(previous!=g.room || reading()){
                    keys.clear();keys.add(KeyCode.E);buttons.clear();
                }
            }
            case R -> {if(g.room!=null)activate(()->g.room.interact(g,true));}
            case F -> {
                if(g.room!=null && g.room.stall() && g.room.nearby()!=null && g.room.nearby().kind()==Room.Kind.CHEST)
                    activate(g::deposit);
            }
            case H -> go(Screen.GUIDE);
            case M -> go(Screen.JOURNEY);
            case T -> activate(g::tea);
            case V -> {
                g.first=!g.first;
                if(g.room!=null)g.room.tilt=g.first?.14:.20;
                else g.tilt=g.first?.14:.24;
            }
            case C -> {
                if(g.room==null){g.yaw=-.84;g.tilt=.24;}
                else {g.room.yaw=0;g.room.tilt=.20;}
            }
        }
    }
    void turn(double a,double b){
        if(screen!=Screen.PLAY || reading())return;
        if(g.room!=null){
            g.room.yaw=IEEEremainder(g.room.yaw+a,PI*2);
            g.room.tilt=clamp(g.room.tilt+b,-.23,.48);
        }else{
            g.yaw=IEEEremainder(g.yaw+a,PI*2);g.tilt=clamp(g.tilt+b,-.23,.48);
        }
    }
    int held(KeyCode... codes){for(KeyCode k:codes)if(keys.contains(k))return 1;return 0;}

    void frame(double dt) {
        buttons.clear();clock+=dt;
        if(screen==Screen.INTRO){
            int scene=(int)(elapsed/6);
            if(audio!=null && scene<5 && (elapsed==0 || elapsed+dt>=(scene+1)*6)) {
                switch(elapsed==0?0:scene+1) {
                    case 0 -> audio.play(330,494,659);
                    case 1 -> audio.play(392,440,370);
                    case 2 -> audio.play(147,131,110);
                    case 3 -> audio.play(165,247,494);
                    case 4 -> audio.play(330,392,494,659);
                }
            }
            elapsed+=dt;
            if(elapsed<30){
                intro.draw(elapsed);
                button("Skip intro   Esc",1050,12,190,40,false,()->elapsed=30);
                return;
            }
            if(g==null){
                rect(INK,0,0,1280,720);
                lamp(640,350,2,true);
                mid(failure==null?status+" …":failure,640,431,23,PAPER);
                return;
            }
            go(g.dead()?Screen.DEAD:g.won()?Screen.WIN:replayIntro?Screen.PAUSE:Screen.START);
        }
        if(screen==Screen.PLAY) {
            turn((held(KeyCode.L)-held(KeyCode.J))*dt*2.35,(held(KeyCode.K)-held(KeyCode.U))*dt*1.35);
            int health=g.hp,shots=g.bolts.size();
            g.tick(dt,held(KeyCode.D,KeyCode.RIGHT)-held(KeyCode.A,KeyCode.LEFT),
                held(KeyCode.W,KeyCode.UP)-held(KeyCode.S,KeyCode.DOWN),held(KeyCode.SHIFT)>0,held(KeyCode.SPACE)>0);
            if(audio!=null && g.hp<health)audio.play(110,82);
            if(audio!=null && g.bolts.size()>shots)audio.play(988);
            if(g.dead())go(Screen.DEAD);
        } else g.ttl-=dt;
        if(screen==Screen.PLAY){
            if(g.room!=null)inside.draw(g,clock);
            else view.draw(g,clock);
            if(reading()){book();return;}
            view.bar.draw(g,pointerHover?mx:-1,my);
            button("Guide   H",1035,25,104,41,false,()->go(Screen.GUIDE));
            button("Pause   P",1146,25,108,41,false,()->go(Screen.PAUSE));
            String time="%02d:%02d".formatted((int)g.time/60,(int)g.time%60);
            mid(status.isEmpty()?time:time+"    •    "+status,1144,91,15,PAPER);
            return;
        }
        sky(404,0,clock,false);rect("#1b2838",0,403,1280,317);
        for(int i=0;i<8;i++)house(90+i*163,487+cos(i)*35,1.2,true);
        lamp(105,618,3.8,true);lamp(1175,618,3.8,true);
        rect("#0a122396",0,0,1280,720);
        box("#101b2af7",154,50,972,620,36);
        box("#223345",185,125,910,1,1);
        left("L A N T E R N    M A R K E T",204,99,17,GOLD);
        mid("Evening "+(g.level+1)+"    /    "+g.map().location(),645,99,17,DIM);
        mid(g.profile.coins+" glowcoins",990,99,17,GOLD);
        switch(screen){
            case START -> start();
            case PAUSE -> pause();
            case GUIDE -> guide();
            case JOURNEY -> journey();
            case RESTART -> restart();
            case DEAD,WIN -> result();
            case UPGRADES -> upgrades();
        }
        if(g.ttl>0 && screen==Screen.UPGRADES)
            mid(g.notice,640,643,17,GOLD);
        else mid(status,640,643,14,DIM);
    }
    void button(String label,double x,double y,double width,double height,boolean gold,Runnable action) {
        Button b=new Button(x,y,width,height,action);
        boolean hover=b.contains(mx,my)||buttons.size()==focus;
        buttons.add(b);
        box(hover?"#ffdfa1":gold?GOLD:"#2b4053",x,y,width,height,20);
        centerFit(label,x+width/2,y+height/2+6,17,gold||hover?INK:PAPER,width-16);
    }
    void mainButton(String label,double y,Runnable action){button(label,456,y,368,48,true,action);}
    void backButton(){button("Back   Esc",533,564,214,44,false,this::back);}
    void title(String name,String hint){
        mid(name,640,184,39,PAPER);
        centerFit(hint,640,221,18,DIM,845);
    }
    void start(){
        mid("The Book of Memories",640,213,55,PAPER);
        mid(g.map().title()+"    •    Evening "+(g.level+1),640,257,22,GOLD);
        person(337,475,3.4,0,"#40958d",false);
        lamp(952,476,2.4,true);
        mid("Follow the gold arrow. Light the lamps.",640,334,20,PAPER);
        mid("Find two pages and keep your stall open.",640,372,20,PAPER);
        mid(g.task(),640,420,21,MINT);
        mid("WASD   Move     •     Drag   Look     •     E   Interact     •     H   Guide",640,479,17,DIM);
        mainButton(g.time==0?"Enter the village":"Continue journey",524,()->go(Screen.PLAY));
    }
    void pause(){
        title("Evening paused",g.map().title()+"     •     "+g.pages()+" of 16 pages");
        mainButton("Resume",256,this::back);
        String[] names={"Journey","Upgrades","Field guide","Restart evening","Replay intro","Fullscreen"};
        for(int i=0;i<6;i++) {
            int k=i;
            button(names[i],342+305*(i%2),329+i/2*69,290,53,false,()->{
                switch(k){
                    case 0 -> go(Screen.JOURNEY);
                    case 1 -> go(Screen.UPGRADES);
                    case 2 -> go(Screen.GUIDE);
                    case 3 -> {requested=g.level;go(Screen.RESTART);}
                    case 4 -> {replayIntro=true;elapsed=0;go(Screen.INTRO);}
                    case 5 -> fullscreen.run();
                }
            });
        }
        if(audio!=null)button(audio.enabled?"Sound on":"Sound off",499,553,282,45,false,()->audio.enabled=!audio.enabled);
    }
    void guide(){
        String[] hints={
            "Store three of each ingredient in your stall. The counts show leaf, berry, shard.",
            "Catch five golden fireflies with E.",
            "Deliver two teas and one jam at Nori’s Tea House.",
            "Touch Leaf, Moon, Star in order to unlock the River Lantern. Catch three fireflies.",
            "Craft six products and serve six customers at your stall.",
            "Spend one charm per lamp. Catch five flies, serve four, then wake the Heartlight.",
            "Look beyond the hedges for five fireflies.",
            "Repair three signals with charms, light the lamps, wake the beacon, then solve the book."
        };
        title(g.map().title(),hints[g.level]);
        String[][] rows={
            {"WASD  /  arrows","Walk. Hold Shift to sprint. Drag or use J / L and U / K to look."},
            {"E    Interact","Light all three lamps and collect two white pages every evening."},
            {"Safety","Gold rings protect you. Enter a shop to hide and trade. T drinks tea."},
            {"South stall","Walk to the bench, chest, shelf or counter. Use E. Esc leaves the building."},
            {"Space    Fire","Turn toward the red arrow and face a shadow. Gold points to your objective."},
            {"1–8    Inventory","Click, scroll or press a number. Choose a product at the bench, then press E."},
            {"V  /  C  /  F11","Change view, reset camera or toggle fullscreen. P pauses the game."},
            {"Map","Red dots are shadows. Gold dots are lamps. White rectangles are pages."},
            {"Stars","Finish within "+g.map().par()+" seconds for a third star. M opens your journey."}
        };
        for(int i=0;i<rows.length;i++){
            left(rows[i][0],211,267+i*32,17,GOLD);left(rows[i][1],408,267+i*32,17,PAPER);
        }
        backButton();
    }
    private void book(){
        Room r=g.room;
        rect("#0a0e1c91",0,0,1280,720);
        box("#3d2026",160,115,960,438,34);
        for(int i=0;i<2;i++){
            int x=175+i*467,id=r.spread*2+i;
            box("#b48b63",x,144,463,396,20);
            box("#f9e3b9",x,130,463,396,20);
            mid("Book of Memories",x+231,191,32,"#693632");
            line("#bf8057",1,x+42,209,x+421,209);
            String body=g.profile.pages[id]?Game.PAGES[id]:"A torn edge. Find this page in the village on evening "+(r.spread+1)+".";
            int y=256;
            String words="";
            for(String word:body.split(" ")){
                if(words.length()+word.length()>34){left(words,x+43,y,20,INK);words="";y+=32;}
                words+=word+" ";
            }
            left(words,x+43,y,20,INK);
            mid("—   "+(id+1)+"   —",x+231,488,18,"#995839");
        }
        button("‹    Previous",191,570,152,42,false,()->page(-1));
        button("Next    ›",936,570,152,42,false,()->page(1));
        button("Close book    Esc",528,570,224,42,false,this::closeBook);
        if(g.level==7 && g.pages()==16 && g.heart){
            box(INK,175,622,930,74,25);
            String[] answers={"Lost travelers","Memories burned by the wheel","Guardians of the river"};
            mid("What are the shadows?    ↑ ↓ to choose   •   Enter to answer",640,647,16,PAPER);
            mid(answers[r.answer],640,680,20,GOLD);
            button("‹",209,637,54,42,false,()->r.answer=(r.answer+2)%3);
            button("›",1008,637,54,42,false,()->r.answer=(r.answer+1)%3);
            buttons.add(new Button(350,653,580,40,()->g.solve(r.answer)));
            if(g.ttl>0)mid(g.notice,640,93,20,GOLD);
        }else mid(g.pages()+" / 16 pages     •     Wake the Dawn Beacon to uncover the truth",640,660,17,PAPER);
    }
    void journey(){
        title("Your journey","Choose an unlocked evening to replay it.");
        for(int i=0;i<8;i++){
            int k=i,x=215+i%2*430,y=254+i/2*71;
            String label=(i+1)+"    "+ALL[i].title()+"     "+"★".repeat(g.profile.stars[i]);
            if(i<=g.profile.unlocked)button(label,x,y,417,56,i==g.level,()->{requested=k;go(Screen.RESTART);});
            else {box("#1a293c",x,y,417,56,17);mid((i+1)+"   Locked",x+208,y+35,17,DIM);}
        }
        backButton();
    }
    void begin(int id){
        g=new Game(g.profile,id);go(Screen.PLAY);save.run();
    }
    void restart(){
        title("Start a fresh evening?",ALL[requested].title());
        mid("Your pages, stars, coins and upgrades stay with you.",640,322,22,PAPER);
        mid("Current supplies, equipment and objectives will reset.",640,364,19,DIM);
        mainButton("Start evening "+(requested+1),436,()->begin(requested));backButton();
    }
    void result(){
        if(g.dead()){
            title("The shadows caught you","Your pages and permanent rewards are safe.");
            monster(640,413,3,clock,false);mainButton("Try this evening again",480,()->begin(g.level));
        } else {
            title(g.level==7?"Lumenfall remembers":"Evening complete","★".repeat(g.profile.stars[g.level])+"     •     +"+g.earned+" glowcoins");
            String story=g.level==7?"The wheel turns backward. Each shadow becomes a memory, and Elian’s name returns to the square.":g.map().outro();
            centerFit(story,640,316,20,PAPER,838);
            mid("Pages recovered    "+g.pages()+" / 16",640,382,22,MINT);
            mainButton(g.level==7?"View your journey":"Next evening",466,()->{if(g.level==7)go(Screen.JOURNEY);else begin(g.level+1);});
        }
        button("Journey",425,550,205,46,false,()->go(Screen.JOURNEY));
        button("Upgrades",650,550,205,46,false,()->go(Screen.UPGRADES));
    }
    void upgrades(){
        title("Upgrades","Permanent across every evening");
        for(int i=0;i<3;i++){
            int k=i,y=270+i*84;
            left(Game.UPGRADES[i],243,y+31,22,PAPER);
            left(new String[]{"Carry 15 ingredients","Walk 20% faster","Reach objects farther away"}[i],497,y+31,18,DIM);
            button(g.profile.upgrades[i]?"Owned":Game.PRICE[i]+" glowcoins",825,y,201,49,true,()->g.buy(k));
        }
        backButton();
    }
}
