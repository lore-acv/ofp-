# 2-1 dopo misura.py: le parole che testo.py ha diviso male (lettere staccate, il grado in apice attaccato al
# numero, gli "1" stretti), con le x e le larghezze misurate sull'inchiostro; i verticali della cornice della
# tabella partono dal filetto alto (la bozza li faceva sporgere)
import json
f='/home/user/ofp-/tools/afm-rec/afm-ccab/pagine/2-1.json'; p=json.load(open(f))
for e in p['el']:
    if e[0]=='riga' and [w[1] for w in e[3]][:2] in (['FLAPS','20'],['FLAPS','40']):
        e[3]=[[507,'FLAPS',89],[609,e[3][1][1],31],[643,'o',13]]; e[4]['fissa']=True
    if e[0]=='riga' and e[3][0][1]=='Vp':
        e[3]=[[270,'Vp',36],[329,'(Maneuvering',171],[515,'Speed)',85],[1067,'201',43],[1203,'109',43],[1335,'125',42]]
        e.append({'fissa':True}) if len(e)<5 else e[4].update(fissa=True)
    if e[0]=='linea' and abs(e[1]-e[3])<1 and e[2]<1580 and e[4]>2000: e[2]=1589.0
s='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k,v in p.items() if k!='el')+',\n  "el": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in p['el'])+'\n  ]\n}\n'
open(f,'w').write(s)
