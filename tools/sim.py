# MIRAI: chalg'ituvchi variantlar uchun o'xshashlik jadvalini (sim-data.js) hisoblaydi.
# Ishlatish: data.json (kanji/vocab/sent + EN tarjimalar) tayyorlab, `python tools/sim.py`, keyin sim.json → sim-data.js.
# Kerak: pillow, numpy, sentence-transformers (all-MiniLM-L6-v2), NotoSansCJK shrifti.
import json, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
d = json.load(open('/home/claude/build/data.json'))
K, V, S = d['kanji'], d['vocab'], d['sent']
# ---------- kanji: visual ----------
font = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', 88, index=0)
def glyph(ch):
    im = Image.new('L', (112, 112), 0); dr = ImageDraw.Draw(im)
    bb = dr.textbbox((0, 0), ch, font=font); w, h = bb[2]-bb[0], bb[3]-bb[1]
    dr.text(((112-w)/2-bb[0], (112-h)/2-bb[1]), ch, fill=255, font=font)
    return im
def feat(im, size, blur):
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(blur)).resize((size, size), Image.BILINEAR), dtype=np.float32)
    a = a - a.mean(); return a.ravel() / (np.linalg.norm(a) + 1e-6)
G = [glyph(k['k']) for k in K]
F1 = np.stack([feat(g, 24, 3) for g in G]); F2 = np.stack([feat(g, 48, 1.5) for g in G])
# radical-ish halves: left, right, top, bottom parts
def parts(im):
    a = np.asarray(im, dtype=np.float32)
    return [a[:, :56], a[:, 56:], a[:56, :], a[56:, :]]
def pf(a):
    im = Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(2)).resize((16, 16))
    x = np.asarray(im, np.float32); x -= x.mean(); return x.ravel() / (np.linalg.norm(x) + 1e-6)
P = np.stack([np.concatenate([pf(p) for p in parts(g)]) for g in G]).reshape(len(K), 4, -1)
vis = 0.45 * (F1 @ F1.T) + 0.35 * (F2 @ F2.T)
part = np.max(np.einsum('ipd,jpd->ijp', P, P), axis=2)  # eng o'xshash yarmi (masalan 休/体 chap tomoni)
vis = vis + 0.35 * part
# qo'lda: umumiy qism (radikal) bo'lgan kanjilar — ko'rinishi chalkash
GROUPS = ['休何', '語話読', '時映晩昼日白百', '本休校来木', '右古左友石', '週近達', '間聞', '飲食', '見員買真', '学子好字',
  '男田画', '午年牛', '上下土工', '月円肉', '白百自目', '千十', '万方', '今会金', '母毎', '犬大太火人', '茶英', '映英', '父校',
  '酒西', '黒魚', '生先年', '前後', '電車転', '社土去', '女好安', '分今', '手毛', '主王', '外多', '写字', '店広', '高京',
  '国円', '水氷', '川三', '赤走起', '新親', '話活', '動重', '者書', '小少', '入人', '紙低', '子字学']
idx = {k['k']: i for i, k in enumerate(K)}
for g in GROUPS:
    m = [idx[c] for c in g if c in idx]
    for a in m:
        for b in m:
            if a != b: vis[a, b] += 1.0
np.fill_diagonal(vis, -9)
# ---------- kana helpers ----------
import unicodedata
def hira(s): return ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in s)
SMALL = set('ゃゅょぁぃぅぇぉっ')
def morae(s):
    s = hira(s).replace('(', '').replace(')', '').replace('・', ''); out = []
    for c in s:
        if c in SMALL and out and c != 'っ': out[-1] += c
        else: out.append(c)
    return out
def lev(a, b):
    dp = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        prev, dp[0] = dp[0], i
        for j, y in enumerate(b, 1):
            prev, dp[j] = dp[j], min(dp[j] + 1, dp[j-1] + 1, prev + (x != y))
    return dp[-1]
DAK = str.maketrans('がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ', 'かきくけこさしすせそたちつてとはひふへほはひふへほ')
def msim(a, b):  # mora similarity 0..1 (dakuten farqi yarim xato)
    A, B = morae(a), morae(b)
    if not A or not B: return 0
    A2 = [m.translate(DAK) for m in A]; B2 = [m.translate(DAK) for m in B]
    d = 0.5 * lev(A, B) + 0.5 * lev(A2, B2)
    return 1 - d / max(len(A), len(B))
