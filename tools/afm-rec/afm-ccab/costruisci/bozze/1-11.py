# 1-11 (letto sulla scansione e con Tesseract): in I-CCAB le luci opzionali sono nell'ala sinistra, non nella cappottatura
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/1-11.txt'; s=open(f,encoding='utf-8').read()
for a,b in [('| der. Optional lighting includes a landing light and taxi light mounted in the engine','| der. Optional lighting includes a landing light and taxi light mounted in the left'),
            ('| cowl, a flashing beacon on top of the vertical fin, a strobe light on each wing tip,','| wing, a flashing beacon on the top of the vertical fin, a strobe light on each wing'),
            ('| and two courtesy lights, one under each wing, just outboard of the cabin doors.','| tip, and two courtesy lights, one under each wing, just outboard of the cabin door.')]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(f,'w',encoding='utf-8').write(s)
