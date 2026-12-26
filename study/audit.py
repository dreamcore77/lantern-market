"""Independent checks for the experiment archive. Requires Python 3.11+."""
from pathlib import Path
import sys, csv, statistics as stats
from collections import defaultdict
d=Path(sys.argv[1]) if len(sys.argv)>1 else Path('source/evidence')
def records(name):
    with (d/name).open(encoding="utf-8-sig",newline="") as src:
        return list(csv.DictReader(src))
rows=records('moving.csv')
pairs=defaultdict(dict)
for r in rows:
    m,i=int(r['map']),int(r['id'])
    assert int(r['seed'])==20261223+(m-1)*1000+i
    pairs[m,i][int(r['light']),r['method']]=r
assert len(rows)==4800 and len(pairs)==800
assert len({(m,r[0,'BFS']['keeper'],r[0,'BFS']['e1'],r[0,'BFS']['e2'],r[0,'BFS']['e3']) for (m,i),r in pairs.items()})==800
for (m,i),p in pairs.items():
    assert len(p)==6
    for field in ('keeper','e1','e2','e3','seed'):
        assert len({r[field] for r in p.values()})==1
    for light in (0,1):
        for field in ('greedyOK','minSteps','meanSteps'):
            assert len({p[light,k][field] for k in ('BFS','Greedy','Astar')})==1
print('800 distinct setups, 6 conditions per setup, 4800 rows')
for light in (0,1):
    for method in ('BFS','Greedy','Astar'):
        hp=[int(v[light,method]['hp']) for v in pairs.values()]
        print(light,method,len(hp),stats.mean(hp),stats.stdev(hp),sum(x>0 for x in hp))
    good=sum(int(v[light,'BFS']['greedyOK']) for v in pairs.values())
    print('Greedy static success',good,'of',sum(2 if m<=2 else 3 for m,i in pairs))
for longer in (True,False):
    diffs=[int(p[1,'BFS']['hp'])-int(p[0,'BFS']['hp']) for p in pairs.values() if (int(p[1,'BFS']['minSteps'])>int(p[0,'BFS']['minSteps']))==longer]
    print('Min route increased',longer,'n',len(diffs),'mean change',stats.mean(diffs))
fields=records('fields.csv')
assert len(fields)==25200
print('Map, dark, removed, unchanged, longer, max. rise')
expected=list(csv.reader(Path('source/evidence/grid-comparison.csv').open(encoding='utf-8-sig')))
for i in range(8):
    a=[(int(r['dark']),int(r['lit'])) for r in fields if int(r['map'])==i+1 and int(r['dark'])>=0]
    cells=[len(a),sum(y<0 for x,y in a),sum(x==y for x,y in a),sum(y>x for x,y in a),max(y-x for x,y in a)]
    assert cells==list(map(int,expected[i+1][1:]))
    print(i+1,*cells)
for r in records('contact.csv'):
    steps=[int(r[k]) for k in ('first','second','third','fourth','last')]
    assert len(set(b-a for a,b in zip(steps,steps[1:])))==1
    assert abs((steps[-1]-steps[0])*float(r['step'])-float(r['span']))<1e-8
print('Verified all contact intervals.')
