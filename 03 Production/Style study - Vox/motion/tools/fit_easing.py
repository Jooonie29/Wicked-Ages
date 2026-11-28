import json, numpy as np, os, math
from scipy.optimize import minimize
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
OUT="/Volumes/External/Wicked Ages/03 Production/Style study - Vox/motion/plots"
T=json.load(open('data/track.json'))
def bez(x1,y1,x2,y2,n=400):
    u=np.linspace(0,1,n); bx=3*(1-u)**2*u*x1+3*(1-u)*u**2*x2+u**3; by=3*(1-u)**2*u*y1+3*(1-u)*u**2*y2+u**3
    return bx,by
def bez_eval(p,x):
    bx,by=bez(*p); o=np.argsort(bx); return np.interp(x,bx[o],by[o])
def fit_bez(x,y):
    best=None
    for init in [(0.25,0.1,0.25,1),(0.42,0,0.58,1),(0,0,0.58,1),(0.42,0,1,1),(0.16,1,0.3,1),(0.33,0.33,0.67,0.67)]:
        f=lambda p: np.mean((bez_eval(p,x)-y)**2)+ (1e3 if not(0<=p[0]<=1 and 0<=p[2]<=1) else 0)
        r=minimize(f,init,method='Nelder-Mead',options={'maxiter':3000,'xatol':1e-4,'fatol':1e-7})
        if best is None or r.fun<best.fun: best=r
    p=np.clip(best.x,[0,-1,0,-1],[1,2,1,2]); return [round(float(v),2) for v in p], float(np.sqrt(best.fun))
def classify(p):
    x1,y1,x2,y2=p
    if y1>=1.0 and x1<0.3: return 'expo-out'
    s_in = y1/max(x1,1e-3)  # initial slope
    s_out=(1-y2)/max(1-x2,1e-3)
    if abs(s_in-1)<0.35 and abs(s_out-1)<0.35: return 'linear'
    if s_in>1.4 and s_out<0.7: return 'ease-out' if s_in<3.5 else 'expo-out'
    if s_in<0.7 and s_out>1.4: return 'ease-in'
    if s_in<0.7 and s_out<0.7: return 'ease-in-out'
    if s_in>1.4 and s_out>1.4: return 'fast-mid (S inverse)'
    return 'ease-out' if s_in>s_out else 'ease-in'
PRESETS={'linear':(0.33,0.33,0.67,0.67),'ease-in (0.42,0,1,1)':(0.42,0,1,1),'ease-out (0,0,0.58,1)':(0,0,0.58,1),'ease-in-out (0.42,0,0.58,1)':(0.42,0,0.58,1),
 'AE easy-ease (0.33,0,0.67,1)':(0.33,0,0.67,1),'cubic-out (0.33,1,0.68,1)':(0.33,1,0.68,1),'expo-out (0.16,1,0.3,1)':(0.16,1,0.3,1),'quint-out (0.22,1,0.36,1)':(0.22,1,0.36,1),'expo-in (0.7,0,0.84,0)':(0.7,0,0.84,0),'back-out (0.34,1.56,0.64,1)':(0.34,1.56,0.64,1)}
