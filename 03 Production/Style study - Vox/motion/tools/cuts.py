import json, numpy as np, cv2
out={}
for n in (1,2,3):
    R=json.load(open(f'/private/tmp/opus-motion/data/v{n}.json'))
    d=np.load(f'/private/tmp/opus-motion/data/v{n}.npz'); g=d['gray'].astype(np.float32); c=d['color']
    N=len(R)
    hc=np.array([r.get('hcorr',1) for r in R]); ecr=np.array([r.get('ecr',0) for r in R]); inr=np.array([r.get('inr',0) or 0 for r in R])
    mad=np.array([r.get('mad',0) for r in R]); luma=np.array([r['luma'] for r in R])
    # structural similarity of thumbnails i vs i-1 via normalized cross-correlation on edges-blurred
    def ncc(a,b):
        a=a-a.mean(); b=b-b.mean(); return float((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()+1e-6))
    nc=np.ones(N)
    for i in range(1,N): nc[i]=ncc(g[i],g[i-1])
    cands=[]
    for i in range(1,N):
        if (hc[i]<0.7 and mad[i]>8) or (nc[i]<0.5 and mad[i]>10) or (ecr[i]>0.85 and inr[i]==0 and mad[i]>12):
            cands.append(i)
    print(f"== v{n}")
    for i in cands:
        print(f" f{i:4d} {i/30:6.3f}s mad={mad[i]:6.1f} hc={hc[i]:5.2f} ncc={nc[i]:5.2f} ecr={ecr[i]:.2f} inr={inr[i]:.2f} luma {luma[i-1]:.0f}->{luma[i]:.0f}")
    out[n]=dict(cands=cands, ncc=nc.tolist())
json.dump(out,open('/private/tmp/opus-motion/data/cands.json','w'))
