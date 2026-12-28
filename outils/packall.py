import cv2,numpy as np,json,sys
from retouch import go,P
from pack import pack
from cut import M
G={'jaguar-e-type':['110,395 120,330 160,265 215,215 275,195 265,330 243,455 150,420','290,200 380,195 440,215 445,330 430,520 262,468 275,330']}
for s in (sys.argv[1:] or M):
    im=cv2.imread(f'cut/{s}.jpg'); a=go(s)
    for q in G.get(s,[]):   # a passer-by behind the glass: the pane becomes a dark tinted reflection
        p=P(q)/2+180; m=np.zeros_like(a); cv2.fillPoly(m,[p.astype(np.int32)],255,cv2.LINE_AA); m=cv2.GaussianBlur(m,(0,0),1)[...,None]/255.
        yy=np.linspace(0,1,im.shape[0])[:,None,None]; g=(np.array([64,60,56])*(1.55-2.1*yy)).clip(18,90)*np.ones(im.shape); im=(im*(1-m)+(g*.86+cv2.GaussianBlur(im,(0,0),40)*.14)*m).astype(np.uint8)
    cv2.imwrite(f'cut/{s}-a.png',a); pack(s,im,a.astype(np.float32)/255,'web',1920,True)
