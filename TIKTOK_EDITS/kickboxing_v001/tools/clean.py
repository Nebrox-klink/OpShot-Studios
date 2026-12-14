import cv2, numpy as np, sys
src, out = sys.argv[1], sys.argv[2]
cap=cv2.VideoCapture(src); fr=[]
while True:
    ok,f=cap.read()
    if not ok: break
    fr.append(f)
fr=np.array(fr)
mn=fr[90::5].min(axis=0).min(axis=2)
m=np.zeros(mn.shape,np.uint8); m[355:485,145:345]=(mn[355:485,145:345]>150)*255
m=cv2.dilate(m,np.ones((7,7),np.uint8))
cv2.imwrite('mask_d.png',m)
med=np.median(fr[90::6],axis=0).astype(np.uint8)
plate=cv2.inpaint(med,m,6,cv2.INPAINT_TELEA)
# row-wise horizontal interpolation inside mask for line structures, blend with telea
ri=plate.copy()
for y in range(m.shape[0]):
    xs=np.nonzero(m[y])[0]
    if len(xs)==0: continue
    row=med[y].astype(float); good=np.nonzero(m[y]==0)[0]
    for c in range(3): ri[y,xs,c]=np.interp(xs,good,row[good,c])
plate=(0.65*ri+0.35*plate).astype(np.uint8)
plate=cv2.inpaint(plate,(cv2.dilate(m,np.ones((3,3)))-m),2,cv2.INPAINT_TELEA) if False else plate
cv2.imwrite('plate.png',plate)
mf=cv2.GaussianBlur(m.astype(float)/255,(9,9),0)[...,None]
h,w=m.shape
vw=cv2.VideoWriter('tmp_clean.avi',cv2.VideoWriter_fourcc(*'FFV1'),30,(w,h))
for i,f in enumerate(fr):
    t=i/30
    if t>=2.9:
        g=f.astype(float)*(1-mf)+plate.astype(float)*mf
    else:
        g=cv2.inpaint(f,m,6,cv2.INPAINT_TELEA).astype(float)
    vw.write(np.clip(g,0,255).astype(np.uint8))
vw.release()
