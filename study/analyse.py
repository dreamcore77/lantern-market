"""Run with Python 3.11+ in the archive root after the Maven run.
If no fresh run is available, use the bundled measurements."""
from pathlib import Path
import math,csv,statistics as st,random,sys
D=Path(sys.argv[1]) if len(sys.argv)>1 else (Path('game/target') if Path('game/target/moving.csv').exists() else Path('source/evidence'))
def read(f):return list(csv.DictReader((D/f).open(encoding='utf-8-sig')))
runs=read('moving.csv')
assert len(runs)==4800
rows={(int(x['map']),int(x['id']),int(x['light']),x['method']):x for x in runs}
assert len(rows)==4800
keys=[(m,i) for m in range(1,9) for i in range(100)]
methods=['BFS','Greedy','Astar']
def vec(k,t,field='hp',keys=keys):
    return [float(rows[m,i,t,k][field]) for m,i in keys]
def summary(v):return (round(st.mean(v),3),round(st.stdev(v),3),sum(x>0 for x in v))
def sub(a,b):return [x-y for x,y in zip(a,b)]
def quantile(v,p):return sorted(v)[math.ceil(p*len(v))-1]
def ci(v):
    assert len(v)==800
    rng=random.Random(9381)
    groups=[v[j:j+100] for j in range(0,len(v),100)]
    means=[sum(sum(rng.choices(g,k=100)) for g in groups)/800 for _ in range(5000)]
    return [round(x,3) for x in (st.mean(v),quantile(means,.025),quantile(means,.975))]
def main():
    for m,i in keys:
        for field in ('keeper','e1','e2','e3','seed'):
            assert len({rows[m,i,t,k][field] for k in methods for t in (0,1)})==1
    print('method light | HP (mean, SD, survivors) | first-hit time capped at 20 | unhit | walk | shelter')
    for k in methods:
        for t in (0,1):
            hp=vec(k,t)
            print(k,t,summary(hp),summary(vec(k,t,'firstHitOr20')),hp.count(100),summary(vec(k,t,'walk')),summary(vec(k,t,'safeSeconds')))
    for m in range(1,9):
        sk=[p for p in keys if p[0]==m]
        print('map',m,*[summary(vec(k,t,'hp',sk)) for t in (0,1) for k in methods])
    for t in (0,1):
        for k in methods[1:]:
            delta=sub(vec(k,t),vec('BFS',t))
            print(k,'-BFS light',t,ci(delta),'wins/tie/loss',sum(x>0 for x in delta),delta.count(0),sum(x<0 for x in delta))
        print('Static greedy successes',t,sum(vec('BFS',t,'greedyOK')))
    diff=sub(vec('BFS',1),vec('BFS',0))
    print('BFS paired light HP',ci(diff),'signs',summary(diff),diff.count(0))
    for label in ('minSteps','meanSteps'):
        inc=sub(vec('BFS',1,label),vec('BFS',0,label));assert min(inc)>=0
        for group in [False,True]:
            sk=[k for k,x in zip(keys,inc) if (x>.00001)==group]
            def ds(field):
                return sub(vec('BFS',1,field,sk),vec('BFS',0,field,sk))
            print(label,group,len(sk),'detour',summary(ds(label)),'HP',summary(ds('hp')),'time',summary(ds('firstHitOr20')),'safe',summary(ds('safeSeconds')))
    for m in (1,2,3,4,5,6,7,8):
        sk=[p for p in keys if p[0]==m]
        print('greedy',m,*[int(sum(vec('BFS',t,'greedyOK',sk))) for t in (0,1)])
    times=read('timing.csv')
    for count in (0,1,3,12):
        for method in methods:
            x=[float(r['ns'])/1000 for r in times if int(r['agents'])==count and r['method']==method]
            if x:print('timing us',count,method,len(x),*[round(y,2) for y in (st.median(x),quantile(x,.95),st.mean(x),st.stdev(x))])
    # Compare medians of whole batches and the median of matched differences.
    # Neither comparison isolates the runtime of the queue traversal.
    batches={(r['map'],r['id'],r['method']):int(r['ns']) for r in times if r['agents']=='1'}
    keys1=[(m,i) for m,i,policy in batches if policy=='BFS']
    bfs=[batches[m,i,'BFS'] for m,i in keys1]
    greedy=[batches[m,i,'Greedy'] for m,i in keys1]
    print('One request, difference of medians (us)',(st.median(bfs)-st.median(greedy))/1000)
    print('One request, median paired difference (us)',st.median(a-b for a,b in zip(bfs,greedy))/1000)
    if (D/'fields.csv').exists():
        fields=read('fields.csv')
        for m in range(1,9):
            pairs=[(int(r['dark']),int(r['lit'])) for r in fields if int(r['map'])==m and int(r['dark'])>=0]
            vals=[b-a for a,b in pairs if b>=0]
            print('grid',m,len(pairs),len(pairs)-len(vals),vals.count(0),len(vals)-vals.count(0),max(vals))
        for page in ['stationary','contact','fountain']:
            print(page,*[r for r in read(page+'.csv') if r.get('repeat','0')=='0'])
if __name__=='__main__': main()
