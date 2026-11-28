# 2-2: la riga dei limiti si divide in due (a destra la scansione taglia "(1157 kg)"); (letto sulla scansione e con Tesseract): arco bianco da 85 km/h - 46 kts - 53 MPH (lo stallo flaps 40 di
# I-CCAB, 5-8); fattore di carico a flap abbassati +3,5 (I-CCAF +3,0), nelle due categorie
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/2-2.txt'; s=open(f,encoding='utf-8').read()
for a,b in [('| White Arc : 89 to 161 km/h - 48 to 87 kts - 55 to 100 MPH.','| White Arc : 85 to 161 km/h - 46 to 87 kts - 53 to 100 MPH.'),
            ('1244 1053-1130 | +3,0','1244 1053-1130 | +3,5'),
            ('1563 321-1325 | Take-Off','1563 321-1325 gap=2 | Take-Off'),('1635 321-1324 | Take-Off','1635 321-1324 gap=2 | Take-Off'),
            ('1352 325-1051 | Flaps Down','1352 325-1051 gap=2 | Flaps Down'),
            ('729 258-1197 | Yellow Arc:','729 258-1290 gap=10 | Yellow Arc:'),
            ('2059 250-1239 | +1,04 m at 2550 lbs (1157 kg) +1,20 m at 2550 lbs (1157 kg)','2059 250-780 | +1,04 m at 2550 lbs (1157 kg)\n2059 780-1460 gap=10 | +1,20 m at 2550 lbs (1157 kg)'),('1352 1053-1130 | +3,0','1352 1053-1130 | +3,5')]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(f,'w',encoding='utf-8').write(s)
