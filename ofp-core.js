/* ============================================================================
   OFP C172 FR — NUCLEO CONDIVISO
   ============================================================================
   Questo file e' caricato SIA dalla pagina di import (import.html) SIA dal
   foglio di volo (index.html). Contiene tutto e solo cio' che serve a entrambe:
   la lettura del NavLog di ForeFlight, quella del briefing meteo, il METAR e
   quattro funzioni di comodo.

   Non contiene nulla che dipenda dal modulo del wizard: niente riferimenti a
   campi specifici, niente calcoli POH. Cosi' le due pagine condividono un'unica
   implementazione dei parser invece di tenerne due copie che col tempo
   divergerebbero.

   Sotto Google Apps Script non puo' essere servito come file .js: Codice.gs lo
   inserisce nella pagina al posto del suo tag script src. Vedi README.
   ========================================================================== */

/* ============================ helpers ============================ */
function $(id){ return document.getElementById(id); }
function num(id){ const v=parseFloat($(id).value); return isNaN(v)?0:v; }
function txt(id){ const el=$(id); return el ? (el.value||"") : ""; }
function fmt(n){ if(!isFinite(n)) return "0"; const r=Math.round(n*100)/100; return Number.isInteger(r)? String(r) : r.toFixed(2); }
function pad(s,len){ s=String(s); return s+" ".repeat(Math.max(0,len-s.length)); }
function padL(s,len){ s=String(s); return " ".repeat(Math.max(0,len-s.length))+s; }
function esc(s){ return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;"); }
function hhmmToMin(s){ s=String(s||'0000').replace(/\D/g,'').padStart(4,'0'); const hh=parseInt(s.slice(0,2))||0, mm=parseInt(s.slice(2,4))||0; return hh*60+mm; }
function minToHHMM(min){ min=((min%1440)+1440)%1440; const hh=Math.floor(min/60), mm=min%60; return String(hh).padStart(2,'0')+String(mm).padStart(2,'0'); }

/* ===================== IMPORT NAVLOG FOREFLIGHT =====================
   Un NavLog e' una TABELLA, e le tabelle in PDF non si leggono a righe di testo:
   pdf.js restituisce i frammenti in ordine sparso e unendoli con spazi le colonne
   si mescolano. Qui si usano invece le COORDINATE di ogni frammento: si
   raggruppano per ordinata (le righe), si legge la riga di intestazione per capire
   dove cade ogni colonna, e si assegna ogni valore alla colonna piu' vicina.

   Cosi' il parser non dipende da un ordine di colonne fisso: si adatta a quelle
   che il NavLog dichiara davvero nella sua intestazione.

   Sinonimi riconosciuti nell'intestazione: ForeFlight cambia le diciture fra
   versioni e fra impostazioni di unita', quindi ogni colonna ha piu' nomi possibili. */
const NAVLOG_COLS = [
  {key:'wpt',     names:['WPT','WAYPOINT','IDENT','FIX','NAME','POINT','ROUTE']},
  {key:'airway',  names:['AIRWAY','AWY','VIA']},
  {key:'alt',     names:['ALT','ALTITUDE','FL']},
  {key:'mc',      names:['MC','MAGCRS','COURSE','CRS','TC']},
  {key:'mh',      names:['MH','HDG','HEADING','MAGHDG','TH']},
  {key:'wind',    names:['WIND','WND']},
  {key:'oat',     names:['OAT','TEMP']},
  {key:'tas',     names:['TAS','CAS','IAS']},
  {key:'gs',      names:['GS','GNDSPD','GROUNDSPEED']},
  {key:'legDist', names:['LEG','DIST','DISTANCE','NM','LEGDIST']},
  {key:'remDist', names:['REMDIST','REMAINING','REM']},
  {key:'ete',     names:['ETE','TIME','LEGTIME']},
  {key:'eta',     names:['ETA','ATA']},
  {key:'legFuel', names:['FUEL','BURN','LEGFUEL','USED']},
  {key:'remFuel', names:['REMFUEL','FUELREM','ONBOARD']}
];
function navlogNormHead(t){ return String(t||'').toUpperCase().replace(/[^A-Z]/g,''); }
function navlogColFor(headText){
  const h=navlogNormHead(headText);
  if(!h) return null;
  // match esatto prima, poi per prefisso: "DIST(NM)" -> DIST
  for(const c of NAVLOG_COLS) if(c.names.indexOf(h)>=0) return c.key;
  for(const c of NAVLOG_COLS) for(const n of c.names) if(h.startsWith(n)&&n.length>=3) return c.key;
  return null;
}

/* Raggruppa i frammenti di una pagina in righe, per ordinata. */
function navlogLines(items){
  const frags=items.map(it=>({
    x: it.transform[4], y: it.transform[5],
    w: it.width||0, s: (it.str||'').trim()
  })).filter(f=>f.s.length);
  frags.sort((a,b)=> (b.y-a.y) || (a.x-b.x));
  const lines=[]; let cur=null;
  frags.forEach(f=>{
    if(!cur || Math.abs(cur.y-f.y)>2.6){ cur={y:f.y, items:[f]}; lines.push(cur); }
    else cur.items.push(f);
  });
  lines.forEach(l=>l.items.sort((a,b)=>a.x-b.x));
  return lines;
}

/* Trova la riga di intestazione: quella con il maggior numero di colonne note. */
function navlogHeader(lines){
  let best=null, bestN=0;
  lines.forEach((l,idx)=>{
    const cols=l.items.map(it=>({key:navlogColFor(it.s), x:it.x+(it.w||0)/2, raw:it.s}))
                      .filter(c=>c.key);
    const uniq=new Set(cols.map(c=>c.key));
    if(uniq.size>bestN){ bestN=uniq.size; best={idx, cols, line:l}; }
  });
  return bestN>=3 ? best : null;
}

/* Legge un NavLog da un documento pdf.js gia' aperto.

   Due strategie, provate in quest'ordine:
   1. SEMANTICA — ogni valore porta la sua unita' ("3 nm", "2,1 l", "2m49s"), quindi
      si riconosce da se'. E' il formato del NavLog vero di ForeFlight, dove LEG e
      TOTALS raggruppano tre valori ciascuna sotto un'unica intestazione.
   2. A COLONNE — per gli export in cui i valori sono nudi e l'intestazione nomina
      ogni colonna: si ricostruiscono le colonne dalle coordinate.

   In entrambi i casi le righe si ricostruiscono dalle ordinate dei frammenti,
   perche' unendo il testo con spazi le colonne si mescolerebbero. */
async function parseNavlogPdf(pdf){
  const out={legs:[], totals:null, raw:'', cols:[], mode:null, fuelUnit:null};
  const allText=[];
  const pageLines=[];
  for(let p=1;p<=pdf.numPages;p++){
    const page=await pdf.getPage(p);
    const content=await page.getTextContent();
    allText.push(content.items.map(i=>i.str).join(' '));
    pageLines.push({items:content.items, lines:navlogLines(content.items)});
  }
  out.raw=allText.join('\n');

  // ---- 1. semantica ----
  // Un NavLog lungo continua sul foglio successivo senza ripetere
  // l'intestazione, e un nome puo' restare a cavallo del cambio pagina: le
  // righe di tutti i fogli si leggono quindi come un'unica sequenza.
  {
    const rows=[];
    let pending=[], depSeen=false;
    pageLines.forEach(pg=>pg.lines.forEach(l=>{
      const orig=l.items.map(i=>i.s).join(' ');
      // Le etichette di intestazione cadono sulla stessa ordinata del primo
      // waypoint e gli si incollerebbero al nome ("LILN HDG LEG TOTALS"): si
      // tolgono come parole isolate, invece di scartare l'intera riga.
      const text=orig.replace(/\b(WAYPOINT|HDG|LEG|TOTALS?|ForeFlight Mobile - NavLog)\b/gi,' ')
               .replace(/\s+/g,' ').trim();
      if(!text) return;
      if(/^\d{4}-\d{2}-\d{2}/.test(text)) return;              // piede con data di export
      const r=navParseLine(text);
      if(!r) return;
      if(r.textOnly){
        // un'intestazione ripetuta su un foglio successivo ("LILN (DEP)") non e'
        // un waypoint: la partenza e' gia' stata letta
        if(depSeen && /\b(HDG|LEG|TOTALS?)\b/i.test(orig)) return;
        // ForeFlight manda a capo i nomi lunghi e allinea i numeri alla PRIMA
        // riga del nome: "MALNATE (LNN1)" sta con i suoi valori e "(LILN)" finisce
        // sulla riga sotto. Quella coda appartiene quindi alla tratta PRECEDENTE,
        // non alla successiva — attribuirla alla successiva sposterebbe di un
        // punto tutti i nomi della rotta.
        const cont = /^\(/.test(r.textOnly);
        const prev = rows.length ? rows[rows.length-1] : null;
        if(cont && prev) prev.name=[prev.name, r.textOnly].filter(Boolean).join(' ').trim();
        else if(!depSeen && !rows.length){ rows.push({name:r.textOnly}); depSeen=true; }
        else pending.push(r.textOnly);
        return;
      }
      r.name=[...pending, r.name].filter(Boolean).join(' ').trim();
      pending=[];
      rows.push(r);
    }));
    if(rows.filter(r=>r.hdg!=null).length>=2){
      out.mode='semantic';
      out.legs=rows;
      const last=rows[rows.length-1];
      if(last && (last.totDist!=null || last.totTime!=null)){
        // ForeFlight non stampa una riga TOTALS: i totali sono i progressivi
        // dell'ultima riga. Usarli e' anche piu' esatto che sommare le tratte,
        // che sono arrotondate singolarmente.
        out.totals={dist:last.totDist, fuel:last.totFuel, time:last.totTime};
      }
      out.fuelUnit=(rows.find(r=>r.fuelUnit)||{}).fuelUnit||null;
      return out;
    }
  }

  // ---- 2. a colonne ----
  // Le colonne si prendono dalla prima intestazione trovata e valgono anche
  // per i fogli successivi, che possono non ripeterla.
  let centers=null;
  const legs=[];
  for(const pg of pageLines){
    const head=navlogHeader(pg.lines);
    if(head && !centers){ centers=head.cols; out.cols=head.cols.map(c=>c.key); }
    if(!centers) continue;
    for(let i=(head ? head.idx+1 : 0);i<pg.lines.length;i++){
      const row={};
      pg.lines[i].items.forEach(it=>{
        const cx=it.x+(it.w||0)/2;
        let bestKey=null, bestD=Infinity;
        centers.forEach(c=>{ const d=Math.abs(c.x-cx); if(d<bestD){ bestD=d; bestKey=c.key; } });
        if(bestKey==null) return;
        row[bestKey]=(row[bestKey]? row[bestKey]+' ' : '')+it.s;
      });
      const first=(row.wpt||'').trim();
      if(/^tot/i.test(first)){ out.totalsRow=row; continue; }
      const hasNum=Object.keys(row).some(k=>k!=='wpt' && /\d/.test(row[k]||''));
      if(first && hasNum) legs.push(row);
      else if(first && !legs.length) legs.push({wpt:first});
    }
  }
  if(legs.length){ out.mode='columns'; out.legs=legs; }
  return out;
}

/* ---- estrazione dei numeri dai campi testuali di una riga ---- */
function navNum(v){
  const m=/-?\d+(?:[.,]\d+)?/.exec(String(v||'').replace(/\s/g,''));
  return m? parseFloat(m[0].replace(',','.')) : null;
}
/* Tempi. ForeFlight scrive "2m49s" per le tratte corte e "0h12m" appena si supera
   l'ora di riferimento, quindi servono entrambi; restano supportati i formati
   classici "1:23" e i minuti secchi. */
function navMinutes(v){
  const t=String(v||'').trim();
  let m=/(\d+)\s*h\s*(\d+)\s*m/i.exec(t);                 // 0h12m
  if(m) return parseInt(m[1],10)*60+parseInt(m[2],10);
  m=/(\d+)\s*m\s*(\d+)\s*s/i.exec(t);                     // 2m49s
  if(m) return Math.round(parseInt(m[1],10)+parseInt(m[2],10)/60);
  m=/(\d{1,3})\s*[:+]\s*(\d{2})/.exec(t);                  // 1:23
  if(m) return parseInt(m[1],10)*60+parseInt(m[2],10);
  m=/^(\d+)\s*m$/i.exec(t);                                 // 47m
  if(m) return parseInt(m[1],10);
  m=/^(\d{1,4})$/.exec(t.replace(/\s/g,''));
  if(m) return parseInt(m[1],10);
  return null;
}

/* ---- lettura "semantica" di una riga di NavLog ----
   Nel NavLog reale di ForeFlight l'intestazione ha due soli gruppi numerici, LEG e
   TOTALS, e ognuno contiene TRE valori (distanza, carburante, tempo). Assegnare i
   valori alla colonna piu' vicina li accorperebbe tutti insieme.

   I valori pero' portano con se' la propria unita' — "3 nm", "2,1 l", "2m49s" —
   quindi si riconoscono per quello che sono, non per dove stanno. Il primo valore
   di ogni tipo e' della tratta, il secondo e' il progressivo. E' anche piu' robusto
   di qualunque ipotesi sulle coordinate. */
const NAV_RE = {
  hdg  : /(\d{1,3})\s*°\s*M?/i,
  dist : /(\d+(?:[.,]\d+)?)\s*(?:nm|nmi|mn)\b/gi,
  fuel : /(\d+(?:[.,]\d+)?)\s*(l|lt|ltr|litri|gal|usg|us gal|kg|lbs?)\b/gi,
  time : /(\d+\s*h\s*\d+\s*m|\d+\s*m\s*\d+\s*s|\d{1,3}:\d{2}|\d+\s*m(?![a-z]))/gi
};
const NAV_FUEL_TO_L = {l:1, lt:1, ltr:1, litri:1, gal:3.785, usg:3.785, 'us gal':3.785};

function navParseLine(text){
  const t=String(text||'').replace(/\s+/g,' ').trim();
  if(!t) return null;
  const h=NAV_RE.hdg.exec(t);
  if(!h) return {textOnly:t};
  const name=t.slice(0,h.index).trim();
  const rest=t.slice(h.index+h[0].length);
  const grab=(re)=>{ re.lastIndex=0; const out=[]; let m; while((m=re.exec(rest))!==null) out.push(m); return out; };
  const dists=grab(NAV_RE.dist), fuels=grab(NAV_RE.fuel), times=grab(NAV_RE.time);
  const n=(m)=>m?parseFloat(m[1].replace(',','.')):null;
  const fu=fuels.length?String(fuels[0][2]||'').toLowerCase():null;
  return {
    name, hdg:parseInt(h[1],10),
    legDist:n(dists[0]),  totDist:n(dists[1]),
    legFuel:n(fuels[0]),  totFuel:n(fuels[1]),
    legTime:times[0]?navMinutes(times[0][0]):null,
    totTime:times[1]?navMinutes(times[1][0]):null,
    fuelUnit:fu
  };
}
function navIsIcao(v){ return /^[A-Z]{3,4}$/.test(String(v||'').trim().toUpperCase()); }

/* Durata leggibile: minToHHMM() darebbe "0030" per mezz'ora, che su una tabella
   di tratte si legge male. */
function navDur(min){
  if(min==null) return '—';
  const h=Math.floor(min/60), m=Math.round(min%60);
  return h ? h+'h'+String(m).padStart(2,'0') : m+"'";
}

/* Riduce il NavLog grezzo a quello che serve all'OFP. */
function navCleanName(raw){
  // "MALNATE (LNN1) (LILN)" -> nome leggibile; "LILN (DEP)" -> LILN
  let t=String(raw||'').replace(/\s+/g,' ').trim();
  t=t.replace(/\((?:DEP|ARR|DEST|DESTINATION|ALTN?)\)/ig,'').trim();
  return t;
}
function navShortName(raw){
  const t=navCleanName(raw);
  const head=t.split('(')[0].trim();       // il nome, senza il riferimento fra parentesi
  return (head||t).toUpperCase();
}
function navlogSummary(nav){
  const isSem = nav.mode==='semantic';
  const legs=(nav.legs||[]).map(r=>isSem ? {
      wpt: navShortName(r.name), full: navCleanName(r.name),
      mh: r.hdg!=null?r.hdg:null,
      dist: r.legDist!=null?r.legDist:null,
      ete: r.legTime!=null?r.legTime:null,
      fuel: r.legFuel!=null?r.legFuel:null,
      alt:null, gs:null
    } : {
      wpt: navShortName((r.wpt||'').split(/\s+/)[0]), full:navCleanName(r.wpt),
      mh: navNum(r.mh!=null?r.mh:r.mc),
      dist: navNum(r.legDist), ete: navMinutes(r.ete), fuel: navNum(r.legFuel),
      alt: navNum(r.alt), gs: navNum(r.gs)
    }).filter(l=>l.wpt);

  const sum=(k)=>legs.reduce((a,l)=>a+(l[k]||0),0);
  let totals;
  if(nav.totals){
    totals={dist:nav.totals.dist, ete:nav.totals.time, fuel:nav.totals.fuel, fromTotals:true};
  }else{
    const t=nav.totalsRow||{};
    totals={
      dist: navNum(t.legDist) || Math.round(sum('dist')*10)/10,
      ete:  navMinutes(t.ete) || sum('ete') || null,
      fuel: navNum(t.legFuel) || Math.round(sum('fuel')*10)/10,
      fromTotals: !!nav.totalsRow
    };
  }
  const idents=legs.map(l=>l.wpt);
  const dep = navIsIcao(idents[0]) ? idents[0] : null;
  const arr = navIsIcao(idents[idents.length-1]) ? idents[idents.length-1] : null;
  const mid = idents.slice(dep?1:0, arr?idents.length-1:idents.length);
  const gsVals=legs.map(l=>l.gs).filter(v=>v>0);
  const alts=legs.map(l=>l.alt).filter(v=>v>0);

  // il carburante del NavLog e' nelle unita' di ForeFlight: si porta in litri solo
  // per poterlo confrontare con il piano dell'OFP, che e' in litri
  const k=NAV_FUEL_TO_L[nav.fuelUnit]||null;
  const fuelLitres = (k && totals.fuel!=null) ? Math.round(totals.fuel*k*10)/10 : null;

  return {
    legs, totals, dep, arr,
    route: mid.join(' '),
    avgGs: gsVals.length ? Math.round(gsVals.reduce((a,b)=>a+b,0)/gsVals.length) : null,
    cruiseAlt: alts.length ? Math.max.apply(null,alts) : null,
    fuelUnit: nav.fuelUnit, fuelLitres,
    roundTrip: !!(dep && arr && dep===arr)
  };
}

/* Estrae temperatura, QNH e vento da un METAR. */
function parseMetar(metar){
  const m=String(metar||'').toUpperCase();
  const out={};
  let x=/\b(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT\b/.exec(m);
  if(x){
    out.windDir = x[1]==='VRB' ? null : parseInt(x[1],10);
    out.windKt  = parseInt(x[2],10);
    if(x[3]) out.gustKt=parseInt(x[3],10);
    out.windVrb = x[1]==='VRB';
  }
  x=/\bQ(\d{4})\b/.exec(m);
  if(x) out.qnh=parseInt(x[1],10);
  else { x=/\bA(\d{4})\b/.exec(m); if(x) out.qnh=Math.round(parseInt(x[1],10)/100*33.8639); }
  x=/(?:^|\s)(M?\d{2})\/(M?\d{2})(?:\s|=|$)/.exec(m);
  if(x) out.oat = parseInt(x[1].replace('M','-'),10);
  return out;
}

/* Estrae data, ora di emissione e validità dal PDF del Weather Briefing.

   Formati riconosciuti, in ordine di priorità:
   0. SKYBRIEF (formato del bollettino allegato): l'intestazione della prima pagina
      è "SKYBRIEF 08/09/2026  13:11 UTC  (15:11 LT) ETA  13:11Z". Qui l'orario NON è
      preceduto da nessuna delle diciture classiche ("Printed at", "Issued"...):
      l'ancora è la parola SKYBRIEF stessa, e conta l'ora marcata UTC — mai quella
      fra parentesi, che è ora locale. Va gestito per primo, altrimenti le regole
      generiche più sotto rischiano di agganciare la prima data qualsiasi del PDF.
   1. Skybriefing/PIB: "Printed at (UTC) 2026SEP08 1311"
   2. AELO/MeteoSwiss: "Issued 25. Jul. 2026 13:51" o "24 Jul 2026 07:15"
   3. generico con ancora: "Calculated on 24/07/2026 07:53"
   4. Skybriefing a colonne (l'ancora e il suo valore finiscono separati da pdf.js)
   5. fallback Skybrief-like: una data gg/mm/aaaa seguita da hh:mm UTC nelle prime
      righe del documento, anche senza la parola SKYBRIEF.

   Restituisce { date:"GG.MM.AAAA", time:"HH:MM", valid:"..."|null } o null.
   `valid` è il periodo di validità quando il documento lo dichiara. */
function extractValidity(text){
  text = text||'';
  // Un intervallo di date va preso SOLO se è dichiarato come validità del briefing:
  // in un PDF meteo ce ne sono molti altri (periodi di AIRMET, SIGMET, TAF...) e
  // stampare quello sbagliato sull'OFP è peggio che lasciare il campo vuoto.
  let m = /\b(?:valid(?:ity|o|ità)?|period|periodo)\b[^0-9]{0,25}(\d{1,2}\s+[A-Za-z]{3}\s+\d{2}:?\d{2}\s*Z?)\s*(?:→|->|-|to)\s*(\d{1,2}\s+[A-Za-z]{3}\s+\d{2}:?\d{2}\s*Z?)/i.exec(text);
  if(m) return `${m[1].trim()} → ${m[2].trim()}`;
  m = /\bvalid(?:ity)?\s*[:\s]\s*(\d{4}\/\d{4})\b/i.exec(text);
  if(m) return m[1];
  m = /\bPeriod\s*\(UTC\)\s*:?[^0-9]{0,20}(\d{4}[A-Z]{3}\d{2}\s+\d{4})[^0-9]{0,20}(\d{4}[A-Z]{3}\d{2}\s+\d{4})/i.exec(text);
  if(m) return `${m[1]} → ${m[2]}`;
  return null;
}
function extractPrintedAt(text){
  text = text||'';
  const months={JAN:'01',FEB:'02',MAR:'03',APR:'04',MAY:'05',JUN:'06',JUL:'07',AUG:'08',SEP:'09',OCT:'10',NOV:'11',DEC:'12'};
  const anchor = '(?:printed at\\s*\\(?utc\\)?|calculated on|issued(?:\\s+(?:on|at))?|valid(?:\\s+(?:at|from))?)';
  const valid = extractValidity(text);
  const withValid = (o)=> o ? Object.assign(o,{valid}) : null;

  // 0) SKYBRIEF gg/mm/aaaa hh:mm UTC   — il formato del briefing allegato.
  //    L'ora locale fra parentesi viene deliberatamente ignorata: sull'OFP va l'UTC.
  let m = /\bSKYBRIEF\b[^0-9]{0,20}([0-9]{1,2})[\/.\-]([0-9]{1,2})[\/.\-]([0-9]{4})\s+([0-9]{1,2})[:.]([0-9]{2})\s*(?:UTC|Z)/i.exec(text);
  if(m) return withValid({ date:`${m[1].padStart(2,'0')}.${m[2].padStart(2,'0')}.${m[3]}`, time:`${m[4].padStart(2,'0')}:${m[5]}` });

  // 1) YYYYMonDD HHMM  (es. "2026SEP08 1311")
  m = new RegExp(anchor+'[:\\s]*([0-9]{4})([A-Z]{3})([0-9]{2})\\s+([0-9]{2}):?([0-9]{2})','i').exec(text);
  if(m){ const mon=months[m[2].toUpperCase()]; if(mon) return withValid({ date:`${m[3]}.${mon}.${m[1]}`, time:`${m[4]}:${m[5]}` }); }

  // 2) DD. Mon. YYYY HH:MM  (es. "25. Jul. 2026 13:51" o "24 Jul 2026 07:15")
  m = new RegExp(anchor+'[:\\s]*([0-9]{1,2})\\.?\\s*([A-Za-z]{3})\\.?\\s*([0-9]{4})\\s+([0-9]{2}):([0-9]{2})','i').exec(text);
  if(m){ const mon=months[m[2].toUpperCase()]; if(mon) return withValid({ date:`${m[1].padStart(2,'0')}.${mon}.${m[3]}`, time:`${m[4]}:${m[5]}` }); }

  // 3) DD/MM/YYYY o DD.MM.YYYY o DD-MM-YYYY, poi HH:MM  (es. "24/07/2026 07:53")
  m = new RegExp(anchor+'[:\\s]*([0-9]{2})[\\/.\\-]([0-9]{2})[\\/.\\-]([0-9]{4})\\s+([0-9]{2}):?([0-9]{2})','i').exec(text);
  if(m) return withValid({ date:`${m[1]}.${m[2]}.${m[3]}`, time:`${m[4]}:${m[5]}` });

  // 4) LAYOUT A COLONNE (Skybriefing reale): pdf.js emette le etichette tutte insieme
  //    ("Period (UTC): Printed at (UTC): Datasource:") e poi i valori a blocco
  //    ("to: 2026JUL24 1334  2026JUL24 2359  2026JUL24 1334  MeteoSwiss"), quindi
  //    l'ancora NON è seguita dal suo valore. In questo caso raccogliamo tutte le
  //    date-ora in formato "YYYYMonDD HHMM" presenti nell'intestazione: la riga
  //    "Printed at" ripete l'ora di inizio del Period, quindi l'orario di stampa
  //    coincide con la PRIMA data-ora dell'header. Prendiamo quella.
  if(/printed at/i.test(text)){
    const head = text.slice(0, 1200); // solo l'intestazione, non tutto il documento
    const re = /\b([0-9]{4})([A-Z]{3})([0-9]{2})\s+([0-9]{2})([0-9]{2})\b/gi;
    const found=[]; let mm;
    while((mm=re.exec(head))!==null){
      const mon=months[mm[2].toUpperCase()];
      if(mon) found.push({ date:`${mm[3]}.${mon}.${mm[1]}`, time:`${mm[4]}:${mm[5]}` });
    }
    // L'ordine delle colonne dell'intestazione è: Period-from, Period-to, Printed at.
    // Quando ci sono tutte e tre, l'orario di stampa è la TERZA data-ora — non la
    // prima. Nei briefing in cui la stampa coincide con l'inizio del periodo le due
    // sono uguali e la scelta è indifferente; quando NON coincidono (briefing tirato
    // giù a metà del periodo di validità, il caso normale) prendere la prima darebbe
    // sull'OFP un orario di emissione sbagliato di ore.
    if(found.length>=3){
      const period = `${found[0].date} ${found[0].time}Z → ${found[1].date} ${found[1].time}Z`;
      return Object.assign({}, found[2], {valid: valid || period});
    }
    if(found.length) return withValid(found[0]);
  }

  // 5) Fallback per briefing in stile Skybrief senza la parola chiave: una data
  //    gg/mm/aaaa seguita da un orario marcato UTC/Z nell'intestazione del documento.
  m = /\b([0-9]{1,2})[\/.\-]([0-9]{1,2})[\/.\-]([0-9]{4})\s+([0-9]{1,2})[:.]([0-9]{2})\s*(?:UTC|Z)\b/.exec(text.slice(0,600));
  if(m) return withValid({ date:`${m[1].padStart(2,'0')}.${m[2].padStart(2,'0')}.${m[3]}`, time:`${m[4].padStart(2,'0')}:${m[5]}` });

  return valid ? {date:'', time:'', valid} : null;
}

/* Estrae le pagine "cartina" (GAFOR/SIGMET/SWC/Wind/QNH ecc.) dal PDF sorgente.
   Una pagina e' una cartina quando ha POCO testo selezionabile e ALMENO
   un'immagine: le pagine di METAR/TAF, di prognosi e di NOTAM sono fatte di
   testo, le cartine sono grafica.

   Prima si escludevano anche la prima pagina e le ultime due, perche' li' ci
   stavano METAR/TAF e NOTAM. Era una regola sul posto invece che sul contenuto,
   ed e' diventata sbagliata quando i NOTAM hanno cominciato a cercarsi in tutto
   il documento: su un briefing di quattro pagine — la prima di testo e tre di
   cartine — ne restava dentro una sola, e le altre due sparivano dall'OFP senza
   dire niente. La soglia sul testo bastava gia' da sola a tenere fuori la
   pagina dei METAR; l'immagine tiene fuori le pagine vuote. */
async function extractWeatherCharts(pdf){
  const charts=[];
  const CHART_TEXT_THRESHOLD=300; // caratteri: sotto questa soglia = pagina "grafica"
  const n=pdf.numPages;
  for(let p=1;p<=n;p++){
    const page=await pdf.getPage(p);
    const content=await page.getTextContent();
    const textLen=content.items.map(it=>it.str).join('').length;
    if(textLen>CHART_TEXT_THRESHOLD) continue; // troppo testo: è prognosi/narrativa, non una cartina
    // e senza nemmeno un'immagine non c'e' niente da stampare
    let immagini=0;
    try{
      const ops=await page.getOperatorList();
      const OPS=pdfjsLib.OPS;
      ops.fnArray.forEach(f=>{ if(f===OPS.paintImageXObject||f===OPS.paintJpegXObject||f===OPS.paintInlineImageXObject) immagini++; });
    }catch(e){ immagini=1; }   // non si e' potuto guardare: nel dubbio si tiene
    if(!immagini) continue;
    try{
      /* Scala 2.4: nell'OFP la cartina occupa la pagina intera, cioe' circa
         176 mm di larghezza. A 1.5 uscivano 124 punti per pollice e i simboli
         piccoli — quota delle basi, sigle dei fronti — si impastavano appena
         stampati. A 2.4 si sta sopra i 200 dpi, che e' quello che serve per
         leggerli su carta. */
      const viewport=page.getViewport({scale:2.4});
      const canvas=document.createElement('canvas');
      canvas.width=viewport.width; canvas.height=viewport.height;
      await page.render({canvasContext:canvas.getContext('2d'), viewport}).promise;
      charts.push({dataUrl:canvas.toDataURL('image/jpeg',0.9), w:viewport.width, h:viewport.height});
    }catch(e){ /* pagina non renderizzabile: la saltiamo */ }
  }
  return charts;
}

/* Legge un PDF di briefing e restituisce SOLO dati: niente scritture nel DOM,
   perche' le due pagine che usano questo file hanno campi diversi. L'aggancio
   all'interfaccia lo fa ciascuna per conto suo.

   @param {ArrayBuffer} buf  il PDF
   @param {{dep:string,dest:string,altn:string}} codes  i codici di rotta
   @return {{printedAt, charts, result, text}} */
async function readBriefingPdf(buf, codes){
  const pdf=await pdfjsLib.getDocument({data:buf}).promise;
  const pageTexts=[];
  for(let p=1;p<=pdf.numPages;p++){
    const page=await pdf.getPage(p);
    const content=await page.getTextContent();
    pageTexts.push(content.items.map(it=>it.str).join(' '));
  }
  const weatherText=pageTexts.join('\n');
  // I NOTAM vengono cercati in TUTTO il documento (non solo le ultime pagine): un
  // NOTAM dell'aeroporto di partenza puo' comparire ovunque, anche vicino a
  // METAR/TAF nella prima pagina — non va mai ignorato solo per la sua posizione.
  const notamText=weatherText;
  // data/ora: prima in pagina 1, poi (se manca) in tutto il documento
  const printedAt = extractPrintedAt(pageTexts[0]||'') || extractPrintedAt(weatherText);
  const charts = await extractWeatherCharts(pdf);
  const result = parseBriefingText(weatherText, notamText, codes);
  return {printedAt, charts, result, text:weatherText};
}

// Parole/abbreviazioni aeronautiche di 4 lettere maiuscole che NON sono mai codici
// ICAO aeroportuali: vanno escluse da qualunque riconoscimento automatico di aeroporto.
const ICAO_EXCLUDE = new Set([
  'AUTO','AMSL','AVBL','SECT','TECR','YOUR','HEMS','PERM','FEW','CAVOK','VRB','EST','DIST','RMK',
  'SCT','BKN','OVC','NSC','NCD','TEMP','TEMPO','BECMG','NOSIG','PROB','INFO','DATA','NOTE','ZULU',
  'FROM','UNTL','WARN','FREQ','WIND','GUST','VIS','CLD','RVR','QNH','QFE','ATIS','FLNC','MISG',
  'MTOW','ZFW','ELEV','SFC','AGL','ARR','DEP','ETA','ETD','UTC','GMT','TWR','RWY','TWY','APRN',
  'COOR','FUEL','WHEN','POLE','BASE','APCH','ONLY','MAKE','FLOW','SURE','WITH',
  // ricorrenti nel formato Skybrief (intestazioni, minime, tabelle vento/pista):
  'CEIL','MINI','FONT','DECO','MASS','TAIL','HEAD','XWND','RWYC','ASPH','GRAS','SNOW','SWLL',
  'NIGH','SIGM','AIRM','WIND','SUNR','SUNS','ALTN','DEST','TORA','TODA','ASDA','LDA',
  'AMDT','SUPP','TRIG','AIRA','ACFT','OPER','SVCS','MAINT','LGTD','UNSE','ABDN','CLSD',
  // ricorrenti nei NOTAM in chiaro:
  'REF','AIP','PART','ITEM','TEXT','DATE','TIME','LOWR','UPPR','AREA','ZONE','LINE','SEE',
  'AIDS','OBST','SIGN','LGTS','HOLD','STAN','TRIAL','JIBS','WIPS','SUPS','NOTE'
]);
/* Lettere iniziali effettivamente assegnate dall'ICAO alle regioni del mondo.
   I, J, Q, X non sono prefissi di nessuna regione: escluderle elimina da sola
   una buona parte dei falsi positivi (ITEM, JOIN, QNHS...). */
const ICAO_FIRST=/^[ABCDEFGHKLMNOPRSTUVWYZ]/;
function isValidIcao(code, codes){
  if(!code || code.length!==4) return false;
  if(!/^[A-Z]{4}$/.test(code)) return false;
  // i codici della rotta pianificata sono sempre validi: li ha scritti il pilota
  if(codes && (code===codes.dep || code===codes.dest || code===codes.altn)) return true;
  if(ICAO_EXCLUDE.has(code)) return false;
  if(!ICAO_FIRST.test(code)) return false;
  return true;
}

function parseGenericBriefing(weatherText, notamText, codes){
  const norm = weatherText.replace(/[ \t]+/g,' ');
  const normNotam = notamText.replace(/[ \t]+/g,' ');
  const result = {
    dep:{metar:null,speci:null,taf:null,notam:[]},
    dest:{metar:null,speci:null,taf:null,notam:[]},
    altn:{metar:null,speci:null,taf:null,notam:[]},
    other:{}, // { ICAO: {metar,speci,taf,notam:[]} } per aeroporti citati ma non DEP/DEST/ALTN
    enroute:[]
  };
  function otherBucket(code){
    if(!result.other[code]) result.other[code]={metar:null,speci:null,taf:null,notam:[]};
    return result.other[code];
  }
  function keyForCode(code){
    if(code===codes.dep) return 'dep';
    if(code===codes.dest) return 'dest';
    if(code===codes.altn) return 'altn';
    return null;
  }
  /* ---- CONFINE DI UN BOLLETTINO ------------------------------------------------
     I bollettini grezzi finiscono con "=", ma NON sempre: nel formato Skybrief il
     terminatore manca del tutto (il TAF di LIMC si chiude senza "="), e pdf.js
     unisce tutta la pagina con degli spazi, senza a capo. Senza un confine solido
     un TAF si porterebbe dietro l'intera sezione successiva ("DEST ALTN ACV-OM
     § 3.2.16 VIS ≥ 10 km CEIL...").

     Il vecchio taglio "primo codice di 4 lettere maiuscole" era troppo fragile:
     parole come CEIL o SWLL lo facevano scattare nel punto sbagliato. Qui il taglio
     avviene solo su marcatori STRUTTURALI, che in un bollettino aeronautico non
     possono comparire:
       - l'inizio di un altro bollettino  ("LIMC 081250Z", "METAR ...", "TAF ...")
       - un titolo di sezione del briefing (Skybrief e Skybriefing/PIB)
       - un'intestazione di aeroporto ("LIMC Malpensa...", "LSZL - Locarno")
     È lo stesso criterio sia che il testo abbia veri a capo sia che sia una riga sola. */
  const SECTION_WORDS = [
    'METAR','SPECI','TAF','NOTAM','NOTAMS','SIGMET','AIRMET','GAMET','ATIS','PIB',
    'DEST ALTN','INSTRUCTOR MINIMA','STUDENT MINIMA','AD ELEV','VENTO E PISTA',
    'DECOLLO','AVVICINAMENTO','Fonte:','Venti in quota','Immagini Satellitari',
    'CARTA DEI FRONTI','Nessun SIGMET','Aerodrome Forecast','Aerodrome Report'
  ];
  const sectionBoundaryRe = new RegExp('(?:'+SECTION_WORDS.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/ /g,'\\s+')).join('|')+')','g');
  // inizio di un altro bollettino: <ICAO> <DDHHMMZ>, con o senza etichetta davanti
  const bulletinStartRe = /\b[A-Z]{4}\s+\d{6}Z\b/g;
  // intestazione aeroporto: "LIMC Malpensa International Airport" / "LSZL - Locarno"
  const airportHeaderRe = /\b[A-Z]{4}\s*(?:[-–—]\s*[A-Za-z]|[A-Z][a-z]{2})/g;

  function firstIndexAfter(re, text, from){
    re.lastIndex = from;
    const m = re.exec(text);
    return m ? m.index : -1;
  }
  /* Taglia `block` al primo confine strutturale trovato DOPO l'inizio del bollettino
     stesso (si salta il proprio codice ICAO e il proprio gruppo data/ora). */
  function cleanWxBlock(block, ownCode){
    // "=" resta il confine migliore quando c'è: tutto ciò che segue è di un altro bollettino
    const eq = block.indexOf('=');
    if(eq>=0) block = block.slice(0, eq+1);
    // si parte a cercare dopo l'intestazione del bollettino (etichetta + ICAO + DDHHMMZ)
    const own = new RegExp('\\b'+ownCode+'\\b').exec(block);
    let from = own ? own.index+4 : 0;
    const dt = /\d{6}Z/.exec(block.slice(from));
    if(dt) from += dt.index+dt[0].length;
    let cut = block.length;
    [sectionBoundaryRe, bulletinStartRe, airportHeaderRe].forEach(re=>{
      const i = firstIndexAfter(re, block, from);
      if(i>=0 && i<cut) cut=i;
    });
    return block.slice(0, cut).trim();
  }
  // Toglie un'etichetta di bollettino rimasta incollata in coda al blocco (es. "...
  // Q1017= Speci" quando nel testo originale il confine con il prossimo bollettino
  // non era netto) — METAR/SPECI/TAF, case-insensitive, isolata a fine stringa.
  function stripTrailingLabel(block){
    return (block||'').replace(/[\s=]*\b(?:METAR|SPECI|TAF)\b\s*$/i, '').trim();
  }
  function assignWx(code, field, block){
    if(!isValidIcao(code, codes)) return;
    block = stripTrailingLabel(cleanWxBlock(block, code));
    // un blocco che dopo la pulizia resta vuoto non è un bollettino: ignoralo,
    // altrimenti popola la sezione "altri aeroporti" con voci senza contenuto
    if(!block || block.length<8) return;
    const key = keyForCode(code);
    if(key) result[key][field] = result[key][field] || block;
    else otherBucket(code)[field] = otherBucket(code)[field] || block;
  }

  // ---- METAR / SPECI / TAF: trova OGNI blocco nel testo, sia con l'etichetta esplicita
  //      ("METAR <ICAO>...") sia nel formato implicito senza etichetta ("<ICAO> DDHHMMZ..."
  //      per METAR, "<ICAO> [AMD] DDHHMMZ DDHH/DDHH..." per TAF, riconoscibile dal periodo
  //      di validità). Il confine del blocco è il vero terminatore "=" con cui i bollettini
  //      grezzi finiscono SEMPRE (anche multi-riga, es. un TAF con TEMPO su una riga a
  //      parte) — molto più affidabile che indovinare "dove inizia il prossimo bollettino",
  //      perché un TAF può essere seguito da pagine e pagine di testo non aeronautico
  //      (prognosi, grafici) prima del prossimo bollettino o della parola "NOTAM".
  //      Poi smista: DEP/DEST/ALTN nel rispettivo riquadro, altrimenti OTHER AIRPORTS. ----
  function grabAllWxBlocks(kind){
    // Niente più "[^=]": in Skybrief il terminatore "=" può mancare del tutto.
    // Si prende una finestra generosa e ci pensa cleanWxBlock() a tagliarla nel punto giusto.
    //
    // L'etichetta è tollerante alle maiuscole (METAR / Metar / metar), MA il codice
    // ICAO deve essere maiuscolo per forza: con un flag /i globale la frase italiana
    // "METAR/TAF dell'aeroporto non disponibili" veniva letta come il bollettino di
    // un aeroporto chiamato "DELL".
    const label = kind.split('').map(ch=>'['+ch.toUpperCase()+ch.toLowerCase()+']').join('');
    const re = new RegExp(label+'\\s+([A-Z]{4})\\b([\\s\\S]{0,600})','g');
    const out=[]; let m;
    while((m=re.exec(norm))!==null){
      out.push({code:m[1].toUpperCase(), block:(kind+' '+m[1]+m[2]).replace(/\s+/g,' ').trim()});
      // La finestra catturata è volutamente lunga (fino a 600 caratteri) perché il
      // confine vero lo decide cleanWxBlock(). Ma lasciare che lastIndex arrivi in
      // fondo alla finestra farebbe SALTARE i bollettini che stanno lì dentro: la
      // ricerca riparte quindi subito dopo l'intestazione di QUESTO bollettino.
      re.lastIndex = m.index + (m[0].length - m[2].length);
    }
    return out;
  }
  // SPECI: nel formato reale la sezione "Speci" elenca un blocco per aeroporto, spesso
  // "LSZL no data available" quando non c'è un vero bollettino. IMPORTANTE: pdf.js unisce
  // il testo di una pagina con semplici SPAZI, mai veri "a capo" — quindi non si può
  // affidarsi a righe separate da newline. Isoliamo il testo tra "Speci" e la prossima
  // parola chiave di sezione (Taf/Metar/NOTAM), poi troviamo ogni codice ICAO valido al
  // suo interno e assegnamo il testo fino al codice successivo — funziona identico sia
  // che il testo abbia newline puliti sia che sia tutto su una riga sola.
  function grabSpeciSection(){
    const hm = /\bSpeci\b/i.exec(norm);
    if(!hm) return;
    const afterIdx = hm.index+hm[0].length;
    const endM = /\b(?:Taf|Metar|NOTAM)\b/i.exec(norm.slice(afterIdx));
    const sectionEnd = endM ? afterIdx+endM.index : Math.min(norm.length, afterIdx+2000);
    const section = norm.slice(afterIdx, sectionEnd);
    const codeRe = /\b[A-Z]{4}\b/g;
    const positions = []; let cm;
    while((cm=codeRe.exec(section))!==null){
      if(isValidIcao(cm[0], codes)) positions.push({code:cm[0], idx:cm.index});
    }
    positions.forEach((p,i)=>{
      const end = i+1<positions.length ? positions[i+1].idx : section.length;
      const text = section.slice(p.idx, end).replace(/\s+/g,' ').trim();
      if(text) assignWx(p.code, 'speci', text);
    });
  }
  grabSpeciSection();
  // SPECI con etichetta esplicita ("SPECI LIMC 081312Z ..."): stesso trattamento di METAR/TAF.
  ['METAR','SPECI','TAF'].forEach(kind=>{
    grabAllWxBlocks(kind).forEach(({code,block})=> assignWx(code, kind.toLowerCase(), block));
  });
  // TAF implicito: "[AMD] <ICAO> [AMD] DDHHMMZ DDHH/DDHH ..." — il periodo di validità
  // DDHH/DDHH è la firma inequivocabile di un TAF, anche senza l'etichetta "TAF" davanti.
  // AMD può comparire sia prima che dopo il codice. Confine = primo "=" (vedi sopra).
  const tafImplicitRe = /(?:AMD\s+)?\b([A-Z]{4})\b\s+(?:AMD\s+)?(\d{6}Z\s+\d{4}\/\d{4}[\s\S]{0,600})/g;
  let tim;
  while((tim=tafImplicitRe.exec(norm))!==null){
    const code=tim[1].toUpperCase();
    assignWx(code, 'taf', ('TAF '+code+' '+tim[2]).replace(/\s+/g,' ').trim());
    tafImplicitRe.lastIndex = tim.index + (tim[0].length - tim[2].length); // vedi nota in grabAllWxBlocks
  }
  // METAR implicito: "<ICAO> DDHHMMZ ..." SENZA periodo di validità subito dopo
  // (altrimenti sarebbe un TAF, già gestito sopra). Confine = primo "=".
  const metarImplicitRe = /\b([A-Z]{4})\s+(\d{6}Z)\b(?!\s*\d{4}\/\d{4})([\s\S]{0,400})/g;
  let mim;
  while((mim=metarImplicitRe.exec(norm))!==null){
    const code=mim[1].toUpperCase();
    assignWx(code, 'metar', ('METAR '+code+' '+mim[2]+mim[3]).replace(/\s+/g,' ').trim());
    metarImplicitRe.lastIndex = mim.index + (mim[0].length - mim[3].length); // vedi nota in grabAllWxBlocks
  }

  // ---- NOTAM: cercati in TUTTO il documento (normNotam contiene ogni pagina).
  //      Un'intestazione di aeroporto viene riconosciuta SOLO in due forme sicure,
  //      mai dentro il testo E) libero di un NOTAM (altrimenti parole qualsiasi
  //      come "LONG"/"OBST" verrebbero scambiate per nuovi aeroporti):
  //      1) "<ICAO> ... NOTAM/NOTAMS" — titolo di sezione, anche lontano dal numero
  //      2) "<ICAO>" a inizio riga, subito prima del numero NOTAM (prefisso inline)
  //      Ogni NOTAM eredita l'ultima intestazione confermata, così una lista con
  //      l'intestazione scritta una sola volta in cima viene assegnata per intero
  //      allo stesso aeroporto. ----
  const notamNumRe = /\b[A-Z]\d{3,5}\/\d{2}\b/g;
  const notamStarts=[]; let nmIdx;
  while((nmIdx=notamNumRe.exec(normNotam))!==null) notamStarts.push(nmIdx.index);

  const headers=[];
  const sectionTitleRe = /\b([A-Z]{4})\s+NOTAMS?\b/g;
  let shm;
  while((shm=sectionTitleRe.exec(normNotam))!==null){
    // rischioso da usare come confine di troncamento: frasi normali come "SEE LSZL
    // NOTAM FOR DETAILS" combaciano con questo pattern pur non essendo un titolo di
    // sezione — va bene per il CONTESTO, mai per tagliare il testo di un NOTAM.
    if(isValidIcao(shm[1], codes)) headers.push({code:shm[1], idx:shm.index, safeTrim:false});
  }
  // formato reale Skybriefing/PIB: "LSZL - Locarno", "LIMZ - Cuneo/Levaldigi" ecc.
  // (codice ICAO, trattino, nome città) — molto più comune di "ICAO NOTAMS" nei
  // briefing veri, e ogni singolo NOTAM lì sotto è prefissato solo con un codice
  // FIR/nazionale di 2 lettere (es. "LS", "LI"), non con l'ICAO per intero.
  // Trattino ASCII, en dash e em dash: Skybrief usa "—", i PIB classici "-".
  const sectionDashRe = /\b([A-Z]{4})\b\s*[-–—]\s*(?=[A-Za-z])/g;
  while((shm=sectionDashRe.exec(normNotam))!==null){
    if(isValidIcao(shm[1], codes)) headers.push({code:shm[1], idx:shm.index, safeTrim:true});
  }
  // Formato Skybrief: "LIMC Malpensa International Airport — Milan", seguito da
  // "AD ELEV ...". Sono due firme indipendenti, entrambe sicure: il codice ICAO
  // seguito da un nome proprio che termina in Airport/Airfield/Aerodrome, oppure
  // dal blocco "AD ELEV" che nel formato compare sempre subito sotto l'intestazione.
  const namedHeaderRe = /\b([A-Z]{4})\s+(?=[A-Z][a-z][^\n]{0,60}?\b(?:Airport|Airfield|Aerodrome|Airbase|Intl|International)\b)/g;
  while((shm=namedHeaderRe.exec(normNotam))!==null){
    if(isValidIcao(shm[1], codes)) headers.push({code:shm[1], idx:shm.index, safeTrim:true});
  }
  const adElevHeaderRe = /\b([A-Z]{4})\b(?=[^\n]{0,80}?\bAD\s+ELEV\b)/g;
  while((shm=adElevHeaderRe.exec(normNotam))!==null){
    if(isValidIcao(shm[1], codes)) headers.push({code:shm[1], idx:shm.index, safeTrim:true});
  }
  // Prefisso inline: "<ICAO> A1234/26". Prima richiedeva un vero a capo davanti
  // ((?:^|\n)), quindi con pdf.js — che unisce la pagina con soli spazi — non
  // scattava MAI. Il numero NOTAM subito dopo è già una firma inequivocabile:
  // basta un confine di parola.
  const inlinePrefixRe = /\b([A-Z]{4})\s+(?=[A-Z]\d{3,5}\/\d{2}\b)/g;
  while((shm=inlinePrefixRe.exec(normNotam))!==null){
    if(isValidIcao(shm[1], codes)) headers.push({code:shm[1], idx:shm.index, safeTrim:true});
  }
  // se lo stesso codice compare più volte nella stessa posizione (due regole che
  // hanno agganciato la stessa intestazione) ne resta una sola
  const seenHdr=new Set();
  headers.sort((a,b)=>a.idx-b.idx);
  const uniqHeaders = headers.filter(h=>{ const k=h.code+'@'+h.idx; if(seenHdr.has(k)) return false; seenHdr.add(k); return true; });
  headers.length=0; uniqHeaders.forEach(h=>headers.push(h));

  function headerBefore(idx){
    let found=null;
    for(const h of headers){ if(h.idx<=idx) found=h; else break; }
    return found;
  }
  function nextHeaderAfter(idx){
    for(const h of headers){ if(h.idx>idx && h.safeTrim) return h; }
    return null;
  }

  notamStarts.forEach((idx,i)=>{
    const h = headerBefore(idx);
    const headerCode = h ? h.code : null;
    const nextStart = notamStarts[i+1];
    const nh = nextHeaderAfter(idx);
    // il blocco si ferma alla prossima intestazione (se ce n'è una prima del prossimo
    // NOTAM) o all'inizio del prossimo NOTAM, cosi' non si tronca mai il testo E)
    let blockEnd = nextStart!=null ? nextStart : normNotam.length;
    if(nh && (nextStart==null || nh.idx<nextStart)) blockEnd = nh.idx;
    const block = normNotam.slice(idx, blockEnd).replace(/\s+/g,' ').trim();

    // REGOLA D'ORO — priorità assoluta: se il testo del NOTAM cita esplicitamente
    // "REF AIP AD 2 <ICAO>", l'attribuzione usa QUEL codice, anche se diverso
    // dall'intestazione di sezione sotto cui il NOTAM si trova nel documento.
    const aipRef = /REF\s+AIP\s+AD\s*2\s+([A-Z]{4})\b/i.exec(block);
    const aipCode = (aipRef && isValidIcao(aipRef[1].toUpperCase(), codes)) ? aipRef[1].toUpperCase() : null;
    const currentCode = aipCode || headerCode;

    if(currentCode===codes.dep) result.dep.notam.push(block);
    else if(currentCode===codes.dest) result.dest.notam.push(block);
    else if(currentCode===codes.altn) result.altn.notam.push(block);
    else if(currentCode) otherBucket(currentCode).notam.push(block);
    else result.enroute.push(block);
  });

  // Se ALTERNATE coincide col DEPARTURE, l'alternato eredita gli stessi dati/NOTAM
  // del departure invece di restare vuoto — non ha senso duplicare la ricerca nel
  // testo, i dati sono letteralmente gli stessi aeroporto.
  // Il risultato viene consegnato indicizzato per ICAO: l'abbinamento a
  // DEP/DEST/ALTN lo fa mapBriefing(), cosi' puo' essere rifatto quando l'utente
  // cambia un codice senza dover rileggere il PDF.
  const byIcao = {};
  [[codes.dep, result.dep], [codes.dest, result.dest], [codes.altn, result.altn]].forEach(([c,b])=>{
    if(c && (b.metar || b.speci || b.taf || b.notam.length)) byIcao[c] = b;
  });
  Object.keys(result.other).forEach(c=>{ if(!byIcao[c]) byIcao[c] = result.other[c]; });
  return {byIcao, enroute: result.enroute};
}


/* ============================================================================
   SKYBRIEF — LETTURA PER AEROPORTO
   ============================================================================
   Un briefing Skybrief e' costruito per aeroporto: ogni blocco si apre con
   "ICAO  Nome — Citta'  AD ELEV  nnn ft" e prosegue con METAR, TAF, le minime,
   e infine "NOTAM — n TOTALI, m ATTIVI OGGI" seguito dai bollettini puntati.

   Prima questi dati venivano cercati con espressioni regolari sparse su tutto
   il documento, guidate dai codici ICAO della rotta: tutto cio' che non era
   DEP/DEST/ALTN finiva in un mucchio indistinto, e un gruppo di quattro
   maiuscole dentro il testo di un NOTAM (per dire, "...LANDING AIDS', COLUMN 7")
   poteva spacciarsi per un aeroporto e portarsi via i NOTAM di quello vero.

   Qui invece si ritagliano prima le sezioni — l'ancora e' "AD ELEV", che nel
   documento compare una volta per aeroporto e mai dentro un NOTAM — e poi si
   legge dentro ciascuna. Ne esce un indice per ICAO di TUTTI gli aeroporti del
   briefing, indipendente dalla rotta: l'abbinamento a DEP/DEST/ALTN e' un
   passaggio a parte (mapBriefing) che si puo' rifare quando cambia un codice.
   ========================================================================== */

/* Etichette che nel documento chiudono un bollettino: servono a capire dove
   finisce un METAR che non termina con "=". */
const SKY_STOP = /\b(?:DEST\s+ALTN|INSTRUCTOR\s+MINIMA|STUDENT\s+MINIMA|NOTAM\s*[—–-]|Fonte\s*:|VENTO\s+E\s+PISTA|AVVICINAMENTO)/;

function skyBlank(){
  return {name:null, metar:null, metars:[], speci:null, taf:null, notam:[],
          notamDeclared:null, metarNa:false, tafNa:false};
}

/* Le intestazioni di sezione: per ogni "AD ELEV" si prende l'ultimo gruppo di
   quattro maiuscole che lo precede, che e' il codice ICAO del blocco. */
function skyAirportHeaders(text){
  const heads=[]; const re=/\bAD\s+ELEV\b/g; let m;
  while((m=re.exec(text))!==null){
    const from=Math.max(0, m.index-220);
    const win=text.slice(from, m.index);
    const codeRe=/\b([A-Z]{4})\b/g; let c, last=null;
    while((c=codeRe.exec(win))!==null){
      if(!ICAO_EXCLUDE.has(c[1]) && ICAO_FIRST.test(c[1])) last={code:c[1], idx:from+c.index};
    }
    if(last) heads.push(last);
  }
  const seen=new Set();
  return heads.filter(h=> seen.has(h.code) ? false : (seen.add(h.code), true));
}

/* Dove finisce l'ultimo aeroporto e comincia la coda del documento (AIRMET,
   SIGMET, venti in quota, immagini). I marcatori sono volutamente specifici:
   la sola parola "SIGMET" puo' comparire dentro un NOTAM. */
function skyTailIndex(text, from){
  const re=/\bAIRMET\s*[—–-]|\bNessun\s+(?:AIRMET|SIGMET)\b|\bVenti\s+in\s+quota\b|\bImmagini\s+Satellitari\b|\bCARTA\s+DEI\s+FRONTI\b/g;
  re.lastIndex=from||0;
  const m=re.exec(text);
  return m ? m.index : text.length;
}

function skyParseSection(sec, code){
  const out=skyBlank();

  const nm=/^[A-Z]{4}\s+([\s\S]{0,140}?)\s*\bAD\s+ELEV\b/.exec(sec);
  if(nm) out.name=nm[1].replace(/\s+/g,' ').trim();

  /* Il briefing dice a volte, esplicitamente, che un bollettino non c'e'.
     Va distinto da "non l'ho trovato": lo si segna e lo si scrive nel
     documento, invece di lasciare un NIL che non significa niente. */
  const naPhrase=/METAR\s+e\s+TAF\s+di\s+questo\s+aeroporto\s+non\s+disponibili/i.test(sec);
  const metarNd=/\bMETAR\s+N\/D\b/i.test(sec);

  /* METAR, SPECI e TAF dell'aeroporto della sezione. Skybrief li elenca dal piu'
     recente al piu' vecchio: si tengono tutti, ma quello buono e' il primo. */
  const re=new RegExp('\\b(METAR|SPECI|TAF)\\s+'+code+'\\s+\\d{6}Z','g');
  const starts=[]; let m;
  while((m=re.exec(sec))!==null) starts.push({kind:m[1].toUpperCase(), idx:m.index});
  starts.forEach((st,i)=>{
    const rest=sec.slice(st.idx, i+1<starts.length ? starts[i+1].idx : sec.length);
    let block=rest;
    const stop=SKY_STOP.exec(rest);
    if(stop) block=rest.slice(0, stop.index);
    const eq=block.indexOf('=');
    if(eq>=0) block=block.slice(0, eq+1);
    block=block.replace(/\s+/g,' ').trim();
    if(block.length<12) return;
    if(st.kind==='METAR') out.metars.push(block);
    else if(st.kind==='SPECI'){ if(!out.speci) out.speci=block; }
    else if(!out.taf) out.taf=block;
  });
  out.metar=out.metars[0]||null;
  out.metarNa = !out.metar && (metarNd || naPhrase);
  out.tafNa   = !out.taf   && naPhrase;

  /* NOTAM: dal contatore "n TOTALI, m ATTIVI OGGI" in giu', un bollettino per
     pallino. La coda "n NOTAM inattivi — omessi" non e' un bollettino. */
  const nh=/NOTAM\s*[—–-]\s*(\d+)\s+TOTALI[,\s]*(\d+)\s+ATTIV[IO]/i.exec(sec);
  let zone;
  if(nh){ out.notamDeclared=parseInt(nh[2],10); zone=sec.slice(nh.index+nh[0].length); }
  else { const b=sec.indexOf('●'); zone = b>=0 ? sec.slice(b) : ''; }
  zone=zone.replace(/\d+\s+NOTAM\s+inattiv[io]\s*[—–-]\s*omess[io][\s\S]*$/i,'');
  out.notam=zone.split('●').map(t=>t.replace(/\s+/g,' ').trim()).filter(t=>t.length>8);

  return out;
}

function parseSkybriefAirports(text){
  const norm=String(text||'').replace(/[ \t]+/g,' ');
  const heads=skyAirportHeaders(norm);
  if(!heads.length) return null;
  const tail=skyTailIndex(norm, heads[heads.length-1].idx);
  const byIcao={};
  heads.forEach((h,i)=>{
    const end = i+1<heads.length ? heads[i+1].idx : tail;
    byIcao[h.code]=skyParseSection(norm.slice(h.idx, end), h.code);
  });
  return {byIcao, tailText:norm.slice(tail)};
}

/* ---------------------------------------------------------------------------
   SIGMET / AIRMET
   Vanno riportati anche quando non ce ne sono: "nessun SIGMET attivo" e' una
   informazione, "non l'ho guardato" e' un'altra cosa.
   ------------------------------------------------------------------------- */
function extractSigmetAirmet(text){
  const norm=String(text||'').replace(/[ \t]+/g,' ');
  function grab(label){
    const re=new RegExp('\\b'+label+'\\b','g'); let m, hit=null;
    while((m=re.exec(norm))!==null){
      const after=norm.slice(m.index, m.index+1200);
      // un'intestazione vera e' seguita dal FIR, da un "Nessun ... attivo"
      // oppure da un bollettino (che contiene sempre VALID)
      if(!/\bFIR\b|Nessun|\bVALID\b/i.test(after.slice(label.length, label.length+200))) continue;
      hit={idx:m.index, after}; break;
    }
    if(!hit) return null;
    let block=hit.after;
    const other = label==='AIRMET' ? 'SIGMET' : 'AIRMET';
    const stop=new RegExp('\\b(?:'+other+'|GAMET|Venti\\s+in\\s+quota|Immagini\\s+Satellitari|CARTA\\s+DEI\\s+FRONTI)\\b')
                 .exec(block.slice(label.length));
    if(stop) block=block.slice(0, label.length+stop.index);
    block=block.replace(/\s+/g,' ').trim();
    const none=/nessun\w*\s+(?:AIRMET|SIGMET)\s+attiv|\bno\s+(?:AIRMET|SIGMET)\b/i.test(block);
    const firM=/[—–-]\s*([^—–]*?\bFIR\b[^—–]*?)(?=\s*(?:Nessun|$))/i.exec(block);
    return {none, fir: firM ? firM[1].trim() : null, text: block};
  }
  return {airmet:grab('AIRMET'), sigmet:grab('SIGMET')};
}

/* Il testo di un bollettino (AIRMET o SIGMET) per la sua casella del wizard. */
function bollettinoSaText(lbl, o){
  if(!o) return '';
  const where = o.fir ? ` — ${o.fir}` : '';
  return o.none ? `${lbl}${where}: no active ${lbl}.` : o.text;
}
/* I due insieme, per l'anteprima della pagina di import. */
function sigmetAirmetText(result){
  return [['SIGMET', result && result.sigmet], ['AIRMET', result && result.airmet]]
    .map(([lbl,o])=>bollettinoSaText(lbl, o)).filter(Boolean).join('\n\n');
}

/* ---------------------------------------------------------------------------
   ABBINAMENTO ALLA ROTTA
   Separato dalla lettura apposta: quando l'utente scrive o corregge un codice
   ICAO basta rifare questo, senza ricaricare il PDF.
   ------------------------------------------------------------------------- */
function mapBriefing(byIcao, codes, enroute){
  codes=codes||{}; byIcao=byIcao||{};
  const up=(v)=>String(v||'').trim().toUpperCase();
  const dep=up(codes.dep), dest=up(codes.dest), altn=up(codes.altn), tng=up(codes.tng), enrt=up(codes.enrt);
  const blank=()=>({name:null, metar:null, metars:[], speci:null, taf:null, notam:[], notamDeclared:null, metarNa:false, tafNa:false});
  const pick=(c)=>{
    const b = c && byIcao[c];
    if(!b) return blank();
    return Object.assign(blank(), b, {notam:(b.notam||[]).slice(), metars:(b.metars||[]).slice()});
  };
  // Il Touch & Go, quando c'e', ha il suo slot: e' un aeroporto dove si atterra,
  // non uno di quelli "fuori rotta" da mettere in coda al documento.
  // Lo stesso per l'alternato in rotta, se il pilota l'ha scritto.
  const result={dep:pick(dep), dest:pick(dest), altn:pick(altn), tng:pick(tng), enrt:pick(enrt),
                other:{}, enroute:(enroute||[]).slice(), byIcao};
  Object.keys(byIcao).forEach(c=>{
    if(c!==dep && c!==dest && c!==altn && c!==tng && c!==enrt) result.other[c]=byIcao[c];
  });
  return result;
}

function parseBriefingText(weatherText, notamText, codes){
  codes=codes||{};
  const sky=parseSkybriefAirports(weatherText);
  let byIcao, enroute=[], source;
  if(sky && Object.keys(sky.byIcao).length){
    byIcao=sky.byIcao; source='skybrief';
  }else{
    const g=parseGenericBriefing(weatherText, notamText||weatherText, codes);
    byIcao=g.byIcao; enroute=g.enroute; source='generico';
  }
  const result=mapBriefing(byIcao, codes, enroute);
  const sa=extractSigmetAirmet(weatherText);
  result.airmet=sa.airmet; result.sigmet=sa.sigmet;
  result.source=source;
  return result;
}

/* ============================================================================
   METEO DELLA ROTTA DA SKYBRIEF (server/meteo.js, GET /api/meteo)
   ============================================================================
   Condiviso dal foglio di volo (Step 8, "Get weather for this route" /
   "Update weather") e dalla pagina di import. Si chiedono METAR, TAF e NOTAM
   degli aeroporti fissi (partenza, arrivo, Touch & Go, alternato, alternato in
   rotta) e dei codici
   ICAO nominati nella rotta; le risposte diventano lo stesso briefing che si
   legge dal PDF di Skybrief (mapBriefing), con data e ora della richiesta.
   - Un METAR che Skybrief marca come non ufficiale (stazione automatica del
     campo) lo dice nel testo, cosi' arriva anche sull'OFP.
   - I codici della rotta senza dati (un punto di riporto di quattro lettere,
     come ASTI) non si mostrano; gli aeroporti fissi si', come N/A.
   - Un aeroporto fisso senza METAR (Bresso) prende quello del campo piu'
     vicino che ce l'ha (Linate), entro METEO_VICINO_NM: fra i campi di cui
     Skybrief ha il meteo si chiedono i tre piu' vicini e si tiene il primo
     con un METAR. Il risultato dice quale (vicini), e chi lo usa lo scrive. */
const METEO_VICINO_NM = 30;
let METEO_COORD = null;
/* le coordinate degli aeroporti: il pacchetto OurAirports del sito, una volta sola */
function meteoCoordinate(){
  if(typeof OA!=='undefined' && OA && OA.caricaPacchetto) return OA.caricaPacchetto().then(p=>(p && p.aeroporti) || {});
  if(!METEO_COORD) METEO_COORD = fetch('data/aeroporti.json').then(r=>r.ok ? r.json() : null).then(j=>(j && j.aeroporti) || {}).catch(()=>({}));
  return METEO_COORD;
}
function meteoDistanzaNm(a, b){
  const R=3440.065, k=Math.PI/180, dLat=(b.lat-a.lat)*k, dLon=(b.lon-a.lon)*k;
  const h=Math.sin(dLat/2)**2 + Math.cos(a.lat*k)*Math.cos(b.lat*k)*Math.sin(dLon/2)**2;
  return 2*R*Math.asin(Math.min(1, Math.sqrt(h)));
}
async function meteoChiedi(codici){
  const res=await fetch('/api/meteo?icao='+encodeURIComponent(codici.join(',')), {credentials:'same-origin', headers:{Accept:'application/json'}});
  const dati=await res.json().catch(()=>null);
  if(!res.ok || !dati || !dati.aeroporti) throw new Error((dati && dati.errore) || ('error '+res.status));
  return dati;
}
const meteoHaMetar=(a)=>!!(a && a.metar && !a.metar.errore && (a.metar.observations||[]).length);
/* o: {fissi:[ICAO...], rotta:[parole della rotta e del NavLog], codes:{dep,dest,altn,tng,enrt}} */
async function meteoSkybrief(o){
  const codici=[], add=(v)=>{ v=String(v||'').trim().toUpperCase(); if(/^[A-Z]{4}$/.test(v) && !codici.includes(v)) codici.push(v); };
  (o.fissi||[]).forEach(add);
  const fissi=codici.slice();
  (o.rotta||[]).forEach(add);
  if(!codici.length) throw new Error('write the departure and destination airports first');
  const dati=await meteoChiedi(codici.slice(0,12));

  // il METAR del campo piu' vicino per gli aeroporti fissi che non ce l'hanno
  const vicini={};
  const mancano=fissi.filter(c=>!meteoHaMetar(dati.aeroporti[c]));
  if(mancano.length && (dati.elenco||[]).length){
    const coord=await meteoCoordinate();
    const pos=(c)=>{ const a=coord[c]; return a && isFinite(a.lat) && isFinite(a.lon) ? a : null; };
    const candidati={}, chiedere=new Set();
    mancano.forEach(c=>{
      const base=pos(c); if(!base) return;
      candidati[c]=dati.elenco.filter(x=>x!==c && pos(x)).map(x=>({icao:x, dist:meteoDistanzaNm(base, pos(x))}))
        .filter(v=>v.dist<=METEO_VICINO_NM).sort((a,b)=>a.dist-b.dist).slice(0,3);
      candidati[c].forEach(v=>{ if(!dati.aeroporti[v.icao]) chiedere.add(v.icao); });
    });
    if(chiedere.size){
      try{ const altri=await meteoChiedi([...chiedere]); Object.entries(altri.aeroporti).forEach(([c,a])=>{ if(meteoHaMetar(a)) dati.aeroporti[c]=a; }); }
      catch(e){ console.warn('Nearest METAR not available', e); }
    }
    Object.entries(candidati).forEach(([c,lista])=>{
      const v=lista.find(x=>meteoHaMetar(dati.aeroporti[x.icao]));
      if(v) vicini[c]={icao:v.icao, dist:Math.round(v.dist)};
    });
    // dei campi chiesti come vicini restano solo quelli scelti (vanno fra gli OTHER AIRPORTS dell'OFP)
    [...chiedere].forEach(c=>{ if(!Object.values(vicini).some(v=>v.icao===c)) delete dati.aeroporti[c]; });
  }

  // le risposte di Skybrief come il briefing del PDF
  const byIcao={}, nonUfficiali=[], senzaNotam=[];
  Object.entries(dati.aeroporti).forEach(([c,a])=>{
    const ok=(x)=> x && !x.errore ? x : null;
    const m=ok(a.metar), t=ok(a.taf), n=ok(a.notam);
    const oss=((m && m.observations)||[]).map(x=>String(x.raw||'').trim()).filter(Boolean);
    if(!oss.length && !t && !fissi.includes(c)) return;          // un punto della rotta, non un aeroporto con meteo
    const nota = m && m.official===false && oss.length ? `\n(unofficial METAR: automatic station${m.source ? ' '+m.source : ''})` : '';
    if(nota) nonUfficiali.push(c);
    const speci = /^SPECI\b/.test(oss[0]||'') ? oss[0] : null;
    const metar = oss.find(x=>!/^SPECI\b/.test(x)) || null;
    const lista = n ? (Array.isArray(n) ? n : (n.notams||n.items||[])) : [];
    const notam = lista.map(x=>typeof x==='string' ? x : (x.raw||x.text||'')).map(x=>String(x).trim()).filter(Boolean);
    if(!n) senzaNotam.push(c);
    byIcao[c]={name:null, metar: metar ? metar+nota : null, metars: oss, speci, taf: (t && t.raw) || null, notam,
      notamDeclared:null, metarNa: !metar, tafNa: !(t && t.raw)};
  });
  const r=mapBriefing(byIcao, o.codes||{}, []);
  r.source='Skybrief API';
  const q=new Date(dati.ora||Date.now()), p2=(x)=>String(x).padStart(2,'0');
  const printedAt={date:`${p2(q.getUTCDate())}.${p2(q.getUTCMonth()+1)}.${q.getUTCFullYear()}`, time:`${p2(q.getUTCHours())}:${p2(q.getUTCMinutes())}`, valid:''};
  return {r, vicini, nonUfficiali, senzaNotam, printedAt, codici};
}
/* le note da mostrare sotto il pulsante */
function meteoNote(m){
  const note=[];
  Object.entries(m.vicini||{}).forEach(([c,v])=>note.push(`${c} has no METAR: using ${v.icao} (${v.dist} NM)`));
  if((m.nonUfficiali||[]).length) note.push(`unofficial METAR (automatic station): ${m.nonUfficiali.join(', ')}`);
  if((m.senzaNotam||[]).length) note.push('NOTAM not available from Skybrief — add them by hand or load the briefing PDF in NOTAM & WX');
  return note;
}

/* ============================================================================
   TEMA CHIARO / SCURO
   ============================================================================
   L'attributo data-tema sta su <html> e vale "scuro" o "chiaro". Lo imposta uno
   script inline nell'<head> di ciascuna pagina, prima del primo disegno, cosi'
   non si vede il lampo della tavolozza sbagliata; qui c'e' solo il pulsante che
   lo cambia e la memoria della scelta.

   La preferenza vive in localStorage: finche' non la si tocca si segue quella
   del sistema (prefers-color-scheme), dopo comanda la scelta dell'utente.

   Cambia solo l'interfaccia. Il documento — le pagine .page dell'anteprima e i
   PDF — resta nero su bianco in entrambi i temi: e' carta.
   ========================================================================== */
var TEMA_CHIAVE='ofp_tema';
/* Tre scelte: Notte, Giorno o "come il sistema" (auto, nessuna chiave in
   localStorage: lo script nell'<head> segue prefers-color-scheme). */
const TEMA_SISTEMA = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
function temaScelto(){
  try{ const v=localStorage.getItem(TEMA_CHIAVE); return v==='chiaro'||v==='scuro' ? v : 'auto'; }catch(e){ return 'auto'; }
}
function temaDiSistema(){ return TEMA_SISTEMA && TEMA_SISTEMA.matches ? 'chiaro' : 'scuro'; }
function temaCorrente(){
  return document.documentElement.getAttribute('data-tema')==='chiaro' ? 'chiaro' : 'scuro';
}

/* Colore della barra di stato del telefono: quello del fondo della pagina,
   per tema (mobile-native, regola 10). */
const TEMA_BARRA={scuro:'#171719', chiaro:'#e5e5e2'};
function coloreBarra(t){
  const m=document.querySelector('meta[name="theme-color"]');
  if(m) m.setAttribute('content', TEMA_BARRA[t]||TEMA_BARRA.scuro);
}
function applicaTema(scelta){
  const t = scelta==='auto' ? temaDiSistema() : (scelta==='chiaro' ? 'chiaro' : 'scuro');
  document.documentElement.setAttribute('data-tema', t);
  coloreBarra(t);
  try{ if(scelta==='auto') localStorage.removeItem(TEMA_CHIAVE); else localStorage.setItem(TEMA_CHIAVE, t); }catch(e){}
  const b=$('btnTema');
  if(b) b.setAttribute('aria-label', 'Theme: '+({auto:'match system',scuro:'night',chiaro:'day'})[scelta==='auto'?'auto':t]);
  return t;
}

/* Cambio di tema: il nuovo tema si allarga come un cerchio dal pulsante del
   tema (View Transitions). E' un'azione occasionale, quindi ha diritto a un
   movimento vero: 450 ms, ease-in-out perche' e' un movimento sullo schermo.
   Dove le View Transitions non ci sono (Safari prima della 18) lo stesso
   cerchio lo disegna un velo del colore del nuovo tema, poi il tema cambia
   sotto il velo e il velo si dissolve. Con "riduci movimento" e' una
   dissolvenza; da tastiera il tema cambia e basta. */
/* Da tastiera o col dito? Un click con detail 0 di solito e' Invio o Spazio,
   ma Safari su iPad a volte lo da' anche a un tocco: conta l'ultimo gesto. */
let ULTIMO_GESTO='puntatore';
document.addEventListener('pointerdown', ()=>{ ULTIMO_GESTO='puntatore'; }, true);
document.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' ') ULTIMO_GESTO='tastiera'; }, true);
function daTastiera(e){ return !!e && e.detail===0 && ULTIMO_GESTO==='tastiera'; }
function cambiaTemaAnimato(btn, applica, tastiera, dopo){
  const html=document.documentElement;
  const ridotto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(tastiera){ applica(); return; }
  let x=innerWidth/2, y=innerHeight/2;
  if(btn){ const r=btn.getBoundingClientRect(); if(r.width){ x=r.left+r.width/2; y=r.top+r.height/2; } }
  const R=Math.hypot(Math.max(x, innerWidth-x), Math.max(y, innerHeight-y));
  const cerchio=[`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`];
  if(document.startViewTransition){
    /* Il cerchio e' un'animazione CSS (ofp.css, vt-cerchio) che legge centro e
       raggio da tre variabili su <html>: Safari la esegue sempre, mentre
       animare lo pseudo-elemento da JavaScript non gli riesce ovunque. */
    html.style.setProperty('--vt-x', x+'px'); html.style.setProperty('--vt-y', y+'px'); html.style.setProperty('--vt-r', Math.ceil(R)+'px');
    html.classList.add('vt-tema');
    const fine=()=>{ html.classList.remove('vt-tema'); ['--vt-x','--vt-y','--vt-r'].forEach(k=>html.style.removeProperty(k)); };
    let vt;
    try{ vt=document.startViewTransition(applica); }catch(e){ fine(); applica(); return; }
    vt.finished.then(fine, fine);
    return;
  }
  if(ridotto || !html.animate){ applica(); return; }
  const velo=document.createElement('div');
  velo.setAttribute('aria-hidden','true');
  velo.style.cssText=`position:fixed;inset:0;z-index:2147483646;pointer-events:none;background:${TEMA_BARRA[dopo]||TEMA_BARRA.scuro};clip-path:${cerchio[0]};-webkit-clip-path:${cerchio[0]}`;
  document.body.appendChild(velo);
  const a=velo.animate({clipPath:cerchio, webkitClipPath:cerchio},{duration:420, easing:'cubic-bezier(0.77,0,0.175,1)', fill:'forwards'});
  a.finished.then(()=>{ applica(); return velo.animate({opacity:[1,0]},{duration:200, easing:'ease', fill:'forwards'}).finished; })
    .catch(()=>applica()).finally(()=>velo.remove());
}

