package market;

import javafx.application.Application;
import javafx.application.Platform;
import javafx.scene.canvas.Canvas;
import java.util.concurrent.FutureTask;

public final class Main {
    public static void main(String[] args) throws Exception {
        // Packaging smoke test. Never touches a player's real save.
        if(args.length==1 && "--check".equals(args[0])){
            Platform.startup(()->{});
            try{
                FutureTask<Void> render=new FutureTask<>(()->{
                    Canvas canvas=new Canvas(1280,720);
                    var ui=new Interface(canvas.getGraphicsContext2D(),()->{},()->{});
                    ui.g=new Game(new Game.Profile(),0);
                    ui.frame(.02);
                    ui.go(Interface.Screen.PLAY);
                    ui.frame(.02);
                    canvas.snapshot(null,null);
                    Class.forName("com.mysql.cj.jdbc.Driver");
                    return null;
                });
                Platform.runLater(render);
                render.get();
            }finally{Platform.exit();}
            return;
        }
        Application.launch(LanternMarket.class,args);
    }
}
