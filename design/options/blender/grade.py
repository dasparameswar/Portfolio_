import cv2, numpy as np
rng=np.random.default_rng(5); yy,xx=np.mgrid[0:1080,0:1920]; v=1-.30*np.clip((((xx/1919-.5)*2)**2*.8+((yy/1079-.5)*2)**2*.7)-.35,0,1)
for n,sat,con,glow in (('monument',1.16,1.05,.45),('gallery',1.30,1.10,.06),('tower',1.30,1.08,.45)):
    f=cv2.imread(f'out/{n}.jpg').astype(np.float32)/255; g=cv2.GaussianBlur(np.clip(f-.72,0,1),(0,0),26); f=np.minimum(f,1)*(.93 if n=='gallery' else 1)+g*glow
    l=f@np.array([.114,.587,.299],np.float32); f=l[...,None]+(f-l[...,None])*sat; f=(f-.5)*con+.5-.008; f*=v[...,None]; f+=rng.normal(0,.0075,f.shape[:2])[...,None]
    cv2.imwrite(f'mock/{n}.jpg',(np.clip(f,0,1)*255).astype(np.uint8),[1,95])
