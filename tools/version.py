#!/usr/bin/env python3
"""Har bir faylga o'z mazmunidan versiya beradi (?v=hash). Chiqarishdan oldin ishga tushiring: python3 tools/version.py
Faqat o'zgargan fayl (va uni import qilganlar) yangi manzil oladi, qolgani foydalanuvchi keshidan ochiladi.
index.html dagi modulepreload ro'yxatini ham o'zi yozadi."""
import re, glob, hashlib
R = re.compile(r'((?:\./)?)([\w-]+\.(?:js|css))\?v=\w+')
js = [f for f in sorted(glob.glob('*.js')) if f != 'sw.js']
src = {f: open(f, encoding='utf8').read() for f in js}
names = set(js) | {'style.css', 'fonts.css'}
static = lambda s: re.findall(r'^\s*(?:import|export)\b[^;]*?["\']\./([\w-]+\.js)\?v=', s, re.M) + re.findall(r'^\} from ["\']\./([\w-]+\.js)\?v=', s, re.M)
deps = {f: {m[1] for m in R.findall(s) if m[1] in names} for f, s in src.items()}
norm = lambda s: R.sub(lambda m: m[1] + m[2] if m[2] in names else m[0], s)
def reach(f, d):
    seen, st = {f}, [f]
    while st:
        for x in d.get(st.pop(), ()):
            if x not in seen: seen.add(x); st.append(x)
    return seen
H = {f: hashlib.sha256(''.join(norm(src[x]) for x in sorted(reach(f, deps)) if x in src).encode()).hexdigest()[:8] for f in js}
for c in ('style.css', 'fonts.css'): H[c] = hashlib.sha256(open(c, 'rb').read()).hexdigest()[:8]
put = lambda s: R.sub(lambda m: f'{m[1]}{m[2]}?v={H[m[2]]}' if m[2] in H else m[0], s)
n = 0
for f, s in src.items():
    t = put(s)
    if t != s: open(f, 'w', encoding='utf8').write(t); n += 1
sd = {f: static(s) for f, s in src.items()}
mods = sorted(reach('app.js', sd)); fb = sorted(set(re.findall(r'from "(https://www\.gstatic\.com/[^"]+)"', ''.join(src[f] for f in mods if f in src))))
import os, json
# Brauzerga v/ ichidagi nusxalar beriladi, versiya fayl NOMIDA: v/app.<hash>.js. GitHub CDN "?v=" ga qaramaydi va
# yangilanish paytida eski faylni yangi versiya deb berib yuborardi. Oxirgi 8 ta chiqarish fayllari turadi (eski sahifa ochiq qolganlarga).
out = lambda s: R.sub(lambda m: f'{m[1]}{m[2].rsplit(".", 1)[0]}.{H[m[2]]}.{m[2].rsplit(".", 1)[1]}' if m[2] in H else m[0], s)
name = lambda f: f'{f.rsplit(".", 1)[0]}.{H[f]}.{f.rsplit(".", 1)[1]}'
os.makedirs('v', exist_ok=True); now = []
for f in js + ['style.css', 'fonts.css']:
    s = open(f, encoding='utf8').read(); s = out(s) if f.endswith('.js') else re.sub(r'url\((["\']?)img/', r'url(\1../img/', s)
    now.append(name(f)); open('v/' + name(f), 'w', encoding='utf8').write(s)
try: hist = json.load(open('v/keep.json'))
except Exception: hist = []
hist = ([now] + [x for x in hist if x != now])[:8]; json.dump(hist, open('v/keep.json', 'w'))
keep = {x for l in hist for x in l} | {'keep.json'}
for x in os.listdir('v'):
    if x not in keep: os.remove('v/' + x)
h = open('index.html', encoding='utf8').read()
pre = '\n'.join(f'<link rel="modulepreload" href="{u}"{" crossorigin" if u[0:4] == "http" else ""} fetchpriority="low">' for u in fb + ['v/' + name(m) for m in ['app.js'] + [m for m in mods if m != 'app.js']])
h = re.sub(r'<!--pre-->.*?<!--/pre-->', lambda _: f'<!--pre-->\n{pre}\n<!--/pre-->', h, flags=re.S)
for f in ('style.css', 'fonts.css', 'app.js'):
    b, e = f.rsplit('.', 1); h = re.sub(rf'(href|src)="(?:v/{b}\.\w+\.{e}|{b}\.{e}\?v=\w+)"', lambda m: f'{m[1]}="v/{name(f)}"', h)
# v70–v71 ochiq turgan ilovalar yangilanishni shu yozuvdan biladi
h = re.sub(r'<!--old .*?-->', f'<!--old src="app.js?v={H["app.js"]}"-->', h)
open('index.html', 'w', encoding='utf8').write(h)
print('yangilandi:', n, 'modul:', len(mods), 'app', H['app.js'], 'v/:', len(keep))
