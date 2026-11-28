#!/usr/bin/env python3
"""Pagina 1-5 di I-CCAB, figura 1-2 (Instrument panel). Come afm-ccaf/costruisci/1-5.py, ma il cruscotto di
I-CCAB e' un altro (36 richiami invece di 34, legenda diversa): tutto si misura e si legge su questa scansione.

La fotografia del cruscotto resta una fotografia: la scansione pulita (bianco riportato al bianco, i numeri di
richiamo tolti perche' sono testo vero) e ingrandita due volte (Lanczos), in figure/fig-1-2.webp; le linee di
richiamo sono nella foto. Numeri di richiamo (posizioni dal profilo d'inchiostro delle colonne, numeri letti a
vista), titolo, legenda (righe di Tesseract, testo corretto a vista): testo vero, base e larghezze dall'inchiostro
(misura.py, ribasa.py). Cornice e riquadro del titolo: filetti misurati (filetti.py).

    /usr/bin/python3 -I tools/afm-rec/afm-ccab/costruisci/1-5.py
"""
import json, re, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, '/home/user/ofp-/tools/afm-rec/afm-ccaf/costruisci')
from scritte import scrivi, R
ID, N, PDF = 'afm-ccab', '1-5', 13
P = ['/usr/bin/python3', '-I']

# i numeri di richiamo: (base, [(x, numero, larghezza)])
alto = [(352, '1', 10), (421, '2', 10), (492, '3', 9), (566, '4', 9), (647, '5', 9), (726, '6', 10), (805, '7', 12),
        (882, '8', 10), (957, '9', 10), (1028, '10', 20), (1098, '11', 17), (1170, '12', 21), (1246, '13', 20), (1324, '14', 20)]
basso = [(351, '36', 23), (387, '35', 24), (426, '34', 23), (464, '33', 24), (505, '32', 23), (544, '31', 20), (589, '30', 23),
         (632, '29', 23), (678, '28', 24), (720, '27', 25), (958, '22', 24), (1004, '21', 20), (1049, '20', 24), (1102, '19', 21),
         (1156, '18', 21), (1211, '17', 22), (1265, '16', 20), (1321, '15', 20)]
numeri = [(720, alto), (1339, basso), (1398, [(723, '26', 24), (958, '23', 24)]), (1460, [(722, '25', 24), (957, '24', 22)])]
num_el = [['riga', 'richiamo', b, [[x, t, w]], {'c': 25, 'figura': True}] for b, lista in numeri for x, t, w in lista]

# la fotografia: dentro la cornice, fra il riquadro del titolo e la legenda
X0, Y0, X1, Y1 = 292, 672, 1406, 1625
libro = open(f'{R}/data/afm/{ID}/libro.html', encoding='utf-8').read()
m = re.search(r'data-pdf="%d"[^>]*>(?:<i[^>]*></i>)*<img[^>]*data-s2="([^"]+)"' % PDF, libro)
g = np.array(Image.open(f'{R}/{m.group(1)}').convert('L')).astype(float)[Y0:Y1, X0:X1]
for e in num_el:
    x, t, w = e[3][0]; b = e[2]
    g[max(0, b - 28 - Y0):b + 2 - Y0, max(0, x - 2 - X0):x + w + 2 - X0] = 255
g = np.clip((g - 12) / (232 - 12) * 255, 0, 255)
foto = Image.fromarray(g.astype(np.uint8)).resize(((X1 - X0) * 2, (Y1 - Y0) * 2), Image.LANCZOS)
foto = foto.filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=2))
foto.save(f'{R}/tools/afm-rec/{ID}/figure/fig-1-2.webp', quality=82, method=6)
open(f'{R}/tools/afm-rec/{ID}/figure/fig-1-2.svg', 'w').write(
    f'<g class="fig-1-2"><image x="{X0}" y="{Y0}" width="{X1 - X0}" height="{Y1 - Y0}" preserveAspectRatio="none" href="figure/fig-1-2.webp"/></g>\n')

# il testo: intestazione (dalla bozza), titolo, legenda in tre colonne, didascalia
testa = [r for r in open(f'{R}/tools/afm-rec/{ID}/costruisci/bozze/{N}.txt', encoding='utf-8').read().split('\n')
         if r and not r.startswith('#') and int(r.split()[0]) < 540]
