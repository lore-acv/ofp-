# numeri.py: i numeri di pagina degli indici (colonna di destra) misurati direttamente sull'inchiostro.
#   togli(n): li toglie da testi/<n>.txt e li mette da parte (testo.py prende le stanghette dei 4 col trattino
#             per un filetto); metti(n): dopo misura.py li scrive nella pagina, x e larghezza dall'inchiostro
import json, re, numpy as np
from PIL import Image
R='/home/user/ofp-'
def togli(n):
    f=f'{R}/tools/afm-rec/afm-ccab/testi/{n}.txt'; L=open(f,encoding='utf-8').read().split('\n')
    num=[r for r in L if re.fullmatch(r'\d+ \d+-\d+ \| \d-\d+', r)]
    open(f,'w',encoding='utf-8').write('\n'.join(r for r in L if r not in num))
    json.dump(num, open(f'{R}/tools/afm-rec/afm-ccab/testi/{n}.numeri.json','w'))
def metti(n):
    f=f'{R}/tools/afm-rec/afm-ccab/pagine/{n}.json'; p=json.load(open(f))
    num=json.load(open(f'{R}/tools/afm-rec/afm-ccab/testi/{n}.numeri.json'))
    l=open(f'{R}/data/afm/afm-ccab/libro.html').read()
    m=re.search(r'data-pdf="%d"[^>]*>(?:<i[^>]*></i>)*<img[^>]*data-s2="([^"]+)"'%p['pdf'],l)
    a=np.array(Image.open(f'{R}/{m.group(1)}').convert('L'))<140
    for r in num:
        b=int(r.split()[0]); x0,x1=map(int,r.split()[1].split('-')); t=r.split(' | ')[1]
        z=a[b-24:b+3,x0:x1]
        # i gruppi d'inchiostro alti (non i puntini): il numero e' l'ultimo blocco a destra
        cols=[i for i in range(z.shape[1]) if np.flatnonzero(z[:,i]).size and np.flatnonzero(z[:,i])[0] < 16]
        if not cols: print('  numero senza inchiostro:', r); continue
        g=[[cols[0],cols[0]]]
        for c in cols[1:]:
            if c-g[-1][1]>24: g.append([c,c])
            else: g[-1][1]=c
        s,e=g[-1]; rows=np.flatnonzero(z[:,s:e+1].any(1)); base=b-24+rows[-1]+1
        p['el'].append(['riga','testo',int(base),[[x0+s,t,e-s+1]],{'fissa':True}])
    s='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k,v in p.items() if k!='el')+',\n  "el": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in p['el'])+'\n  ]\n}\n'
    open(f,'w').write(s)