res={}
for v in ('1','2','3'):
    res[v]=[]
    for sh in T[v]:
        tr=[t for t in sh['track'] if t.get('ok') or t['f']==sh['a']]
        f=np.array([t['f'] for t in tr]); 
        P={k:np.array([t[k] for t in tr],float) for k in ('s','tx','ty','rot')}
        mag={'s':abs(P['s'][-1]-1)*640,'tx':abs(P['tx'][-1]),'ty':abs(P['ty'][-1]),'rot':abs(P['rot'][-1])*math.pi/180*400}
        # use the max excursion as well
        mag2={k:max(mag[k], (np.max(np.abs(P[k]-(1 if k=='s' else 0)))*(640 if k=='s' else (7 if k=='rot' else 1)))*0.8) for k in mag}
        dom=max(mag2,key=mag2.get)
        rec={'a':sh['a'],'b':sh['b'],'label':sh['label'],'transition_in':sh['transition'],'n_ok':int(len(tr)),
             'start':{k:round(float(P[k][0]),3) for k in P},'end':{k:round(float(P[k][-1]),3) for k in P},
             'dominant':dom,'dominant_px':round(mag2[dom],1)}
        y=P[dom]; base=y[0]; dev=y-base; imax=int(np.argmax(np.abs(dev)))
        tail_ret = abs(dev[-1]) < 0.7*abs(dev[imax])
        ff=f; f=f[:imax+1] if tail_ret else f; y=y[:len(f)]
        tot=y[-1]-base; rec['returns_after_peak']=bool(tail_ret)
        if len(f)>=5 and mag2[dom]>12 and abs(tot)>1e-6:
            p=(y-base)/tot
            i0=int(np.argmax(np.abs(p)>0.03)); i1=int(np.argmax(np.abs(p)>0.97)) if np.any(np.abs(p)>0.97) else len(p)-1
            i1=max(i1,i0+2)
            x=(f[i0:i1+1]-f[i0])/max(f[i1]-f[i0],1); yy=p[i0:i1+1]
            # prepend the zero point (move start) so the fit anchors at 0
            if i0>0: x=np.r_[0,x]; yy=np.r_[0,yy]; 
            bp,rms=fit_bez(x,yy)
            # stepped cadence: count frames where value changes
            d=np.abs(np.diff(y)); upd=int(np.sum(d>max(1e-3,0.02*abs(tot)/max(len(y),1))))
            pres=min(PRESETS,key=lambda k: np.mean((bez_eval(PRESETS[k],x)-yy)**2)); prms=float(np.sqrt(np.mean((bez_eval(PRESETS[pres],x)-yy)**2)))
            rec.update({'preset':pres,'preset_rms':round(prms,3),'move_frames':[int(f[max(i0-1,0)]),int(f[i1])],'move_len':int(f[i1]-f[max(i0-1,0)]),'bezier':bp,'bezier_rms':round(rms,3),'easing':classify(bp),
                        'overshoot_pct':round(float(max(0,(np.max(p)-1))*100),1),'updates':upd,'frames':int(len(y))})
        else:
            rec.update({'easing':'static/negligible'})
        res[v].append(rec)
        # plot
        fig,ax=plt.subplots(1,5,figsize=(16,3))
        for j,k in enumerate(('s','tx','ty','rot')):
            ax[j].plot(ff,P[k],'.-',ms=3); ax[j].set_title(k+(' *' if k==dom else '')); ax[j].grid(alpha=.3)
        if 'bezier' in rec:
            xs=np.linspace(0,1,100); ax[4].plot(x,yy,'o',ms=3,label='measured'); ax[4].plot(xs,bez_eval(rec['bezier'],xs),'r-',label='bezier %s'%rec['bezier']); ax[4].legend(fontsize=7); ax[4].set_title('%s progress, %s'%(dom,rec['easing']))
        fig.suptitle('v%s  f%d-%d  %s'%(v,sh['a'],sh['b'],sh['label'][:70]),fontsize=9); fig.tight_layout()
        fig.savefig(os.path.join(OUT,'v%s_%04d-%04d.png'%(v,sh['a'],sh['b'])),dpi=80); plt.close(fig)
json.dump(res,open('data/easing.json','w'),indent=1)
for v in res:
    for r in res[v]:
        print(v,r['a'],r['b'],r['label'][:34].ljust(34),r['dominant'],r['dominant_px'],r['start']['s'],'->',r['end']['s'],'tx',r['end']['tx'],'ty',r['end']['ty'],'rot',r['end']['rot'],r.get('move_frames'),r.get('bezier'),r.get('bezier_rms'),r.get('preset'),r.get('preset_rms'),r.get('returns_after_peak'),r.get('overshoot_pct'),r.get('updates'),r.get('frames'))
