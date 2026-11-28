#!/bin/sh
# figura.sh <pagina> <pagina gemella> <nome figura> <finestra nella gemella x0,y0,x1,y1> [opzioni di tratto.py]:
# una pagina-figura di I-CCAB dalla gemella di I-CCAF: le scritte portate e riagganciate all'inchiostro (gemella.py,
# <pagina>.py qui per le scritte diverse, testo.py, misura, ribasa), il disegno rifatto al tratto sulla scansione di
# I-CCAB nella finestra portata (tratto.py), i filetti rimisurati (rifila.py)
cd /home/user/ofp-
P="/usr/bin/python3 -I"; n=$1; da=$2; fig=$3; w=$4; shift 4; Q=tools/afm-rec/afm-ccab/costruisci/gemella
fin=$($P tools/afm-rec/gemella.py afm-ccaf afm-ccab $n --edizione 2 --da $da --finestra $w | tee /dev/stderr | grep finestra | sed 's/.*-> //')
[ -f $Q/$n.py ] && { $P $Q/$n.py || exit 1; }
$P tools/afm-rec/finestre.py afm-ccab $n
$P tools/afm-rec/testo.py afm-ccab $n tools/afm-rec/afm-ccab/testi/$n.txt 60 2400 2>&1 | grep -v "^  dubbio" || exit 1
$P tools/afm-rec/opzioni.py afm-ccaf afm-ccab $n --da $da
$P tools/afm-rec/misura.py afm-ccab $n >/dev/null; $P tools/afm-rec/ribasa.py afm-ccab $n | grep -v gruppo | tail -1; $P tools/afm-rec/misura.py afm-ccab $n | tail -1
[ -f $Q/$n-dopo.py ] && $P $Q/$n-dopo.py
$P tools/afm-rec/rifila.py afm-ccab $n | grep -v "^    "
T=${TMPDIR:-/tmp}/afm-rec-$n.png; for i in 1 2; do node tools/afm-rec/disegna.mjs afm-ccab $n $T && $P tools/afm-rec/allinea.py afm-ccab $n $T; done; rm -f $T
/usr/bin/python3 tools/afm-rec/tratto.py afm-ccab $n $fig $fin "$@" 2>&1 | tail -1
$P -c "
import json;f='tools/afm-rec/afm-ccab/pagine/$n.json';p=json.load(open(f));p['stato']='ricostruita'
if not any(e[0]=='svgfile' for e in p['el']): p['el'].append(['svgfile','figure/$fig.svg'])
s='{\n'+',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k,v in p.items() if k!='el')+',\n  \"el\": [\n'+',\n'.join('    '+json.dumps(e,ensure_ascii=False) for e in p['el'])+'\n  ]\n}\n';open(f,'w').write(s)"
