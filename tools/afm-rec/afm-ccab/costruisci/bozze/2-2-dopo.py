# 2-2 dopo misura.py: larghezze misurate a mano sull'inchiostro dove il primo puntino guida si attacca alla
# parola ("Landing", "Down"); a destra dei limiti la scansione taglia "(1157 kg)": come la riga di sopra
import json
f='/home/user/ofp-/tools/afm-rec/afm-ccab/pagine/2-2.json'; p=json.load(open(f))
for e in p['el']:
    if e[0]!='riga': continue
    for w in e[3]:
        if w[1]=='Landing': w[2]=103
        if w[1]=='Down': w[2]=75
    if e[3][0][1]=='+1,20':
        e[3][-2:]=[[1188,'(1157',73],[1275,'kg)',40]]
s='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k,v in p.items() if k!='el')+',\n  "el": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in p['el'])+'\n  ]\n}\n'
open(f,'w').write(s)
