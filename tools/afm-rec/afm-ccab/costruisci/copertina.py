#!/usr/bin/env python3
"""LA COPERTINA DI I-CCAB (pagina 1 del PDF)

La copertina di I-CCAB e' gia' una ricomposizione digitale pulita (tinte piene, bordi netti), diversa da quella
di I-CCAF (CESSNA in maiuscoletto blu, motti in grassetto, MODEL FR172H). Si ricostruisce cosi':
- gli strati di colore (rosso; blu notte; nero; il logo dell'aeroclub nelle sue quattro tinte) si separano e si
  vettorializzano con potrace dalla scansione ingrandita INGR volte, nella tinta misurata sulla scansione;
- COME NUOVA: il riquadro rosso dell'avviso ENGLISH TRANSLATION, incollato sopra la stampa, va sul retro
  (costruisci/retro.mjs); sotto di lui la cornice rossa e la barra blu si completano con le rette dei loro
  bordi, misurate riga per riga sopra e sotto il riquadro;
- I-CCAB e' testo vero (ruolo "sigla").

    /usr/bin/python3 -I tools/afm-rec/afm-ccab/costruisci/copertina.py
"""
import json, os, re, subprocess, tempfile
import numpy as np
from PIL import Image, ImageFilter

R = '/home/user/ofp-'; ID, PDF, INGR = 'afm-ccab', 1, 4
libro = open(f'{R}/data/afm/{ID}/libro.html', encoding='utf-8').read()
m = re.search(r'data-pdf="%d"[^>]*>(?:<i[^>]*></i>)*<img[^>]*data-s2="([^"]+)"' % PDF, libro)
rgb = np.array(Image.open(f'{R}/{m.group(1)}').convert('RGB')).astype(int)
H, W = rgb.shape[:2]
r_, g_, b_ = rgb[..., 0], rgb[..., 1], rgb[..., 2]
forza = 255 - rgb.min(2)
lum = rgb @ [0.299, 0.587, 0.114]
ROSSO_M = (r_ - np.maximum(g_, b_)) > 60
BLU_M = ~ROSSO_M & (b_ - r_ > 12) & (forza > 60)
NERO_M = ~ROSSO_M & ~BLU_M & (lum < 110)
GRIGIO_M = ~ROSSO_M & ~BLU_M & (lum >= 110) & (lum < 225)
# le tinte, misurate sulla scansione (mediana dell'inchiostro forte)
ROSSO, BLU, NERO = '#e00b12', '#05052e', '#000000'
AV_BLU, AV_ROSSO, AV_GRIGIO = '#110971', '#d70102', '#b4b4b4'

# il riquadro dell'avviso (bordo compreso): via dalla copertina
AVV = (0, 1338, W, 1730)
def senza_avviso(mk):
    mk = mk.copy(); mk[AVV[1]:AVV[3], AVV[0]:AVV[2]] = False; return mk

def retta(punti):
    a = np.array(punti, float); p = np.polyfit(a[:, 0], a[:, 1], 1)
    for _ in range(2):
        res = np.abs(a[:, 1] - np.polyval(p, a[:, 0])); a = a[res <= max(1.0, np.percentile(res, 85))]
        p = np.polyfit(a[:, 0], a[:, 1], 1)
    return p
def lato_v(mask, xa, xb, ys):
    L, Rr = [], []
    for y in ys:
        xs = np.flatnonzero(mask[y, xa:xb])
        if len(xs) >= 2: L.append((y, xa + xs.min())); Rr.append((y, xa + xs.max() + 1))
    return retta(L), retta(Rr)
ys = [y for y in range(300, 2150, 3) if not (AVV[1] - 30 <= y <= AVV[3] + 30)]
def pezzo(v1, v2, y0, y1):
    q = [[np.polyval(v1, y0), y0], [np.polyval(v2, y0), y0], [np.polyval(v2, y1), y1], [np.polyval(v1, y1), y1]]
    return 'M' + ' L'.join(f'{x:.2f},{y:.2f}' for x, y in q) + ' Z'
rosso_forte = ROSSO_M & (forza > 120)
c_sx = lato_v(rosso_forte, 150, 260, ys); c_dx = lato_v(rosso_forte, 680, 740, ys)
blu_forte = (BLU_M | NERO_M) & (forza > 120)
barra = lato_v(blu_forte, 735, 790, ys)
Y0, Y1 = AVV[1] - 2, AVV[3] + 2
forme = (f'<g style="fill:{ROSSO}"><path d="{pezzo(*c_sx, Y0, Y1)}"/><path d="{pezzo(*c_dx, Y0, Y1)}"/></g>'
         + f'<g style="fill:{BLU}"><path d="{pezzo(*barra, Y0, Y1)}"/></g>')

