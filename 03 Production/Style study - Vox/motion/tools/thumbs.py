import cv2, numpy as np, sys
for n in (1,2,3):
    cap=cv2.VideoCapture(f"/Volumes/External/Wicked Ages/Vox references/{n}.mp4"); fr=[]
    while True:
        ok,f=cap.read()
        if not ok: break
        fr.append(cv2.resize(f,(180,320),interpolation=cv2.INTER_AREA))
    np.save(f'/private/tmp/opus-motion/data/t{n}.npy', np.array(fr))
