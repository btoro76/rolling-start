"""Original procedurally painted Ironworks surface art; deterministic, no external assets.
Source and runtime maps are kept together for local handoff. Units: brick 2.4 m,
slag/gravel 13 m, steel/fabric detail 3 m, concrete 4 m. Baked directional
relief is shallow; Three.js supplies the actual large-form lighting.
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
P=Path(__file__).parent
rng=np.random.default_rng(170412)

def field(w,h,scales):
    """Periodic octave field. Interpolate wrapped grids to avoid tile seams."""
    out=np.zeros((h,w), dtype=np.float32)
    for nx,ny,amplitude in scales:
        a=rng.normal(0,1,(ny,nx))
        xx=np.arange(w)*nx/w; yy=np.arange(h)*ny/h
        i=xx.astype(int); j=yy.astype(int)
        tx=xx-i;ty=yy-j
        tx=tx*tx*(3-2*tx);ty=ty*ty*(3-2*ty)
        v=(a[j[:,None]%ny,i[None,:]%nx]*(1-tx)+a[j[:,None]%ny,(i[None,:]+1)%nx]*tx)*(1-ty[:,None])
        v+=(a[(j[:,None]+1)%ny,i[None,:]%nx]*(1-tx)+a[(j[:,None]+1)%ny,(i[None,:]+1)%nx]*tx)*ty[:,None]
        out+=amplitude*v
    return out

def rgb(x):return Image.fromarray(np.uint8(np.clip(x,0,255)))
def save(im,name,q=92): im.convert('RGB').save(P/(name+'.webp'),quality=q,method=6)

# Weathered clay/soot, hand laid broad mortar joints, broken edges and
# genuinely shaded bevels. Deliberately light enough for per-building tint.
w=h=1024
X,Y=np.meshgrid(np.arange(w),np.arange(h))
n=field(w,h,[(4,5,15),(12,14,12),(40,32,9),(120,90,5),(512,512,3)])
base=np.empty((h,w,3));base[:]=[166,153,137]
base+=n[...,None]*.48
rows=12;rh=h/rows; bw=w/8
for j in range(rows):
    y0=j*rh;y1=(j+1)*rh
    for i in range(-1,9):
        x0=(i+(j%2)*.5)*bw;x1=x0+bw
        # wrapped brick edge and slight variable chipped silhouette
        ix=np.where((X[0]>=x0+3)&(X[0]<x1-3))[0]
        iy=np.where((Y[:,0]>=y0+3)&(Y[:,0]<y1-3))[0]
        if not len(ix) or not len(iy):continue
        xx=X[np.ix_(iy,ix)]; yy=Y[np.ix_(iy,ix)]
        rough=n[np.ix_(iy,ix)]
        edge=np.minimum.reduce([xx-x0-3,x1-3-xx,yy-y0-3,y1-3-yy])
        v=(rng.uniform(-17,21)+rough*.62)
        bevel=np.clip((yy-y0-3)/4,0,1)
        lower=np.clip((y1-3-yy)/5,0,1)
        val=v+22*(1-bevel)-32*(1-lower)-15*(edge<1.2)
        color=np.stack([216+val,194+val*.91,172+val*.83],axis=-1)
        mask=edge>np.maximum(0,(rough+8)/22)
        base[np.ix_(iy,ix)]=np.where(mask[...,None], color,base[np.ix_(iy,ix)])
save(rgb(base),'brick')

# Galvanized steel: broad cloudy alloy variation, rolling-direction strokes,
# oxide flecks and lightly scuffed finish. No fake repeating checker.
w=h=512
n=field(w,h,[(4,6,7),(14,3,7),(65,8,5),(128,64,3),(256,256,2)])
v=228+n
metal=rgb(np.stack([v*.995,v,v*1.014],axis=-1))
d=ImageDraw.Draw(metal,'RGBA')
for i in range(280):
    x=int(rng.integers(0,w));y=int(rng.integers(0,h))
    d.line((x,y,x+int(rng.integers(4,50)),y+int(rng.integers(-1,2))),fill=(51,43,30,int(rng.integers(6,30))),width=1)
save(metal,'rolled-steel')

# Concrete slab: fine aggregate, faint stains, relief at joint and occasional
# oil drips. Paving material is used only outside the actual racing surface.
n=field(w,h,[(3,3,12),(10,11,5),(56,52,4),(210,192,5)])
con=rgb(np.stack([185+n,180+n,169+n],axis=-1))
d=ImageDraw.Draw(con,'RGBA')
for i in range(2700):
    x,y=rng.integers(0,w,2); r=float(rng.uniform(.5,1.8)); c=int(rng.integers(60,210))
    d.ellipse((x-r,y-r,x+r,y+r),fill=(c,c,c,int(rng.integers(14,65))))
d.rectangle((0,0,4,h-1),fill=(55,51,44,120));d.line((5,0,5,h),fill=(240,225,202,105),width=2)
d.rectangle((0,0,w-1,4),fill=(55,51,44,110));d.line((0,5,w,5),fill=(243,232,217,85),width=2)
save(con,'service-concrete')

# Industrial slag yard: mixed grey/brown compressed dirt, raked stone and
# physically scaled stones with short baked shadows and highlights.
w=h=1024
n=field(w,h,[(3,3,13),(10,14,11),(30,39,9),(90,100,7),(320,290,4)])
slag=rgb(np.stack([130+n,114+n,96+n],axis=-1))
d=ImageDraw.Draw(slag,'RGBA')
for i in range(9100):
    x,y=rng.integers(0,w,2);rx=float(rng.uniform(.8,3.8));ry=rx*float(rng.uniform(.43,.85))
    c=int(rng.uniform(68,155))
    pts=[(x-rx,y),(x-rx*.3,y-ry),(x+rx*.65,y-ry*.6),(x+rx,y+ry*.35),(x+rx*.25,y+ry)]
    d.polygon([(a+.6,b+1) for a,b in pts],fill=(55,45,40,56))
    d.polygon(pts,fill=(c+17,c+9,c,115))
    d.line(pts[:3],fill=(c+42,c+34,c+27,90),width=1)
save(slag,'compacted-slag',90)

# Woven coated textile, folded/seamed shade sails. Tints retain saturated
# team colors, with narrow stitches and cross-weave detail.
w=512;h=256
X,Y=np.meshgrid(np.arange(w),np.arange(h))
n=field(w,h,[(6,3,4),(22,4,5),(160,120,2)])
v=238+n+2*np.cos(X*np.pi)+1.6*np.cos(Y*np.pi)
fab=rgb(np.stack([v,v,v],axis=-1))
d=ImageDraw.Draw(fab,'RGBA')
for y in (7,h-8):
    d.line((0,y,w,y),fill=(75,64,50,60),width=2)
    for x in range(0,w,10):d.line((x,y+3,x+4,y+3),fill=(255,255,255,130),width=1)
save(fab,'canopy-fabric')

# Broad ribbed overhead workshop-door steel, running horizontally, visually
# separate openings from surrounding painted steel and brick.
w=h=512
n=field(w,h,[(4,7,7),(45,40,4),(128,128,2)])
Y=np.arange(h)[:,None]
rib=(Y%32)
shape=np.interp(rib,[0,1,3,8,13,29,31],[58,52,15,-9,-14,-3,18])
v=126+n+shape
door=rgb(np.stack([v*.90,v*.98,v*1.04],axis=-1))
d=ImageDraw.Draw(door,'RGBA')
d.rectangle((6,5,w-7,h-6),outline=(34,35,38,140),width=5)
for x in (28,w-28):
    d.rectangle((x-3,0,x+3,h),fill=(49,55,57,145))
save(door,'ribbed-door')

# Sky panorama: original multi-octave painted atmosphere and thin stratified
# vapor, lit from the low amber sun. No pasted ellipse clouds.
w,h=4096,1024
X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
v=Y/(h-1)
stops=[(0,[25,47,111]),(.44,[49,105,181]),(.71,[102,145,197]),(.88,[231,163,126]),(1,[255,138,66])]
c=np.stack([np.interp(v,[s[0] for s in stops],[s[1][i] for s in stops]) for i in range(3)],axis=-1)
sunX=2650;sunY=847
dist=np.sqrt((np.minimum(abs(X-sunX),w-abs(X-sunX))*.72)**2+((Y-sunY)*1.15)**2)
halo=np.exp(-dist/150)*.77
c=c*(1-halo[...,None])+np.array([255,208,129])*halo[...,None]
# Opaque rich cloud banks with fine craggy lit edges and cool undersides.
f=field(w,h,[(13,6,.54),(25,15,.30),(48,26,.17),(95,52,.095),(190,104,.044)])
bands=0.66*np.exp(-((v-.61)/.15)**2)+.36*np.exp(-((v-.38)/.085)**2)+.72*np.exp(-((v-.81)/.067)**2)
cover=np.clip((f+bands-.79)*3.1,0,.87)*np.clip((v-.18)*4,0,1)*np.clip((.965-v)*10,0,1)
edge=np.clip((f-np.roll(f,5,axis=0))*5+.42,0,1)
pink=np.array([250,206,172]); blue=np.array([83,96,146])
cloud=blue+(pink-blue)*edge[...,None]
c=c*(1-cover[...,None])+cloud*cover[...,None]
disk=np.clip((20-dist)/3.8,0,1)
c=c*(1-disk[...,None])+np.array([255,250,220])*disk[...,None]
save(rgb(c),'iron-sunset',91)
print('Original Ironworks texture set:',[(p.name,p.stat().st_size) for p in sorted(P.glob('*.webp'))])
