import json, numpy as np, sys
for n in (1,2,3):
    R = json.load(open(f'/private/tmp/opus-motion/data/v{n}.json'))
    N=len(R)
    mad=np.array([r.get('mad',0) for r in R]); hc=np.array([r.get('hcorr',1) for r in R]); ecr=np.array([r.get('ecr',0) for r in R])
    inr=np.array([r.get('inr',0) if r.get('inr') is not None else 0 for r in R]); luma=np.array([r['luma'] for r in R])
    print(f"===== v{n} N={N}")
    for i in range(1,N):
        # local contrast: mad relative to neighbours
        nb = np.r_[mad[max(1,i-3):i], mad[i+1:i+4]]
        ratio = mad[i]/(np.median(nb)+0.5)
        if (ratio>3 and mad[i]>6) or hc[i]<0.6 or (ecr[i]>0.6 and mad[i]>4):
            print(f"f{i:4d} t={i/30:6.2f} mad={mad[i]:5.1f} ratio={ratio:5.1f} hc={hc[i]:.2f} ecr={ecr[i]:.2f} inr={inr[i]:.2f} luma={luma[i]:.0f}")
