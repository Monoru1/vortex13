import subprocess,numpy as np,glob,os,sys
for f in sorted(glob.glob('snd/*.mp3')):
    s=os.path.basename(f)[:-4]; r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','8000','-f','s16le','-'],capture_output=True).stdout; x=np.frombuffer(r,np.int16).astype(float); n=4000; e=np.sqrt((x[:len(x)//n*n].reshape(-1,n)**2).mean(1)); L=36
    if len(e)<12: print('bad',s); continue
    best=0 if len(e)<=L else max(range(len(e)-L),key=lambda i:e[i:i+L].mean()+.6*e[i:i+L].std()); t=best*.5; d=min(18,len(e)*.5)
    out=f'sndout/{s}.mp3'; subprocess.run(['ffmpeg','-y','-v','error','-ss',str(t),'-t',str(d),'-i',f,'-ac','1','-af',f'loudnorm=I=-17:TP=-2,afade=t=in:d=0.25,afade=t=out:st={d-1.2:.2f}:d=1.2','-ar','44100','-b:a','80k',out]); print(s,round(len(x)/8000),'s ->',t,d,os.path.getsize(out)//1024,'KB')
