# vi: intestazione di I-CCAB; "NATURE" (sopra "OF CHANGE") sulla stessa riga di "NO." e "REVISED PAGES", con la
# sua finestra (trasporta.py non l'aveva ritrovata)
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/vi.txt'; s=open(f,encoding='utf-8').read()
a='772 337-883 | REVISED PAGES'
assert s.count(a)==1; s=s.replace(a,'772 337-650 | REVISED PAGES\n772 700-910 | NATURE')
open(f,'w',encoding='utf-8').write(s)
