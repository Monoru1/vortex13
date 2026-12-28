"""ground line (17 samples of the lower hull) and soft contact shadow for each cut-out"""
import cv2,numpy as np,json,glob,os
R={}
for f in sorted(glob.glob('web/*.webp')):
    s=os.path.basename(f)[:-5]
    if s.endswith('-n') or s.endswith('-s'): continue
    a=cv2.imread(f,-1)[...,3]; h,w=a.shape; k=(a>150).astype(np.uint8); xs=np.where(k.any(0))[0]; bot=np.array([np.where(k[:,x])[0].max() for x in xs])
    ok=bot>.5*h; pts=np.stack([xs[ok],bot[ok]],1); hu=cv2.convexHull(np.vstack([pts,[[xs[ok][0],0],[xs[ok][-1],0]]]).astype(np.int32))[:,0]; hu=hu[hu[:,1]>0]; hu=hu[np.argsort(hu[:,0])]
    q=np.linspace(0,w,17); g=np.interp(q,hu[:,0],hu[:,1])/h
    # shadow, in a box 20 % larger all around
    W=480; H=int(W*h/w); S=np.zeros((int(H*1.4),int(W*1.4)),np.uint8); L=np.stack([hu[:,0]/w*W+W*.2,hu[:,1]/h*H+H*.2],1); up=L.copy(); up[:,1]-=H*.10; up[0,0]+=W*.015; up[-1,0]-=W*.015
    cv2.fillPoly(S,[np.vstack([L+[0,H*.004],up[::-1]]).astype(np.int32)],255); t=cv2.GaussianBlur(S,(0,0),W*.008); u=cv2.GaussianBlur(S,(0,0),W*.035); S=np.maximum(t*.8,u*.9).clip(0,255).astype(np.uint8)
    cv2.imwrite(f'web/{s}-s.webp',cv2.merge([S]*3),[cv2.IMWRITE_WEBP_QUALITY,80]); R[s]={'w':w,'h':h,'g':[round(float(v),3) for v in g]}
json.dump(R,open('web/geo.json','w')); print({k:(v['h'],os.path.getsize(f'web/{k}.webp')//1024,os.path.getsize(f'web/{k}-n.webp')//1024,os.path.getsize(f'web/{k}-s.webp')//1024) for k,v in R.items()})
