# vi dopo misura.py: la griglia della tabella (filetti.py sulla scansione di I-CCAB)
import json
f='/home/user/ofp-/tools/afm-rec/afm-ccab/pagine/vi.json'; p=json.load(open(f))
p['el']=[e for e in p['el'] if e[0]=='riga']+[
 ['linea',186,654.5,1317,656.5,3.0],['linea',975,764.5,1317,764.5,5.0],['linea',185,873.0,1317,874.5,4.5],['linea',184,2097.0,1313,2098.0,5.0],
 ['linea',190.5,650,188.5,2100,5.0],['linea',303.0,650,301.5,2100,4.0],['linea',634.5,651,633.0,2101,4.5],
 ['linea',974.0,653,970.5,2101,4.0],['linea',1142.0,762,1139.5,2101,4.0],['linea',1312.5,654,1309.5,2102,4.0]]
s='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k,v in p.items() if k!='el')+',\n  "el": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in p['el'])+'\n  ]\n}\n'
open(f,'w').write(s)
