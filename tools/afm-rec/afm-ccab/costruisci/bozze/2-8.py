# 2-8: in I-CCAB i cartelli (8)...(10) sono in riquadri; righe lette sulla scansione e con Tesseract, posizioni di
# Tesseract; l'intestazione di I-CCAB ("Page: 2-8" a sinistra)
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/2-8.txt'; L=open(f,encoding='utf-8').read().rstrip('\n').split('\n')
L=[r for r in L if int(r.split()[0]) < 460]
L+='''478 179-1238 | Page: 2-8 Reims Aviation
514 179-1315 | Edition: 2 Reims, Marne France
622 246-821 | (8) On right hand instrument panel cover:
724 380-1104 | When winterization kit is installed, it must be removed
760 380-838 | when outside air temp. is above 20
745 838-856 fissa c=12 | o
760 856-880 fissa | F.
882 246-784 | (9) Above wing flap position indicator:
978 546-975 | Avoid slips with flaps extended.
1096 229-820 | (10) On right hand instrument panel cover:
1270 644-836 | FUEL FLOW
1342 506-995 sotto=1 | FULL THROTTLE AND 2800 RPM
1416 455-515 | S.L.
1416 925-1035 gap=8 | 17 GPH
1452 455-580 gap=8 | 4000 FT
1452 925-1035 gap=8 | 15 GPH
1489 455-580 gap=8 | 8000 FT
1489 925-1035 gap=8 | 13 GPH
1525 455-595 gap=8 | 12000 FT
1525 925-1035 gap=8 | 11 GPH'''.split('\n')
open(f,'w',encoding='utf-8').write('\n'.join(L)+'\n')
