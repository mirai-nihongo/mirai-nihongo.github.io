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
h = open('index.html', encoding='utf8').read()
pre = '\n'.join(f'<link rel="modulepreload" href="{u}"{" crossorigin" if u[0:4] == "http" else ""} fetchpriority="low">' for u in fb + [f'app.js?v=0'] + [f'{m}?v=0' for m in mods if m != 'app.js'])
h = re.sub(r'<!--pre-->.*?<!--/pre-->', lambda _: f'<!--pre-->\n{pre}\n<!--/pre-->', h, flags=re.S)
open('index.html', 'w', encoding='utf8').write(put(h))
print('yangilandi:', n, 'modul:', len(mods), 'app', H['app.js'])
