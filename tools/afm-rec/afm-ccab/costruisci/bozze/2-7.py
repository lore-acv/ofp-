# 2-7: in I-CCAB i cartelli (2)...(7) sono in riquadri e la numerazione e' diversa da I-CCAF (qui c'e' il
# cartello del selettore carburante): righe lette sulla scansione e con Tesseract, posizioni di Tesseract
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/2-7.txt'; L=open(f,encoding='utf-8').read().rstrip('\n').split('\n')
L=[r for r in L if int(r.split()[0]) < 560]
L+='''614 341-812 | (2) On the fuel selector valve plate:
751 550-716 | Left 23 gal.
771 900-1090 | Both 46 gal.
795 549-736 | Right 23 gal.
904 333-866 | (3) Adjacent to the fuel selector valve:
1001 595-1084 | Both tanks on for takeoff & landing.
1120 333-680 | (4) On the control lock:
1221 529-1152 | Control lock - - Remove before starting engine.
1340 329-687 | (5) On the baggage door:
1442 398-1269 | 200 Pounds maximum baggage or 120 lbs auxiliary seat passenger.
1477 397-1211 | For additional loading instructions see weight & balance data.
1594 329-889 | (6) On left hand instrument panel cover:
1709 763-927 | WARNING
1780 464-1186 | Turn off strobe lights when taxiing in vicinity of other
1818 465-1160 | aircraft, or during flight through clouds, fog or haze.
1947 330-906 | (7) On right hand instrument panel cover:
2044 473-1220 | Do not turn off alternator in flight except in emergency.'''.split('\n')
open(f,'w',encoding='utf-8').write('\n'.join(L)+'\n')
