import json, numpy as np, math, sys
from scipy.optimize import minimize
from scipy.ndimage import uniform_filter1d
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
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
