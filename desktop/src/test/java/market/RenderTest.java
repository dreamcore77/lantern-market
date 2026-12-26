package market;

import javafx.application.Platform;
import javafx.scene.canvas.Canvas;
import javafx.scene.image.PixelFormat;
import javafx.scene.input.KeyCode;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.File;
import java.util.concurrent.*;
import static market.Interface.Screen;
import static org.junit.jupiter.api.Assertions.*;

class RenderTest {
    @Test @EnabledIfSystemProperty(named="render.test",matches="true")
    void scenes() throws Exception {
        Platform.startup(()->{});
        FutureTask<Void> task=new FutureTask<>(()->{
            Canvas c=new Canvas(1280,720);
            Interface ui=new Interface(c.getGraphicsContext2D(),()->{},()->{});
            ui.status="";
            ui.g=new Game(new Game.Profile(),0);
            for(int i=0;i<5;i++){
                ui.elapsed=6*i+4.9;
                ui.frame(.01);snap(c,"intro"+i);
            }
            ui.key(KeyCode.ESCAPE);ui.frame(.01);
            assertEquals(Screen.START,ui.screen);
            ui.key(KeyCode.ENTER);ui.frame(.01);
            assertEquals(Screen.PLAY,ui.screen);
            snap(c,"play");
            ui.key(KeyCode.M);ui.frame(.01);assertEquals(Screen.JOURNEY,ui.screen);snap(c,"journeyShortcut");
            ui.key(KeyCode.ESCAPE);ui.key(KeyCode.P);ui.frame(.01);assertEquals(Screen.PLAY,ui.screen);
            for(int i=0;i<8;i++){
                assertTrue(ui.click(416+64*i,652));
                assertEquals((i+6)%8,ui.g.selected());
                ui.scroll(-1);
                assertEquals((i+7)%8,ui.g.selected());
                ui.key(KeyCode.valueOf("DIGIT"+(i+1)));
                assertEquals((i+6)%8,ui.g.selected());
                ui.keys.clear();
            }
            assertFalse(ui.click(20,300));
            assertEquals(1,ui.g.goods[3]);
            ui.click(736,652);
            ui.g.yaw=0;ui.g.x=362;ui.g.y=450;ui.frame(.01);snap(c,"north");
            ui.g.x=575;ui.g.y=646;ui.frame(.01);
            ui.key(KeyCode.E);ui.frame(.01);
            assertEquals(Screen.PLAY,ui.screen);
            assertTrue(ui.g.room.stall());
            snap(c,"keeper");
            assertTrue(ui.click(416,652));assertEquals(6,ui.g.selected());
            ui.g.stock=new int[]{1,0,1};
            ui.keys.clear();
            ui.g.room.x=-112;ui.g.room.y=93;ui.frame(.01);snap(c,"bench");
            ui.key(KeyCode.E);ui.keys.clear();
            assertEquals(6,ui.g.weapon);
            ui.g.room.x=119;ui.g.room.y=82;ui.frame(.01);
            ui.key(KeyCode.E);ui.frame(.01);assertTrue(ui.reading());snap(c,"journal");
            ui.key(KeyCode.ESCAPE);ui.frame(.01);
            assertNotNull(ui.g.room);
            ui.key(KeyCode.ESCAPE);ui.frame(.01);
            assertNull(ui.g.room);
            for(var m:ui.g.map().points())if(m.kind().equals("shop")){
                ui.g.enter(m);ui.frame(.01);snap(c,"seller"+m.slot());
                ui.turn(1.4,.15);ui.frame(.01);
                ui.g.first=true;ui.turn(1.7,-.1);ui.frame(.01);
                if(m.slot()==1)snap(c,"door");
                ui.g.first=false;
            }
            ui.g.leave();
            for(var screen:Screen.values()){
                if(screen==Screen.INTRO || screen==Screen.PLAY)continue;
                ui.go(screen);ui.frame(.016);snap(c,screen.toString());
            }
            if(Boolean.getBoolean("illustrate")){
                Illustrations.explore();
                Illustrations.follow();
                Illustrations.screens();
                Illustrations.photos();
            }
            return null;
        });
        Platform.runLater(task);
        try {task.get(120,TimeUnit.SECONDS);}finally{Platform.exit();}
    }

    private void snap(Canvas c,String name)throws Exception{
        var pixels=c.snapshot(null,null).getPixelReader();
        var image=new BufferedImage(1280,720,BufferedImage.TYPE_INT_ARGB);
        int[] rgb=new int[1280*720];
        pixels.getPixels(0,0,1280,720,PixelFormat.getIntArgbInstance(),rgb,0,1280);
        image.setRGB(0,0,1280,720,rgb,0,1280);
        ImageIO.write(image,"png",new File("target/"+name+".png"));
    }
}
