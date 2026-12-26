package market;

import javafx.animation.AnimationTimer;
import javafx.application.Application;
import javafx.scene.Scene;
import javafx.scene.canvas.Canvas;
import javafx.scene.input.*;
import javafx.scene.layout.StackPane;
import javafx.scene.paint.Color;
import javafx.scene.transform.Scale;
import javafx.stage.Stage;
import java.nio.file.*;
import java.util.concurrent.*;
import static market.Interface.Screen;

public final class LanternMarket extends Application {
    private SaveStore store;
    private Interface ui;
    private CompletableFuture<Game> opening;
    private AnimationTimer timer;
    private boolean draggingView;

    @Override public void start(Stage window) {
        Path home=Path.of(System.getProperty("lantern.home",Path.of(System.getProperty("user.home"),".lantern-market").toString()));
        store=new SaveStore(home);
        opening=CompletableFuture.supplyAsync(()->{
            try{return store.load();}catch(Exception ex){throw new CompletionException(ex);}
        });
        Canvas screen=new Canvas(1280,720);
        screen.setManaged(false);
        StackPane root=new StackPane(screen);
        Scene scene=new Scene(root,1280,720,Color.web("#090e1b"));
        ui=new Interface(screen.getGraphicsContext2D(),this::save,()->window.setFullScreen(!window.isFullScreen()));
        ui.audio=new Chimes();
        Runnable resize=()->{
            double scale=Math.min(scene.getWidth()/1280,scene.getHeight()/720);
            screen.getTransforms().setAll(new Scale(scale,scale,0,0));
            screen.relocate((scene.getWidth()-1280*scale)/2,(scene.getHeight()-720*scale)/2);
        };
        scene.widthProperty().addListener(o->resize.run());
        scene.heightProperty().addListener(o->resize.run());
        resize.run();
        scene.setOnKeyPressed(e->ui.key(e.getCode()));
        scene.setOnKeyReleased(e->ui.keys.remove(e.getCode()));
        screen.setOnMouseMoved(e->{ui.mx=e.getX();ui.my=e.getY();ui.pointerHover=true;});
        screen.setOnScroll(e->ui.scroll(e.getDeltaY()));
        screen.setOnMousePressed(e->{
            ui.mx=e.getX();ui.my=e.getY();
            draggingView=e.getButton()==MouseButton.PRIMARY && !ui.click(ui.mx,ui.my);
        });
        screen.setOnMouseDragged(e->{
            if(draggingView)ui.turn((e.getX()-ui.mx)*.005,(e.getY()-ui.my)*.003);
            ui.mx=e.getX();ui.my=e.getY();
        });
        window.focusedProperty().addListener((o,old,focused)->{
            if(!focused && ui.screen==Screen.PLAY)ui.go(Screen.PAUSE);
        });
        window.setTitle("Lantern Market   •   The Book of Memories");
        window.setMinWidth(840);window.setMinHeight(520);
        window.setFullScreenExitKeyCombination(KeyCombination.NO_MATCH);
        window.setFullScreenExitHint("F11 to exit fullscreen");
        window.setScene(scene);window.show();window.centerOnScreen();
        timer=new AnimationTimer(){
            long last;
            double sinceSave;
            @Override public void handle(long now){
                if(ui.g==null && ui.failure==null && opening.isDone()) {
                    try{ui.g=opening.join();}
                    catch(CompletionException ex){ui.failure="Could not open save. "+ex.getCause().getMessage();}
                }
                ui.status=store.status;
                double dt=last==0?0:Math.min(.05,(now-last)/1e9);last=now;
                ui.frame(dt);
                if(ui.screen==Screen.PLAY && (sinceSave+=dt)>5){save();sinceSave=0;}
            }
        };
        timer.start();
    }

    private void save(){if(ui.g!=null)store.save(ui.g);}
    @Override public void stop(){
        timer.stop();
        ui.audio.close();
        save();
        opening.handle((v,ex)->{store.close();return null;}).join();
    }
}
