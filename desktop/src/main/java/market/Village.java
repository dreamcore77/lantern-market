package market;

import com.google.gson.Gson;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Objects;

record Village(String title, String location, int par, int flies, int serve, int regrow,
               String outro, Block[] blocks, Mark[] points) {
    static final Village[] ALL = new Gson().fromJson(new InputStreamReader(
        Objects.requireNonNull(Village.class.getResourceAsStream("/village.json")),
        StandardCharsets.UTF_8), Village[].class);

    record Block(String kind, double x, double y, double width, double height, String name) {
        boolean contains(double a, double b, double r) {
            return a > x-r && a < x+width+r && b > y-r && b < y+height+r;
        }
    }
    record Mark(String kind, String name, double x, double y, int slot) {}

    boolean clear(double x, double y, double r) {
        if (x < 32+r || x > 1088-r || y < 36+r || y > 692-r) return false;
        for (Block b : blocks) if (b.contains(x,y,r)) return false;
        return true;
    }

    boolean line(double x, double y, double x2, double y2, double radius) {
        int n = (int)Math.ceil(Math.hypot(x2-x,y2-y)/4);
        for (int i=1;i<=n;i++)
            if (!clear(x+(x2-x)*i/n,y+(y2-y)*i/n,radius)) return false;
        return true;
    }
}
