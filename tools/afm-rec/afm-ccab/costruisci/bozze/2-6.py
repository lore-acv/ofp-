# 2-6: il cartello "In full view of the pilot" di I-CCAB e' diverso da quello di I-CCAF (VA 125 MPH (109 knots),
# fattore di carico flap abbassati +3.5, velocita' massime di entrata, ghiaccio "to be avoided", senza la frase
# sulle viti a flap estesi nel primo rigo): righe lette sulla scansione e con Tesseract (posizioni di Tesseract)
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/2-6.txt'; L=open(f,encoding='utf-8').read().rstrip('\n').split('\n')
L=[r for r in L if not (900 <= int(r.split()[0]) <= 2100)]
nuove0=['1054 testo 662-846 c=22 | MAXIMUMS','1605 testo 208-1310 c=22 | NO ACROBATIC MANEUVERS APPROVED EXCEPT THOSE LISTED BELOW']
C='testo'; c='c=22'; g='c=22 gap=8'      # gap 8 solo sulle righe coi numeri (gli "1" staccati)      # in I-CCAB il cartello e' battuto nel carattere del testo
nuove=f'''908 {C} 311-1188 {c} | This airplane must be operated in compliance with the operating
945 {C} 311-1211 {c} | limitations as stated in the form of placards, markings, and manuals.
1132 {C} 689-991 {c} | Normal Category
1132 {C} 993-1250 {c} | Utility Category
1207 {C} 216-679 {c} | MANEUVERING SPEED (CAS).
1207 {C} 681-968 {g} | 125 MPH (109 knots)
1207 {C} 1015-1301 {g} | 125 MPH(109knots)
1241 {C} 216-500 {c} | GROSS WEIGHT.
1241 {C} 690-997 {g} | 2550 lbs
1241 {C} 999-1146 {g} | 2200 lbs
1278 {C} 216-599 {c} | FLIGHT LOAD FACTOR
1278 {C} 684-1005 {g} | Flaps up +3.8, -1.52
1278 {C} 1015-1176 {g} | +4.4, -1.76
1314 {C} 684-986 {g} | Flaps down +3.5
1314 {C} 988-1088 {g} | +3.5
1397 {C} 209-460 {c} | CROSSWIND
1397 {C} 1068-1266 {g} | 20 knots at 90
1376 {C} 1266-1286 c=11 fissa | o
1462 {C} 265-1207 {c} | Normal Category: No acrobatic maneuvers including spins approved.
1498 {C} 265-1188 {c} | Utility Category : Baggage compartment and rear seat must not be
1540 {C} 530-670 {c} | occupied.
1681 {C} 270-440 {c} sotto=1 | Maneuver
1681 {C} 460-760 {c} sotto=1 | Max. Entry Speed
1681 {C} 800-971 {c} sotto=1 | Maneuver
1681 {C} 1000-1257 {c} sotto=1 | Max. Entry Speed
1746 {C} 238-440 {c} | Chandelles
1746 {C} 445-770 {g} | 125 mph (109 knots)
1746 {C} 791-890 {c} | Spins
1746 {C} 982-1258 {c} | Slow Deceleration
1783 {C} 238-440 {c} | Lazy Eights
1783 {C} 445-770 {g} | 125 mph (109 knots)
1783 {C} 789-983 {c} | Stalls (except
1819 {C} 238-440 {c} | Steep Turns
1819 {C} 445-770 {g} | 125 mph (109 knots)
1819 {C} 830-1000 {c} | whip stalls)
1819 {C} 1005-1258 {c} | Slow Deceleration
1887 {C} 240-1222 {c} | Spin Recovery: Opposite rudder - forward elevator - neutralize controls.
1923 {C} 239-950 {c} | Intentional spins with flaps extended are prohibited.
1958 {C} 238-1178 {c} | Known icing conditions to be avoided. This airplane is certified for the
1995 {C} 236-1201 {c} | following flight operations as of date of original airworthiness certificate.
2068 {C} 505-876 {c} | DAY - NIGHT - VFR - IFR'''.split('\n')
open(f,'w',encoding='utf-8').write('\n'.join(L+nuove0+nuove)+'\n')
