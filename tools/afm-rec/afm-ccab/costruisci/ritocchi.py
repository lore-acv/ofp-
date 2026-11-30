#!/usr/bin/env python3
# ritocchi.py: l'ultimo passo, dopo tutte le pagine (tutte.sh): le parole strozzate rimisurate (larghezze.py) e le
# righe che neanche quello sistema, misurate a mano sull'inchiostro
import json, subprocess
R = '/home/user/ofp-'
subprocess.run(['/usr/bin/python3', '-I', f'{R}/tools/afm-rec/larghezze.py', 'afm-ccab'], check=True)
A_MANO = {
    ('1-8', 758): (758, [[190, 'fuel', 47], [251, 'for', 38], [301, 'priming', 99], [412, 'and', 45], [471, 'starting', 96], [579, 'the', 40], [632, 'engine.', 88]]),
    ('6-8', 2061): (2070, [[771, 'Figure', 78], [864, '6-1.', 45]]),
    ('2-5', 784): (784, [[342, 'Minimum', 122], [478, 'and', 44], [536, 'Maximum', 128], [829, '3,0', 39], [881, 'and', 45], [943, '18,5', 51],
                         [1009, 'psi', 34], [1056, '(0,21', 63], [1136, 'bars', 51], [1200, 'and', 44], [1258, '1,28', 55], [1326, 'bars)', 64]]),
    ('3-1', 1956): (1956, [[319, '(1)', 35], [385, 'Glide', 66], [462, 'Speed', 74], [546, '-', 8], [563, '-', 7], [584, '137', 43], [638, 'km/h', 68],
                           [716, '-', 8], [733, '74', 31], [775, 'kts', 37], [820, '-', 8], [838, '85', 29], [879, 'MPH', 63], [952, '(optimum', 128],
                           [1090, 'glide', 59], [1159, 'angle', 65], [1234, 'with', 57]]),
}
for (n, b), (nb, parole) in A_MANO.items():
    f = f'{R}/tools/afm-rec/afm-ccab/pagine/{n}.json'; p = json.load(open(f))
    e = next(e for e in p['el'] if e[0] == 'riga' and e[2] in (b, nb) and [w[1] for w in e[3]] == [w[1] for w in parole])
    e[2], e[3] = nb, parole
    if len(e) < 5: e.append({})
    e[4]['fissa'] = True
    s = '{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in p.items() if k != 'el') + ',\n  "el": [\n' + ',\n'.join('    ' + json.dumps(x, ensure_ascii=False) for x in p['el']) + '\n  ]\n}\n'
    open(f, 'w').write(s)
