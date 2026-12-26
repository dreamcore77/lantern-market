from analyse import *
delta=sub(vec("BFS",1,"minSteps"),vec("BFS",0,"minSteps"))
for group in [0,1]:
 for safe in [0,1]:
    s=[p for p,d,t in zip(keys,delta,vec('BFS',1,'safeSeconds')) if (d>0)==group and (t>0)==safe]
    print(group,safe,len(s),summary(sub(vec('BFS',1,'hp',s),vec('BFS',0,'hp',s))),summary(sub(vec('BFS',1,'firstHitOr20',s),vec('BFS',0,'firstHitOr20',s))))
for p,d,t in zip(keys,delta,vec('BFS',1,'safeSeconds')):
 if d>0 and t==0 and rows[p[0],p[1],1,'BFS']['hp']>rows[p[0],p[1],0,'BFS']['hp']:
    for l in [0,1]:print(rows[p[0],p[1],l,'BFS'])
    break
