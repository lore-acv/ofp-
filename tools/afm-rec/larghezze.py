#!/usr/bin/env python3
"""LE PAROLE STROZZATE: LARGHEZZA RIMISURATA SULL'INCHIOSTRO

Una parola con una larghezza misurata assurda (meno di 4,5 px per lettera: misura.py o testo.py hanno preso una
macchia o un pezzo della parola) si disegna come una macchia nera, le lettere tutte una sull'altra. Qui la si
rimisura: fra la fine della parola prima e l'inizio di quella dopo, il primo gruppo d'inchiostro alto come le
lettere (salti fino a 12 px, i due terzi di uno spazio); la riga diventa "fissa" perche' misura.py non la rifaccia.

    /usr/bin/python3 -I tools/afm-rec/larghezze.py afm-ccab [pagina ...]   (senza pagine: tutte)
"""
import json, glob, os, re, sys
import numpy as np
from PIL import Image
R = '/home/user/ofp-'; ID = sys.argv[1]
st = json.load(open(f'{R}/tools/afm-rec/{ID}/stile.json'))['ruoli']
libro = open(f'{R}/data/afm/{ID}/libro.html', encoding='utf-8').read()
pagine = sys.argv[2:] or [os.path.basename(f)[:-5] for f in sorted(glob.glob(f'{R}/tools/afm-rec/{ID}/pagine/*.json'))]
for n in pagine:
    f = f'{R}/tools/afm-rec/{ID}/pagine/{n}.json'; p = json.load(open(f)); ink = None; k = 0
    for e in p['el']:
        if e[0] != 'riga': continue
        o = e[4] if len(e) > 4 else {}
        if o.get('ang') or o.get('libro'): continue
        sup = set(o.get('sup', []))
        for i, w in enumerate(e[3]):
            if len(w) < 3 or w[2] is None or i in sup or len(w[1]) < 3 or w[2] >= len(w[1]) * 4.5: continue
            if ink is None:
                m = re.search(r'data-pdf="%d"[^>]*>(?:<i[^>]*></i>)*<img[^>]*data-s2="([^"]+)"' % p['pdf'], libro)
                ink = np.array(Image.open(f'{R}/{m.group(1)}').convert('L')) < 140
                if p.get('rot') == -90: ink = np.rot90(ink, 3)
            c = o.get('c') or st[e[1]]['c']
            a = int(e[3][i - 1][0] + (e[3][i - 1][2] or 0) + 3) if i > 0 and len(e[3][i - 1]) > 2 else int(w[0]) - 30
            b = int(e[3][i + 1][0] - 3) if i + 1 < len(e[3]) else int(w[0] + len(w[1]) * c * 1.2)
            z = ink[int(e[2] - c * 1.05):int(e[2]) + 1, a:b]
            cols = np.flatnonzero(z.sum(0) >= 2)
            if not len(cols): continue
            g = [[cols[0], cols[0]]]
            for x in cols[1:]:
                if x - g[-1][1] > 12: g.append([x, x])
                else: g[-1][1] = x
            # prima si prova la riga intera: i gruppi d'inchiostro (senza le sottolineature) con un salto che dia
            # tanti gruppi quante parole; se c'e', ogni parola va al suo gruppo
            x0r, x1r = int(e[3][0][0]) - 20, int(e[3][-1][0] + (e[3][-1][2] or 0)) + 60
            zr = ink[int(e[2] - c * 1.05):int(e[2]) + 1, x0r:x1r].copy()
            zr[zr.mean(1) > 0.35] = False
            colr = np.flatnonzero(zr.sum(0) >= 2); tutta = None
            for salto in range(6, 26):
                gr = [[colr[0], colr[0]]]
                for x in colr[1:]:
                    if x - gr[-1][1] > salto: gr.append([x, x])
                    else: gr[-1][1] = x
                gr = [q for q in gr if q[1] - q[0] >= 2 or zr[:, q[0]:q[1] + 1].sum() > 6]
                if len(gr) == len(e[3]): tutta = gr; break
            if tutta and len(sup) == 0:
                print(f'  {n} base {e[2]}: riga intera rimisurata ({len(tutta)} parole)')
                e[3] = [[int(x0r + q[0]), ww[1], int(q[1] - q[0] + 1)] for q, ww in zip(tutta, e[3])]
                if len(e) < 5: e.append({})
                e[4]['fissa'] = True; k += 1; break
            s_, e_ = max(g, key=lambda q: q[1] - q[0])
            print(f'  {n} base {e[2]} «{w[1]}»: {w[0]}+{w[2]} -> {a + s_}+{e_ - s_ + 1}')
            e[3][i] = [int(a + s_), w[1], int(e_ - s_ + 1)]; k += 1
            if len(e) < 5: e.append({})
            e[4]['fissa'] = True
    if k:
        s = '{\n' + ',\n'.join(f'  {json.dumps(a)}: {json.dumps(v, ensure_ascii=False)}' for a, v in p.items() if a != 'el') + ',\n  "el": [\n' + ',\n'.join('    ' + json.dumps(e, ensure_ascii=False) for e in p['el']) + '\n  ]\n}\n'
        open(f, 'w').write(s)
