# 2-4 (letto sulla scansione, confermato da Tesseract): in I-CCAB in cima alla pagina c'e' il paragrafo sulle
# viti (in I-CCAF sta prima); le righe sono quelle lette da Tesseract, con le loro basi
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/2-4.txt'; s=open(f,encoding='utf-8').read()
for a,b in [('659 179-1320 | loads. In the execution of all maneuvers, avoid abrupt use of controls. Intentional','659 179-1320 | stalls may be required to obtain a good spin entry. Full pro-spin control deflections'),
            ('732 179-1304 | spins with flaps extended are prohibited.','732 179-1304 | three turns or more, the spin will tend to change into a spiral. This will be accom-')]:
    assert s.count(a)==1,a; s=s.replace(a,b)
s=s.rstrip('\n')+'''
624 246-1295 | Some engine power and a slightly greater rate of deceleration than is used for
696 179-1302 | must be held until recovery to maintain the spin. During extended spins of two to
769 179-1291 | panied by an increase in airspeed and gravity loads on the airplane. If this occurs,
806 179-1292 | recovery should be accomplished by leveling the wings and recovering from the re-
844 180-351 | sulting dive.
'''
open(f,'w',encoding='utf-8').write(s)
