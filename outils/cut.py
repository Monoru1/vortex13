import cv2,numpy as np,sys
from relief import matte
from pack import guided
M={'mercedes-300-sl':0,'jaguar-e-type':0,'ferrari-250-gto':0,'ford-gt40':1,'porsche-911-carrera-rs':1,'lamborghini-miura-sv':0,'lamborghini-countach':1,'porsche-959':1,'ferrari-f40':0,'mclaren-f1':0,'bugatti-veyron':0,'ferrari-laferrari':0,'mclaren-p1':2,'porsche-918-spyder':0,'koenigsegg-jesko':1,'bugatti-chiron-ss-300':1,'alfa-romeo-carabo':0,'lancia-stratos-zero':0,'mercedes-c111':0,'peugeot-onyx':0}
def clean(im,thr=.4):
    H,W=im.shape[:2]; a=matte(im)
    # second pass on the car alone: twice the outline precision
    ys,xs=np.where(a>.5); p=int(.06*(xs.max()-xs.min())); x0,x1,y0,y1=max(0,xs.min()-p),min(W,xs.max()+p),max(0,ys.min()-p),min(H,ys.max()+p)
    b=np.zeros_like(a); b[y0:y1,x0:x1]=matte(im[y0:y1,x0:x1]); a=np.maximum(a*.5,b)
    k=(a>thr).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(k); k=(l==1+s[1:,4].argmax()).astype(np.uint8)
    c,_=cv2.findContours(k,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); f=np.zeros_like(k); cv2.drawContours(f,[max(c,key=cv2.contourArea)],-1,1,-1)
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)/255; r=max(4,W//480); s=guided(g,f.astype(np.float32),r,2e-4)
    return ((s-.35)/.45).clip(0,1),f
if __name__=='__main__':
    for s,i in M.items():
        if sys.argv[1:] and s not in sys.argv[1:]: continue
        im=cv2.imread(f'hd/{s}-{i}.jpg'); 
        if im.shape[1]>2880: im=cv2.resize(im,(2880,int(im.shape[0]*2880/im.shape[1])),interpolation=cv2.INTER_AREA)
        a,f=clean(im); cv2.imwrite(f'cut/{s}.png',(a*255).astype(np.uint8)); cv2.imwrite(f'cut/{s}.jpg',im,[1,95]); print(s,im.shape,flush=True)
