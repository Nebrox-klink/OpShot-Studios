import cv2, numpy as np, json
cap=cv2.VideoCapture('clean30.mp4'); fr=[]
while True:
    ok,f=cap.read()
    if not ok: break
    fr.append(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY))
fr=np.array(fr).astype(np.int16); med=np.median(fr[90::6],axis=0)
cx,cy=[],[]
for i,g in enumerate(fr):
    d=(np.abs(g-med)>28).astype(np.uint8); d[:470]=0
    d=cv2.morphologyEx(d,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    ys,xs=np.nonzero(d)
    if i<87 or len(xs)<200: cx.append(np.nan); cy.append(np.nan); continue
    cx.append(float(np.median(xs))); cy.append(float((np.percentile(ys,3)+np.percentile(ys,97))/2))
cx=np.array(cx); cy=np.array(cy)
for a in (cx,cy):
    n=np.isnan(a); a[n]=np.interp(np.nonzero(n)[0],np.nonzero(~n)[0],a[~n])
k=np.ones(9)/9
cx=np.convolve(np.pad(cx,4,mode='edge'),k,'valid'); cy=np.convolve(np.pad(cy,4,mode='edge'),k,'valid')
json.dump({'cx':cx.tolist(),'cy':cy.tolist()},open('track.json','w'))
for t in (3,5,9,13.87,18.13,20.8,25.43,29.97): print(t,round(cx[int(t*30)]),round(cy[int(t*30)]))
