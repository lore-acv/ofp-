# 1-2 dopo misura.py: le quote stanno sulle linee di quota e testo.py le prende insieme alle frecce: parole, x e
# basi misurate a mano sull'inchiostro (colonne con almeno due pixel nella fascia delle cifre)
import json
f='/home/user/ofp-/tools/afm-rec/afm-ccab/pagine/1-2.json'; p=json.load(open(f))
Q={'2,68 m MAX.':(675,[[1113,'2,68',32],[1153,'m',12],[1174,'MAX.',41]]),
   '8,17 m':(906,[[692,'8,17',31],[732,'m',12]]),
   '3,45 m':(959,[[720,'3,45',31],[759,'m',13]]),
   '11,15 m':(1682,[[714,'11,15',40],[762,'m',12]]),
   '1,93 m MAX.':(1896,[[541,'1,93',31],[579,'m',13],[600,'MAX.',41]]),
   '2,53 m':(1973,[[715,'2,53',32],[754,'m',13]])}
for e in p['el']:
    if e[0]!='riga': continue
    t=' '.join(w[1] for w in e[3])
    if t in Q: e[2],e[3]=Q[t]; e[4]['fissa']=True
    if t=='DIMENSIONS': e[2]=1325
s='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k,v in p.items() if k!='el')+',\n  "el": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in p['el'])+'\n  ]\n}\n'
open(f,'w').write(s)
