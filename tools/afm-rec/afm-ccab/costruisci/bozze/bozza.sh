#!/bin/sh
# bozza.sh <pagina> [<pagina gemella in I-CCAF>]: una pagina di I-CCAB dalla sua bozza (trasporta.py: righe di
# I-CCAF ritrovate con Tesseract sulla scansione di I-CCAB, grafica rimisurata), salvata qui come <pagina>.txt/.json
#   bozza -> <pagina>.py (le righe lette a vista: testo diverso in I-CCAB, numeri, righe non ritrovate)
#   -> testo.py -> opzioni.py (apici dalla gemella) -> misura/ribasa/misura -> rifila.py -> disegna + allinea
cd /home/user/ofp-
P="/usr/bin/python3 -I"; n=$1; DA=--da\ ${2:-$1}; Q=tools/afm-rec/afm-ccab/costruisci/bozze; T=${TMPDIR:-/tmp}/afm-rec-$n.png
grep -v '^#' $Q/$n.txt | sed 's/Edition: 3/Edition: 2/' > tools/afm-rec/afm-ccab/testi/$n.txt
cp $Q/$n.json tools/afm-rec/afm-ccab/pagine/$n.json
[ -f $Q/$n.py ] && { $P $Q/$n.py || exit 1; }
$P tools/afm-rec/testo.py afm-ccab $n tools/afm-rec/afm-ccab/testi/$n.txt 60 2400 2>&1 | grep -v "^  dubbio" || exit 1
$P tools/afm-rec/opzioni.py afm-ccaf afm-ccab $n $DA
$P tools/afm-rec/misura.py afm-ccab $n >/dev/null; $P tools/afm-rec/ribasa.py afm-ccab $n | grep -v gruppo | tail -1; $P tools/afm-rec/misura.py afm-ccab $n | tail -1
[ -f $Q/$n-dopo.py ] && $P $Q/$n-dopo.py
$P tools/afm-rec/puntini_rifai.py afm-ccab $n
$P -c "
import json;f='tools/afm-rec/afm-ccab/pagine/$n.json';p=json.load(open(f));p['stato']='ricostruita'
s='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k,v in p.items() if k!='el')+',\n  \"el\": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in p['el'])+'\n  ]\n}\n';open(f,'w').write(s)"
$P tools/afm-rec/rifila.py afm-ccab $n | grep -v "^    "
for i in 1 2; do node tools/afm-rec/disegna.mjs afm-ccab $n $T && $P tools/afm-rec/allinea.py afm-ccab $n $T; done
rm -f $T