testa = [r.replace('Edition: 3', 'Edition: 2') for r in testa]
L = 'legenda c=14.5'
leg = '''1649 {L} 325-660 | 1. Flight Instrument Group
1673 {L} 325-660 | 2. Suction Gage (Opt.)
1695 {L} 325-660 | 3. Compass Correction Card
1717 {L} 325-660 | 4. Marker Beacon Indicator
1742 {L} 355-660 | Lights and Switches (Opt.)
1763 {L} 325-660 | 5. Manifold Pressure/Fuel flow
1786 {L} 355-660 | Indicator
1808 {L} 325-660 | 6. Tachometer
1831 {L} 325-660 | 7. Magnetic Compass
1854 {L} 325-660 | 8. Rear View Mirror
1876 {L} 325-660 | 9. Radio Selector Switches
1899 {L} 355-660 | (Opt.)
1921 {L} 314-660 | 10. Transponder (Opt.)
1944 {L} 314-660 | 11. Radios (Opt.)
1966 {L} 314-660 | 12. Ammeter and Fuel Gages
1649 {L} 668-1010 | 13. Oil Pressure and Oil
1673 {L} 710-1010 | Temperature Gages
1696 {L} 668-1010 | 14. Cylinder Head Temperature
1720 {L} 710-1010 | Gage (Opt.)
1741 {L} 668-1010 | 15. Optional Instrument and
1764 {L} 710-1010 | Radio Space
1786 {L} 668-1010 | 16. Map Compartment
1809 {L} 668-1010 | 17. Cigar Lighter
1831 {L} 668-1010 | 18. Wing Flap Switch
1853 {L} 668-1010 | 19. Cabin Air Control Knob
1876 {L} 668-1010 | 20. Mixture Control Knob
1898 {L} 668-1016 | 21. Alternate Static Source Valve
1921 {L} 710-1010 | Control Knob (Opt.)
1943 {L} 668-1010 | 22. Propeller Control Knob
1965 {L} 668-1010 | 23. Throttle
1652 {L} 1028-1400 | 24. Microphone (Opt.)
1674 {L} 1028-1400 | 25. Fuel Selector Valve Handle
1697 {L} 1028-1400 | 26. Elevator Trim Control Wheel
1720 {L} 1028-1400 | 27. Electrical Switches
1742 {L} 1028-1400 | 28. Circuit Breakers
1765 {L} 1028-1400 | 29. Parking Brake Handle
1788 {L} 1028-1400 | 30. Auxiliary Fuel Pump Switch
1810 {L} 1028-1400 | 31. Ignition/Starter Switch
1833 {L} 1028-1400 | 32. Instrument and Radio Dial
1856 {L} 1072-1400 | Light Rheostats
1878 {L} 1028-1400 | 33. Master Switch
1901 {L} 1028-1400 | 34. Primer
1923 {L} 1028-1400 | 35. Fuel Shut-off Valve
1946 {L} 1072-1400 | Control Knob
1968 {L} 1028-1400 | 36. Phone Jack
652 titolo 410-1300 c=38 | INSTRUMENT PANEL
2088 760-940 | Figure 1-2.'''.replace('{L}', L).split('\n')
open(f'{R}/tools/afm-rec/{ID}/testi/{N}.txt', 'w', encoding='utf-8').write('\n'.join(testa + leg) + '\n')
p = {'pdf': PDF, 'n': N, 'w': 1600, 'h': 2473, 'rot': 0, 'stato': 'ricostruita', 'figure': [], 'el': []}
scrivi(N, p, ID)
subprocess.run(P + [f'{R}/tools/afm-rec/testo.py', ID, N, f'{R}/tools/afm-rec/{ID}/testi/{N}.txt', '60', '2400'], cwd=R, check=True, stdout=subprocess.DEVNULL)
p = json.load(open(f'{R}/tools/afm-rec/{ID}/pagine/{N}.json'))
cornice = [['linea', 285, 573.5, 1418, 573.5, 12.0], ['linea', 279, 2006.0, 1413, 2006.0, 10.0],
           ['linea', 287.5, 568, 280.5, 2011, 4.5], ['linea', 1414.0, 568, 1409.5, 2011, 4.5],
           ['linea', 398, 601.0, 1313, 600.5, 2.5], ['linea', 397, 664.0, 1312, 664.0, 2.0],
           ['linea', 399.5, 599, 399.0, 666, 3.5], ['linea', 1310.0, 598, 1310.0, 665, 4.0]]
p['el'] = [e for e in p['el'] if e[0] == 'riga'] + cornice + [['svgfile', 'figure/fig-1-2.svg']] + num_el
p['figure'] = [{"figura": "Figura 1-2 (Instrument panel)", "metodo": "fotografia: la scansione di I-CCAB pulita (bianco della carta riportato al bianco, numeri di richiamo tolti perche' sono testo vero) e ingrandita due volte (Lanczos, lieve maschera di contrasto), figure/fig-1-2.webp; le linee di richiamo restano nella foto. Numeri di richiamo, titolo e legenda: testo vero (numeri: posizioni dal profilo d'inchiostro; legenda letta a vista e con Tesseract). Cornice e riquadro del titolo: filetti misurati (filetti.py) (costruisci/1-5.py)."}]
scrivi(N, p, ID)
for c in (['misura.py', ID, N], ['ribasa.py', ID, N], ['misura.py', ID, N]):
    subprocess.run(P + [f'{R}/tools/afm-rec/' + c[0], *c[1:]], cwd=R, check=True, stdout=subprocess.DEVNULL)
# due righe della legenda attraversate da una linea di richiamo: larghezze misurate a mano (colonne con almeno due
# pixel d'inchiostro nella fascia delle lettere)
p = json.load(open(f'{R}/tools/afm-rec/{ID}/pagine/{N}.json'))
for e in p['el']:
    if e[0] == 'riga' and [w[1] for w in e[3]] == ['Radio', 'Space']: e[3] = [[716, 'Radio', 55], [781, 'Space', 53]]; e[4]['fissa'] = True
    if e[0] == 'riga' and [w[1] for w in e[3]] == ['17.', 'Cigar', 'Lighter']: e[3][1:] = [[716, 'Cigar', 54], [780, 'Lighter', 72]]; e[4]['fissa'] = True
scrivi(N, p, ID)
print(len(num_el), 'numeri,', len(leg) - 2, 'righe di legenda;', foto.size)
