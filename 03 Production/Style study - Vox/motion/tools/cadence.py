import json, numpy as np
for n in (1,2,3):
    d=np.load(f'/private/tmp/opus-motion/data/v{n}.npz'); g=d['gray'].astype(np.float32)
    mad=np.r_[0,np.abs(np.diff(g,axis=0)).mean(axis=(1,2))]
    # a frame is "new" if mad>0.6
    new = mad>0.6
    idx=np.where(new)[0]
    gaps=np.diff(idx)
    print(f"v{n}: frames={len(g)} new={new.sum()} eff_fps={new.sum()/len(g)*30:.1f}")
    # per 2-second window
    s=""
    for w in range(0,len(g),60):
        k=new[w:w+60].sum(); s+=f"{w//30:2d}s:{k/2:4.1f} "
    print(s)
    # gap pattern strings in a few windows
    for a in (0,300,600):
        sel=idx[(idx>=a)&(idx<a+60)]
        print("  gaps@",a,np.diff(sel).tolist())
