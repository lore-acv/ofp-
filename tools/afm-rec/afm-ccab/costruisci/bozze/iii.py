# iii: i numeri di pagina della sezione I di I-CCAB (paginazione diversa da I-CCAF), letti sulla scansione
import sys, os; sys.path.insert(0, '/home/user/ofp-/tools/afm-rec/afm-ccab/costruisci/gemella')
from sostituisci import sostituisci
sostituisci('iii', [(997, '1328-1406', '1-9', '1-8'), (1033, '1312-1405', '1-10', '1-9'), (1069, '1311-1402', '1-12', '1-11'), (1105, '1311-1404', '1-13', '1-12')])
# la riga di "2-3" (MANEUVERS) con la finestra fuori posto nella bozza
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/iii.txt'; s=open(f,encoding='utf-8').read()
s=s.replace('1652 1319-1227 | 2-3','1652 1340-1410 | 2-3'); open(f,'w',encoding='utf-8').write(s)

# i numeri di pagina: sull'inchiostro, dopo misura.py (iii-dopo.py)
import sys as _s; _s.path.insert(0, '/home/user/ofp-/tools/afm-rec/afm-ccab/costruisci/bozze')
from numeri import togli; togli('iii')
