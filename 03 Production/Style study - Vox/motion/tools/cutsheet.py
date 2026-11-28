import numpy as np, cv2, sys
# usage: cutsheet.py n out c1,c2,... [before after]
n=int(sys.argv[1]); out=sys.argv[2]; cuts=[int(x) for x in sys.argv[3].split(',')]
B=int(sys.argv[4]) if len(sys.argv)>4 else 3; A=int(sys.argv[5]) if len(sys.argv)>5 else 4
T=np.load(f'/private/tmp/opus-motion/data/t{n}.npy',mmap_mode='r')
cw,ch=120,213; cols=B+A+1
S=np.full((len(cuts)*(ch+4),cols*(cw+2),3),30,np.uint8)
for r,c in enumerate(cuts):
    for k,i in enumerate(range(c-B,c+A+1)):
        if not(0<=i<len(T)): continue
        im=cv2.resize(np.ascontiguousarray(T[i]),(cw,ch),interpolation=cv2.INTER_AREA)
        col=(0,0,255) if i==c else (0,255,255)
        cv2.putText(im,str(i),(2,12),cv2.FONT_HERSHEY_SIMPLEX,0.4,(0,0,0),3); cv2.putText(im,str(i),(2,12),cv2.FONT_HERSHEY_SIMPLEX,0.4,col,1)
        S[r*(ch+4):r*(ch+4)+ch,k*(cw+2):k*(cw+2)+cw]=im
cv2.imwrite(out,S,[cv2.IMWRITE_JPEG_QUALITY,82])
