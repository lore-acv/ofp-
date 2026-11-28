#!/usr/bin/env python3
"""LA QUARTA DI COPERTINA DI I-CCAB (pagina 90 del PDF): CESSNA, il motto, la doppia riga blu e rossa, CESSNA
AIRCRAFT COMPANY - WICHITA, KANSAS. Come la copertina (costruisci/copertina.py): strati di colore separati e
vettorializzati con potrace dalla scansione ingrandita, nelle tinte misurate.

    /usr/bin/python3 -I tools/afm-rec/afm-ccab/costruisci/quarta.py
"""
import json, sys, importlib.util
import numpy as np
spec = importlib.util.spec_from_file_location('cop', '/home/user/ofp-/tools/afm-rec/afm-ccab/costruisci/copertina.py')
src = open(spec.origin).read()
# dalla copertina si prendono solo le funzioni degli strati (potrace, strato), sulla scansione di questa pagina
pre = src[:src.index("# il riquadro dell'avviso")].replace("ID, PDF, INGR = 'afm-ccab', 1, 4", "ID, PDF, INGR = 'afm-ccab', 90, 4")
fun = src[src.index('def potrace('):src.index('strati = []')]
g = {}; exec(pre + fun, g)
R, W, H = g['R'], g['W'], g['H']
strati = []
for nome, mk, col, k in (('rosso', g['ROSSO_M'], g['ROSSO'], {}), ('blu', g['BLU_M'], g['BLU'], {}),
                         # le scritte nere e grigie (il motto e' stampato piu' leggero) in un solo strato: divise, le lettere si spezzano
                         ('scuro', (g['NERO_M'] | g['GRIGIO_M']) & (g['forza'] > 50), '#26282e', {'soglia': 70})):
    s, n = g['strato']((0, 0, W, H), mk, col, **k); strati.append(s); print(nome, n, 'tracciati')
meta = {'pdf': 90, 'n': 'back cover', 'w': W, 'h': H, 'rot': 0, 'stato': 'ricostruita', 'intera': True, 'colori': True,
        'figure': [{'figura': 'Quarta di copertina', 'metodo': "strati di colore separati e vettorializzati con potrace dalla scansione ingrandita 4 volte, nelle tinte misurate (tools/afm-rec/afm-ccab/costruisci/quarta.py)."}]}
f = f'{R}/tools/afm-rec/afm-ccab/pagine/quarta.json'
s = '{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in meta.items()) + ',\n  "el": [\n    ' + json.dumps(['svg', ''.join(strati)]) + '\n  ]\n}\n'
open(f, 'w').write(s); print('scritta', f)
