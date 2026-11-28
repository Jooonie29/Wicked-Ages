import cv2, numpy as np, sys
# usage: sheet.py vid out frames(comma list or a:b:step) [cols]
n=int(sys.argv[1]); out=sys.argv[2]; spec=sys.argv[3]; cols=int(sys.argv[4]) if len(sys.argv)>4 else 8
T=np.load(f'/private/tmp/opus-motion/data/t{n}.npy', mmap_mode='r')
idx=[]
for part in spec.split(','):
    if ':' in part:
        a,b,*s=part.split(':'); idx+=list(range(int(a),int(b),int(s[0]) if s else 1))
    else: idx.append(int(part))
idx=[i for i in idx if 0<=i<len(T)]
rows=(len(idx)+cols-1)//cols
S=np.full((rows*334, cols*184,3),40,np.uint8)
for k,i in enumerate(idx):
    r,c=divmod(k,cols); im=T[i].copy()
    cv2.putText(im,f"{i} {i/30:.2f}",(3,14),cv2.FONT_HERSHEY_SIMPLEX,0.42,(0,0,0),3); cv2.putText(im,f"{i} {i/30:.2f}",(3,14),cv2.FONT_HERSHEY_SIMPLEX,0.42,(0,255,255),1)
    S[r*334+12:r*334+332, c*184+2:c*184+182]=im
cv2.imwrite(out,S,[cv2.IMWRITE_JPEG_QUALITY,85])
