# apici(n, {testo della riga: (sup, unite)}): le opzioni degli apici per le righe che qui hanno un testo diverso da
# I-CCAF (opzioni.py le copia solo dalle righe uguali); da chiamare in <n>-dopo.py, dopo misura.py
import json
def apici(n, tab, supK=0.85, supY=0.38):
    f = f'/home/user/ofp-/tools/afm-rec/afm-ccab/pagine/{n}.json'; p = json.load(open(f)); k = 0
    for e in p['el']:
        if e[0] != 'riga': continue
        t = ' '.join(w[1] for w in e[3])
        if t in tab:
            o = e[4] if len(e) > 4 else {}
            o.update(sup=tab[t][0], unite=tab[t][1], supK=supK, supY=supY)
            if len(e) < 5: e.append(o)
            k += 1
    assert k == len(tab), (n, k, len(tab), [t for t in tab])
    s = '{\n' + ',\n'.join(f'  {json.dumps(a)}: {json.dumps(v, ensure_ascii=False)}' for a, v in p.items() if a != 'el') + ',\n  "el": [\n' + ',\n'.join('    ' + json.dumps(e, ensure_ascii=False) for e in p['el']) + '\n  ]\n}\n'
    open(f, 'w').write(s)
