#!/usr/bin/env python3
"""Pagine 1-6 (figura 1-3, Fuel system schematic) e 1-9 (figura 1-5, Electrical system schematic) di I-CCAB:
lo stesso disegno delle pagine 1-6 e 1-10 di I-CCAF. Come costruisci/6-8.py: le scritte lette a vista per I-CCAF
(la lista dello script di I-CCAF) si portano sulla scansione di I-CCAB con la trasformazione misurata sulla
cornice (x e y separati), poi linea di base e corpo si riprendono dall'inchiostro di I-CCAB (scritte.righe).
Intestazione e didascalia: righe della bozza, agganciate da testo.py. Cornice: filetti misurati su I-CCAB.
Poi misura.py, ribasa.py e il disegno:

    /usr/bin/python3 -I tools/afm-rec/afm-ccab/costruisci/schema.py 1-6
    /usr/bin/python3 tools/afm-rec/tratto.py afm-ccab 1-6 fig-1-3 <finestra stampata> --retino=...
"""
import ast, json, subprocess, sys
sys.path.insert(0, '/home/user/ofp-/tools/afm-rec/afm-ccaf/costruisci')
from scritte import inchiostro, righe, scrivi, R
N = sys.argv[1]
# pagina: (gemella, pdf qui, figura, cornice I-CCAF x0,x1,y0,y1, cornice I-CCAB x0,x1,y0,y1, filetti della cornice)
CONF = {
    '1-6': ('1-6', 14, 'fig-1-3', (236, 943, 385.5, 1607.5), (182, 1309, 595.5, 2028),
            [['linea', 182, 595.0, 1314, 596.0, 12.0], ['linea', 178, 2028.0, 1308, 2028.0, 10.0],
             ['linea', 183.0, 589, 181.5, 2034, 2.5], ['linea', 1310.0, 590, 1307.0, 2033, 2.5]]),
    '1-9': ('1-10', 17, 'fig-1-5', (236, 943, 389.5, 1609.5), (269.5, 1396, 572, 2003),
            [['linea', 267, 572.5, 1400, 571.0, 11.5], ['linea', 267, 2003.5, 1399, 2002.0, 9.5],
             ['linea', 269.5, 565, 269.5, 2010, 4.0], ['linea', 1396.0, 565, 1396.0, 2010, 4.0]]),
}
DA, PDF, FIG, (fx0, fx1, fy0, fy1), (bx0, bx1, by0, by1), cornice = CONF[N]
KX = (bx1 - bx0) / (fx1 - fx0); KY = (by1 - by0) / (fy1 - fy0)
X = lambda x: bx0 + (x - fx0) * KX
Y = lambda y: by0 + (y - fy0) * KY

src = open(f'{R}/tools/afm-rec/afm-ccaf/costruisci/{DA}.py', encoding='utf-8').read()
ambiente = {'S': 'testo', 'T': 'titolo', 'G': lambda b, *ws: ['legenda', b, [list(w) for w in ws]]}
for n in ast.parse(src).body:
    if isinstance(n, ast.Assign) and getattr(n.targets[0], 'id', '') in ('S', 'T', 'L'):
        exec(ast.get_source_segment(src, n), ambiente)
nodo = next(n for n in ast.parse(src).body if isinstance(n, ast.Assign) and getattr(n.targets[0], 'id', '') == 'lista')
lista_f = eval(ast.get_source_segment(src, nodo.value), ambiente)
lista = []
for ruolo, yg, parole, *resto in lista_f:
    opz = dict(resto[0]) if resto else {}
    if 'c' in opz: opz['c'] = round(opz['c'] * KY, 1)
    lista.append([ruolo, round(Y(yg)), [[round(X(x)), t, round(w * KX)] for x, t, w in parole], opz])
ink = inchiostro(PDF, 'afm-ccab')
c_ruolo = {'testo': round(14 * KY, 1), 'titolo': round(15 * KY, 1), 'legenda': round(8 * KY, 1)}
scritte = righe(ink, lista, c_ruolo)

# intestazione e didascalia dalla bozza (testo.py)
bozza = [r for r in open(f'{R}/tools/afm-rec/afm-ccab/costruisci/bozze/{N}.txt', encoding='utf-8').read().split('\n')
         if r and not r.startswith('#') and (int(r.split()[0]) < 540 or r.endswith(FIG.replace('fig-', 'Figure ') + '.'))]
