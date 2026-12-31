# The figure: cut out of the courtyard photo with BiRefNet, then given quiet natural colour.
# Skin colour is measured from his own colour photo (public/photo.jpg), not guessed.
import os; os.environ['HF_HUB_OFFLINE'] = '1'
import cv2, numpy as np, onnxruntime as ort
from PIL import Image
from pathlib import Path
P = str(Path(__file__).resolve().parents[2]) + '/'
src = cv2.imread('D:/das.jpg')              # the courtyard photo, kept outside the project
assert src is not None, 'the courtyard photo is missing'
X0, Y0, X1, Y1 = 640, 430, 1290, 2340
if not os.path.exists('tex/figure-alpha.npy'):
    so = ort.SessionOptions(); so.intra_op_num_threads = 8
    net = ort.InferenceSession('assets/matte/birefnet-lite.onnx', so, providers=['CPUExecutionProvider'])
    def matte(img):
        r = cv2.resize(cv2.cvtColor(img, cv2.COLOR_BGR2RGB), (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
        r = (r - [.485, .456, .406]) / [.229, .224, .225]
        o = net.run(None, {net.get_inputs()[0].name: r.transpose(2, 0, 1)[None].astype(np.float32)})[0][0, 0]
        if o.min() < 0 or o.max() > 1: o = 1 / (1 + np.exp(-o))
        return cv2.resize(o, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_LINEAR)
    H, W = src.shape[:2]; whole = np.zeros((H, W), np.float32)
    bx0, bx1 = 420, 1500; whole[380:2390, bx0:bx1] = matte(src[380:2390, bx0:bx1])
    fine = whole.copy(); acc = np.zeros((H, W), np.float32); wt = np.zeros((H, W), np.float32)
    for a, b in ((400, 1240), (980, 1820), (1520, 2360)):       # three closer looks, blended where they meet
        x0, x1 = 540, 1380; m = matte(src[a:b, x0:x1]); r = np.minimum(np.linspace(0, 6, b - a), np.linspace(6, 0, b - a)).clip(.02, 1)[:, None]
        acc[a:b, x0:x1] += m * r; wt[a:b, x0:x1] += r
    near = np.where(wt > 0, acc / np.maximum(wt, 1e-6), 0); al = np.where(whole > .02, np.minimum(np.maximum(near, whole * .55), 1), near * .0)
    al = np.clip((al - .06) / .88, 0, 1)[Y0:Y1, X0:X1]
    n, l, st, _ = cv2.connectedComponentsWithStats((al > .5).astype(np.uint8)); keep = cv2.dilate((l == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((9, 9))); al *= keep
    np.save('tex/figure-alpha.npy', al)

al = np.load('tex/figure-alpha.npy')

g = cv2.cvtColor(src, cv2.COLOR_BGR2GRAY)[Y0:Y1, X0:X1]
# --- skin: median colour at three brightnesses in the colour photo's face
ph = cv2.cvtColor(cv2.imread(P + 'public/photo.jpg'), cv2.COLOR_BGR2RGB)
from transformers import SegformerImageProcessor, AutoModelForSemanticSegmentation; import torch
nme = 'mattmdjaga/segformer_b2_clothes'; pr = SegformerImageProcessor.from_pretrained(nme); mo = AutoModelForSemanticSegmentation.from_pretrained(nme)
def parts(img): 
    with torch.no_grad(): return torch.nn.functional.interpolate(mo(**pr(images=Image.fromarray(img), return_tensors='pt')).logits, size=img.shape[:2], mode='bilinear')[0].softmax(0).numpy()
face = ph[cv2.erode((parts(ph)[11] > .85).astype(np.uint8), np.ones((15, 15))) == 1].astype(np.float32) / 255; print('face pixels', len(face))
lum = face @ [.299, .587, .114]; qs = [np.median(face[(lum >= np.quantile(lum, a)) & (lum <= np.quantile(lum, b))], 0) for a, b in ((.03, .18), (.40, .65), (.88, .985))]
print('skin', [np.round(q, 2).tolist() for q in qs])
with torch.no_grad(): lo = torch.nn.functional.interpolate(mo(**pr(images=Image.fromarray(np.dstack([g] * 3)), return_tensors='pt')).logits, size=g.shape, mode='bilinear')[0].softmax(0).numpy()
sk = lo[[11, 14, 15, 12, 13]].sum(0); hr = lo[2]; sh = lo[[4, 7, 17]].sum(0); pn = lo[6]; so_ = lo[[9, 10, 8]].sum(0)
# two scraps of courtyard the cut-out kept: between the shoes, and beside the pocket
body = np.clip(pn + so_ + sk + sh, 0, 1); yy, xx = np.mgrid[0:g.shape[0], 0:g.shape[1]]
hem = np.interp(np.arange(g.shape[1]), [340, 380, 440, 482, 510], [1606, 1620, 1650, 1664, 1670])[None]
scrap = ((xx > 355) & (xx < 500) & (yy > hem) & (yy < 1705) & (cv2.GaussianBlur(body, (0, 0), 2) < .75)) | ((xx < 112) & (yy > 880) & (yy < 1120) & (cv2.GaussianBlur(body, (0, 0), 2) < .62))
al = np.where(scrap, 0, al); al = np.where((xx > 340) & (xx < 510) & (yy > 1580) & (yy < 1715) | ((xx < 116) & (yy > 870)), cv2.GaussianBlur(al.astype(np.float32), (0, 0), 1.2), al)
L = np.clip((g / 255. - .02) / .9, 0, 1)[..., None]
def tone(stops):                                             # a colour for every brightness
    ls = np.array([0] + [s @ np.array([.299, .587, .114]) for s in stops] + [1.]); cs = np.vstack([[.02, .012, .01], *stops, [.99, .95, .90]])
    return np.dstack([np.interp(L[..., 0], ls, cs[:, i]) for i in range(3)])
lin = lambda d, m, h_: np.where(L < .5, np.array(d) + (np.array(m) - np.array(d)) * L * 2, np.array(m) + (np.array(h_) - np.array(m)) * (L - .5) * 2)
c = sk[..., None] * tone(qs) + hr[..., None] * lin([.01, .01, .01], [.30, .27, .25], [.8, .75, .7]) + sh[..., None] * lin([.01, .012, .018], [.36, .38, .43], [.92, .93, .96]) + pn[..., None] * lin([.05, .04, .03], [.50, .45, .37], [.93, .88, .78]) + so_[..., None] * lin([.01, .01, .01], [.33, .28, .24], [.9, .86, .8])
w_ = np.clip(sk + hr + sh + pn + so_, 0, 1)[..., None]; c = np.clip(c + (1 - w_) * L * np.array([1, .99, .97]), 0, 1)
# edge pixels still hold a little of the courtyard: carry the colour inside the outline outwards
core = (al > .92).astype(np.float32); num = c * core[..., None]; den = core.copy()
for s in (2, 4, 8): num = num + cv2.GaussianBlur(c * core[..., None], (0, 0), s) * .02; den = den + cv2.GaussianBlur(core, (0, 0), s) * .02
c = np.where(al[..., None] > .92, c, num / np.maximum(den, 1e-4)[..., None])
Image.fromarray(np.dstack([np.clip(c, 0, 1) * 255, al * 255]).astype(np.uint8), 'RGBA').save('tex/person.png')
# his ID card, redrawn: the one in the photo has scrambled letters on it
from PIL import ImageDraw, ImageFont
K = 10; cw, ch = 45 * K, 107 * K; card = Image.new('RGB', (cw, ch), (236, 235, 230)); d = ImageDraw.Draw(card); F = lambda z: ImageFont.truetype('tex/notch.ttf', z)
d.rectangle((0, 0, cw, int(ch * .20)), fill=(17, 20, 30)); d.text((cw * .08, ch * .045), 'P', font=F(110), fill=(240, 240, 240)); d.text((cw * .50, ch * .045), 'D', font=F(110), fill=(240, 240, 240)); d.polygon([(cw * .37, ch * .165), (cw * .42, ch * .165), (cw * .49, ch * .045), (cw * .44, ch * .045)], fill=(255, 168, 70))
fc = Image.fromarray((np.dstack([L[..., 0]] * 3) * 255).astype(np.uint8)).crop((90, 40, 290, 250)).resize((int(cw * .72), int(cw * .756)), Image.LANCZOS); card.paste(fc, (int(cw * .14), int(ch * .26)))
d.text((cw * .13, ch * .625), 'Parameswar', font=F(62), fill=(17, 20, 30)); d.text((cw * .13, ch * .69), 'Das', font=F(62), fill=(17, 20, 30)); d.rectangle((0, ch * .86, cw, ch), fill=(255, 168, 70))
quad = np.float32([[148, 720], [192, 726], [182, 832], [135, 826]]); M = cv2.getPerspectiveTransform(np.float32([[0, 0], [cw, 0], [cw, ch], [0, ch]]), quad)
small = cv2.warpPerspective(cv2.GaussianBlur(np.asarray(card), (0, 0), K * .42), M, (g.shape[1], g.shape[0]), flags=cv2.INTER_AREA) / 255.; mask = cv2.GaussianBlur(cv2.warpPerspective(np.full((ch, cw), 1, np.float32), M, (g.shape[1], g.shape[0])), (0, 0), .7)[..., None]
c = c * (1 - mask) + small * .86 * mask
Image.fromarray(np.dstack([np.clip(c, 0, 1) * 255, al * 255]).astype(np.uint8), 'RGBA').save('tex/person.png')
bw = np.clip(L[..., 0] ** .92, 0, 1) * 255; Image.fromarray(np.dstack([bw, bw, bw, al * 255]).astype(np.uint8), 'RGBA').save('tex/person-bw.png')
o = Image.new('RGB', (650 * 2 + 20, 1910), (150, 90, 70)); fig = Image.open('tex/person.png'); o.paste(fig, (0, 0), fig); d = Image.new('RGB', (650, 1910), (30, 45, 80)); d.paste(fig, (0, 0), fig); o.paste(d, (670, 0)); o.save('tex/person-test.jpg', quality=92)
