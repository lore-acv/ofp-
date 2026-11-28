# 1-3 dopo misura.py: le corse "28°+1°", "23°+1°", "13°+1°" lettera per lettera (testo.py divide male i gruppi)
import json
f='/home/user/ofp-/tools/afm-rec/afm-ccab/pagine/1-3.json'; p=json.load(open(f))
for e in p['el']:
    if e[0]=='riga' and len(e[3])>=4 and [w[1] for w in e[3]][-3:]==['o','+1','o']:
        x=e[3][-4][0]; x=683 if x<684 else 685
        e[3][-4:]=[[x,e[3][-4][1],711-x+1],[715,'o',14],[730,'+1',28],[765,'o',14]]; e[4]['fissa']=True
s='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k,v in p.items() if k!='el')+',\n  "el": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in p['el'])+'\n  ]\n}\n'
open(f,'w').write(s)
