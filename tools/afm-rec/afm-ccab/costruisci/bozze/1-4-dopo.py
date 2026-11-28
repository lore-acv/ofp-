# 1-4 dopo misura.py: le righe con gli apici lettera per lettera (testo.py le divide male): olio e corse del timone
import json
f='/home/user/ofp-/tools/afm-rec/afm-ccab/pagine/1-4.json'; p=json.load(open(f))
S=lambda sup,un:{'sup':sup,'unite':un,'supK':0.85,'supY':0.38,'fissa':True}
el=[e for e in p['el'] if not (e[0]=='riga' and (e[3][0][1] in ('Oil:','17','±','1') or (e[3][0][1]=='SAE' and e[2]>1400)))]
el+=[['riga','testo',1390,[[230,'Oil:',46],[303,'SAE',55],[371,'50',32],[545,'Above',83],[641,'5',12],[658,'o',14],[674,'C',17]],S([5],[4,5])],
     ['riga','testo',1427,[[303,'SAE',56],[375,'10W30',86],[474,'or',26],[513,'SAE',56],[583,'30',30],[729,'below',75],[818,'5',13],[834,'o',14],[850,'C',18]],S([7],[6,7])],
     # Left: 17°44'±1°  (533 "1", 546 "7", 562 "°", 579-617 "44'", 621 "±", 641 "1", 654 "°")
     ['riga','testo',734,[[533,'17',25],[562,'o',14],[579,'44’',39],[621,'±',15],[641,'1',7],[654,'o',14]],S([1,3,5],[0,1,2,3,4])],
     # Right: (548 "1", 563 "7"... stesse distanze, 15 px piu' a destra)
     ['riga','testo',770,[[548,'17',27],[579,'o',14],[596,'44’',30],[630,'±',22],[658,'1',6],[671,'o',14]],S([1,3,5],[0,1,2,3,4])]]
p['el']=el
s='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k,v in p.items() if k!='el')+',\n  "el": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in p['el'])+'\n  ]\n}\n'
open(f,'w').write(s)
