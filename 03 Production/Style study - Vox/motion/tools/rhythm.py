import json, numpy as np, sys
from scipy.io import wavfile
sys.path.insert(0,'scripts'); from segments import SEG
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
R="/Volumes/External/Wicked Ages/03 Production/Style study - Vox"
OUT=R+"/motion/plots"
EXTRA={1:[],2:[],3:[300,333,370,395,436,458]}   # same-plate reframe/punch cuts found after segmentation
DUR={1:960,2:1265,3:819}
out={}
fig,axs=plt.subplots(3,1,figsize=(14,8))
for n in (1,2,3):
    b=json.load(open(f"{R}/ref{n}/breakdown.json"))
    beats=np.array(b['audio']['music'].get('beats',[])); bpm=b['audio']['tempo_bpm']
    lines=b['speech']['lines']
    sr,w=wavfile.read(f"{R}/ref{n}/stems/vocals.wav"); w=w.astype(float); w=w.mean(1) if w.ndim>1 else w
    hop=int(sr*0.01); env=np.sqrt(np.convolve(w**2,np.ones(hop*3)/(hop*3),'same')[::hop])
    db=20*np.log10(env/env.max()+1e-9); voiced=db>-32
    # word boundaries: starts of voiced runs after >=50ms silence, and gap midpoints
    t=np.arange(len(db))*0.01; edges=np.diff(voiced.astype(int))
    on=t[1:][edges==1]; off=t[1:][edges==-1]
    gaps=[]; 
    for o in off:
        nx=on[on>o]
        if len(nx) and nx[0]-o>=0.05: gaps.append((o,nx[0]))
    onsets=np.array([g[1] for g in gaps]+([on[0]] if len(on) else []))
    gmid=np.array([(a+c)/2 for a,c in gaps])
    sent_ends=np.array([l['end'] for l in lines]); sent_starts=np.array([l['start'] for l in lines])
    cuts=sorted([s[0] for s in SEG[n][1:]]+EXTRA[n])
    shots=np.diff(cuts+[DUR[n]],prepend=0)
    ct=np.array(cuts)/30.0
    def near(x,arr,tol): return np.array([np.any(np.abs(arr-v)<=tol) for v in x]) if len(arr) else np.zeros(len(x),bool)
    # within a gap (silence) or within 100 ms of a word onset
    in_gap=np.array([any(a-0.1<=v<=c+0.1 for a,c in gaps) for v in ct])
    tt=np.arange(0,DUR[n]/30,0.01)
    chance_gap=np.mean([any(a-0.1<=v<=c+0.1 for a,c in gaps) for v in tt])
    on_beat=near(ct,beats,0.067); chance_beat=np.mean(near(tt,beats,0.067)) if len(beats) else 0
    near_sent=near(ct,np.r_[sent_ends,sent_starts],0.25); chance_sent=np.mean(near(tt,np.r_[sent_ends,sent_starts],0.25))
    rec={'cuts_frames':cuts,'shot_len_frames':shots.tolist(),'n_shots':len(shots),'mean_shot_s':round(float(np.mean(shots))/30,2),'median_shot_s':round(float(np.median(shots))/30,2),
      'min_shot_f':int(shots.min()),'max_shot_f':int(shots.max()),
      'cuts_per_10s':[int(np.sum((ct>=k)&(ct<k+10))) for k in range(0,int(DUR[n]/30)+1,10)],
      'cuts_per_10s_overall':round(len(cuts)/(DUR[n]/30)*10,2),
      'cuts_in_speech_gap_pct':round(100*in_gap.mean(),1),'chance_speech_gap_pct':round(100*chance_gap,1),
      'cuts_within_250ms_of_sentence_edge_pct':round(100*near_sent.mean(),1),'chance_sentence_pct':round(100*chance_sent,1),
      'cuts_on_beat_67ms_pct':round(100*on_beat.mean(),1),'chance_beat_pct':round(100*chance_beat,1),'tempo_bpm':bpm,'n_beats':int(len(beats)),
      'per_cut':[{'f':c,'t':round(c/30,3),'in_gap':bool(g),'on_beat':bool(bb),'near_sentence':bool(s),
                  'dist_to_word_onset_ms':int(1000*np.min(np.abs(onsets-c/30))) if len(onsets) else None} for c,g,bb,s in zip(cuts,in_gap,on_beat,near_sent)]}
    out[n]=rec
    ax=axs[n-1]; ax.plot(t,db,lw=.5,color='gray'); ax.set_ylim(-60,2)
    for v in ct: ax.axvline(v,color='r',lw=1)
    for v in beats: ax.axvline(v,color='b',lw=.5,ls=':')
    for l in lines: ax.axvspan(l['start'],l['end'],color='y',alpha=.12)
    ax.set_title(f'v{n}: vocals dB (grey), cuts (red), music beats (blue dotted), speech lines (yellow)',fontsize=9)
    print(n,{k:v for k,v in rec.items() if k not in('per_cut','cuts_frames','shot_len_frames')})
    print('   dist to word onset ms:',[p['dist_to_word_onset_ms'] for p in rec['per_cut']])
fig.tight_layout(); fig.savefig(OUT+'/rhythm_cuts_vs_audio.png',dpi=80)
fig,ax=plt.subplots(figsize=(7,3)); 
ax.hist([np.array(out[n]['shot_len_frames']) for n in (1,2,3)],bins=np.arange(0,180,10),label=['v1','v2','v3']); ax.set_xlabel('shot length (frames @30fps)'); ax.legend(); fig.tight_layout(); fig.savefig(OUT+'/rhythm_shot_length_hist.png',dpi=80)
json.dump(out,open('data/rhythm.json','w'),indent=1)
