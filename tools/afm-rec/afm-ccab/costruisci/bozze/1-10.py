# 1-10 (letto sulla scansione e con Tesseract): intestazione di pagina pari ("Page" a sinistra); la riga sull'interruttore
# "ALT" e' diversa da I-CCAF ("... on the battery, and all non- / essential electrical equipment ...")
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/1-10.txt'; L=open(f,encoding='utf-8').read().rstrip('\n').split('\n')
L=[r for r in L if not (460 <= int(r.split()[0]) <= 512)]
L+=['469 183-1240 | Page: 1-10 Reims Aviation','505 183-1300 | Edition: 2 Reims, Marne France']
L=[r.replace('| “OFF” position, the entire electrical load is placed on the battery. Continued oper-','| “OFF” position, the entire electrical load is placed on the battery, and all non-') for r in L]
open(f,'w',encoding='utf-8').write('\n'.join(L)+'\n')
