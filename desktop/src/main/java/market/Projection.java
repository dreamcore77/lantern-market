package market;

import javafx.scene.canvas.GraphicsContext;
import java.util.*;
import static java.lang.Math.*;
import static market.Village.*;

class Projection extends Art {
    record Layer(double depth,Runnable paint) {}
    record Vertex(double x,double height,double depth) {
        Vertex clip(Vertex other) {
            double k=(NEAR-depth)/(other.depth-depth);
            return new Vertex(x+(other.x-x)*k,height+(other.height-height)*k,NEAR);
        }
    }
    static final double F=680,NEAR=3;
    final List<Layer> layers=new ArrayList<>();
    Game g;
    double eye,camX,camY,sn,cs,horizon,clock;
    final Hotbar bar;
    Projection(GraphicsContext c){super(c);bar=new Hotbar(c);}
    void paintLayers(){
        layers.sort(Comparator.comparingDouble(Layer::depth).reversed());
        for(Layer l:layers)l.paint.run();
    }

    Vertex project(double x,double y,double z){
        double dx=x-camX,dy=y-camY;
        return new Vertex(dx*cs+dy*sn,eye-z,dx*sn-dy*cs);
    }
    void face(String color,Vertex... v){
        c.beginPath();
        Vertex a=v[v.length-1];
        for(Vertex b:v){
            if((a.depth>=NEAR)!=(b.depth>=NEAR)) point(a.clip(b));
            if(b.depth>=NEAR) point(b);
            a=b;
        }
        c.closePath();c.setFill(col(color));c.fill();
    }
    void point(Vertex v){c.lineTo(640+F*v.x/v.depth,horizon+F*v.height/v.depth);}
    void floor(String color,double x,double y,double w,double h,double z){
        face(color,project(x,y,z),project(x+w,y,z),project(x+w,y+h,z),project(x,y+h,z));
    }
    void wall(String color,double x,double y,double w,double h,double base,double top){
        face(color,project(x,y,base),project(x+w,y+h,base),project(x+w,y+h,top),project(x,y,top));
    }
    void sprite(double x,double y,double z,double size,Runnable draw){
        Vertex p=project(x,y,z);
        if(p.depth<9 || abs(p.x)>p.depth+58) return;
        layers.add(new Layer(p.depth,()->{
            double scale=F/p.depth;
            at(640+scale*p.x,horizon+scale*p.height,scale*size);
            if(p.depth<65 && !g.first)c.setGlobalAlpha(.35);
            draw.run();end();
        }));
    }
}
