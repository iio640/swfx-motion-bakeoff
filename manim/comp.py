import numpy as np, cv2, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
W,H,FPS,N=1920,1080,30,240
from pathlib import Path
PLATE = Path(__file__).resolve().parent / 'assets' / 'period_plate_1832.png'
src=cv2.imread(str(PLATE))
if src is None:
    raise SystemExit(f'Could not read period plate at {PLATE}')
crop=src[700:1200,145:1005]  # 860x500 trees and clearing
PW=2400; PH=int(round(PW*crop.shape[0]/crop.shape[1]))
plate=cv2.resize(crop,(PW,PH),interpolation=cv2.INTER_LANCZOS4).astype(np.float32)/255
g=cv2.GaussianBlur(plate,(0,0),1.2); plate=np.clip(plate+0.6*(plate-g),0,1)  # gentle unsharp
L=cv2.cvtColor(plate,cv2.COLOR_BGR2GRAY)
L=cv2.GaussianBlur(L,(0,0),0.8)
L=np.clip((L-0.04)/0.80,0,1)**0.85
# dream grade: silver blue, lifted blacks, bloom
ink=np.array([0.10,0.08,0.06]); tealc=np.array([0x8A,0x8C,0x5E])/255; bone=np.array([0xCC,0xDF,0xE8])/255  # BGR
silver=np.array([0.86,0.82,0.76])
a=L[...,None]
img=np.where(a<0.5, ink+(tealc*0.8-ink)*(a/0.5), tealc*0.8+(silver-tealc*0.8)*((a-0.5)/0.5))
img=0.035+0.80*img
bloom=cv2.GaussianBlur(img,(0,0),22); img=1-(1-img)*(1-0.45*bloom)
plate=img.astype(np.float32)
# soft lens edges: blurred copy blended toward edges
blurp=cv2.GaussianBlur(plate,(0,0),9)
yy,xx=np.mgrid[0:H,0:W]; r=np.sqrt(((xx-W/2)/(W*0.62))**2+((yy-H*0.48)/(H*0.62))**2)
edge=np.clip((r-0.55)/0.5,0,1)[...,None].astype(np.float32)
vig=(1-0.85*np.clip((r-0.45)/0.75,0,1)**1.6)[...,None].astype(np.float32)
bot=(1-0.6*np.clip((yy/H-0.70)/0.30,0,1)**1.3)[...,None].astype(np.float32)
# mist: two large smooth noise fields, translated at float offsets
rng=np.random.default_rng(7)
def noise(sz,sig):
    n=rng.random((sz[1],sz[0])).astype(np.float32); n=cv2.GaussianBlur(n,(0,0),sig); n=(n-n.min())/(n.max()-n.min()); return n
mist1=noise((2600,1300),60); mist2=noise((2600,1300),25)
# fixed caption
cap=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(cap)
fC='/usr/share/fonts/truetype/sand-box/google/Cinzel/Cinzel-VariableFont_wght.ttf'
f1=ImageFont.truetype(fC,30); f1.set_variation_by_axes([600])
f2=ImageFont.truetype(fC,24); f2.set_variation_by_axes([500])
t1='THE SECOND DREAM'; t2='AS JOHN HOLLOWAY\'S MOTHER TOLD IT, 1831'
w1=d.textlength(t1,font=f1); w2=d.textlength(t2,font=f2)
d.rectangle([W/2-70,H-178,W/2+70,H-176],fill=(0x9B,0x1C,0x1C,255))
d.text(((W-w1)/2,H-160),t1,font=f1,fill=(0xE8,0xDF,0xCC,255))
d.text(((W-w2)/2,H-112),t2,font=f2,fill=(0xB4,0xD2,0xCF,255))
cap=np.asarray(cap).astype(np.float32)/255; capc=cap[...,[2,1,0]]; capa=cap[...,3:4]
txt=subprocess.Popen(['ffmpeg','-v','error','-i','media/videos/dream_text/1080p30/DreamText.mov','-f','rawvideo','-pix_fmt','rgba','-'],stdout=subprocess.PIPE)
out=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','slow','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',sys.argv[1]],stdin=subprocess.PIPE)
def ease_io(t): return t  # linear push: never settles
for i in range(N):
    t=i/(N-1)
    s=(W/PW)*1.04*(1+0.075*t)          # continuous float scale
    cx=PW*0.50+40*t; cy=PH*0.52-10*t     # plate-space focus point drifting toward the clearing
    M=np.array([[s,0,W/2-s*cx],[0,s,H/2-s*cy]],np.float32)
    fr=cv2.warpAffine(plate,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
    fb=cv2.warpAffine(blurp,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    fr=fr*(1-edge)+fb*edge
    # mist drifting at float speeds
    M1=np.array([[1,0,-300+i*0.9],[0,1,-120]],np.float32); M2=np.array([[1,0,-200-i*0.55],[0,1,-60+i*0.08]],np.float32)
    m=0.55*cv2.warpAffine(mist1,M1,(W,H),flags=cv2.INTER_LINEAR)+0.45*cv2.warpAffine(mist2,M2,(W,H),flags=cv2.INTER_LINEAR)
    lowband=np.clip((yy/H-0.35)/0.5,0,1).astype(np.float32)
    m=(np.clip(m-0.35,0,1)*1.5*(0.35+0.65*lowband))[...,None]
    fr=1-(1-fr)*(1-0.42*m*np.array([0.80,0.82,0.78],np.float32))
    fr=fr*vig*bot
    # handwriting with soft glow
    raw=txt.stdout.read(W*H*4)
    if len(raw)==W*H*4:
        tx=np.frombuffer(raw,np.uint8).reshape(H,W,4).astype(np.float32)/255
        ta=tx[...,3:4]; tc=tx[...,[2,1,0]]
        glow=cv2.GaussianBlur(ta,(0,0),9)[...,None]
        fr=1-(1-fr)*(1-0.35*glow*np.array([0.80,0.87,0.91],np.float32))
        fr=fr*(1-ta*0.92)+tc*ta*0.92
    fr=fr*(1-capa)+capc*capa
    gr=(rng.standard_normal((H//2,W//2)).astype(np.float32)); gr=cv2.resize(gr,(W,H),interpolation=cv2.INTER_LINEAR)
    fr=fr+0.022*gr[...,None]
    out.stdin.write((np.clip(fr,0,1)*255+0.5).astype(np.uint8).tobytes())
out.stdin.close(); out.wait(); txt.stdout.close(); txt.wait()
print('done')
