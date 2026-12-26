package market;

import javax.sound.sampled.*;
import java.util.concurrent.*;
import static java.lang.Math.*;

// Small synthesized bell tones, played off the JavaFX thread.
final class Chimes implements AutoCloseable {
    private final ExecutorService player=Executors.newSingleThreadExecutor(
        Thread.ofPlatform().daemon().name("market-audio").factory());
    private SourceDataLine output;
    private volatile boolean available=true;
    boolean enabled=true;

    void play(double... notes) {
        if(!enabled || !available) return;
        player.execute(()->{
            if(!available)return;
            try {
                int rate=22050;
                if(output==null){
                    AudioFormat format=new AudioFormat(rate,16,1,true,false);
                    output=AudioSystem.getSourceDataLine(format);
                    output.open(format,4096);output.start();
                }
                byte[] pcm=new byte[rate/2];
                for(double hz:notes) {
                    for(int i=0;i<pcm.length/2;i++) {
                        double t=(double)i/rate,p=t*hz*2*PI;
                        short v=(short)(3000*(sin(p)+.28*sin(p*2.01))*exp(-17*t)*min(1,t*120));
                        pcm[i*2]=(byte)v;pcm[i*2+1]=(byte)(v>>8);
                    }
                    output.write(pcm,0,pcm.length);
                }
            }catch(LineUnavailableException | IllegalArgumentException | SecurityException ex){available=false;}
        });
    }
    public void close(){
        player.shutdownNow();
        if(output!=null)output.close();
    }
}
