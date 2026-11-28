# 1-7: in I-CCAB la pagina ha solo il testo del sistema carburante e la tabella dei dati (figura 1-4); la NOTE e lo
# schema di I-CCAF non ci sono. Righe lette sulla scansione e con Tesseract (posizioni di Tesseract), "AND" maiuscolo
# nelle virgolette come nell'originale
f='/home/user/ofp-/tools/afm-rec/afm-ccab/testi/1-7.txt'; L=open(f,encoding='utf-8').read().rstrip('\n').split('\n')
L=[r for r in L if int(r.split()[0]) < 1200 and 'legenda' not in r and 'tabella' not in r]
L=[r.replace('labeled “LEFT, BOTH, and RIGHT.”','labeled “LEFT, BOTH AND RIGHT.”') for r in L]
T='tabella c=22.6'
L+=f'''1233 329-1372 | Refer to figure 1-4 for fuel quantity data. For fuel system servicing informa-
1267 262-1143 | tion, refer to Lubrication and Servicing Procedures in Section VI.
1411 {T} 640-1020 | FUEL QUANTITY DATA
1551 {T} 290-620 | TANKS
1553 {T} 645-875 | USABLE FUEL
1587 {T} 645-875 | ALL FLIGHT
1624 {T} 645-875 | CONDITIONS
1555 {T} 895-1125 | UNUSABLE
1590 {T} 895-1125 | FUEL
1556 {T} 1150-1380 | TOTAL
1809 {T} 280-620 | 2 STANDARD TANKS:
1879 {T} 280-620 | 26 U.S. gallons,
1914 {T} 280-620 | 98,5 litres each
1809 {T} 645-875 | 46 U.S. gallons
1844 {T} 645-875 | 174 litres
1811 {T} 895-1125 | 6 U.S. gallons
1846 {T} 895-1125 | 23 litres
1811 {T} 1150-1380 | 52 U.S. gallons
1846 {T} 1150-1380 | 197 litres
2094 740-900 | Figure 1-4.'''.split('\n')
open(f,'w',encoding='utf-8').write('\n'.join(L)+'\n')
