import cv2, numpy as np, sys, json
src, out = sys.argv[1], sys.argv[2]
cap = cv2.VideoCapture(src)
W,H = 720,1280
SC = 0.5  # tracking scale
prev=None; prevc=None; prevh=None
rows=[]; smalls=[]; colors=[]
i=0
lk = dict(winSize=(21,21), maxLevel=4, criteria=(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,30,0.01))
while True:
    ok, f = cap.read()
    if not ok: break
    g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
    gs = cv2.resize(g, (int(W*SC), int(H*SC)), interpolation=cv2.INTER_AREA)
    sm = cv2.resize(g, (90,160), interpolation=cv2.INTER_AREA)
    cs = cv2.resize(f, (90,160), interpolation=cv2.INTER_AREA)
    hsv = cv2.cvtColor(cs, cv2.COLOR_BGR2HSV)
    h = cv2.calcHist([hsv],[0,1],None,[30,32],[0,180,0,256]); cv2.normalize(h,h)
    ed = cv2.Canny(gs, 60, 150)>0
    r = dict(i=i, luma=float(g.mean()), std=float(g.std()))
    if prev is not None:
        r['mad'] = float(np.abs(sm.astype(np.float32)-smalls[-1].astype(np.float32)).mean())
        r['hcorr'] = float(cv2.compareHist(prevh, h, cv2.HISTCMP_CORREL))
        # edge change ratio
        k = np.ones((5,5),np.uint8)
        pe = prevE; d1 = cv2.dilate(pe.astype(np.uint8),k)>0; d2 = cv2.dilate(ed.astype(np.uint8),k)>0
        n1, n2 = pe.sum()+1, ed.sum()+1
        r['ecr'] = float(max((ed & ~d1).sum()/n2, (pe & ~d2).sum()/n1))
        # global similarity
        pts = cv2.goodFeaturesToTrack(prev, 800, 0.005, 6)
        if pts is not None and len(pts) >= 12:
            nxt, st, _ = cv2.calcOpticalFlowPyrLK(prev, gs, pts, None, **lk)
            back, st2, _ = cv2.calcOpticalFlowPyrLK(gs, prev, nxt, None, **lk)
            fb = np.linalg.norm(back-pts, axis=2).ravel()
            good = (st.ravel()==1)&(st2.ravel()==1)&(fb<1.0)
            p0, p1 = pts[good].reshape(-1,2), nxt[good].reshape(-1,2)
            r['npts']=int(len(pts)); r['ntrack']=int(good.sum())
            if len(p0)>=10:
                M, inl = cv2.estimateAffinePartial2D(p0, p1, method=cv2.RANSAC, ransacReprojThreshold=1.0, maxIters=3000, confidence=0.995)
                if M is not None:
                    a,b = M[0,0], M[1,0]
                    s = float(np.hypot(a,b)); rot=float(np.degrees(np.arctan2(b,a)))
                    # translation of frame centre (full res px)
                    c = np.array([W*SC/2, H*SC/2])
                    cc = M[:,:2]@c + M[:,2]
                    inl = inl.ravel().astype(bool)
                    res = np.linalg.norm((p0@M[:,:2].T + M[:,2]) - p1, axis=1)
                    r.update(s=s, rot=rot, dx=float((cc[0]-c[0])/SC), dy=float((cc[1]-c[1])/SC),
                             inl=int(inl.sum()), inr=float(inl.mean()), res_med=float(np.median(res[inl])/SC) if inl.any() else None,
                             flow_med=float(np.median(np.linalg.norm(p1-p0,axis=1))/SC))
                    # residual flow (local motion) of outliers
                    r['out_frac']=float(1-inl.mean())
    rows.append(r)
    smalls.append(sm); colors.append(cs)
    prev=gs; prevh=h; prevE=ed; i+=1
np.savez_compressed(out+'.npz', gray=np.array(smalls), color=np.array(colors))
json.dump(rows, open(out+'.json','w'))
print(src, i, 'frames')
