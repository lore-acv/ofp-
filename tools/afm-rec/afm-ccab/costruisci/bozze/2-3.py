# 2-3 (letto sulla scansione, confermato da Tesseract): in I-CCAB la tabella delle manovre da' le velocita'
# massime di entrata (non raccomandate), le virate strette a 201 km/h - 109 kts - 125 MPH, e la nota dice
# che velocita' maggiori si possono usare senza comandi bruschi; il paragrafo seguente qui continua due righe
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/2-3.txt'; s=open(f,encoding='utf-8').read()
for a,b in [('| MANEUVER RECOMMENDED ENTRY SPEED*','| MANEUVER MAXIMUM ENTRY SPEED*'),
            ('| Steep Turns 190 km/h - 104 kts - 118 MPH','| Steep Turns 201 km/h - 109 kts - 125 MPH'),
            ('1833 408-1319 | *Abrupt use of the controls above 118 MPH is prohibited.','1833 300-1420 | *Higher speeds can be used if abrupt use of the controls is avoided.')]:
    assert s.count(a)==1,a; s=s.replace(a,b)
s=s.rstrip('\n')+'\n2046 273-1400 | always be exercised to avoid excessive speed which in turn can impose excessive\n2081 273-1250 | loads. In the execution of all maneuvers, avoid abrupt use of controls.\n'
open(f,'w',encoding='utf-8').write(s)
