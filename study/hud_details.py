"""Lay out unmodified JavaFX screenshots at a larger print scale through PDF clipping windows."""
from reportlab.pdfgen.canvas import Canvas
from pathlib import Path
root=Path("source/images")
def display(name,boxes,height):
    c=Canvas(str(root/(name+"Detail.pdf")),pagesize=(426,height))
    c.setTitle("Enlarged interface details")
    for x,y,w,h,dx,scale in boxes:
        dy=(height-h*scale)/2
        c.saveState()
        p=c.beginPath()
        p.rect(dx,dy,w*scale,h*scale)
        c.clipPath(p,stroke=0,fill=0)
        c.drawImage(str(root/(name+'.png')),dx-x*scale,dy-(720-y-h)*scale,width=1280*scale,height=720*scale)
        c.restoreState()
    c.save()
display('play',[(24,22,292,142,8,.68),(24,601,292,96,219,.68)],98)
display('safe3',[(24,22,292,142,2,.66),(480,21,320,96,212,.66)],95)

# The layout uses the original PNGs. Each PDF window shows only the controls
# relevant to its caption, at a scale suitable for the 160 mm text column.
def panels(name, height, windows):
    c=Canvas(str(root/(name+"Panels.pdf")),pagesize=(426,height),invariant=True)
    c.setTitle("Lantern Market | "+name)
    for x,y,w,h,dx,top,scale in windows:
        bottom=height-top-h*scale
        assert 0<=dx and dx+w*scale<=426.01 and bottom>=-0.01 and top>=0
        assert x>=0 and y>=0 and x+w<=1280 and y+h<=720
        c.saveState()
        p=c.beginPath()
        p.rect(dx,bottom,w*scale,h*scale)
        c.clipPath(p,stroke=0,fill=0)
        c.drawImage(str(root/(name+'.png')),dx-x*scale,bottom-(720-y-h)*scale,
                    width=1280*scale,height=720*scale)
        c.restoreState()
    c.save()

panels('lostpage',269,[(154,50,972,596,33.18,0,.37),
                      (923,70,139,47,10,230,.76),
                      (456,480,368,48,136,230,.76)])
panels('retry',190,[(24,22,292,142,0,0,.70),(24,601,292,96,219,16,.70),
                   (374,579,532,120,26.8,106,.70)])
panels('stock',162,[(344,469,592,235,8.76,0,.689)])
panels('nori',71,[(344,470,592,103,8.76,0,.689)])
for name in ['mistake','song','thirdsignal','chase2']:
    panels(name,94,[(24,22,292,142,5,0,.66),(480,21,320,49,216,31,.65)])
panels('noCharm',67,[(386,466,508,100,45.36,0,.66)])
for name in ['gathered','forlamp','arrived']:
    panels(name,36,[(480,21,320,49,4,1,.66),(492,522,296,44,225,2,.66)])
panels('service2',64,[(350,475,580,92,12.9,0,.69)])
