package market;

import com.google.gson.Gson;
import java.io.*;
import java.net.*;
import java.nio.file.*;
import java.nio.channels.*;
import java.sql.*;
import java.util.UUID;
import java.util.concurrent.*;
import static java.nio.file.StandardCopyOption.*;
import static java.nio.file.StandardOpenOption.*;

// The single writer always commits the local recovery copy before updating MySQL.
final class SaveStore implements AutoCloseable {
    private static final Gson JSON=new Gson();
    private final ExecutorService writer=Executors.newSingleThreadExecutor();
    private final Path home,backup;
    private FileChannel lock;
    private Process server;
    private Connection db;
    private String url,user,password;
    volatile String status="Opening archive";
    private boolean closed;

    SaveStore(Path home){
        this.home=home;
        backup=home.resolve("journey.json");
    }

    private Path mysql() throws IOException {
        String override=System.getenv("LANTERN_MYSQLD");
        if(override!=null) return Path.of(override);
        Path root=Path.of(System.getenv().getOrDefault("ProgramFiles","C:/Program Files"),"MySQL");
        try(var dirs=Files.list(root)){
            return dirs.sorted(java.util.Comparator.reverseOrder()).map(d->d.resolve("bin/mysqld.exe"))
                .filter(Files::isRegularFile).findFirst().orElseThrow(IOException::new);
        }
    }

    private Process run(Path executable,String... options) throws IOException {
        var cmd=new java.util.ArrayList<>(java.util.List.of(executable.toString(),"--no-defaults",
            "--datadir="+home.resolve("mysql"),"--console"));
        cmd.addAll(java.util.List.of(options));
        return new ProcessBuilder(cmd).redirectErrorStream(true)
            .redirectOutput(ProcessBuilder.Redirect.appendTo(home.resolve("mysql.log").toFile())).start();
    }

    private void connect() throws Exception {
        url=System.getenv("LANTERN_JDBC_URL");
        if(url!=null) {
            user=System.getenv("LANTERN_DB_USER");
            password=System.getenv("LANTERN_DB_PASSWORD");
            db=DriverManager.getConnection(url,user,password);
            return;
        }
        Path executable=mysql(),key=home.resolve("local.key"),init=home.resolve("setup.sql");
        user="keeper";
        if(!Files.exists(home.resolve("mysql"))) {
            status="Preparing MySQL";
            password=UUID.randomUUID().toString();
            Files.writeString(key,password);
            // The initializer has no listening socket. Set passwords before the first normal start.
            Files.writeString(init,"ALTER USER 'root'@'localhost' IDENTIFIED BY '"+UUID.randomUUID()+"';\n"
                +"CREATE DATABASE lantern_market CHARACTER SET utf8mb4;\n"
                +"CREATE USER 'keeper'@'localhost' IDENTIFIED BY '"+password+"';\n"
                +"GRANT SELECT, INSERT, UPDATE, CREATE ON lantern_market.* TO 'keeper'@'localhost';\n"
                +"GRANT SHUTDOWN ON *.* TO 'keeper'@'localhost';\n");
            try {
                Process setup=run(executable,"--initialize-insecure","--init-file="+init);
                if(setup.waitFor()!=0) throw new IOException("MySQL initialization failed");
                Files.createFile(home.resolve("initialized"));
            } finally {Files.deleteIfExists(init);}
        }
        if(!Files.exists(home.resolve("initialized"))) throw new IOException("Incomplete MySQL initialization");
        password=Files.readString(key);
        int port;
        try(ServerSocket socket=new ServerSocket(0,1,InetAddress.getByName("127.0.0.1"))){
            port=socket.getLocalPort();
        }
        url="jdbc:mysql://127.0.0.1:"+port+"/lantern_market?sslMode=REQUIRED&connectTimeout=1200&socketTimeout=4000";
        server=run(executable,"--bind-address=127.0.0.1","--port="+port,"--mysqlx=OFF",
            "--skip-log-bin","--innodb-buffer-pool-size=32M","--max-connections=10");
        for(int i=0;i<55 && server.isAlive();i++) {
            Thread.sleep(250);
            try {db=DriverManager.getConnection(url,user,password);return;}
            catch(SQLException ex){if(!ex.getSQLState().startsWith("08")) throw ex;}
        }
        throw new IOException("Local MySQL did not start");
    }

    record Snapshot(long revision,Game game) {}
    private long revision;

    Game load() throws IOException {
        Files.createDirectories(home);
        lock=FileChannel.open(home.resolve("game.lock"),CREATE,WRITE);
        if(lock.tryLock()==null) throw new IOException("Another copy is using this save.");
        Snapshot latest=null;
        if(Files.exists(backup)) latest=JSON.fromJson(Files.readString(backup),Snapshot.class);
        try {
            connect();
            try(Statement st=db.createStatement()){
                st.executeUpdate("""
                    CREATE TABLE IF NOT EXISTS keeper_save (
                      slot INT PRIMARY KEY, revision BIGINT NOT NULL, state JSON NOT NULL,
                      saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                    )
                    """);
                try(ResultSet rs=st.executeQuery("SELECT revision,state FROM keeper_save WHERE slot=1")){
                    if(rs.next() && (latest==null || rs.getLong(1)>=latest.revision()))
                        latest=new Snapshot(rs.getLong(1),JSON.fromJson(rs.getString(2),Game.class));
                }
            }
            status="MySQL connected";
        } catch(Exception e){
            status="Local saves only";
            System.err.println("MySQL unavailable: "+e.getMessage());
        }
        if(latest==null) return new Game(new Game.Profile(),0);
        revision=latest.revision();
        return latest.game();
    }

    void save(Game game) {
        long version=revision=Math.max(System.currentTimeMillis(),revision+1);
        String json=JSON.toJson(game);
        writer.submit(()->{
            try {
                Path temp=home.resolve("journey.tmp");
                Files.writeString(temp,"{\"revision\":"+version+",\"game\":"+json+"}");
                Files.move(temp,backup,REPLACE_EXISTING,ATOMIC_MOVE);
            } catch(IOException ex){status="Local save failed";System.err.println(ex);return;}
            if(db==null){status="Saved locally";return;}
            try(PreparedStatement p=db.prepareStatement("""
                INSERT INTO keeper_save(slot,revision,state) VALUES(1,?,?)
                ON DUPLICATE KEY UPDATE revision=?,state=?
                """)){
                p.setLong(1,version); p.setString(2,json);
                p.setLong(3,version); p.setString(4,json);
                p.executeUpdate();status="MySQL saved";
            } catch(SQLException ex){status="Saved locally";System.err.println(ex.getMessage());}
        });
    }

    @Override public synchronized void close(){
        if(closed) return;
        closed=true;
        writer.close();
        if(db!=null){
            try {
                if(server!=null && server.isAlive()) db.createStatement().execute("SHUTDOWN");
            } catch(SQLException ignored){}
            try {db.close();}catch(SQLException ignored){}
        }
        if(server!=null) try {
            if(!server.waitFor(6,TimeUnit.SECONDS)) server.destroy();
        }catch(InterruptedException ex){Thread.currentThread().interrupt();}
        try { if(lock!=null) lock.close(); }catch(IOException ignored){}
    }
}
