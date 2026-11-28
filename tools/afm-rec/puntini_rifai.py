#!/usr/bin/env python3
"""I PUNTINI GUIDA DI UNA PAGINA RIMISURATI SULLA SUA SCANSIONE

Gli elementi "punti" di una bozza (portati da un'altra scansione) possono stare qualche px piu' in alto o
in basso, o con un passo diverso. Per ognuno: la riga di testo piu' vicina (entro 16 px) da' la linea di
base; fra la fine dell'ultima parola prima dei puntini e l'inizio della prima dopo si cercano i puntini
come puntini.py (componenti piccole, sulla linea di base, col passo regolare). Se non se ne trovano, l'elemento
si toglie. Poi, nelle righe con un salto di 100 px o piu' fra due parole, si cercano i puntini che mancano.

    /usr/bin/python3 -I tools/afm-rec/puntini_rifai.py afm-ccab 2-2
"""
import json, re, sys
import numpy as np
from PIL import Image
R = '/home/user/ofp-'; ID, N = sys.argv[1], sys.argv[2]
f = f'{R}/tools/afm-rec/{ID}/pagine/{N}.json'; p = json.load(open(f))
libro = open(f'{R}/data/afm/{ID}/libro.html', encoding='utf-8').read()
m = re.search(r'data-pdf="%d"[^>]*>(?:<i[^>]*></i>)*<img[^>]*data-s2="([^"]+)"' % p['pdf'], libro)
rgb = np.array(Image.open(f'{R}/{m.group(1)}').convert('RGB')).astype(int)
ink = ((rgb @ [0.299, 0.587, 0.114]) < 160) & ((rgb.max(2) - rgb.min(2)) < 40)
if p.get('rot') == -90: ink = np.rot90(ink, 3)
righe = [e for e in p['el'] if e[0] == 'riga' and not (len(e) > 4 and (e[4].get('libro') or e[4].get('ang')))]
def misura(base, x0, x1):
    z = ink[base - 9:base + 3, int(x0):int(x1)]
    col = z.any(0); pts = []; s = None
    for i, v in enumerate(list(col) + [False]):
        if v and s is None: s = i
        if not v and s is not None:
            rows = np.flatnonzero(z[:, s:i].any(1))
            # un puntino: piccolo, in basso, e niente inchiostro sopra (il piede di una lettera ce l'ha)
            sopra = ink[base - 24:base - 8, int(x0) + s - 2:int(x0) + i + 2].any()
            if i - s <= 6 and rows[-1] - rows[0] <= 5 and rows[-1] >= 5 and not sopra: pts.append(round(x0 + (s + i - 1) / 2, 1))
            s = None
    # i puntini guida hanno un passo regolare: la sequenza piu' lunga col passo della mediana (+-25%); i pezzi di
    # lettere (piedi delle "t", virgole) cadono fuori passo
    if len(pts) < 3: return []
    d = np.diff(pts); med = np.median(d); buone = []; cur = [pts[0]]
    if med < 15: return []          # pezzi di lettere, non puntini (il passo dei puntini e' di 30-35 px)
    for x, dx in zip(pts[1:], d):
        if abs(dx - med) <= med * 0.25: cur.append(x)
        else:
            if len(cur) > len(buone): buone = cur
            cur = [x]
    if len(cur) > len(buone): buone = cur
    return buone if len(buone) >= 3 else []
n = 0
for e in p['el']:
    if e[0] != 'punti': continue
    xa, xb = min(e[2]), max(e[2])
    vic = [r for r in righe if abs(r[2] - e[1]) <= 16]
    if not vic:
        e[0] = 'via'; continue          # puntini senza riga: portati da una riga che qui non c'e'
    # le parole sulla stessa linea, prima e dopo i puntini
    parole = sorted(w for r in vic for w in r[3] if len(w) > 2 and w[2])
    prima = [w for w in parole if w[0] + w[2] <= xa + 10]; dopo = [w for w in parole if w[0] >= xb - 10]
    x0 = prima[-1][0] + prima[-1][2] * 0.5 if prima else xa - 20     # dentro la parola: puo' essersi presa il primo puntino
    x1 = dopo[0][0] - 3 if dopo else xb + 20
    base = min(vic, key=lambda r: abs(r[2] - e[1]))[2]
    best = max(((misura(base + d, x0, x1), base + d) for d in range(-3, 4)), key=lambda q: len(q[0]))
    if len(best[0]) >= max(2, len(e[2]) // 2):
        e[1], e[2] = best[1], best[0]; n += 1
        # la parola prima dei puntini: se testo.py le ha attaccato il primo puntino, la si accorcia fino al
        # suo inchiostro (sopra l'altezza dei puntini)
        if prima:
            w = prima[-1]
            if w[0] + w[2] > e[2][0] - 5:
                z = ink[e[1] - 22:e[1] - 6, int(w[0]):int(e[2][0] - 4)]
                xs = np.flatnonzero(z.any(0))
                if len(xs): w[2] = int(xs[-1]) + 1
    else:
        e[0] = 'via'          # nessun puntino qui: quelli della bozza venivano dall'altra scansione
p['el'] = [e for e in p['el'] if e[0] != 'via']
# righe con un salto grande fra due parole e senza puntini: se nel salto ci sono puntini, si aggiungono
gia = {(e[1], int(min(e[2]))) for e in p['el'] if e[0] == 'punti'}
# (le parole di piu' righe sulla stessa linea di base, entro 4 px, si guardano insieme: voce e valore possono
# essere due righe di testi/)
linee = []
for r in sorted(righe, key=lambda r: r[2]):
    if linee and abs(r[2] - linee[-1][2]) <= 4: linee[-1][3] = linee[-1][3] + r[3]
    else: linee.append(['riga', r[1], r[2], list(r[3])])
for r in linee:
    ws = sorted(w for w in r[3] if len(w) > 2 and w[2])
    for a_, b_ in zip(ws, ws[1:]):
        if b_[0] - (a_[0] + a_[2]) < 100: continue
        if any(abs(bb - r[2]) <= 6 and a_[0] - 20 <= xx <= b_[0] for bb, xx in gia): continue
        best = max(((misura(r[2] + d, a_[0] + a_[2] * 0.5, b_[0] - 3), r[2] + d) for d in range(-3, 4)), key=lambda q: len(q[0]))
        pts = best[0]
        if len(pts) < 4 or np.std(np.diff(pts)) > 4: continue
        p['el'].append(['punti', best[1], pts]); n += 1
        if a_[0] + a_[2] > pts[0] - 5:
            z = ink[best[1] - 22:best[1] - 6, int(a_[0]):int(pts[0] - 4)]
            xs = np.flatnonzero(z.any(0))
            if len(xs): a_[2] = int(xs[-1]) + 1
s = '{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in p.items() if k != 'el') + ',\n  "el": [\n' + ',\n'.join('    ' + json.dumps(e, ensure_ascii=False) for e in p['el']) + '\n  ]\n}\n'
open(f, 'w').write(s); print(f'{N}: {n} file di puntini rimisurati')
