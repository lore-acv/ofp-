# 1-2: la 1-2 di I-CCAF e' fatta a mano (senza testi/) e la retta della pagina portata sbaglia: le scritte di I-CCAB
# si scrivono qui, con le posizioni lette da Tesseract sulla scansione di I-CCAB; apertura 11,15 m (I-CCAF 10,92 m)
G='grafico c=12.9 fissa'
open('/home/user/ofp-/tools/afm-rec/afm-ccab/testi/1-2.txt','w',encoding='utf-8').write(f'''403 libro 600-880 | Flight Manual
436 libro 600-880 | Reims Rocket
470 libro 170-330 | Page: 1-2
472 libro 995-1225 | Reims Aviation
505 libro 170-330 | Edition: 2
509 libro 1010-1300 | Reims, Marne France
670 {G} 1092-1110 | *
676 {G} 1110-1220 | 2,68 m MAX.
886 {G} 752-780 | 5°
907 {G} 685-752 | 8,17 m
970 {G} 712-782 | 3,45 m
968 {G} 930-1175 | * Maximum height of airplane
989 {G} 948-1175 | with nose gear depressed, all
1010 {G} 948-1175 | tires and nose strut properly
1031 {G} 948-1170 | inflated, and optional flash-
1052 {G} 948-1112 | ing beacon installed.
1239 titolo c=36.3 fissa 277-600 | PRINCIPAL
1325 titolo c=36.3 fissa 277-660 | DIMENSIONS
1692 {G} 706-785 | 11,15 m
1898 {G} 534-662 | 1,93 m MAX.
1980 {G} 710-790 | 2,53 m
2097 testo 655-805 | Figure 1-1.
''')
