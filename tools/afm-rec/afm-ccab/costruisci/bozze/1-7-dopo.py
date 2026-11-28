# 1-7 dopo misura.py: i filetti della tabella (filetti.py sulla scansione di I-CCAB)
import json
f='/home/user/ofp-/tools/afm-rec/afm-ccab/pagine/1-7.json'; p=json.load(open(f))
p['el']=[e for e in p['el'] if e[0]=='riga']+[
 ['linea',266,1339.5,1392,1341.5,10.0],['linea',267,1449.5,1393,1452.0,3.5],['linea',266,1689.5,1392,1691.5,4.0],
 ['linea',266,1701.5,1392,1703.5,2.5],['linea',265,2012.5,1392,2014.0,9.5],
 ['linea',268.0,1334,268.0,2019,4.0],['linea',634.0,1448,633.5,2019,4.5],['linea',886.0,1449,884.5,2020,4.8],
 ['linea',1137.5,1449,1136.0,2021,4.2],['linea',1390.0,1337,1390.0,2023,4.0]]
s='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k,v in p.items() if k!='el')+',\n  "el": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in p['el'])+'\n  ]\n}\n'
open(f,'w').write(s)
