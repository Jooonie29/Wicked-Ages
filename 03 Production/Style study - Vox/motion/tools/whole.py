import json, numpy as np, sys
sys.path.insert(0,'scripts')
from phases_lib import *
T=json.load(open('data/track.json')); PH=json.load(open('data/phases.json'))
out={}
for v in ('1','2','3'):
    out[v]=[]
    for sh,ph in zip(T[v],PH[v]):
        tr=sh['track']; ok=np.array([t['ok'] for t in tr]); ok[0]=True
        f=np.array([t['f'] for t in tr],float)
        if len(f)<6: out[v].append(None); continue
        P={k:np.interp(f,f[ok],np.array([t[k] for t in tr],float)[ok]) for k in ('s','tx','ty','rot')}
        # end = start of exit phase if any
        end=len(f)-1
        if isinstance(ph.get('phases'),list):
            for p in ph['phases']:
                if p['kind']=='exit': end=int(np.where(f==p['f0'])[0][0])
        rec={}
        for k in P:
            y=P[k][:end+1]-P[k][0]; tot=y[-1]
            amp=abs(tot)*(640 if k=='s' else (7 if k=='rot' else 1))
            if amp<20: continue
            p=y/tot
            if np.max(p)>1.15 or np.min(p)<-0.15: rec[k]={'nonmonotonic':True,'amp':round(float(amp),1)}; continue
            x=(f[:end+1]-f[0])/(f[end]-f[0]); bp,rms=fit_bez(x,p); pk,prms=preset(x,p)
            t50=float(np.interp(0.5,np.maximum.accumulate(p),x))*(f[end]-f[0]); t90=float(np.interp(0.9,np.maximum.accumulate(p),x))*(f[end]-f[0])
            rec[k]=dict(start=round(float(P[k][0]),3),end=round(float(P[k][end]),3),frames=int(f[end]-f[0]),bezier=bp,rms=rms,preset=pk,t50_f=round(t50,1),t90_f=round(t90,1))
        out[v].append(rec)
        print(v,sh['a'],sh['b'],sh['label'][:26].ljust(26),{k:(r.get('bezier'),r.get('rms'),r.get('t50_f'),r.get('t90_f'),r.get('frames')) if 'bezier' in r else r for k,r in rec.items()})
json.dump(out,open('data/whole.json','w'),indent=1)
