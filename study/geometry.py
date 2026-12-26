"""Independent grid reconstruction. Python 3 standard library."""
from collections import deque
from pathlib import Path
import math,csv,heapq,json,statistics,sys
D=Path(sys.argv[1]) if len(sys.argv)>1 else (Path('game/target') if Path('game/target/fields.csv').exists() else Path('source/evidence'))
village=Path('game/src/main/resources/village.json')
if not village.is_file():
    village=Path('source/evidence/village.json')
data=json.loads(village.read_text(encoding="utf-8"))
def xy(p):return (16*(p%70),16*(p//70))
def allowed(m,p):
    x,y=xy(p)
    return 41<=x<=1079 and 45<=y<=683 and not any(b['x']-9<x<b['x']+b['width']+9 and b['y']-9<y<b['y']+b['height']+9 for b in m['blocks'])
def distances(S,diag=False):
    d={1855:0}; q=[(0,1855)]
    while q:
        cost,u=heapq.heappop(q)
        if cost>d[u]:continue
        for a,b in [(1,0),(-1,0),(0,70),(0,-70)]+([(1,70),(-1,70),(1,-70),(-1,-70)] if diag else []):
            v=u+a+b
            if v not in S or u+a not in S or u+b not in S:continue
            val=cost+(math.sqrt(2) if a*b else 1)
            if val<d.get(v,math.inf):
                d[v]=val;heapq.heappush(q,(val,v))
    assert len(d)==len(S)
    return d
def cut(S,lamp,radius):
    A={p for p in S if math.dist(xy(p),lamp)>radius}
    bad=0
    for p in A:
        for step in (1,70):
            if p+step not in A:continue
            closest=[max(lo,min(hi,c)) for lo,hi,c in zip(xy(p),xy(p+step),lamp)]
            if math.dist(closest,lamp)<=105:bad+=1
    return A,bad
def main():
    all4=[];all8=[];dark4=[];dark8=[];tot=[0]*6
    fields=list(csv.DictReader((D/'fields.csv').open())) if (D/'fields.csv').exists() else []
    print('Map, excluded105, excluded109, edgeIntrusions105, edgeIntrusions109, longerThan105, shorterDiagonal')
    for i,m in enumerate(data):
        lamp=next((x['x'],x['y']) for x in m['points'] if x['kind']=='lamp')
        S={p for p in range(3150) if allowed(m,p)}
        a,ai=cut(S,lamp,105);b,bi=cut(S,lamp,109)
        orig=distances(S);small=distances(a);four=distances(b);eight=distances(b,True)
        # Fix the sample of starting cells but allow paths through all dark cells.
        original8=distances(S,True)
        dark4.extend(orig[p] for p in b)
        dark8.extend(original8[p] for p in b)
        if fields:
            for row in fields[i*3150:i*3150+3150]:
                p=int(row['cell'])
                assert int(row['dark'])==orig.get(p,-1) and int(row['lit'])==four.get(p,-1)
        vals=[len(S-a),len(S-b),ai,bi,sum(four[p]>small[p] for p in b),sum(four[p]>eight[p]+1e-8 for p in b)]
        print(i+1,*vals);tot=[u+v for u,v in zip(tot,vals)]
        all4.extend(four.values());all8.extend(eight.values())
    print('Total',*tot,'costs4,8',statistics.mean(all4),statistics.mean(all8),'decrease',1-sum(all8)/sum(all4))
    print('Table 3-2, common starts:',len(all4))
    for light,x,y in [('dark',dark4,dark8),('lit',all4,all8)]:
        print(light,'four and eight directions:',f'{statistics.mean(x):.2f}',f'{statistics.mean(y):.2f}')
if __name__=='__main__':main()