/* La scelta del tema: un piccolo menu che nasce dal pulsante (Notte, Giorno,
   Come il sistema), con la voce attiva spuntata. Si chiude toccando fuori o
   con Escape. Sta sopra la pagina, posizionato sul pulsante: a destra se il
   pulsante e' nella colonna di icone, sotto altrimenti. */
const TEMA_ICONE={
  auto:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none"/></svg>',
  scuro:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.3A8.6 8.6 0 0 1 9.7 3.5a8.6 8.6 0 1 0 10.8 10.8Z"/></svg>',
  chiaro:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.4v2M12 19.6v2M2.4 12h2M19.6 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/></svg>'};
function sceltaTema(btn, tastiera){
  let pop=document.getElementById('temaPop');
  const chiudi=(focus)=>{ if(!pop.classList.contains('open')) return; pop.classList.remove('open'); btn.setAttribute('aria-expanded','false'); if(focus) btn.focus(); };
  if(!pop){
    pop=document.createElement('div'); pop.id='temaPop'; pop.className='tema-pop'; pop.setAttribute('role','menu'); pop.setAttribute('aria-label','Theme');
    pop.innerHTML='<p class="tema-pop-t">Theme</p>'+[['scuro','Night'],['chiaro','Day'],['auto','Match system']].map(([v,l])=>
      `<button type="button" role="menuitemradio" data-scelta="${v}">${TEMA_ICONE[v]}<span>${l}</span><svg class="spunta" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`).join('');
    document.body.appendChild(pop);
    pop.addEventListener('click', e=>{
      const b=e.target.closest('button'); if(!b) return;
      const v=b.dataset.scelta, dopo = v==='auto' ? temaDiSistema() : v;
      pop.style.transition='none'; chiudi(daTastiera(e)); void pop.offsetWidth; pop.style.transition='';
      if(dopo===temaCorrente()){ applicaTema(v); return; }
      cambiaTemaAnimato(btn, ()=>applicaTema(v), daTastiera(e), dopo);
    });
    document.addEventListener('pointerdown', e=>{ if(!pop.contains(e.target) && !btn.contains(e.target)) chiudi(false); }, true);
    document.addEventListener('keydown', e=>{ if(e.key==='Escape') chiudi(true); });
    window.addEventListener('resize', ()=>chiudi(false));
    pop.addEventListener('keydown', e=>{
      if(e.key!=='ArrowDown' && e.key!=='ArrowUp') return;
      e.preventDefault();
      const v=[...pop.querySelectorAll('button')], k=v.indexOf(document.activeElement);
      v[(k+(e.key==='ArrowDown'?1:v.length-1))%v.length].focus();
    });
  }
  if(pop.classList.contains('open')){ chiudi(tastiera); return; }
  const scelto=temaScelto();
  pop.querySelectorAll('button').forEach(b=>b.setAttribute('aria-checked', b.dataset.scelta===scelto ? 'true':'false'));
  const r=btn.getBoundingClientRect(), W=pop.offsetWidth||200, H=pop.offsetHeight||170;
  const inColonna = r.left < 80 && r.height && innerWidth > 640;
  let left, top, origine;
  if(inColonna){ left=r.right+12; top=Math.max(8, Math.min(r.bottom-H, innerHeight-H-8)); origine='left bottom'; }
  else{ left=Math.max(8, Math.min(r.right-W, innerWidth-W-8)); top=r.bottom+8; origine='right top'; }
  pop.style.left=left+'px'; pop.style.top=top+'px'; pop.style.transformOrigin=origine;
  pop.classList.add('open'); btn.setAttribute('aria-expanded','true');
  if(tastiera){ const att=pop.querySelector('[aria-checked="true"]')||pop.querySelector('button'); att.focus(); }
}
function initTema(){
  const b=$('btnTema');
  applicaTema(temaScelto());
  if(TEMA_SISTEMA && TEMA_SISTEMA.addEventListener) TEMA_SISTEMA.addEventListener('change', ()=>{
    if(temaScelto()!=='auto') return;
    const dopo=temaDiSistema(); if(dopo!==temaCorrente()) cambiaTemaAnimato(null, ()=>applicaTema('auto'), false, dopo);
  });
  if(!b || b.dataset.temaPronto) return;
  b.dataset.temaPronto='1';
  b.setAttribute('aria-haspopup','menu'); b.setAttribute('aria-expanded','false'); b.removeAttribute('title');
  b.addEventListener('click', e=>{ e.stopPropagation(); sceltaTema(b, daTastiera(e)); });
}

if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', initTema);
else initTema();

/* Passaggi fra schermate: il contenuto che esce e quello che entra si
   scambiano con una View Transition (le classi sull'<html> dicono quale, e il
   CSS decide il movimento). Dove non ci sono, il cambio e' immediato. */
function transizione(classi, aggiorna){
  const html=document.documentElement;
  if(!document.startViewTransition){ aggiorna(); return; }
  html.classList.add(...classi);
  let vt;
  try{ vt=document.startViewTransition(aggiorna); }catch(e){ html.classList.remove(...classi); aggiorna(); return; }
  vt.finished.finally(()=>html.classList.remove(...classi));
}

/* Il manuale si apre in un riquadro sopra la pagina di import: se il tema
   cambia in una delle due, l'altra si allinea invece di restare indietro. */
window.addEventListener('storage', e=>{
  if(e.key!==TEMA_CHIAVE) return;
  const v = e.newValue==='chiaro'||e.newValue==='scuro' ? e.newValue : 'auto';
  const dopo = v==='auto' ? temaDiSistema() : v;
  if(dopo!==temaCorrente()) applicaTema(v);
});

/* ============================================================================
   ACCOUNT — quando il sito gira dietro l'accesso (Cloudflare Pages + D1)
   ============================================================================
   Le pagine chiedono una volta chi e' l'utente. Se il server di account non
   c'e' — file aperto dal disco, un server statico qualunque, Apps Script — la
   risposta e' null e tutto funziona come prima, con i voli nel browser.

   Se la rete manca si usa l'ultimo utente visto su questo browser: i voli si
   leggono dalla sua copia locale e le modifiche partono quando la rete torna. */
const ACCOUNT_ULTIMO='ofp_utente';
const Account = {
  info: undefined,            // undefined = non ancora chiesto
  _attesa: null,
  carica(){
    if(Account.info!==undefined) return Promise.resolve(Account.info);
    if(Account._attesa) return Account._attesa;
    if(location.protocol==='file:' || (typeof google!=='undefined' && google.script && google.script.run)){
      Account.info=null; return Promise.resolve(null);
    }
    Account._attesa=(async()=>{
      try{
        const r=await fetch('/api/auth/io',{credentials:'same-origin',headers:{Accept:'application/json'}});
        if(r.status===401){                       // sessione scaduta mentre la pagina era aperta
          location.href='/login?next='+encodeURIComponent(location.pathname+location.search);
          return new Promise(()=>{});
        }
        Account.info = r.ok ? await r.json() : null;
        if(Account.info){ try{ localStorage.setItem(ACCOUNT_ULTIMO, JSON.stringify(Account.info)); }catch(e){} }
      }catch(e){
        // senza rete: l'ultimo utente di questo browser, se c'e'
        let u=null; try{ u=JSON.parse(localStorage.getItem(ACCOUNT_ULTIMO)||'null'); }catch(e2){}
        Account.info = u ? Object.assign({}, u, {offline:true}) : null;
      }
      return Account.info;
    })();
    return Account._attesa;
  },

  /* Modifiche ai voli non ancora arrivate al server, per tutti gli utenti di
     questo browser (sono chiavi ofp_pending:<id utente>). */
  pendenti(){
    let n=0;
    try{
      for(let i=0;i<localStorage.length;i++){
        const k=localStorage.key(i);
        if(k && k.startsWith('ofp_pending:')) n+=Object.keys(JSON.parse(localStorage.getItem(k)||'{}')).length;
      }
    }catch(e){}
    return n;
  },

  /* Uscendo si cancella da questo browser la copia locale dei voli: su un iPad
     condiviso chi entra dopo non trova quelli di chi e' uscito. */
  async esci(){
    const n=Account.pendenti();
    if(n && !confirm(n+' change(s) to your flights have not reached the server yet and will be lost. Sign out anyway?')) return;
    try{ await fetch('/api/auth/logout',{method:'POST',credentials:'same-origin'}); }catch(e){}
    try{
      const via=[];
      for(let i=0;i<localStorage.length;i++){
        const k=localStorage.key(i);
        if(k && (k.startsWith('saved_flights:') || k.startsWith('ofp_pending:') || k===ACCOUNT_ULTIMO)) via.push(k);
      }
      via.forEach(k=>localStorage.removeItem(k));
      sessionStorage.clear();
    }catch(e){}
    location.href='/login';
  }
};

/* ===== Miniatura della traccia di un volo =====
   La forma della rotta dai punti caricati nel volo, nell'ordine: ogni tratta
   e' la sua rotta magnetica e la sua distanza (dal NavLog), una dopo l'altra
   dalla partenza. E' la traccia senza vento, come nel NavLog. Un punto per
   cui si ripassa torna nella sua posizione (andata e ritorno sullo stesso
   asse); un giro che non ripassa dagli stessi punti si chiude sul campo
   distribuendo lo scarto lungo la strada.
   Cerchio vuoto = partenza, punto pieno = arrivo. */
const tracciaEsc=(t)=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function tracciaPunti(legs, chiusa){
  /* Un punto gia' toccato ha la sua posizione: ripassandoci (il ritorno di
     un andata e ritorno, l'arrivo sul campo di partenza) la traccia torna
     esattamente li', sullo stesso asse, invece di scostarsi di quel poco che
     danno prue arrotondate e declinazione. */
  let x=0, y=0; const pts=[{x,y}], visti=new Map();
  const nome=(l)=>String(l.wpt||'').trim().toUpperCase();
  (legs||[]).forEach(l=>{
    const d=parseFloat(String(l.dist==null?'':l.dist).replace(',','.'));
    const t=parseFloat(String(l.mt!=null&&l.mt!=='' ? l.mt : (l.mh!=null ? l.mh : '')).replace(',','.'));
    const n=nome(l);
    if(!(d>0) || isNaN(t)){ if(pts.length===1 && n && !visti.has(n)){ visti.set(n,{x:0,y:0}); pts[0].n=n; } return; }
    const r=t*Math.PI/180; x+=d*Math.sin(r); y-=d*Math.cos(r);
    if(n && visti.has(n)){ const q=visti.get(n); x=q.x; y=q.y }
    else if(n) visti.set(n,{x,y});
    pts.push({x,y,n});          // n: il nome del punto (chi disegna puo' riconoscere gli aeroporti)
  });
  const fine=pts[pts.length-1];
  /* Un giro che non ripassa dagli stessi punti si chiude sul campo
     distribuendo lo scarto lungo la strada. */
  if(chiusa && pts.length>2 && Math.hypot(fine.x,fine.y)>1e-6){
    const cum=[0]; let tot=0;
    for(let i=1;i<pts.length;i++){ tot+=Math.hypot(pts[i].x-pts[i-1].x, pts[i].y-pts[i-1].y); cum.push(tot); }
    const ex=fine.x, ey=fine.y;
    pts.forEach((p,i)=>{ const k=tot ? cum[i]/tot : 0; p.x-=ex*k; p.y-=ey*k; });
  }
  return pts;
}
function tracciaSvg(legs, chiusa, W, H, etichetta){
  const pts=tracciaPunti(legs, chiusa), pad=7;
  const aria=`role="img" aria-label="${tracciaEsc(etichetta||'Route track')}"`;
  if(pts.length<2) return `<svg class="traccia vuota" viewBox="0 0 ${W} ${H}" ${aria}><line x1="${W*.3}" x2="${W*.7}" y1="${H/2}" y2="${H/2}"/></svg>`;
  const xs=pts.map(p=>p.x), ys=pts.map(p=>p.y);
  const x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys);
  const k=Math.min((W-2*pad)/Math.max(x1-x0,1e-6), (H-2*pad)/Math.max(y1-y0,1e-6));
  const ox=(W-(x1-x0)*k)/2, oy=(H-(y1-y0)*k)/2;
  const P=pts.map(p=>[(ox+(p.x-x0)*k).toFixed(1), (oy+(p.y-y0)*k).toFixed(1)]);
  const a=P[0], z=P[P.length-1];
  return `<svg class="traccia" viewBox="0 0 ${W} ${H}" ${aria}>`
    + `<path d="${tracciaArrotondata(P.map(q=>[+q[0],+q[1]]), Math.min(W,H)*.07)}"/>`
    + `<circle class="arr" cx="${z[0]}" cy="${z[1]}" r="2.6"/>`
    + `<circle class="dep" cx="${a[0]}" cy="${a[1]}" r="3.4"/></svg>`;
}
/* Gli spigoli della traccia, raccordati: a ogni vertice la linea si ferma a
   r dal punto e gira con una curva (al massimo meta' del lato piu' corto, cosi'
   due curve non si accavallano). Con due punti resta una linea dritta.
   La curva taglia l'angolo: in un'inversione (andata e ritorno sullo stesso
   punto, come il touch & go) si ferma a meta' strada, k/2 prima del punto.
   vivi(i) vero: il vertice i resta uno spigolo vivo e la linea passa
   esattamente dal punto (gli aeroporti, che sulla mappa hanno il pallino). */
