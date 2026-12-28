"""Cuts a real car out of its photograph and estimates the relief of its bodywork.
IS-Net (Apache 2.0) for the outline, Metric3D v2 (CC0) for depth and normals. Usage: relief.py IN OUT_PREFIX [large]"""
import cv2,numpy as np,onnxruntime as o,sys,time
opt=o.SessionOptions(); opt.intra_op_num_threads=2; opt.enable_cpu_mem_arena=False; opt.enable_mem_pattern=False; S={}
def ses(f):
    if f not in S: S.clear(); S[f]=o.InferenceSession(f,opt)
    return S[f]
MEAN,STD=np.array([.485,.456,.406],np.float32),np.array([.229,.224,.225],np.float32)
def matte(im):
    x=cv2.cvtColor(cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB).astype(np.float32); x=(x/x.max()-.5).transpose(2,0,1)[None]
    e=ses('m/isnet.onnx'); y=e.run([e.get_outputs()[0].name],{e.get_inputs()[0].name:x})[0][0,0]; y=(y-y.min())/(y.max()-y.min())
    return cv2.resize(y,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_LINEAR)
def relief(im,large=False):
    H,W=im.shape[:2]; s=min(616/H,1064/W); h,w=int(H*s)//28*28,int(W*s)//28*28
    x=cv2.cvtColor(cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB).astype(np.float32); x=((x-MEAN*255)/(STD*255)).transpose(2,0,1)[None]
    d,n,c=ses('m/metric3d-l.onnx' if large else 'm/metric3d.onnx').run(None,{'pixel_values':x}); return d[0],n[0].transpose(1,2,0),c[0]
if __name__=='__main__':
    im=cv2.imread(sys.argv[1]); t=time.time(); a=matte(im); print('matte',time.time()-t); t=time.time(); d,n,c=relief(im,len(sys.argv)>3); print('relief',time.time()-t,d.shape,d.min(),d.max(),n.min((0,1)),n.max((0,1)))
    cv2.imwrite(sys.argv[2]+'-a.png',(a*255).astype(np.uint8)); np.savez_compressed(sys.argv[2]+'.npz',d=d,n=n,c=c)
    v=cv2.resize(((n*[1,1,-1]*.5+.5)*255).clip(0,255).astype(np.uint8)[...,::-1],(1000,int(1000*im.shape[0]/im.shape[1]))); i=cv2.resize(im,v.shape[1::-1]); al=cv2.resize(a,v.shape[1::-1])[...,None]
    cv2.imwrite(sys.argv[2]+'-view.jpg',np.hstack([i,(i*al+np.array([90,200,60])*(1-al)).astype(np.uint8),v]))
