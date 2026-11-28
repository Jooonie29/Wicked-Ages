import cv2, numpy as np, json, sys
sys.path.insert(0,'/private/tmp/opus-motion/scripts')
from segments import SEG
SC=0.5; W,H=720,1280
sift=cv2.SIFT_create(nfeatures=2500, contrastThreshold=0.02)
bf=cv2.BFMatcher(cv2.NORM_L2)
def load(n):
    cap=cv2.VideoCapture(f"/Volumes/External/Wicked Ages/Vox references/{n}.mp4"); fr=[]
    while True:
        ok,f=cap.read()
        if not ok: break
        fr.append(cv2.resize(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),(int(W*SC),int(H*SC)),interpolation=cv2.INTER_AREA))
    return fr
def feats(g):
    k,d=sift.detectAndCompute(g,None)
    return (np.float32([p.pt for p in k]) if k else np.zeros((0,2),np.float32)), d
def match(fa,fb):
    (pa,da),(pb,db)=fa,fb
    if da is None or db is None or len(pa)<8 or len(pb)<8: return None
    m=bf.knnMatch(da,db,k=2)
    good=[x[0] for x in m if len(x)==2 and x[0].distance<0.75*x[1].distance]
    if len(good)<8: return None
    A=pa[[g.queryIdx for g in good]]; B=pb[[g.trainIdx for g in good]]
    return A,B
def sim(A,B,thr=1.5):
    M,inl=cv2.estimateAffinePartial2D(A,B,method=cv2.RANSAC,ransacReprojThreshold=thr,maxIters=5000,confidence=0.999)
    if M is None: return None,None
    return M,inl.ravel().astype(bool)
def to3(M): return np.vstack([M,[0,0,1]])
def params(M3):
    # content transform about frame centre, in full-res px
    c=np.array([W*SC/2,H*SC/2])
    A=M3[:2,:2]; t=M3[:2,2]
    s=float(np.sqrt(abs(np.linalg.det(A)))); rot=float(np.degrees(np.arctan2(A[1,0],A[0,0])))
    cc=A@c+t
    return s,float((cc[0]-c[0])/SC),float((cc[1]-c[1])/SC),rot
out={}
for n in (1,2,3):
    fr=load(n); F=[None]*len(fr)
    def gf(i):
        if F[i] is None: F[i]=feats(fr[i])
        return F[i]
    res=[]
    for (a,b,label,tr) in SEG[n]:
        anchor=a; Tanchor=np.eye(3); rows=[dict(f=a,s=1,tx=0,ty=0,rot=0,inl=-1,ok=True)]
        prevT=np.eye(3)
        for i in range(a+1,b):
            r=match(gf(anchor),gf(i)); M=None
            if r is not None:
                M,inl=sim(*r)
            good = M is not None and inl.sum()>=25 and inl.mean()>0.25
            if not good and anchor!=i-1:
                # re-anchor to previous frame
                anchor=i-1; Tanchor=prevT
                r=match(gf(anchor),gf(i))
                if r is not None: M,inl=sim(*r)
                good = M is not None and inl.sum()>=15 and inl.mean()>0.2
            if good:
                T=to3(M)@Tanchor
                s,tx,ty,rot=params(T); prevT=T
                rows.append(dict(f=i,s=s,tx=tx,ty=ty,rot=rot,inl=int(inl.sum()),inr=float(inl.mean()),ok=True))
            else:
                s,tx,ty,rot=params(prevT)
                rows.append(dict(f=i,s=s,tx=tx,ty=ty,rot=rot,inl=0,ok=False))
                anchor=i; Tanchor=prevT
        res.append(dict(a=a,b=b,label=label,transition=tr,track=rows))
        okf=np.mean([r['ok'] for r in rows])
        print(f"v{n} {a:4d}-{b:4d} ok={okf:.2f} s {rows[0]['s']:.3f}->{rows[-1]['s']:.3f} tx {rows[-1]['tx']:+7.1f} ty {rows[-1]['ty']:+7.1f} rot {rows[-1]['rot']:+5.2f} | {label[:50]}")
    out[n]=res
    json.dump(out,open('/private/tmp/opus-motion/data/track.json','w'))
