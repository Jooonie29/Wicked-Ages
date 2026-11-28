import json, numpy as np, sys
sys.path.insert(0,'scripts'); from segments import SEG
EXTRA={1:[],2:[],3:[300,333,370,395,436,458]}
out={}
for n in (1,2,3):
    d=np.load(f'data/v{n}.npz'); g=d['gray'].astype(np.float32)
    mad=np.r_[0,np.abs(np.diff(g,axis=0)).mean(axis=(1,2))]
    out[n]=[]
    for a,b,label,tr in SEG[n]:
        idx=np.arange(a+2,b)  # skip cut frame and the one after
        m=mad[idx]; tot=m.sum()+1e-6
        e3=[m[(idx%3)==p].sum()/tot for p in range(3)]
        e2=[m[(idx%2)==p].sum()/tot for p in range(2)]
        p3=int(np.argmax(e3)); 
        moving=(m>0.6).mean()
        # cadence classification
        if m.mean()<0.35: cad='static (holds)'
        elif max(e3)>0.75: cad='on threes (10 fps stepped)'
        elif max(e2)>0.8: cad='on twos (15 fps stepped)'
        else: cad='on ones (30 fps)'
        # mixed: check first and second half separately
        halves=[]
        for h in (idx[:len(idx)//2], idx[len(idx)//2:]):
            mm=mad[h]; t=mm.sum()+1e-6; halves.append(round(float(max(mm[(h%3)==p].sum()/t for p in range(3))),2))
        r=dict(a=a,b=b,label=label,mean_mad=round(float(m.mean()),2),e3max=round(float(max(e3)),2),phase3=p3,e2max=round(float(max(e2)),2),moving=round(float(moving),2),cadence=cad,e3_halves=halves)
        out[n].append(r)
        print(n,a,b,label[:40].ljust(40),r['mean_mad'],r['e3max'],'ph',p3,r['e2max'],halves,cad)
json.dump(out,open('data/cadence.json','w'),indent=1)
