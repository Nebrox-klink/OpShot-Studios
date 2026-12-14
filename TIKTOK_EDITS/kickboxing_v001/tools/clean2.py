# Removes the "-5 C" overlay from the original clip, keeps everything else (incl. audio via ffmpeg step).
# Text pixels are found per frame (bright, inside the text box), so the fighter is never painted over.
import cv2, numpy as np, sys
src, out = sys.argv[1], sys.argv[2]
Y0,Y1,X0,X1 = 350,490,140,350
cap=cv2.VideoCapture(src); fr=[]
while True:
    ok,f=cap.read()
    if not ok: break
    fr.append(f)
fr=np.array(fr); n=len(fr); h,w=fr.shape[1:3]
# clean background plate (camera is static after 2.9 s): median of late frames
med=np.median(fr[100::6],axis=0).astype(np.uint8)
k=np.ones((9,9),np.uint8)
def rawmask(f):
    m=np.zeros((h,w),np.uint8)
    m[Y0:Y1,X0:X1]=(f[Y0:Y1,X0:X1].min(axis=2)>135)*255
    return m
# the overlay is fixed on screen: union of bright pixels over the static late part = text template
tpl=np.zeros((h,w),np.uint8)
for f in fr[100::5]: tpl|=rawmask(f)
tpl=cv2.dilate(tpl,np.ones((5,5),np.uint8))
um=cv2.dilate(tpl,k)
def textmask(f):  # only bright pixels that lie on the template (keeps e.g. the shirt logo outside it)
    return cv2.dilate(rawmask(f)&tpl,k)
plate=cv2.inpaint(med,um,6,cv2.INPAINT_TELEA)
ri=plate.copy()
for y in range(Y0,Y1):
    xs=np.nonzero(um[y])[0]
    if len(xs)==0: continue
    good=np.nonzero(um[y]==0)[0]
    for c in range(3): ri[y,xs,c]=np.interp(xs,good,med[y][:,c][good])
plate=(0.65*ri+0.35*plate).astype(np.uint8)
vw=cv2.VideoWriter('tmp_clean2.avi',cv2.VideoWriter_fourcc(*'FFV1'),30,(w,h))
for i,f in enumerate(fr):
    m=textmask(f)
    if i/30>=2.9:
        mf=cv2.GaussianBlur(m.astype(np.float32)/255,(5,5),0)[...,None]
        g=f*(1-mf)+plate*mf
    else:
        g=cv2.inpaint(f,m,6,cv2.INPAINT_TELEA)
    vw.write(np.clip(g,0,255).astype(np.uint8))
vw.release()
