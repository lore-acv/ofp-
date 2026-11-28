# 1-3 (letto sulla scansione, confermato da Tesseract): le dimensioni e gli angoli di I-CCAB (FR172H) sono diversi da
# I-CCAF: apertura 11,15 m, profilo NACA 2412, diedro 1° 44', calettamento +1°30' alla radice e -1°30' all'estremita',
# corsa dei flap 0° to 40°±2° su una riga sola. Dove il grado si attacca alle cifre (un solo gruppo d'inchiostro)
# si scrive il carattere del grado invece della "o" in apice
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/1-3.txt'; s=open(f,encoding='utf-8').read()
for a,b in [('| Wing Span: 10,92 m','| Wing Span: 11,15 m'),('342-718 | Airfoil Type: Modified NACA 2412','342-718 | Airfoil Type: NACA 2412'),
            ('| Dihedral Angle: 1 o 37’','| Dihedral Angle: 1° 44’'),('| Angle of Incidence, Wing Root: +0 o 47’','| Angle of Incidence, Wing Root: +1°30’'),
            ('609-874 | Wing Tip : -2 o 50’','609-874 | Wing Tip : -1°30’'),('1476 342-770 fine=714 | Control Travel: 0 o to 40 o','1476 342-820 | Control Travel: 0° to 40°±2°')]:
    assert s.count(a)==1,a; s=s.replace(a,b)
# le righe "-0°" sotto le corse: segno, cifra e grado in un solo gruppo d'inchiostro
import re
s=re.sub(r'(\d+ \d+-\d+) \| -0 o\n', r'\1 basefissa | -0°\n', s)      # la base: il fondo dello 0 (il grado inganna ribasa.py)
open(f,'w',encoding='utf-8').write(s)
