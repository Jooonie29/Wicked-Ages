import cv2, numpy as np, sys
# tm.py n f0 f1 ref_frame x y w h  -> track template position per frame (full res), multi-scale
n,f0,f1,rf,x,y,w,h=[int(v) for v in sys.argv[1:9]]
cap=cv2.VideoCapture(f"/Volumes/External/Wicked Ages/Vox references/{n}.mp4"); i=0; F={}
while True:
    ok,f=cap.read()
    if not ok or i>max(f1,rf): break
    if i>=min(f0,rf): F[i]=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY)
    i+=1
T=F[rf][y:y+h,x:x+w]
out=[]
for i in range(f0,f1+1):
    best=(-1,)
    for s in np.linspace(0.5,1.3,33):
        t=cv2.resize(T,(max(8,int(w*s)),max(8,int(h*s))))
        if t.shape[0]>=F[i].shape[0] or t.shape[1]>=F[i].shape[1]: continue
        r=cv2.matchTemplate(F[i],t,cv2.TM_CCOEFF_NORMED); _,mv,_,ml=cv2.minMaxLoc(r)
        if mv>best[0]: best=(mv,s,ml[0]+t.shape[1]/2,ml[1]+t.shape[0]/2)
    out.append((i,)+best)
    print(i,'score=%.2f s=%.3f cx=%.0f cy=%.0f'%best)
