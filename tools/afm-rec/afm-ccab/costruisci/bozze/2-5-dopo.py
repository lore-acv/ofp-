# 2-5 dopo misura.py: le righe con pochi puntini guida e gli "1" staccati che testo.py divide male; x e larghezze
# misurate sull'inchiostro (gruppi d'inchiostro a 6 px)
import json
f='/home/user/ofp-/tools/afm-rec/afm-ccab/pagine/2-5.json'; p=json.load(open(f))
el=[]
for e in p['el']:
    if e[0]=='punti' and e[1] in (707,746): continue          # puntini della bozza fuori posto
    if e[0]=='riga' and 1246<=e[2]<=1266 and [w[1] for w in e[3]][:2]!=['12000','Feet']: continue    # i pezzi della riga
    if e[0]=='riga' and [w[1] for w in e[3]][:3]==['Normal','Operating','Range'] and any(w[1]=='4,5-11,5' for w in e[3]):
        for w in e[3]:
            if w[1]=='4,5-11,5': w[0],w[2]=776,104
        e.append({'fissa':True}) if len(e)<5 else e[4].update(fissa=True)
    if e[0]=='riga' and e[2]==1256 and [w[1] for w in e[3]]==['12000','Feet']:
        e[3]+= [[845,'11',22],[885,'gal/hr',74],[971,'(41,6',66],[1051,'litres/hr)',111]]
    el.append(e)
el+= [['punti',749,[710.5,743.5]],['punti',784,[710.5,743.5,777.5]]]
p['el']=el
s='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k,v in p.items() if k!='el')+',\n  "el": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in p['el'])+'\n  ]\n}\n'
open(f,'w').write(s)
