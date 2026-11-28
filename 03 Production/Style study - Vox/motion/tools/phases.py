import json, numpy as np, math, sys
from scipy.optimize import minimize
from scipy.ndimage import uniform_filter1d
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
OUT="/Volumes/External/Wicked Ages/03 Production/Style study - Vox/motion/plots"
T=json.load(open('data/track.json'))
def bez(x1,y1,x2,y2,n=400):
    u=np.linspace(0,1,n); return 3*(1-u)**2*u*x1+3*(1-u)*u**2*x2+u**3, 3*(1-u)**2*u*y1+3*(1-u)*u**2*y2+u**3
def bez_eval(p,x):
    bx,by=bez(*p); o=np.argsort(bx); return np.interp(x,bx[o],by[o])
def fit_bez(x,y):
    best=None
    for init in [(0.25,0.1,0.25,1),(0.42,0,0.58,1),(0,0,0.58,1),(0.42,0,1,1),(0.16,1,0.3,1),(0.7,0,0.84,0),(0.33,0.33,0.67,0.67)]:
        f=lambda p: np.mean((bez_eval(p,x)-y)**2)+(1e3 if not(0<=p[0]<=1 and 0<=p[2]<=1) else 0)
        r=minimize(f,init,method='Nelder-Mead',options={'maxiter':2000,'xatol':1e-4,'fatol':1e-8})
        if best is None or r.fun<best.fun: best=r
    return [round(float(v),2) for v in best.x], round(float(np.sqrt(best.fun)),3)
PRE={'linear':(0,0,1,1),'easeInOut(.42,0,.58,1)':(0.42,0,0.58,1),'AE easy-ease(.33,0,.67,1)':(0.33,0,0.67,1),'easeOut(0,0,.58,1)':(0,0,0.58,1),'cubicOut(.33,1,.68,1)':(0.33,1,0.68,1),'quintOut(.22,1,.36,1)':(0.22,1,0.36,1),'expoOut(.16,1,.3,1)':(0.16,1,0.3,1),'easeIn(.42,0,1,1)':(0.42,0,1,1),'cubicIn(.32,0,.67,0)':(0.32,0,0.67,0),'expoIn(.7,0,.84,0)':(0.7,0,0.84,0)}
def preset(x,y):
    k=min(PRE,key=lambda k: np.mean((bez_eval(PRE[k],x)-y)**2)); return k, round(float(np.sqrt(np.mean((bez_eval(PRE[k],x)-y)**2))),3)
def seg_fit(f,Y,i0,i1):
    # progress of combined path on [i0,i1]
    d=np.linalg.norm(np.diff(Y[i0:i1+1],axis=0),axis=1); c=np.r_[0,np.cumsum(d)]
    if c[-1]<1e-6: return None
    x=(f[i0:i1+1]-f[i0])/max(f[i1]-f[i0],1); y=c/c[-1]
    bp,rms=fit_bez(x,y); pk,prms=preset(x,y)
    return dict(bezier=bp,rms=rms,preset=pk,preset_rms=prms,path_px=round(float(c[-1]),1))
res={}
for v in ('1','2','3'):
    res[v]=[]; segs=T[v]; k=len(segs); cols=5; rows=(k+cols-1)//cols
    fig,axs=plt.subplots(rows,cols,figsize=(cols*4,rows*2.8))
    for ax,sh in zip(axs.flat,segs):
        tr=sh['track']; ok=np.array([t['ok'] for t in tr]); ok[0]=True
        f=np.array([t['f'] for t in tr],float)
        P={kk:np.array([t[kk] for t in tr],float) for kk in ('s','tx','ty','rot')}
        for kk in P: P[kk]=np.interp(f,f[ok],P[kk][ok])
        Y=np.stack([np.log(np.maximum(P['s'],1e-3))*640,P['tx'],P['ty'],np.radians(P['rot'])*400],1)
        n=len(f); rec=dict(a=sh['a'],b=sh['b'],label=sh['label'],ok_frac=round(float(ok.mean()),2))
        if n<4:
            rec['phases']='too short'; res[v].append(rec); ax.axis('off'); continue
        sp=np.r_[0,np.linalg.norm(np.diff(Y,axis=0),axis=1)]
        sm=uniform_filter1d(sp,3 if v=='1' else 1)
        L=sp.sum(); rec['path_px']=round(float(L),1)
        def vals(i): return dict(f=int(f[i]),scale=round(float(P['s'][i]),3),x=round(float(P['tx'][i]),1),y=round(float(P['ty'][i]),1),rot=round(float(P['rot'][i]),2))
        if L<15:
            rec['type']='static'; rec['keys']=[vals(0),vals(n-1)]
        else:
            # arrival
            h=max(3,int(n*0.5)); ip=int(np.argmax(sm[:h])); peak=sm[ip]
            drift=float(np.median(sm[int(n*0.3):int(n*0.8)])) if n>8 else 0
            k1=None
            if peak>max(3*drift,2.0):
                for i in range(ip,n):
                    if sm[i]<max(0.12*peak,drift*1.3): k1=i; break
            # exit
            tail=sm[int(n*0.6):]; k2=None
            if len(tail)>2:
                it=int(np.argmax(tail))+int(n*0.6); tpk=sm[it]
                if tpk>max(3*drift,2.0) and it>=n-4:
                    for i in range(it,0,-1):
                        if sm[i]<max(0.12*tpk,drift*1.3): k2=i; break
            if k1 is not None and k2 is not None and k2<=k1: k2=None
            keys=[0]+([k1] if k1 else [])+([k2] if k2 else [])+[n-1]
            rec['keys']=[vals(i) for i in keys]
            phases=[]
            for i0,i1 in zip(keys[:-1],keys[1:]):
                kind='arrival' if (k1 and i1==k1) else ('exit' if (k2 and i0==k2) else 'drift/hold')
                fit=seg_fit(f,Y,i0,i1)
                phases.append(dict(kind=kind,f0=int(f[i0]),f1=int(f[i1]),frames=int(f[i1]-f[i0]),**(fit or {})))
            rec['phases']=phases
            rec['type']=('+'.join(p['kind'] for p in phases))
        res[v].append(rec)
        ax.plot(f,P['s']*100,'k-',lw=1.5); ax.set_ylabel('scale %',fontsize=7)
        a2=ax.twinx(); a2.plot(f,P['tx'],'r-',lw=1); a2.plot(f,P['ty'],'b-',lw=1); a2.plot(f,P['rot']*10,'g--',lw=1)
        for kk in rec.get('keys',[]): ax.axvline(kk['f'],color='m',lw=.8,ls=':')
        ax.set_title(f"{sh['a']}-{sh['b']} {sh['label'][:30]}",fontsize=7); ax.tick_params(labelsize=6); a2.tick_params(labelsize=6)
    for ax in list(axs.flat)[k:]: ax.axis('off')
    fig.suptitle(f'v{v}: plate transform (black scale %, red x px, blue y px, green rot deg x10); magenta = fitted keyframes',fontsize=9)
    fig.tight_layout(); fig.savefig(f'{OUT}/camera_phases_v{v}.png',dpi=75); plt.close(fig)
json.dump(res,open('data/phases.json','w'),indent=1)
for v in res:
    for r in res[v]:
        print(v,r['a'],r['b'],r['label'][:28].ljust(28),r.get('type'),[ (k['f'],k['scale'],k['x'],k['y'],k['rot']) for k in r.get('keys',[])])
        for p in (r['phases'] if isinstance(r.get('phases'),list) else []): print('     ',p['kind'],p['f0'],p['f1'],p.get('bezier'),p.get('rms'),p.get('preset'),p.get('path_px'))