function tracciaArrotondata(P, r, vivi){
  if(P.length<3) return 'M'+P.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join(' L');
  const f=(q)=>q[0].toFixed(1)+' '+q[1].toFixed(1);
  let d='M'+f(P[0]);
  for(let i=1;i<P.length-1;i++){
    const A=P[i-1], B=P[i], C=P[i+1];
    const lab=Math.hypot(B[0]-A[0],B[1]-A[1]), lbc=Math.hypot(C[0]-B[0],C[1]-B[1]);
    const k=Math.min(r, lab/2, lbc/2);
    if(k<.3 || (vivi && vivi(i))){ d+=' L'+f(B); continue; }
    const p1=[B[0]+(A[0]-B[0])*k/lab, B[1]+(A[1]-B[1])*k/lab], p2=[B[0]+(C[0]-B[0])*k/lbc, B[1]+(C[1]-B[1])*k/lbc];
    d+=' L'+f(p1)+' Q'+f(B)+' '+f(p2);
  }
  return d+' L'+f(P[P.length-1]);
}

/* ===== La rail che si allarga =====
   Ogni voce prende il suo nome (data-nome) accanto all'icona; si vede quando
   la rail si allarga al passaggio del cursore (ofp.css). */
function initRail(){
  const rail=document.querySelector('.rail'); if(!rail || rail.dataset.pronta) return;
  rail.dataset.pronta='1';
  rail.querySelectorAll('[data-nome]').forEach(el=>{
    if(el.querySelector('.nome')) return;
    const n=document.createElement('span'); n.className='nome'; n.setAttribute('aria-hidden','true'); n.textContent=el.dataset.nome; el.appendChild(n);
  });
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', initRail); else initRail();

/* ===== I manuali, sopra la pagina =====
   Un manuale (manuale.html?embed=1&libro=...) si apre sopra la pagina in un
   riquadro: il foglio resta com'e', anche non salvato, e chiudendo si e'
   dov'eravamo. Ogni libro ha il suo riquadro, che nasce al primo clic — chi
   non apre un manuale non lo scarica — e poi resta: riaperto, il libro e' alla
   pagina dove lo si era lasciato. Close sta dentro il libro e manda un
   messaggio qui; Esc chiude da tutte e due le parti. Si aprono dalla sezione
   Manuals della Dashboard (index.html#/manuals). Sotto Apps Script non ci sono
   (HtmlService non serve file statici). */
const Manuali=(function(){
  let da=null;
  const velo=()=>document.getElementById('guidaVelo');
  function apri(libro, nome, origine){
    const v=velo(); if(!v) return;
    let f=[...v.querySelectorAll('iframe')].find(x=>x.dataset.libro===libro);
    if(!f){
      f=document.createElement('iframe'); f.dataset.libro=libro; f.title=nome;
      f.src='manuale.html?embed=1'+(libro && libro!=='sop' ? '&libro='+encodeURIComponent(libro) : '');
      v.appendChild(f);
    }
    v.querySelectorAll('iframe').forEach(x=>{ x.hidden = x!==f; });
    v.setAttribute('aria-label', nome);
    da=origine||null;
    v.classList.add('aperta');
    document.body.style.overflow='hidden';     // dietro non si scorre
    setTimeout(()=>{ try{ f.contentWindow.focus(); }catch(e){} }, 50);
  }
  function chiudi(){
    const v=velo(); if(!v || !v.classList.contains('aperta')) return;
    v.classList.remove('aperta');
    document.body.style.overflow='';
    if(da && da.isConnected) da.focus();
  }
  const aperto=()=>{ const v=velo(); return !!(v && v.classList.contains('aperta')); };
  window.addEventListener('message', e=>{
    if(e.origin===location.origin && e.data && e.data.tipo==='ofp-manuale-chiudi') chiudi();
  });
  document.addEventListener('keydown', e=>{ if(e.key==='Escape' && aperto()) chiudi(); });
  return {apri, chiudi, aperto};
})();
