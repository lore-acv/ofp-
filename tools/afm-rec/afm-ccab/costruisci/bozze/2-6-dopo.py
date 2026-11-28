# 2-6 dopo misura.py: la cornice del cartello, i filetti ai lati di MAXIMUMS, il filetto verticale fra le due
# colonne delle manovre e le sottolineature (filetti.py sulla scansione di I-CCAB)
import json
f='/home/user/ofp-/tools/afm-rec/afm-ccab/pagine/2-6.json'; p=json.load(open(f))
p['el']+=[['linea',192,832.5,1327,833.0,4.5],['linea',191,2096.5,1321,2096.5,5.0],
          ['linea',194.5,831,193.5,2099,4.0],['linea',1323.5,831,1320.5,2099,2.5],
          ['linea',326,1040.5,656,1041.5,3.0],['linea',849,1040.5,1192,1040.0,2.5],
          ['linea',777.0,1650,777.0,1822,2.0],
          ['linea',278,1686.5,402,1686.5,3.0],['linea',469,1686.5,708,1685.5,3.0],
          ['linea',810,1685.0,937,1684.5,2.5],['linea',1010,1684.5,1248,1684.0,2.5]]
# parole misurate a mano sull'inchiostro: la sottolineatura unisce le lettere di "Entry Speed"; il grado di 90 e'
# una riga a se' (apice)
for e in p['el']:
    if e[0]!='riga': continue
    t=[w[1] for w in e[3]]
    if t==['Max.','Entry','Speed']:
        e[3]=[[471,'Max.',61],[547,'Entry',72],[632,'Speed',75]] if e[3][0][0]<800 else [[1013,'Max.',60],[1087,'Entry',72],[1173,'Speed',74]]
        e[4]['fissa']=True
    if t[-2:]==['at','90']:
        e[3][-1][2]=29; e[4].pop('unite',None); e[4]['fissa']=True
s='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k,v in p.items() if k!='el')+',\n  "el": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in p['el'])+'\n  ]\n}\n'
open(f,'w').write(s)
