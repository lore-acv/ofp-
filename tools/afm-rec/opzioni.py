#!/usr/bin/env python3
"""GLI APICI E LE PAROLE UNITE DALLA PAGINA GEMELLA

testo.py non scrive le opzioni "sup" (parole in apice: i gradi, i metri quadri), "supK", "supY" e
"unite" (parole senza spazio dopo, per il testo copiato): nella sorgente le hanno messe gli script.
Per ogni riga di questa pagina si cerca nella gemella la riga con le stesse parole (o la riga che
le contiene, se qui la riga e' divisa; le cifre possono essere diverse) e se ne copiano le opzioni, con gli indici riportati.

    /usr/bin/python3 -I tools/afm-rec/opzioni.py afm-ccaf afm-ccab 2-1 [--da 2-1]
"""
import json, re, sys
R = '/home/user/ofp-'; SRC, DST, N = sys.argv[1:4]
NS = sys.argv[sys.argv.index('--da') + 1] if '--da' in sys.argv else N
CHIAVI = ('sup', 'unite')
src = [e for e in json.load(open(f'{R}/tools/afm-rec/{SRC}/pagine/{NS}.json'))['el'] if e[0] == 'riga' and len(e) > 4 and any(k in e[4] for k in CHIAVI)]
f = f'{R}/tools/afm-rec/{DST}/pagine/{N}.json'
p = json.load(open(f)); n = 0
for e in p['el']:
    if e[0] != 'riga': continue
    # le cifre non contano: la riga puo' avere qui valori diversi (stessa forma, apici negli stessi posti)
    forma = lambda v: re.sub(r'\d+', '#', v)
    t = [forma(w[1]) for w in e[3]]
    for s in src:
        ts = [forma(w[1]) for w in s[3]]
        # la riga di qui dentro quella della gemella (stesse parole, consecutive)
        k = next((i for i in range(len(ts) - len(t) + 1) if ts[i:i + len(t)] == t), None)
        if k is None or not t: continue
        o = e[4] if len(e) > 4 else {}
        for c in CHIAVI:
            v = [i - k for i in s[4].get(c, []) if k <= i < k + len(t)]
            if v: o[c] = v
        for c in ('supK', 'supY'):
            if c in s[4] and 'sup' in o: o[c] = s[4][c]
        if o:
            if len(e) > 4: e[4] = o
            else: e.append(o)
            n += 1
        break
s = '{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in p.items() if k != 'el') + ',\n  "el": [\n' + ',\n'.join('    ' + json.dumps(e, ensure_ascii=False) for e in p['el']) + '\n  ]\n}\n'
open(f, 'w').write(s); print(f'{N}: opzioni riportate su {n} righe')
