from reportlab.pdfgen import canvas
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
from reportlab.lib.colors import HexColor as H
from pathlib import Path
import json,sys
v=json.loads(Path('source/evidence/village.json').read_text(encoding="utf-8"))[0]
f=Path('source/images')
f.mkdir(parents=True,exist_ok=True)
for font,name in [('arial','A'),('arialbd','B')]:
    pdfmetrics.registerFont(TTFont(name,'C:/Windows/Fonts/'+font+'.ttf'))
import csv
D=Path(sys.argv[1]) if len(sys.argv)>1 else Path('source/evidence')
grid=sorted((r for r in csv.DictReader((D/'fields.csv').open()) if int(r['map'])==1),key=lambda r:int(r['cell']))
a,b=([int(row[k]) for row in grid] for k in ('dark','lit'))
assert len(a)==3150 and a[512]==32 and b[512]==78
c=canvas.Canvas(str(f/'routes.pdf'),pagesize=(490,339))
c.setTitle('Lantern Square • shortest paths from the north passage')
ink='#192e43'
gold='#b9690b'
blue='#1b4c85'
def stroke(s,w):c.setStrokeColor(H(s));c.setLineWidth(w)
def fill(s):c.setFillColor(H(s))
def text(x,y,t,col=ink,bold=0,sz=10,align='center'):
    fill(col);c.setFont('B' if bold else 'A',sz)
    getattr(c,{'center':'drawCentredString','left':'drawString','right':'drawRightString'}[align])(x,y,t)
scale=.684
x=lambda i:10+scale*(i-20)
y=lambda j:304-scale*(j-25)
def path(g):
    i=512;arr=[i]
    while g[i]:
        i=next(i+k for k in (1,-1,70,-70) if g[i+k]==g[i]-1)
        arr.append(i)
    assert (len(arr)-1)==g[arr[0]]
    return [(x(j%70*16),y(j//70*16)) for j in arr]
fill('#f5f7f9');c.roundRect(0,0,490,306,4,0,1)
for i,n in enumerate(a):
    if n<0 or i%70>43 or i//70>28:continue
    fill('#ccd5db');c.circle(x(i%70*16),y(i//70*16),.65,0,1)
for item in v['blocks']:
    X,Y,w,h=item['x'],item['y'],item['width'],item['height']
    if X>680 or Y>395:continue
    fill('#d7e0e7');c.roundRect(x(X),y(Y+h),w*scale,h*scale,2,0,1)
    label=item.get('name',item['kind'].capitalize())
    text(x(X+w/2),y(Y+h/2)-3,label,sz=9)
fill('#fbe8bf');stroke('#d49d45',.9);c.circle(x(349),y(234),109*scale,1,1)
for i,n in enumerate(a):
    if n>=0 and b[i]<0:
        fill('#dcac55');c.circle(x(i%70*16),y(i//70*16),1.05,0,1)
fill('#924815');c.circle(x(349),y(234),4.3,0,1)
text(x(349),y(234)-18,'Hearth Lantern','#804012',1,10)
text(x(349),y(234)-31,'109-unit exclusion','#804012',0,9)
c.setLineJoin(1);c.setLineCap(1)
def line(arr,col,weight,dot=False):
    stroke(col,weight)
    if dot:c.setDash([5,4])
    p=c.beginPath();p.moveTo(*arr[0])
    for pair in arr[1:]:p.lineTo(*pair)
    c.drawPath(p);c.setDash([])
line(path(b),'#ffffff',5.5);line(path(b),gold,3.2)
line(path(a),blue,2.7,True)
for pt in [path(a)[0],path(a)[-1]]:
    fill(ink);stroke('#ffffff',1.2);c.circle(*pt,4.6,1,1)
text(x(352),y(112)+10,'Start',bold=1)
text(x(560)+10,y(416)-3,'Target',bold=1,align='left')
line([(10,323),(38,323)],blue,2.7,True)
text(45,319,'Lamp off   32 steps',blue,1,10.6,'left')
line([(181,323),(209,323)],gold,3.2)
text(216,319,'Lamp on   78 steps','#8b4b06',1,10.6,'left')
text(484,319,'Grid spacing   16 units',ink,0,9.5,'right')
c.showPage();c.save()
