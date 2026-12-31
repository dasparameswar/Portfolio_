import os; os.environ['HF_HUB_OFFLINE']='1'
import cv2, numpy as np
from PIL import Image, ImageFilter
P='D:/das/backup/correction model/personal/portfolio/'
# --- the figure, in quiet natural colour (the photo is black and white) ---
x0,y0,x1,y1=640,430,1290,2340; g=cv2.cvtColor(cv2.imread('D:/das.jpg'),cv2.COLOR_BGR2GRAY)[y0:y1,x0:x1]; a=np.load('tex/full.npy')
for poly in ([[232,1150],[262,1140],[300,1290],[308,1372],[262,1330]],[[392,1622],[498,1640],[500,1692],[420,1690],[384,1660]]): cv2.fillPoly(a,[np.array(poly,np.int32)],0.0)
a=cv2.GaussianBlur(a,(0,0),.8)
from transformers import SegformerImageProcessor, AutoModelForSemanticSegmentation; import torch
n='mattmdjaga/segformer_b2_clothes'; pr=SegformerImageProcessor.from_pretrained(n); mo=AutoModelForSemanticSegmentation.from_pretrained(n)
im=Image.fromarray(np.dstack([g]*3)); lab=np.zeros((6,)+g.shape,np.float32)
with torch.no_grad(): lo=torch.nn.functional.interpolate(mo(**pr(images=im,return_tensors='pt')).logits,size=g.shape,mode='bilinear')[0].softmax(0).numpy()
sk=lo[[11,14,15,12,13]].sum(0); hr=lo[2]; sh=lo[[4,7]].sum(0); pn=lo[6]; so=lo[[9,10,8]].sum(0)
L=np.clip((g/255.-.02)/.9,0,1)[...,None]
tone=lambda d,m,h: np.where(L<.5,np.array(d)+(np.array(m)-np.array(d))*L*2,np.array(m)+(np.array(h)-np.array(m))*(L-.5)*2)
c=(sk[...,None]*tone([.06,.03,.02],[.52,.33,.23],[.96,.80,.68])+hr[...,None]*tone([.01,.01,.01],[.30,.27,.25],[.8,.75,.7])+sh[...,None]*tone([.01,.012,.018],[.36,.38,.43],[.92,.93,.96])+pn[...,None]*tone([.05,.04,.03],[.50,.45,.37],[.93,.88,.78])+so[...,None]*tone([.01,.01,.01],[.33,.28,.24],[.9,.86,.8]))
w=np.clip(sk+hr+sh+pn+so,0,1)[...,None]; c=c+(1-w)*L*np.array([1,.99,.97]); Image.fromarray(np.dstack([np.clip(c,0,1)*255,np.clip(a,0,1)*255]).astype(np.uint8),'RGBA').save('tex/person.png')
bw=np.dstack([np.clip(L[...,0]**.92,0,1)*255]*3+[a*255]).astype(np.uint8); B=Image.fromarray(bw,'RGBA'); B.save('tex/person-bw.png')
# --- posters and screens ---
S=lambda n: Image.open(P+f'design/shots/{n}.webp').convert('RGB')
def fit(i,w,h,cx=.5,cy=.5):
    k=max(w/i.width,h/i.height); j=i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS); x=int((j.width-w)*cx); y=int((j.height-h)*cy); return j.crop((x,y,x+w,y+h))
for n,s in {'kai':'kai-front','aurora':'aurora-home','lake':'wanderly-plan','cohors':'cohors-proof','career':'careeros-signin','web':'kairos-websites','decor':'decor-walk','amore':'amore'}.items(): fit(S(s),1920,1200,.5,0 if n in('kai','web','lake') else .5).save(f'tex/{n}.jpg',quality=94)
def poster(w,h,bg,scale,cx,top):
    o=Image.new('RGB',(w,h),bg); p=B.crop((60,30,620,1000)); k=h*scale/p.height; p=p.resize((int(p.width*k),int(p.height*k)),Image.LANCZOS); o.paste(p,(int(w*cx-p.width/2),int(h*top)),p); return o
poster(1800,1200,(18,56,232),1.25,.52,.05).save('tex/me-blue.jpg',quality=94)
# --- the same pictures through an old picture tube ---
rng=np.random.default_rng(2); yy,xx=np.mgrid[0:720,0:960]; u=(xx/959-.5)*2; v=(yy/719-.5)*2
def tube(i,name,gain=1.):
    f=np.asarray(i.resize((960,720),Image.LANCZOS)).astype(np.float32)/255; f=np.where(f>.7,.7+(f-.7)*.45,f)
    b=cv2.GaussianBlur(f,(0,0),9); f=f*.86+b*.3; f=np.dstack([np.roll(f[...,0],1,1),f[...,1],np.roll(f[...,2],-1,1)])
    f*=(.80+.20*np.sin(yy*np.pi/1.5))[...,None]; m=np.ones((720,960,3),np.float32)*.86; [m.__setitem__((slice(None),slice(k,None,3),k),1.16) for k in range(3)]; f*=m
    f+=rng.normal(0,.018,f.shape); t=(np.abs(u)**7+np.abs(v)**7)**(1/7); f*=(np.clip((1.005-t)/.035,0,1)*(1-.28*(u*u+v*v)/2))[...,None]*gain; Image.fromarray((np.clip(f,0,1)*255).astype(np.uint8)).save(f'tex/tv-{name}.jpg',quality=93)
for n in ['kai','aurora','lake','cohors','career','web','decor','amore']:
    i=Image.open(f'tex/{n}.jpg'); tube(fit(i,960,720,{'kai':.12,'aurora':.5,'lake':.1,'cohors':1,'career':0,'web':1}.get(n,.5),.3),n)
big=poster(2880,2160,(14,44,236),2.05,.675,.135)
for r in range(3):
    for q in range(3): tube(big.crop((q*960,r*720,q*960+960,r*720+720)),f'me{r}{q}',1.05)
tube(fit(poster(1200,900,(255,225,0),1.5,.5,.06),960,720),'face'); print('ok')
