# iv: i numeri di pagina di I-CCAB letti sulla scansione (4-13, 4-15: la sezione IV di I-CCAB ha una pagina in meno)
import re
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/iv.txt'; s=open(f,encoding='utf-8').read()
s=re.sub(r'^662 1239-759 \|', '662 1239-1305 |', s, flags=re.M)
s=re.sub(r'^(2065 \S+) \| 4-14$', r'\1 | 4-13', s, flags=re.M)
s=re.sub(r'^(2099 \S+) \| 4-16$', r'\1 | 4-15', s, flags=re.M)
open(f,'w',encoding='utf-8').write(s)
s=open(f,encoding='utf-8').read(); s=s.replace('1248 1236-1299 | 4-4','1248 1240-1300 | 4-4'); open(f,'w',encoding='utf-8').write(s)

# i numeri di pagina: sull'inchiostro, dopo misura.py (iv-dopo.py)
import sys as _s; _s.path.insert(0, '/home/user/ofp-/tools/afm-rec/afm-ccab/costruisci/bozze')
from numeri import togli; togli('iv')
