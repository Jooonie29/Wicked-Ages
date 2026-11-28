import cv2, numpy as np, sys
# bbox.py n f0 f1 x y w h mode(dark|bright|diff) thr
n,f0,f1,x,y,w,h=[int(v) for v in sys.argv[1:8]]; mode=sys.argv[8]; thr=float(sys.argv[9])
cap=cv2.VideoCapture(f"/Volumes/External/Wicked Ages/Vox references/{n}.mp4"); i=0; bg=None
while True:
    ok,f=cap.read()
    if not ok or i>f1: break
    if i>=f0:
        c=f[y:y+h,x:x+w].astype(np.float32); g=c.mean(2)
        if mode=='dark': m=g<thr
        elif mode=='bright': m=g>thr
        elif mode=='red': m=(c[:,:,2]>thr)&(c[:,:,2]>c[:,:,1]*1.8)
        elif mode=='yellow': m=(c[:,:,2]>thr)&(c[:,:,1]>thr)&(c[:,:,0]<thr*0.6)
        else:
            if bg is None: bg=g
            m=np.abs(g-bg)>thr
        m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8))>0
        ys,xs=np.where(m)
        if len(xs)>20:
            lo,hi=np.percentile(xs,[1,99]); lo2,hi2=np.percentile(ys,[1,99])
            print(i, 'w=%.0f h=%.0f cx=%.0f cy=%.0f area=%d'%(hi-lo,hi2-lo2,(lo+hi)/2+x,(lo2+hi2)/2+y,len(xs)))
        else: print(i,'-')
    i+=1
