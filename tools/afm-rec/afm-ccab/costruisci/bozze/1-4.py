# 1-4 (letto sulla scansione, confermato da Tesseract): motore IO-360-D, elica McCauley D2A34C67/76C-O (I-CCAF:
# IO-360-H, 2A34C209/78CCA-2); la riga "Right: 17°44'±1°" che trasporta.py non aveva ritrovato, divisa come "Left:"
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/1-4.txt'; s=open(f,encoding='utf-8').read()
for a,b in [('| Engine: Continental IO-360-H 210 HP (157 KW)','| Engine: Continental IO-360-D 210 HP (157 KW)'),
            ('| Number: McCauley 2A34C209/78CCA-2','| Number: McCauley D2A34C67/76C-O'),
            ('759 433-1082 | Perpendicular to Hinge Line.','756 690-1082 | Perpendicular to Hinge Line.')]:
    assert s.count(a)==1,a; s=s.replace(a,b)
s=s.rstrip('\n')+'\n770 430-525 | Right:\n770 540-627 fissa | 17 o 44’\n770 628-655 fissa | ±\n770 656-690 fissa | 1 o\n'
open(f,'w',encoding='utf-8').write(s)
