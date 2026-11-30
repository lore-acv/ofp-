#!/usr/bin/env python3
"""LA COPERTINA DI I-CCAB (pagina 1 del PDF): LA STESSA DI I-CCAF

La copertina di I-CCAB e' la stessa di I-CCAF (afm-ccaf/costruisci/copertina.py, da far girare prima):
cornice, barra, riquadri, bandierine, logo Cessna, motti, REIMS ROCKET, FLIGHT MANUAL, logo dell'aeroclub e
sigla in alto a destra. Si porta alla pagina di I-CCAB (1600 x 2473) in scala uniforme (1600 / 1250), al
centro in altezza; cambiano solo MODEL FR172H e I-CCAB. Il codice D967-13 e' del manuale di I-CCAF: qui no.
I corpi e la larghezza delle lettere sono quelli di I-CCAF (stile.json di I-CCAF), alla stessa scala ("c" e "sx" di ogni riga).

    /usr/bin/python3 -I tools/afm-rec/afm-ccab/costruisci/copertina.py
"""
import json
R = '/home/user/ofp-'
f = json.load(open(f'{R}/tools/afm-rec/afm-ccaf/pagine/copertina.json'))
stile = json.load(open(f'{R}/tools/afm-rec/afm-ccaf/stile.json'))
ruoli = next(v for v in stile.values() if isinstance(v, dict) and 'sigla' in v and 'motto' in v)
W, H = 1600, 2473
K = W / f['w']; DY = round((H - f['h'] * K) / 2, 2)
CAMBIA = {'MODEL FR172J': 'MODEL FR172H', 'I-CCAF': 'I-CCAB'}
el = []
for e in f['el']:
    if e[0] == 'riga':
        if e[1] == 'codice': continue
        o = dict(e[4]) if len(e) > 4 else {}
        o['c'] = round(o.get('c', ruoli[e[1]]['c']) * K, 2); o['fissa'] = True
        o.setdefault('sx', ruoli[e[1]]['sx'])          # la larghezza delle lettere di I-CCAF (qui il ruolo e' tarato su un'altra scala)
        el.append(['riga', e[1], round(e[2] * K + DY, 1), [[round(x * K, 1), CAMBIA.get(t, t), round(w * K, 1)] for x, t, w in e[3]], o])
    elif e[0] == 'svg':
        el.append(['svg', f'<g transform="translate(0,{DY}) scale({K})">{e[1]}</g>'])
    else:
        raise SystemExit(f'elemento non previsto: {e[0]}')
meta = {'pdf': 1, 'n': 'cover', 'w': W, 'h': H, 'rot': 0, 'stato': 'ricostruita', 'intera': True, 'colori': True,
        'figure': [{'figura': 'Copertina', 'metodo': "la copertina di I-CCAF (afm-ccaf/costruisci/copertina.py) portata alla pagina di I-CCAB in scala uniforme, con MODEL FR172H e I-CCAB (testo vero); logo dell'aeroclub e sigla in alto a destra (afm-ccab/costruisci/copertina.py)."}]}
s = '{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in meta.items()) + ',\n  "el": [\n' + ',\n'.join('    ' + json.dumps(e, ensure_ascii=False) for e in el) + '\n  ]\n}\n'
out = f'{R}/tools/afm-rec/afm-ccab/pagine/copertina.json'
open(out, 'w').write(s); print('scritta', out, 'scala', round(K, 4), 'dy', DY)
