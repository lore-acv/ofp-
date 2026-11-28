# 2-7 dopo misura.py: i sei riquadri dei cartelli (filetti.py sulla scansione di I-CCAB; i lati corti misurati
# sui riquadri piu' alti, gli stessi x)
import json
f='/home/user/ofp-/tools/afm-rec/afm-ccab/pagine/2-7.json'; p=json.load(open(f))
for a,b in [(682,827),(933,1043.5),(1153.5,1260),(1375.5,1519),(1625.5,1871.5),(1977.5,2084)]:
    p['el']+=[['linea',273,a,1403,a,4.0],['linea',273,b,1403,b,4.0],['linea',276.3,a-2,276.3,b+2,4.2],['linea',1399.3,a-2,1399.3,b+2,4.0]]
s='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k,v in p.items() if k!='el')+',\n  "el": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in p['el'])+'\n  ]\n}\n'
open(f,'w').write(s)
