# i (letto sulla scansione): modello FR172H, edizione 2 del settembre 1971, numero di serie FR17200276; il numero
# della pagina "i" in basso a destra
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/i.txt'; s=open(f,encoding='utf-8').read()
for a,b in [('| Model FR172J','| Model FR172H'),('| EDITION NUMBER 3','| EDITION NUMBER 2'),
            ('| SERIAL NUMBER: FR17200351','| SERIAL NUMBER: FR17200276'),('| DATE: SEPTEMBER 1972','| DATE: SEPTEMBER 1971')]:
    assert s.count(a)==1,a; s=s.replace(a,b)
s=s.rstrip('\n')+'\n2086 1385-1415 c=23.2 | i\n'
open(f,'w',encoding='utf-8').write(s)