def potrace(bw, x0, y0, colore, turd):
    with tempfile.TemporaryDirectory() as t:
        pbm = os.path.join(t, 'a.pbm')
        Image.fromarray((~bw * 255).astype(np.uint8)).convert('1').save(pbm)
        svg = subprocess.run(['potrace', pbm, '-s', '-o', '-', '--turdsize', str(turd), '--alphamax', '1.0', '--opttolerance', '0.3', '-u', '1'],
                             capture_output=True, text=True, check=True).stdout
    gg = re.search(r'<g transform="([^"]+)"[^>]*>(.*?)</g>', svg, re.S)
    tr, paths = gg.group(1).replace('translate(0.000000,', 'translate(0,'), gg.group(2)
    paths = re.sub(r'\s+', ' ', paths).replace('fill="#000000"', '')
    return f'<g style="fill:{colore}"><g transform="translate({x0},{y0}) scale({1 / INGR:.6f})"><g transform="{tr}">{paths}</g></g></g>', paths.count('<path')
def strato(box, classe, colore, soglia=110, turd=4, sfoca=0.6):
    x0, y0, x1, y1 = box
    f = np.where(classe[y0:y1, x0:x1], forza[y0:y1, x0:x1], 0).clip(0, 255).astype(np.uint8)
    big = np.array(Image.fromarray(f).resize(((x1 - x0) * INGR, (y1 - y0) * INGR), Image.BILINEAR).filter(ImageFilter.GaussianBlur(INGR * sfoca))).astype(float)
    return potrace(big > soglia, x0, y0, colore, turd * INGR * INGR)
strati = []
def aggiungi(nome, *a, **k):
    s, n = strato(*a, **k); strati.append(s); print(f'{nome}: {n} tracciati')
LOGO = (0, 0, 760, 210)
fuori_logo = np.ones((H, W), bool); fuori_logo[LOGO[1]:LOGO[3], LOGO[0]:LOGO[2]] = False
SIGLA = (1000, 40, 1560, 200)            # I-CCAB: testo vero, non nello strato
fuori_sigla = np.ones((H, W), bool); fuori_sigla[SIGLA[1]:SIGLA[3], SIGLA[0]:SIGLA[2]] = False
aggiungi('logo grigio', LOGO, GRIGIO_M, AV_GRIGIO, soglia=40, turd=2, sfoca=0.4)
aggiungi('logo blu', LOGO, BLU_M, AV_BLU, turd=2, sfoca=0.4)
aggiungi('logo rosso', LOGO, ROSSO_M, AV_ROSSO, turd=2, sfoca=0.4)
aggiungi('logo nero', LOGO, NERO_M, NERO, soglia=90, turd=2, sfoca=0.4)
PAG = (0, 200, W, H)
aggiungi('rosso', PAG, senza_avviso(ROSSO_M & fuori_logo), ROSSO)
aggiungi('blu', PAG, senza_avviso((BLU_M | NERO_M) & fuori_logo & fuori_sigla), BLU)

# I-CCAB: testo vero, largo quanto sulla scansione
z = NERO_M[SIGLA[1]:SIGLA[3], SIGLA[0]:SIGLA[2]]
ys_, xs_ = np.nonzero(z)
sx0, sx1, sy1 = SIGLA[0] + xs_.min(), SIGLA[0] + xs_.max() + 1, SIGLA[1] + ys_.max() + 1
righe = [['riga', 'sigla', int(sy1), [[int(sx0), 'I-CCAB', int(sx1 - sx0)]], {'fissa': True, 'c': int(ys_.max() - ys_.min() + 1), 'sx': 0.92}]]
meta = {'pdf': PDF, 'n': 'cover', 'w': W, 'h': H, 'rot': 0, 'stato': 'ricostruita', 'intera': True, 'colori': True,
        'figure': [{'figura': 'Copertina', 'metodo': "strati di colore (rosso, blu notte, logo dell'aeroclub) separati e vettorializzati con potrace dalla scansione ingrandita 4 volte, nelle tinte misurate; l'avviso ENGLISH TRANSLATION va sul retro e la cornice e la barra si completano sotto di lui con le rette dei loro bordi; I-CCAB testo vero (tools/afm-rec/afm-ccab/costruisci/copertina.py)."}]}
el = righe + [['svg', forme + ''.join(strati)]]
f = f'{R}/tools/afm-rec/{ID}/pagine/copertina.json'
s = '{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in meta.items()) + ',\n  "el": [\n' + ',\n'.join('    ' + json.dumps(e, ensure_ascii=False) for e in el) + '\n  ]\n}\n'
open(f, 'w').write(s); print('scritta', f, 'sigla', righe[0][2:4])