bozza = [r.replace('Edition: 3', 'Edition: 2') for r in bozza]
open(f'{R}/tools/afm-rec/afm-ccab/testi/{N}.txt', 'w', encoding='utf-8').write('\n'.join(bozza) + '\n')
scrivi(N, {'pdf': PDF, 'n': N, 'w': 1600, 'h': 2473, 'rot': 0, 'stato': 'ricostruita', 'figure': [], 'el': []}, 'afm-ccab')
subprocess.run(['/usr/bin/python3', '-I', f'{R}/tools/afm-rec/testo.py', 'afm-ccab', N, f'{R}/tools/afm-rec/afm-ccab/testi/{N}.txt', '60', '2400'],
               cwd=R, check=True, stdout=subprocess.DEVNULL)
p = json.load(open(f'{R}/tools/afm-rec/afm-ccab/pagine/{N}.json'))
# i corpi e le larghezze delle etichette come nello script di I-CCAF, riportati alla scala di qui
pf = {(' '.join(w[1] for w in e[3]), e[1]): e[4] for e in json.load(open(f'{R}/tools/afm-rec/afm-ccaf/pagine/{DA}.json'))['el'] if e[0] == 'riga' and len(e) > 4}
for e in scritte:
    o = pf.get((' '.join(w[1] for w in e[3]), e[1]))
    if o and 'c' in o: e[4]['c'] = round(o['c'] * KY, 1)
    if o and 'sx' in o: e[4]['sx'] = o['sx']
titoli = []
if N == '1-9':
    titoli = [['riga', 'titolo', round(Y(443)), [[round(X(406)), 'ELECTRICAL', round(162 * KX)], [round(X(579)), 'SYSTEM', round(103 * KX)]], {'c': round(22 * KY, 1)}],
              ['riga', 'titolo', round(Y(440)), [[round(X(702)), 'SCHEMATIC', round(98 * KX)]], {'c': round(16 * KY, 1)}]]
p['el'] = [e for e in p['el'] if e[0] == 'riga'] + cornice + [['svgfile', f'figure/{FIG}.svg']] + titoli + scritte
gemella = json.load(open(f'{R}/tools/afm-rec/afm-ccaf/pagine/{DA}.json'))
p['figure'] = [{'figura': gemella['figure'][0]['figura'], 'metodo': "lo stesso disegno della pagina " + DA + " di I-CCAF: cornice, filetti misurati sulla scansione di I-CCAB; schema: tratto vettorializzato con potrace dalla scansione di I-CCAB (tratto.py); scritte: testo vero, quelle lette a vista per I-CCAF portate sulla scansione di I-CCAB con la trasformazione della cornice, linea di base e corpo dall'inchiostro (afm-ccab/costruisci/schema.py)."}]
scrivi(N, p, 'afm-ccab')
for c in (['misura.py', 'afm-ccab', N], ['ribasa.py', 'afm-ccab', N], ['misura.py', 'afm-ccab', N]):
    subprocess.run(['/usr/bin/python3', '-I', f'{R}/tools/afm-rec/' + c[0], *c[1:]], cwd=R, check=True, stdout=subprocess.DEVNULL)
# dove I-CCAB ha il disegno un poco diverso da I-CCAF, le etichette misurate a mano sull'inchiostro di qui
A_MANO = {'1-9': {'OVER-': (876, [[578, 'OVER-', 32]]), 'VOLTAGE': (893, [[564, 'VOLTAGE', 58]]),
                  'SENSOR': (909, [[572, 'SENSOR', 47]]), 'TO': (903, [[687, 'TO', 15]]),
                  'ALT FIELD': (919, [[660, 'ALT', 25], [692, 'FIELD', 33]]), 'CIRCUIT': (937, [[671, 'CIRCUIT', 49]]),
                  'BREAKER': (954, [[669, 'BREAKER', 57]]),
                  'MASTER': (832, [[549, 'MASTER', 49]]), 'SWITCH': (848, [[549, 'SWITCH', 47]])},
          '1-6': {'THROTTLE': (1661, [[988, 'THROTTLE', 121]])}}
p = json.load(open(f'{R}/tools/afm-rec/afm-ccab/pagine/{N}.json'))
for e in p['el']:
    t = ' '.join(w[1] for w in e[3]) if e[0] == 'riga' else ''
    if t in A_MANO.get(N, {}) and e[2] > 800 and (e[3][0][0] > 540 or t in ('MASTER', 'SWITCH')):
        e[2], e[3] = A_MANO[N][t]; e[4].pop('caselle', None); e[4].pop('figura', None); e[4]['fissa'] = True
scrivi(N, p, 'afm-ccab')
print(N, len(scritte), 'scritte; finestra del tratto:', round(bx0 - 5), round(by0 - 8), round(bx1 + 5), round(by1 + 8))
