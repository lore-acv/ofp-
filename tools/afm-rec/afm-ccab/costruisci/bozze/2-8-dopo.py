# 2-8 dopo misura.py: i tre riquadri e la sottolineatura (filetti.py sulla scansione di I-CCAB)
import json
f='/home/user/ofp-/tools/afm-rec/afm-ccab/pagine/2-8.json'; p=json.load(open(f))
for a,b in [(655,801),(911,1020),(1130,1639)]:
    p['el']+=[['linea',188,a,1318,a,4.5],['linea',188,b,1318,b,4.5],['linea',191.3,a-2,191.3,b+2,5.0],['linea',1315.5,a-2,1315.5,b+2,3.5]]
p['el'].append(['linea',514,1351.5,988,1350.5,3.0])
for e in p['el']:
    if e[0]=='riga' and e[3][-1][1]=='20' and e[2]==760: e[3][-1][2]=30; e.append({'fissa':True}) if len(e)<5 else e[4].update(fissa=True)
s='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k,v in p.items() if k!='el')+',\n  "el": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in p['el'])+'\n  ]\n}\n'
open(f,'w').write(s)
