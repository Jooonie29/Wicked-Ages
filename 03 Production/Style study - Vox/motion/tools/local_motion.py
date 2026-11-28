import json, numpy as np, cv2, sys
sys.path.insert(0,'scripts'); from segments import SEG
EXTRA={3:[300,333,370,395,436,458]}
out={}
for n in (1,2,3):
    T=np.load(f'data/t{n}.npy'); d=json.load(open(f'data/v{n}.json'))
    G=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY) for f in T]
    H,W=G[0].shape; ys,xs=np.mgrid[4:H:8,4:W:8]; pts=np.stack([xs.ravel(),ys.ravel()],1).astype(np.float32)
    out[n]=[]
    cuts=set(s[0] for s in SEG[n])|set(EXTRA.get(n,[]))
    for a,b,label,tr in SEG[n]:
        acc=np.zeros((4,3)); cnt=0; dirs=np.zeros((4,3,2)); frac=[]
        for i in range(a+1,b):
            if i in cuts or d[i]['mad']<0.6: continue
            fl=cv2.calcOpticalFlowFarneback(G[i-1],G[i],None,0.5,3,15,3,5,1.2,0)
            v=fl[pts[:,1].astype(int),pts[:,0].astype(int)]
            M,inl=cv2.estimateAffinePartial2D(pts,pts+v,method=cv2.RANSAC,ransacReprojThreshold=0.7)
            if M is None: continue
            pred=(pts@M[:,:2].T+M[:,2])-pts; r=v-pred; m=np.linalg.norm(r,axis=1)*4  # full-res px
            frac.append(float(np.mean(m>3)))
            gy=np.minimum((pts[:,1]/H*4).astype(int),3); gx=np.minimum((pts[:,0]/W*3).astype(int),2)
            for yy in range(4):
                for xx in range(3):
                    s=(gy==yy)&(gx==xx); acc[yy,xx]+=np.median(m[s]); dirs[yy,xx]+=r[s].mean(0)
            cnt+=1
        if cnt==0: out[n].append({'a':a,'b':b,'label':label,'pairs':0}); continue
        acc/=cnt; k=np.unravel_index(np.argmax(acc),acc.shape); dv=dirs[k]/cnt
        rows=['top','upper-mid','lower-mid','bottom']; cols=['left','centre','right']
        rec={'a':a,'b':b,'label':label,'pairs':cnt,'resid_grid_px_per_update':np.round(acc,1).tolist(),
             'max_cell':f'{rows[k[0]]}-{cols[k[1]]}','max_cell_px':round(float(acc[k]),1),
             'max_cell_dir':('right' if dv[0]>0 else 'left') if abs(dv[0])>abs(dv[1]) else ('down' if dv[1]>0 else 'up'),
             'frac_pixels_moving_gt3px':round(float(np.mean(frac)),3)}
        out[n].append(rec)
        print(n,a,b,label[:40].ljust(40),cnt,rec['max_cell'],rec['max_cell_px'],rec['max_cell_dir'],rec['frac_pixels_moving_gt3px'])
json.dump(out,open('data/local_motion.json','w'),indent=1)
