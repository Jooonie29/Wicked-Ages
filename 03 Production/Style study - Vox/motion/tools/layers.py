import cv2, numpy as np, json, sys
sys.path.insert(0,'/private/tmp/opus-motion/scripts')
from segments import SEG
SC=0.5; W,H=720,1280
sift=cv2.SIFT_create(nfeatures=4000, contrastThreshold=0.015)
bf=cv2.BFMatcher(cv2.NORM_L2)
cols=[(0,255,0),(0,0,255),(255,0,0),(0,255,255),(255,0,255)]
def frames(n):
    cap=cv2.VideoCapture(f"/Volumes/External/Wicked Ages/Vox references/{n}.mp4"); fr=[]
    while True:
        ok,f=cap.read()
        if not ok: break
        fr.append(cv2.resize(f,(360,640),interpolation=cv2.INTER_AREA))
    return fr
def params(M):
    c=np.array([W*SC/2,H*SC/2]); A=M[:2,:2]; t=M[:2,2]
    s=float(np.sqrt(abs(np.linalg.det(A)))); rot=float(np.degrees(np.arctan2(A[1,0],A[0,0]))); cc=A@c+t
    return s,float((cc[0]-c[0])/SC),float((cc[1]-c[1])/SC),rot
out={}
for n in (1,2,3):
    fr=frames(n); tiles=[]; res=[]
    for (a,b,label,tr) in SEG[n]:
        if b-a<6: continue
        i0=a+2; i1=b-3
        best=None
        for j in [i1,(i0+i1)//2, i0+(i1-i0)//4]:
            g0=cv2.cvtColor(fr[i0],cv2.COLOR_BGR2GRAY); g1=cv2.cvtColor(fr[j],cv2.COLOR_BGR2GRAY)
            k0,d0=sift.detectAndCompute(g0,None); k1,d1=sift.detectAndCompute(g1,None)
            if d0 is None or d1 is None: continue
            m=bf.knnMatch(d0,d1,k=2); good=[x[0] for x in m if len(x)==2 and x[0].distance<0.75*x[1].distance]
            if len(good)>=30: best=(j,k0,k1,good); break
        img=fr[i0].copy()
        layers=[]
        if best:
            j,k0,k1,good=best
            A=np.float32([k0[g.queryIdx].pt for g in good]); B=np.float32([k1[g.trainIdx].pt for g in good])
            rem=np.ones(len(A),bool)
            for L in range(5):
                idx=np.where(rem)[0]
                if len(idx)<12: break
                M,inl=cv2.estimateAffinePartial2D(A[idx],B[idx],method=cv2.RANSAC,ransacReprojThreshold=2.0,maxIters=5000,confidence=0.999)
                if M is None: break
                inl=inl.ravel().astype(bool)
                if inl.sum()<12: break
                sel=idx[inl]; rem[sel]=False
                s,tx,ty,rot=params(M)
                P=A[sel]
                layers.append(dict(n=int(len(sel)),s=s,tx=tx,ty=ty,rot=rot,
                    cx=float(P[:,0].mean()/360),cy=float(P[:,1].mean()/640),
                    bbox=[float(P[:,0].min()/360),float(P[:,1].min()/640),float(P[:,0].max()/360),float(P[:,1].max()/640)]))
                for p,q in zip(A[sel],B[sel]):
                    cv2.circle(img,tuple(int(v) for v in p),3,cols[L],-1)
                    cv2.line(img,tuple(int(v) for v in p),tuple(int(v) for v in q),cols[L],1)
            res.append(dict(a=a,b=b,label=label,pair=[i0,j],nmatch=len(good),layers=layers))
        else:
            res.append(dict(a=a,b=b,label=label,pair=None,layers=[]))
        txt=f"{a}-{b} pair {i0}->{best[0] if best else '-'}"
        cv2.putText(img,txt,(4,16),cv2.FONT_HERSHEY_SIMPLEX,0.45,(0,0,0),3); cv2.putText(img,txt,(4,16),cv2.FONT_HERSHEY_SIMPLEX,0.45,(255,255,255),1)
        for L,l in enumerate(layers[:5]):
            t=f"L{L} n{l['n']} s{l['s']*100:.1f} x{l['tx']:+.0f} y{l['ty']:+.0f} r{l['rot']:+.1f}"
            cv2.putText(img,t,(4,36+16*L),cv2.FONT_HERSHEY_SIMPLEX,0.4,(0,0,0),3); cv2.putText(img,t,(4,36+16*L),cv2.FONT_HERSHEY_SIMPLEX,0.4,cols[L],1)
        tiles.append(img)
        print(n,txt,[(l['n'],round(l['s'],3),round(l['tx']),round(l['ty']),round(l['rot'],1),round(l['cy'],2)) for l in layers])
    c=6; r=(len(tiles)+c-1)//c
    S=np.zeros((r*640,c*360,3),np.uint8)
    for k,t in enumerate(tiles): S[(k//c)*640:(k//c+1)*640,(k%c)*360:(k%c+1)*360]=t
    cv2.imwrite(f'/private/tmp/opus-motion/sheets/layers{n}.jpg',S,[cv2.IMWRITE_JPEG_QUALITY,80])
    out[n]=res
json.dump(out,open('/private/tmp/opus-motion/data/layers.json','w'))
