import cv2, numpy as np, json, sys, math
FPS=30; W,H=1080,1920; SW,SH=480,854
tr=json.load(open('track.json')); TX=np.array(tr['cx']); TY=np.array(tr['cy'])
def track(t):
    i=min(max(t*30,0),len(TX)-1); return np.interp(i,np.arange(len(TX)),TX),np.interp(i,np.arange(len(TY)),TY)

segs=[]   # (src_a, src_b, out_dur, z_a, z_b, mode, slow)
hits=[]   # out times of impacts (strength)
t_out=0.0
def seg(a,b,d,za,zb,mode='track',slow=False):
    global t_out; segs.append((t_out,a,b,d,za,zb,mode,slow)); t_out+=d
def hit(p,pre=.32,sl=.22,sp=.3,post=.18,z=2.0,s=1.0,freeze=0):
    seg(p-pre,p,pre/1.25,z*.92,z)            # snap in, slightly faster than real
    hits.append((t_out,s))
    if freeze: seg(p,p,freeze,z*1.15,z*1.22,slow=True)
    seg(p,p+sl,sl/sp,z*1.12,z*1.2,slow=True) # slow-mo hold on the extension
    seg(p+sl,p+sl+post,post/1.6,z*1.2,z*1.05)

seg(1.75,3.35,1.6,1.0,1.18,mode='free')   # walk-in, back to camera
seg(3.6,4.6,1.0,1.55,1.85)                 # guard, bouncing
hits.append((t_out,.6))
hit(13.87,z=1.9)            # jump knee
hit(18.13,z=1.8,s=.8)       # side kick
hit(10.68,pre=.25,sl=.15,post=.12,z=2.0,s=.7)
hit(23.27,z=1.8)            # kick
hit(20.80,z=1.9,s=.9)       # jumping knee
hit(29.97,pre=.28,sl=.18,z=1.8,s=.8)
hit(25.43,pre=.45,sl=.42,sp=.2,post=.3,z=1.7,s=1.3,freeze=.45)  # the high kick: climax
seg(25.98+.05,26.9,.9,1.6,1.4)
END=t_out+.6
N=int(round(END*FPS)); print('duration',END,'frames',N)

def src_t(t):
    for (o,a,b,d,za,zb,m,sl) in segs:
        if o<=t<o+d:
            u=(t-o)/d; return a+(b-a)*u, za+(zb-za)*u, m, sl
    o,a,b,d,za,zb,m,sl=segs[-1]; return b, zb, m, sl

need={}
for n in range(N):
    t=n/FPS; s,_,_,_=src_t(t); need[n]=min(int(round(s*120)),3740)
want=set(need.values())
cap=cv2.VideoCapture('clean120.mp4'); frames={}; i=0
while True:
    ok,f=cap.read()
    if not ok: break
    if i in want: frames[i]=f
    i+=1
print('loaded',len(frames))
last=max(frames)

yy,xx=np.mgrid[0:H,0:W]; r=np.sqrt(((xx-W/2)/(W/2))**2+((yy-H/2)/(H/2))**2)
vig=np.clip(1-0.55*np.clip(r-0.45,0,None)**1.4,0,1)[...,None].astype(np.float32)
rng=np.random.default_rng(7)
lut=np.clip(255*(1/(1+np.exp(-(np.arange(256)/255-.45)*5.0))-1/(1+math.e**3.5))/(1/(1+math.e**-3.5)-1/(1+math.e**3.5)),0,255).astype(np.uint8)

def grade(img, slow):
    f=img.astype(np.float32)/255
    g=f.mean(axis=2,keepdims=True)
    f=g+(f-g)*(0.55 if not slow else 0.35)            # desaturate
    f=np.clip(f,0,1)**1.65*0.92
    f=cv2.LUT((np.clip(f,0,1)*255).astype(np.uint8),lut).astype(np.float32)/255
    lum=f.mean(axis=2,keepdims=True)
    tint_s=np.array([0.12,0.05,-0.03],np.float32)     # BGR: teal-blue shadows
    tint_h=np.array([-0.06,0.03,0.10],np.float32)     # warm highlights
    f=f+tint_s*(1-lum)*0.6+tint_h*lum*0.6
    # bloom on highlights
    hi=np.clip(f-0.80,0,1)*3.0
    bl=cv2.GaussianBlur(hi,(0,0),28)
    f=f+bl*np.array([0.55,0.75,1.0],np.float32)*(0.9 if slow else 0.6)
    f=f*vig*0.95
    return f

out=cv2.VideoWriter('edit_raw.avi',cv2.VideoWriter_fourcc(*'FFV1'),FPS,(W,H))
prev=None
for n in range(N):
    t=n/FPS; s,z,mode,slow=src_t(t)
    img=frames[min(need[n],last)]
    # impact effects
    dt=min([t-h for h,_ in hits if t>=h-1e-6]+[9]); hs=[st for h,st in hits if t>=h-1e-6]
    st=hs[-1] if hs else 0
    punch=1+0.22*st*math.exp(-dt*9) if dt<1 else 1
    shake=st*14*math.exp(-dt*7)*math.sin(dt*95) if dt<.6 else 0
    if mode=='free':
        cx,cy=SW/2,SH*0.58
    else:
        cx,cy=track(s); cy=cy-25
    zz=z*punch; ch=SH/zz; cw=SW/zz
    x0=min(max(cx-cw/2+shake/4,0),SW-cw); y0=min(max(cy-ch/2+shake/6,0),SH-ch)
    M=np.float32([[W/cw,0,-x0*W/cw],[0,H/ch,-y0*H/ch]])
    big=cv2.warpAffine(img,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    bl=cv2.GaussianBlur(big,(0,0),2.2); big=cv2.addWeighted(big,1.6,bl,-0.6,0)
    f=grade(big,slow)
    # chromatic split on impact
    if dt<.35:
        k=int(st*18*math.exp(-dt*10))
        if k>0:
            f[...,2]=np.roll(f[...,2],k,axis=1); f[...,0]=np.roll(f[...,0],-k,axis=1)
    # anime smear in slow-mo
    if slow and prev is not None: f=f*0.72+prev*0.28
    prev=f.copy()
    # flash frames: 1 inverted mono, then white
    fi=int(round(dt*FPS)) if dt<1 else 99
    if fi==0 and st>=.7:
        m=1-f.mean(axis=2,keepdims=True); f=np.repeat(np.clip((m-.15)*1.6,0,1),3,axis=2)
    elif fi==1: f=f+(1-f)*0.75*min(st,1)
    elif fi==2: f=f+(1-f)*0.3*min(st,1)
    # grain
    f=f+rng.normal(0,0.035,(H//2,W//2,1)).astype(np.float32).repeat(2,0).repeat(2,1)
    # fades
    if t<.35: f=f*(t/.35)
    if t>END-.6: f=f*max(0,(END-t)/.6)
    out.write((np.clip(f,0,1)*255).astype(np.uint8))
    if n%60==0: print(n,'/',N,flush=True)
out.release()