def kread(k): return [r for r in k['on'] + k['kun']]
rsim = np.zeros((len(K), len(K)))
for i, a in enumerate(K):
    for j, b in enumerate(K):
        if i == j: rsim[i, j] = -9; continue
        ra, rb = kread(a), kread(b)
        best = max(msim(x, y) for x in ra for y in rb)
        share = len(set(map(hira, ra)) & set(map(hira, rb)))
        rsim[i, j] = best + 0.5 * share + 0.1 * (abs(len(ra) - len(rb)) == 0)
# ---------- meanings (embedding) ----------
from sentence_transformers import SentenceTransformer
M = SentenceTransformer('all-MiniLM-L6-v2')
def emb(xs): return M.encode(xs, normalize_embeddings=True, batch_size=64)
KE = emb([k['en'] for k in K]); msimK = KE @ KE.T; np.fill_diagonal(msimK, -9)
top = lambda row, n: [int(x) for x in np.argsort(-row)[:n]]
KS = {k['id']: {'v': [K[j]['id'] for j in top(vis[i], 14)], 'r': [K[j]['id'] for j in top(rsim[i], 14)], 'm': [K[j]['id'] for j in top(msimK[i], 14)]} for i, k in enumerate(K)}
# ---------- vocab ----------
QW = ('なに', 'なん', 'どこ', 'だれ', 'いつ', 'どれ', 'どの', 'どちら', 'どっち', 'いくら', 'いくつ', 'どう', 'どんな', 'どなた')
def pos(v):
    k = v['kana']
    if k.endswith('ます'): return 'verb'
    if v['na'] or (k.endswith('い') and v['l'] in (8, 12)): return 'adj'
    if k.startswith(QW): return 'q'
    if v['en'] and v['en'][:1].isupper() and v['l'] <= 3 and not k.isascii(): pass
    return 'noun'
VP = [pos(v) for v in V]
VE = emb([v['en'] or v['uz'] for v in V]); sv = VE @ VE.T
n = len(V); ks = np.zeros((n, n))
for i in range(n):
    for j in range(n):
        if i == j: ks[i, j] = -9; continue
        a, b = V[i]['kana'], V[j]['kana']
        s = msim(a, b)
        A, B = morae(a), morae(b)
        if A and B and A[0] == B[0]: s += .15
        if A and B and A[-1] == B[-1]: s += .1
        if (V[i]['kanji'] and V[j]['kanji'] and set(V[i]['kanji']) & set(V[j]['kanji'])): s += .35   # umumiy kanji
        if VP[i] == VP[j]: s += .15
        ks[i, j] = s
for i in range(n):
    for j in range(n):
        if VP[i] != VP[j]: sv[i, j] -= .35
    sv[i, i] = -9
VS = {v['id']: {'s': [V[j]['id'] for j in top(sv[i], 16)], 'k': [V[j]['id'] for j in top(ks[i], 16)], 'p': VP[i]} for i, v in enumerate(V)}
# ---------- sentences ----------
SE = emb([s['en'] or s['uz'] for s in S]); ss = SE @ SE.T
for i in range(len(S)):
    for j in range(len(S)):
        if set(S[i]['g']) & set(S[j]['g']): ss[i, j] += .25
        if abs(len(S[i]['chunks']) - len(S[j]['chunks'])) <= 1: ss[i, j] += .05
    ss[i, i] = -9
SS = {s['id']: [S[j]['id'] for j in top(ss[i], 14)] for i, s in enumerate(S)}
json.dump({'K': KS, 'V': VS, 'S': SS}, open('/home/claude/build/sim.json', 'w'), ensure_ascii=False)
# preview
KM = {k['id']: k['k'] for k in K}
for ch in '休人日木右大見白':
    k = next(x for x in K if x['k'] == ch); s = KS[k['id']]
    print(ch, 'vis:', ''.join(KM[x] for x in s['v'][:8]), '| read:', ''.join(KM[x] for x in s['r'][:8]), '| mean:', ''.join(KM[x] for x in s['m'][:8]))
VM = {v['id']: v for v in V}
for kana in ['きのう', 'せんせい', 'たべます', 'あかい', 'えき', 'なんじ', 'ぎんこう']:
    v = next(x for x in V if x['kana'] == kana); s = VS[v['id']]
    print(kana, v['en'], '| sem:', [VM[x]['kana'] for x in s['s'][:7]], '| kana:', [VM[x]['kana'] for x in s['k'][:7]])
SM = {s['id']: s for s in S}
for sid in [S[0]['id'], S[150]['id']]:
    print(SM[sid]['en'], '->', [SM[x]['en'] for x in SS[sid][:5]])
