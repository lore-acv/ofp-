# 2-4 dopo misura.py: "240°F (116°C)" con il primo puntino attaccato e i gradi in apice; x e larghezze misurate
# sull'inchiostro (gruppi a 954 ".", 967-1013 "240", 1016 "°", 1033 "F", 1064-1121 "(116", 1125 "°", 1139 "C)")
import json
f='/home/user/ofp-/tools/afm-rec/afm-ccab/pagine/2-4.json'; p=json.load(open(f))
for e in p['el']:
    if e[0]=='riga' and [w[1] for w in e[3]][:3]==['Maximum','Allowable','240']:
        e[3][2:8]=[[967,'240',46],[1016,'o',14],[1033,'F',17],[1064,'(116',57],[1125,'o',12],[1139,'C)',29]]
        e[4]['fissa']=True
# le due righe della temperatura delle teste: valori coi gradi in apice, x e larghezze misurate lettera per lettera
SUP={'sup':[1,4,7,10],'unite':[0,1,3,4,6,7,9,10],'supK':0.85,'supY':0.38,'fissa':True}
for e in p['el']:
    if e[0]!='riga': continue
    t=[w[1] for w in e[3]]
    if t[:4]==['Normal','Operating','Range','300']:
        e[3]=e[3][:3]
        p['el'].append(['riga','testo',1502,[[907,'300',47],[957,'o',13],[984,'-',7],[1004,'460',46],[1054,'o',14],[1071,'F',16],[1102,'(149',57],[1162,'o',13],[1189,'-',7],[1209,'238',45],[1259,'o',13],[1273,'C)',29]],dict(SUP)])
    if t[:2]==['Maximum','460']:
        e[3]=e[3][:1]
        p['el'].append(['riga','testo',1538,[[1112,'460',46],[1162,'o',14],[1179,'F',16],[1210,'(238',56],[1269,'o',14],[1287,'C)',27]],{'sup':[1,4],'unite':[0,1,3,4],'supK':0.85,'supY':0.38,'fissa':True}])
p['el'].append(['punti',1538,[887.5,921.5,954.0,987.5,1020.5,1055.0,1088.0]])
s='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k,v in p.items() if k!='el')+',\n  "el": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in p['el'])+'\n  ]\n}\n'
open(f,'w').write(s)
