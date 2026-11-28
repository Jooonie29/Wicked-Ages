import cv2, numpy as np, sys
# strip.py n f0 f1 x y w h out [cols] [cellw]
n,f0,f1,x,y,w,h=[int(v) for v in sys.argv[1:8]]; out=sys.argv[8]
ST=int(sys.argv[11]) if len(sys.argv)>11 else 1
cols=int(sys.argv[9]) if len(sys.argv)>9 else 10; cw=int(sys.argv[10]) if len(sys.argv)>10 else 160
cap=cv2.VideoCapture(f"/Volumes/External/Wicked Ages/Vox references/{n}.mp4"); i=0; fr=[]
while True:
    ok,f=cap.read()
    if not ok or i>f1: break
    if i>=f0 and (i-f0)%ST==0: fr.append((i,f[y:y+h,x:x+w]))
    i+=1
ch=int(h*cw/w); rows=(len(fr)+cols-1)//cols
S=np.full((rows*(ch+2),cols*(cw+2),3),30,np.uint8)
for k,(i,c) in enumerate(fr):
    im=cv2.resize(c,(cw,ch),interpolation=cv2.INTER_AREA)
    cv2.putText(im,str(i),(2,12),cv2.FONT_HERSHEY_SIMPLEX,0.4,(0,0,0),3); cv2.putText(im,str(i),(2,12),cv2.FONT_HERSHEY_SIMPLEX,0.4,(0,255,255),1)
    r,cc=divmod(k,cols); S[r*(ch+2):r*(ch+2)+ch,cc*(cw+2):cc*(cw+2)+cw]=im
cv2.imwrite(out,S,[cv2.IMWRITE_JPEG_QUALITY,85])
