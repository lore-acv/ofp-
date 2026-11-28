# 2-5 (letto sulla scansione e con Tesseract): in I-CCAB in cima c'e' il manometro d'aspirazione (in I-CCAF nella
# pagina prima); la frase finale chiude col punto
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/2-5.txt'; s=open(f,encoding='utf-8').read()
a='| Refer to Section VI for Loading Graph and Center of Gravity Moment Envelope\n'
if a in s: s=s.replace(a,'| Refer to Section VI for Loading Graph and Center of Gravity Moment Envelope.\n')
s=s.rstrip('\n')+'\n604 268-716 | MANIFOLD PRESSURE GAGE.\n641 334-1410 | Normal Operating Range 15-25,0 in Hg (508-847 mb) (green arc)\n'
open(f,'w',encoding='utf-8').write(s)
