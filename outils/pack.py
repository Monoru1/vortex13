"""car photo -> web textures. pack.py NAME SRC [mask.png] : colour+alpha webp, normal+depth webp"""
import cv2,numpy as np,sys,os
from relief import matte,relief
def guided(I,p,r,e):
    b=lambda x:cv2.boxFilter(x,-1,(r,r)); mI,mp=b(I),b(p); a=(b(I*p)-mI*mp)/(b(I*I)-mI*mI+e); return b(a)*I+b(mp-a*mI)
def pack(name,im,al,out='proto',W=1920,large=True,pad=.03):
    H0,W0=im.shape[:2]; d,n,c=relief(im,large); n=cv2.resize(n,(W0,H0),interpolation=cv2.INTER_CUBIC); d=cv2.resize(d,(W0,H0),interpolation=cv2.INTER_CUBIC)
    ys,xs=np.where(al>.5); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); p=int((x1-x0)*pad); x0,x1,y0,y1=max(0,x0-p),min(W0,x1+p),max(0,y0-p),min(H0,y1+p)
    im,al,n,d=[v[y0:y1,x0:x1] for v in (im,al,n,d)]; h,w=al.shape; s=W/w; sz=(W,int(h*s)//2*2); f=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC
    im,al,n,d=[cv2.resize(v,sz,interpolation=f) for v in (im,al,n,d)]; al=al.clip(0,1); n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-6
    q=al>.6; lo,hi=np.percentile(d[q],[1,99]); D=1-((d-lo)/(hi-lo)).clip(0,1)
    # bleed car colours outward so soft edges never show the old background
    k=(al>.92).astype(np.uint8); src=im.copy(); dist,lab=cv2.distanceTransformWithLabels(1-k,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); yy,xx=np.where(k==1); lut=np.zeros((lab.max()+1,2),int); lut[lab[yy,xx]]=np.stack([yy,xx],1); m=k==0; im=im.copy(); im[m]=src[lut[lab[m]][:,0],lut[lab[m]][:,1]]
    cv2.imwrite(f'{out}/{name}.webp',np.dstack([im,(al*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,84])
    np.savez_compressed(f'cut/{name}-g.npz',n=cv2.resize(n,(960,sz[1]//2),interpolation=cv2.INTER_AREA).astype(np.float16),D=cv2.resize(D,(960,sz[1]//2),interpolation=cv2.INTER_AREA).astype(np.float16)); relief_file(name,out)
    print(name,sz,os.path.getsize(f'{out}/{name}.webp')//1024,os.path.getsize(f'{out}/{name}-n.webp')//1024,'KB'); return sz
def relief_file(name,out):
    # three grey bands in one picture (x, y, depth): lossy colour would break the reflections into blocks
    g=np.load(f'cut/{name}-g.npz'); n,D=g['n'].astype(np.float32),g['D'].astype(np.float32); w=768; h=int(n.shape[0]*w/n.shape[1])//2*2; n=cv2.GaussianBlur(n,(0,0),2.2); n/=np.linalg.norm(n,axis=2,keepdims=True); f=lambda v:cv2.resize(v,(w,h),interpolation=cv2.INTER_AREA)
    # fourth band: where bodywork can shine. Rubber and the steps between two parts cannot.
    im=cv2.imread(f'{out}/{name}.webp',-1); a=cv2.resize(im[...,3],(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255; L=cv2.resize(cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2GRAY),(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255*(a>.5)
    top=cv2.GaussianBlur(cv2.dilate(cv2.GaussianBlur(L,(0,0),1.2),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13))),(0,0),6); S=((top-.22)/.25).clip(0,1)
    d=f(D); gx,gy=cv2.Sobel(d,cv2.CV_32F,1,0),cv2.Sobel(d,cv2.CV_32F,0,1); N3=f(n); c=sum(np.abs(cv2.Sobel(N3[...,k],cv2.CV_32F,1,0))+np.abs(cv2.Sobel(N3[...,k],cv2.CV_32F,0,1)) for k in range(3)); e=((c-.55)/.9).clip(0,1); S=S*(1-cv2.GaussianBlur(cv2.dilate(e,np.ones((5,5))),(0,0),2)); cv2.imwrite(f'cut/{name}-spec.png',(S*255).astype(np.uint8))
    v=np.vstack([f(n[...,0])*.5+.5,f(-n[...,1])*.5+.5,f(cv2.GaussianBlur(D,(0,0),1.5)),S])*255; v=v.clip(0,255).round().astype(np.uint8); cv2.imwrite(f'{out}/{name}-n.webp',cv2.merge([v]*3),[cv2.IMWRITE_WEBP_QUALITY,92])
if __name__=='__main__':
    im=cv2.imread(sys.argv[2]); m=cv2.imread(sys.argv[3],0)/255. if len(sys.argv)>3 else matte(im); pack(sys.argv[1],im,m.astype(np.float32))
