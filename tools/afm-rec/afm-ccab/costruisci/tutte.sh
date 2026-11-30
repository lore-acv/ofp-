#!/bin/sh
# tutte.sh: rifa' le pagine di I-CCAB che hanno uno script, ognuna col suo (l'ordine conta poco: ogni pagina e' sua)
#   bozze/bozza.sh      pagine dalle bozze di trasporta.py (sezioni I e II, pagine iniziali), con le correzioni
#   gemella/gemella.sh  pagine dalla gemella di I-CCAF per geometria (sezione V, 6-18)
#   gemella/figura.sh   pagine-figura dalla gemella, disegno al tratto (1-2)
#   1-5.py, schema.py, crociera.py, 6-8.py: pagine con un loro script
cd /home/user/ofp-
C=tools/afm-rec/afm-ccab/costruisci; P="/usr/bin/python3 -I"
for n in i ii iii iv v vi 1-3 1-4 1-7 1-8 1-10 1-11 1-12 1-13 1-14 2-1 2-2 2-3 2-4 2-5 2-6 2-7 2-8; do sh $C/bozze/bozza.sh $n; done
for n in 5-1 5-7 5-8 5-9 5-10 5-11; do sh $C/gemella/gemella.sh $n; done
for n in 5-2 5-3 5-4 5-5 5-6; do $P $C/crociera.py $n; T=${TMPDIR:-/tmp}/r.png; for i in 1 2; do node tools/afm-rec/disegna.mjs afm-ccab $n $T && $P tools/afm-rec/allinea.py afm-ccab $n $T; done; done
sh $C/gemella/figura.sh 1-2 1-2 fig-1-1 257,394,959,1601
$P $C/1-5.py
$P $C/schema.py 1-6 && /usr/bin/python3 tools/afm-rec/tratto.py afm-ccab 1-6 fig-1-3 177 588 1314 2036 --retino=80,215,150,0.85,5,7,40
$P $C/schema.py 1-9 && /usr/bin/python3 tools/afm-rec/tratto.py afm-ccab 1-9 fig-1-5 264 564 1401 2011
/usr/bin/python3 -I $C/copertina.py
node $C/retro.mjs
/usr/bin/python3 -I $C/quarta.py
/usr/bin/python3 -I $C/ritocchi.py
