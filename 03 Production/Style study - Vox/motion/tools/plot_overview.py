import json, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
T=json.load(open('/private/tmp/opus-motion/data/track.json'))
for n in ('1','2','3'):
    segs=T[n]; k=len(segs); cols=5; rows=(k+cols-1)//cols
    fig,axs=plt.subplots(rows,cols,figsize=(cols*4,rows*2.6))
    for ax,sg in zip(axs.flat,segs):
        tr=sg['track']; f=np.array([r['f'] for r in tr]); 
        s=np.array([r['s'] for r in tr])*100; tx=np.array([r['tx'] for r in tr]); ty=np.array([r['ty'] for r in tr]); rot=np.array([r['rot'] for r in tr])
        ok=np.array([r['ok'] for r in tr])
        ax.plot(f,s,'k-',lw=1.5,label='scale %'); ax.set_ylabel('scale %',fontsize=7)
        a2=ax.twinx(); a2.plot(f,tx,'r-',lw=1,label='x'); a2.plot(f,ty,'b-',lw=1,label='y'); a2.plot(f,rot*10,'g--',lw=1,label='rot x10')
        for i in np.where(~ok)[0]: ax.axvline(f[i],color='orange',alpha=.3,lw=.8)
        ax.set_title(f"{sg['a']}-{sg['b']} {sg['label'][:34]}",fontsize=7); ax.tick_params(labelsize=6); a2.tick_params(labelsize=6)
    for ax in list(axs.flat)[k:]: ax.axis('off')
    fig.tight_layout(); fig.savefig(f'/private/tmp/opus-motion/sheets/ov{n}.png',dpi=70)
