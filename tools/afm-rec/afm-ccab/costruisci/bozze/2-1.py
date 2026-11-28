# 2-1 (lette a vista sulla scansione, confermate da Tesseract e dalle conversioni kts x 1,852 / x 1,151):
# modello FR172H; VA di I-CCAB; la tabella delle velocita' di stallo di I-CCAB (come 5-8), titolo senza "AFT C. G.",
# e le righe che trasporta.py non aveva ritrovato (celle fra i filetti a x 934, 1084, 1231, 1383)
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/2-1.txt'; s=open(f,encoding='utf-8').read()
for a,b in [
            ('| The Reims Rocket is certificated as Model FR172J under French Type Certifi-','| The Reims Rocket is certificated as Model FR172H under French Type Certifi-'),
            ('| Vp (Maneuvering Speed) 190 104 118','| Vp (Maneuvering Speed) 201 109 125'),
            ('1649 tabella 606-1044 | STALL SPEEDS - POWER OFF - AFT C. G.','1649 tabella 300-1370 | STALL SPEEDS - POWER OFF')]:
    assert s.count(a)==1,a; s=s.replace(a,b)
C=['940-1078','1090-1225','1238-1378']
nuove=['1769 tabella 290-925 | ZERO DEGREES ANGLE OF BANK']+[f'1748 tabella {c} | {t}' for c,t in zip(C,['km/h','kts','MPH'])]
for b,et,v in [(1845,'FLAPS UP','103 56 64'),(1913,'FLAPS 20 o','93 50 58'),(1982,'FLAPS 40 o','85 46 53')]:
    nuove.append(f'{b} tabella 290-925 | {et}')
    nuove+=[f'{b} tabella {c} | {x}' for c,x in zip(C,v.split())]
s=s.rstrip('\n')+'\n'+'\n'.join(nuove)+'\n'
open(f,'w',encoding='utf-8').write(s)
