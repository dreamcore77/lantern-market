from reportlab.pdfgen import canvas
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
from reportlab.lib.colors import HexColor as H
from pathlib import Path
import math,statistics,csv
base=Path('source/images')
for n,path in [('B','arialbd'),('R','arial')]:pdfmetrics.registerFont(TTFont(n,'C:/Windows/Fonts/'+path+'.ttf'))
ink='#162f48';blue='#204f77';light='#e8f1f7';gold='#a55314';warm='#fff1db';grey='#516b7e'
def init(name,h):
    global c
    c=canvas.Canvas(str(base/(name+'.pdf')),pagesize=(490,h))
    c.setTitle(name)
def txt(x,y,s,b=0,size=11,col=ink,align='c'):
    c.setFillColor(H(col));c.setFont('B' if b else 'R',size)
    {'l':c.drawString,'c':c.drawCentredString,'r':c.drawRightString}[align](x,y,s)
def box(x,y,w,h,t,u='',sel=False):
    c.setFillColor(H(warm if sel else light));c.setStrokeColor(H(gold if sel else blue));c.setLineWidth(1)
    c.roundRect(x,y,w,h,4,1,1)
    txt(x+w/2,y+h/2+(2 if u else -4),t,1,11.8,gold if sel else ink)
    if u:txt(x+w/2,y+h/2-12,u,0,10.6)
def line(a,b,x,y,col=grey,w=1.2):
    c.setLineWidth(w);c.setStrokeColor(H(col));c.line(a,b,x,y)
def arrow(*p):
    for (a,b),(x,y) in zip(p,p[1:]):line(a,b,x,y)
    dx,dy=(x-a),(y-b);l=math.hypot(dx,dy);dx/=l;dy/=l
    for s in (1,-1):line(x-6*dx+s*3*dy,y-6*dy-s*3*dx,x,y)
def end():c.showPage();c.save()
init('visitor',153)
box(5,55,118,44,'Approaching','x above 671')
box(186,55,118,44,'Waiting','Ready for one sale',True)
box(367,55,118,44,'Leaving','Sales blocked')
arrow((123,77),(185,77));txt(154,85,'x ≤ 671',0,10)
arrow((304,77),(366,77));txt(335,85,'Paid',0,10)
arrow((426,55),(426,27),(64,27),(64,54));txt(245,10,'Past x = 908   /   Advance the visitor and reset the timer',0,10.5)
arrow((215,99),(215,124),(275,124),(275,100));txt(245,135,'After 65 seconds, change the order at the counter',0,10.8)
end()
init('shadow',299)
for i,(q,r,u) in enumerate([('World paused or indoors?','Frozen','No outdoor updates'),('Defeated or third lamp lit?','Removed','No further pursuit'),('Stun timer still positive?','Stunned','Skip movement and contact'),('Shadow inside the light?','Retreat','Nearest dark cell at 115 units/s'),('Close, visible and exposed?','Direct pursuit','Move towards the Keeper')]):
    y=254-47*i;box(18,y,204,33,q);box(285,y-3,197,39,r,u,i>=3)
    arrow((222,y+16),(284,y+16));txt(253,y+21,'Yes',0,10)
    if i<4:arrow((120,y),(120,y-13));txt(130,y-10,'No',0,9.5,grey,'l')
arrow((120,66),(120,45));txt(130,53,'No',0,9.5,grey,'l')
box(18,4,204,40,'Follow the grid','Select a lower-cost neighbour',True)
txt(384,27,'Recheck on the next update',1,11,ink)
txt(384,11,'unless the shadow was removed.',0,10.4,ink)
end()
init('intervals',197)
X=lambda v:174+(v+3)*22.5
for t in range(-2,11,2):
    line(X(t),26,X(t),167,grey if t==0 else '#d3dfe7',1.2 if t==0 else .7)
    txt(X(t),10,str(t),0,10.5)
txt(7,178,'Keeper HP difference',1,11.2,ink,'l')
txt(481,178,'Mean and 95% paired bootstrap interval',1,11,ink,'r')
from analyse import ci,sub,vec
contrasts = [(('Greedy' if method=='Greedy' else 'A*')+' − BFS, '+('lit' if light else 'dark'),*ci(sub(vec(method,light),vec('BFS',light)))) for method in ('Greedy','Astar') for light in (0,1)]
contrasts.append(('BFS, lit − dark',*ci(sub(vec('BFS',1),vec('BFS',0)))))
for i,(s,v,a,b) in enumerate(contrasts):
    y=151-i*28;col=gold if i in [1,3,4] else blue
    txt(7,y-4,s,0,11.6,ink,'l');line(X(a),y,X(b),y,col,2)
    for x in [a,b]:line(X(x),y-4,X(x),y+4,col,1.5)
    c.setFillColor(H(col));c.circle(X(v),y,4,0,1)
    txt(481,y-4,f'{v:g}'.replace('-','−'),1,11,col,'r')
end()
init('outcomes',218)
from analyse import vec,keys
for j,k in enumerate(['BFS','Greedy','Astar']):
    col=[blue,gold,'#087a69'][j]
    xx=142+j*112;line(xx,203,xx+16,203,col,2.6);txt(xx+22,199,'A*' if j==2 else k,1,11,col,'l')
for i in range(0,61,10):
    y=29+i*2.6;line(43,y,475,y,'#cedae4',.7);txt(34,y-4,str(i),0,10,ink,'r')
txt(4,199,'Final HP',1,11,ink,'l')
for i in range(8):
    x=71+i*54
    txt(x,10,'Map '+str(i+1),0,10.5)
    for j,k in enumerate(['BFS','Greedy','Astar']):
        col=[blue,gold,'#087a69'][j];c.setFillColor(H(col))
        v=statistics.mean(vec(k,0,'hp',[p for p in keys if p[0]==i+1]))
        c.rect(x-18+12.5*j,29,10.5,v*2.6,0,1)
end()
