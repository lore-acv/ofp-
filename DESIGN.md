---
name: OFP C172 FR
description: Operational Flight Plan dell'Aeroclub di Varese per i Reims Rocket FR172J e FR172H
colors:
  notte-ground: "#171719"
  notte-surface: "#111013"
  notte-raised: "#212023"
  notte-border: "#252427"
  notte-rule: "#1d1c20"
  notte-control: "#3a3a3e"
  notte-text: "#ffffff"
  notte-muted: "#a3a5ab"
  notte-faint: "#8a8c92"
  notte-accent: "#4a8ad6"
  notte-primary: "#ffffff"
  notte-on-primary: "#000000"
  notte-positive: "#5fc39c"
  notte-positive-bg: "#1b2828"
  notte-warning: "#d9a441"
  notte-warning-bg: "#2a2416"
  notte-negative: "#e5566f"
  notte-negative-bg: "#2c1a20"
  giorno-ground: "#e5e5e2"
  giorno-surface: "#f2f2ef"
  giorno-raised: "#eaeae6"
  giorno-border: "#d7d7d2"
  giorno-rule: "#e3e3de"
  giorno-control: "#bdbdb7"
  giorno-text: "#1a1a18"
  giorno-muted: "#575752"
  giorno-faint: "#62625c"
  giorno-accent: "#2a6cbf"
  giorno-primary: "#1a1a18"
  giorno-on-primary: "#f2f2ef"
  giorno-positive: "#0b5b33"
  giorno-positive-bg: "#dcf5e6"
  giorno-warning: "#8a4a06"
  giorno-warning-bg: "#fdf1d8"
  giorno-negative: "#a3202a"
  giorno-negative-bg: "#ffedea"
  club-red-notte: "#e2453f"
  club-red-giorno: "#b3241f"
  paper-white: "#ffffff"
  paper-ink: "#000000"
typography:
  title:
    fontFamily: "'Public Sans', system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: "32px"
    letterSpacing: "-0.01em"
  section:
    fontFamily: "'Public Sans', system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: "26px"
  card-title:
    fontFamily: "'Public Sans', system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: "22px"
  body:
    fontFamily: "'Public Sans', system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
  small:
    fontFamily: "'Public Sans', system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "16px"
  figure:
    fontFamily: "'JetBrains Mono', ui-monospace, monospace"
    fontSize: "14px"
    fontWeight: 400
    fontFeature: "tnum"
  figure-lead:
    fontFamily: "'JetBrains Mono', ui-monospace, monospace"
    fontSize: "18px"
    fontWeight: 500
    lineHeight: "24px"
  document:
    fontFamily: "Courier, 'Courier New', monospace"
    fontSize: "9pt"
    fontWeight: 400
rounded:
  pill: "4px"
  card: "6px"
  input: "6px"
  control: "999px"
spacing:
  gap: "24px"
  pad: "32px"
  card-x: "20px"
  row: "32px"
  control: "34px"
  tap: "44px"
  rail: "56px"
components:
  button:
    backgroundColor: "transparent"
    textColor: "{colors.notte-text}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "{spacing.control}"
  button-primary:
    backgroundColor: "{colors.notte-primary}"
    textColor: "{colors.notte-on-primary}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "{spacing.control}"
  input:
    backgroundColor: "transparent"
    textColor: "{colors.notte-text}"
    typography: "{typography.figure}"
    rounded: "{rounded.input}"
    padding: "0 10px"
    height: "36px"
  card:
    backgroundColor: "{colors.notte-surface}"
    rounded: "{rounded.card}"
    padding: "14px 20px"
  status-pill:
    rounded: "{rounded.pill}"
    padding: "0 8px"
    height: "22px"
  step-tab:
    textColor: "{colors.notte-faint}"
    padding: "10px 0"
  step-tab-active:
    textColor: "{colors.notte-text}"
---

# Design System: OFP C172 FR

## Overview

**Creative North Star: "L'EFB di notte"**

Il sito e' lo strumento con cui l'Aeroclub di Varese prepara i voli dei suoi
due Reims Rocket. Deve leggersi come una electronic flight bag: superfici
neutre, numeri che si impilano in colonna, nessun colore che non dica
qualcosa. Il carattere viene dal lavoro del pilota (strisce di volo, profilo
verticale, totalizzatore del carburante), non da effetti.

La direzione e' lo stile *Data terminal* della Taste Skill (percorso app
screens, seed 82212707), scelto dall'utente tra tre bozzetti il 29 ottobre
2026 e completato con un tema chiaro. Sostituisce il vecchio sistema "Glass
Cockpit / Carta VFR" (griglia di sfondo, aloni ciano e magenta, ombre
pesanti, etichette maiuscole spaziate), che l'analisi aveva indicato come la
fonte della sensazione di "sito generato".

Due mondi restano distinti. L'**interfaccia** ha due temi con la stessa
struttura: *Notte* (scuro neutro, di serie quando il sistema e' scuro) e
*Giorno* (grigio pietra chiaro, mai bianco pieno). I **documenti** (OFP, NAV-FLIGHTPLAN, Navigation
Log) sono carta: nero su bianco in Courier in entrambi i temi.

**Key Characteristics:**
- Grigi neutri, mai blu notte, mai crema: il colore sta sui dati e sugli stati
- Ogni selezione e' la stessa riga d'accento di 1px, larga quanto la sua etichetta
- Ogni numero, codice ICAO, orario e frequenza in JetBrains Mono a cifre tabellari
- Il segno nel testo (+17.88, -3) prima del colore
- Superfici piatte: nel tema Notte le schede sono piu' scure del fondo, nel
  tema Giorno un gradino piu' chiare del fondo, con un filetto
- Documenti stampati in stile carta, separati dall'interfaccia

## Colors

Due tavolozze con gli stessi ruoli (`notte-*` e `giorno-*`). La quota di
pixel colorati di una schermata resta sotto il 3%.

### Accento
- **Blu selezione** (notte-accent / giorno-accent): solo due usi. (1) La riga
  di 1px sotto o accanto a cio' che e' selezionato: lo step in corso, la voce
  della barra laterale, il segmento scelto, il focus dei campi. (2) La serie
  principale di un grafico: la linea del profilo verticale, la quota di
  carburante richiesta, la traccia nelle miniature dei voli. Mai come fondo di
  un pulsante o di una scheda.
- **Magenta rotta** (#cc33bb, fisso in ogni tema): una sola eccezione, la
  mappa del login: la traccia che l'aereo disegna e i due aeroporti, DEP e DEST. E' il colore della rotta
  attiva sui navigatori GPS, non un colore del sito; nessuna variabile di tema
  lo cambia (rotta-av.js). Contrasto 3.5:1 sul fondo Giorno, 4:1 sul Notte.

### Marchio
- **Logo dell'Aeroclub Varese** senza la scritta, in toni di grigio: la A, la
  V, la deriva (un parallelogramma dietro le lettere, che spunta sopra e sotto)
  e la scia in due tratti paralleli, ridisegnati come poligoni sulle misure del
  logo; fra A e V una fessura vuota (maschera), che lascia vedere il fondo.
  Giorno: A quasi nera, V grigio medio, deriva e scia grigi chiari; Notte al
  contrario. favicon.svg segue il tema del sistema; i fondi di `.rail .marchio`
  e `.brand::before` hanno una variante per tema. Sempre in proporzione (236 x
  108), mai deformato.

### Primario
- **Inchiostro invertito** (notte-primary bianco con testo nero,
  giorno-primary quasi nero con testo pietra): il solo pulsante principale della schermata. Non e' un
  colore di marca.

### Marchio
- **Rosso aeroclub** (club-red-notte / club-red-giorno): solo il segno nella
  barra. Non e' un colore di allarme.

### Neutri
- **Ground, surface, raised**: fondo pagina, schede, riquadri annidati e
  campi in sola lettura. Nel tema Notte le schede sono un gradino piu' scure
  del fondo; nel tema Giorno sono grigio pietra chiaro (#f2f2ef) su un
  fondo pietra (#e5e5e2): appena caldi, senza diventare crema.
- **Border, rule, control**: filetto delle schede, righe di tabella e
  separatori interni, bordo dei controlli (un gradino piu' forte).
- **Text, muted, faint**: testo, didascalie ed etichette, meta e unita'.
  Tutti a 4.5:1 almeno sulla superficie dove stanno.

### Stato
Coppie tenui: testo del colore su un fondo dello stesso colore.
- **Positive** (verde): OFP pronto, entro i limiti, step completato.
- **Warning** (ambra): in attesa (briefing da caricare), dato stimato,
  vicino al limite.
- **Negative** (rosso): fuori limite, dato mancante che falsa un calcolo.

### Named Rules
**The One Line Rule.** Una selezione si segna con una sola riga d'accento di
1px sul bordo piu' vicino, larga quanto l'etichetta. Niente pastiglie piene,
niente segmenti colorati, niente barre laterali spesse.

**The Never Alone Rule.** Il colore non porta mai il significato da solo:
ogni stato ha una parola ("Waiting for the briefing", "Within limits") e ogni
differenza ha il suo segno nel testo.

**The Neutral Ground Rule.** Fondi e schede sono grigi neutri, al massimo
appena caldi (pietra). Niente navy, niente ardesia, niente crema o carta
gialla nell'interfaccia; il bianco pieno non si usa nel tema Giorno, e bianco
e nero puri restano al pulsante primario del tema Notte e ai documenti
stampati.

## Typography

**Testo:** Public Sans (400, 500, 600), fallback system-ui.
**Cifre e codici:** JetBrains Mono (400, 500, 600) con cifre tabellari.
**Documenti:** Courier.

I due caratteri sono serviti dal sito (woff2 in `fonts/`, licenza OFL), non
da Google Fonts: il sito deve funzionare anche in hangar con rete scarsa.

**Character:** Public Sans e' il carattere dei moduli e dei servizi pubblici,
chiaro e senza vezzi; JetBrains Mono rende i numeri come su un display di
bordo, con lo zero distinto dalla O.

### Hierarchy
- **Title** (600, 26px/32px, -0.01em): il titolo della schermata, un solo h1.
- **Section** (400, 20px/26px, colore muted): titoli delle aree grandi
  (Profile, ACV standard routes).
- **Card title** (600, 16px/22px): titolo di una scheda.
- **Body** (400, 14px/20px): testo, etichette di riga, note. Sui dispositivi
  touch 15px.
- **Small** (400, 12px/16px): etichette sopra i campi, meta, unita'. Niente
  sotto gli 11px.
- **Figure** (JetBrains Mono, 14px, tnum): valori nelle righe chiave-valore,
  nei campi e nelle tabelle.
- **Figure lead** (JetBrains Mono, 500, 18px): i valori del totalizzatore
  carburante e delle strisce.
- I campi di testo restano a 16px su iPad e telefono, per evitare lo zoom.

### Named Rules
**The Figure Rule.** Ogni numero, codice ICAO, marca, orario, frequenza e
prua va in JetBrains Mono a cifre tabellari. Le frasi no: un risultato di
calcolo si scrive come righe etichetta (Public Sans) e valore (Mono), mai come
una frase intera in monospazio.

**The Sentence Case Rule.** Etichette, titoli, pulsanti e intestazioni di
tabella in maiuscolo solo all'inizio della frase. Nessuna etichetta maiuscola
spaziata. Le sigle aeronautiche (ICAO, METAR, TAF, NOTAM, TOC, MAP, RPM)
restano maiuscole perche' sono sigle.

## Layout

- **Guscio:** una rail di icone di 56px a sinistra (Flights, New flight,
  Manuals; tema e account in basso) sullo stesso fondo della pagina, con un
  filetto. Ogni icona ha il suo nome come tooltip e nome accessibile. Sul
  telefono la rail diventa una barra in alto con le stesse icone.
- **Area di lavoro:** padding 32px (16px sul telefono), tutta la larghezza
  disponibile; i blocchi in una riga condividono bordi sinistro e destro.
- **Wizard:** gli 8 step come schede di testo in una riga sopra il titolo,
  con la riga d'accento sotto quello in corso; sul telefono la riga scorre di
  lato dentro se stessa, mai la pagina. Indietro e Avanti in fondo.
- **Griglie:** spazio unico di 24px in orizzontale e in verticale. Le schede
  sorelle (Cruise power, Trip, Alternate) stanno in tre colonne uguali; due
  colonne sotto i 1100px; una sul telefono.
- **Telefono:** il blocco che risponde alla domanda della schermata sale in
  cima (il totalizzatore carburante nello step 2); le strisce dei voli
  diventano schede a due righe con l'azione a tutta larghezza.

## Elevation & Depth

Superfici piatte. La profondita' e' un gradino di luminosita'.
- **Notte:** schede piu' scure del fondo (#111013 su #171719) con un'ombra
  larga e tenue `0 12px 28px rgba(0,0,0,.2)`, senza filetto.
- **Giorno:** schede pietra chiaro con filetto di 1px (#d7d7d2), senza ombra.
- **Galleggiano** solo menu, pop-over, tooltip e finestre di dialogo.
- **Focus:** la riga d'accento sul bordo del campo; da tastiera un anello di
  2px nel colore d'accento.

## Shapes

Angoli stretti: 6px per schede e campi, 4px per le pastiglie di stato, pillola
intera solo per i pulsanti. Bordi di 1px. Tratteggio solo nelle griglie dei
grafici e nelle zone di caricamento file.

## Components

### Buttons
- **Shape:** pillola, 34px con il mouse, almeno 44px al tocco.
- **Default:** trasparente con bordo control, testo 500.
- **Primary:** inchiostro invertito (bianco in Notte, quasi nero in Giorno).
  Uno solo per schermata.
- **Press / Focus:** scala 0.97 alla pressione (140 ms, curva ease-out
  forte); hover solo con mouse.

### Status pills
Altezza 22px, angoli 4px, testo 12px 500 nel colore dello stato su fondo
tenue dello stesso colore. Solo dentro le righe o accanto a un valore, mai
sopra un titolo.

### Cards
Superficie, angoli 6px, titolo card-title con padding 14px 20px. Le righe
interne sono righe chiave-valore alte 32px separate da un filetto rule:
etichetta a sinistra in muted, valore a destra in Figure. La nota sulle fonti
(POH fig. 5-1, AFM fig. 5-6) chiude la scheda in Small faint.

### Inputs / Fields
Etichetta Small sopra il campo; campo 36px (44px al tocco), bordo control,
valore in Figure, unita' in Small faint allineata a destra dentro il campo.
Calcolati e in sola lettura: fondo raised, bordo border, testo muted.

### File da caricare (Step 6, carte degli aeroporti)
Tre gruppi sorelle in tre colonne (una sola quando la colonna e' stretta):
etichetta Small, zona tratteggiata che dice quante carte mancano ("2 of 2
charts" a solid e faint quando e' piena, senza hover ne' pressione), riga di
stato, poi una riga per carta: miniatura 48x36, nome del file in Body, cestino
(`btn icona pericolo`). Un file lasciato fuori e' un avviso ambra col punto
(`mb-status avviso`), un file illeggibile un errore: mai scartato in silenzio.

### Navigation
- **Rail:** icone outline 18px in faint; quella attiva in text con la riga
  d'accento di 1px sul bordo della rail. Nella pagina della Dashboard la riga e'
  un elemento solo che scivola alla voce nuova (260 ms, ease-in-out, come la
  riga sotto gli step; sul telefono sotto la voce, di lato). Resta stretta (44px, icone al centro
  con lo stesso vuoto ai due lati, 11px; icone di 22px) e si allarga a 248px solo al
  passaggio del cursore (anche il trackpad dell'iPad; al tocco no). E' un
  pannello fisso sopra la pagina che cresce lui stesso in larghezza (240 ms):
  la colonna della pagina resta di 44px e il contenuto non si sposta. Le icone
  non si spostano e crescono del 15%, accanto compaiono i nomi, il logo cresce
  verso destra. Sul telefono la rail e' una barra in alto e non si allarga.
- **Step tabs:** numero in Mono e nome; completati in muted, futuri in faint,
  quello in corso in text con la riga d'accento sotto, larga quanto
  l'etichetta.

### Manuals
La sezione dei manuali, nella pagina della Dashboard (voce Manuals della
rail, indirizzo `#/manuals`): titolo e una riga di descrizione come le altre
schermate, poi una categoria per scaffale (titolo di sezione col numero in
Mono, una riga in dim), affiancate finche' c'e' posto. Ogni manuale e' la sua
copertina (carta su fondo dell'interfaccia, angoli di 4px, filetto; nel tema
Notte l'ombra delle schede), sotto il nome in 14px 600 con le marche in Mono,
modello ed edizione in dim, una nota in faint. Alla pressione la copertina
scende a 0.97; col mouse il filetto si accende. Le voci vengono da
`data/manuali/elenco.json`.

### Dashboard header (signature)
Una scheda alta, "la carta delle rotte dal campo di casa": a sinistra l'ora
UTC in Mono, il saluto (titolo), l'account e "New flight"; dietro, a destra,
la rete delle rotte che partono dal campo, disegnate dai loro NavLog con
cerchi di distanza a 25/50/100/150 NM e gli assi tratteggiati, come un radar.
Le rotte standard dell'aeroclub in faint con il nome del loro campo, i voli
salvati nel colore d'accento (l'ultimo piu' marcato); senza voli salvati le
standard prendono l'accento. Sotto, il riepilogo in quattro caselle: prossimo
volo (data del briefing e decollo), pronti, in attesa, miglia pianificate.
Le sigle non si sovrappongono: ognuna prende la prima posizione libera attorno
al suo punto (da altre sigle, dai punti e dal saluto), altrimenti non si
scrive. Movimento: allo scorrimento la rete scorre al 30% della pagina (solo
transform); il puntatore non la muove; alla prima apertura della visita le rotte si
disegnano a ventaglio e testo e caselle salgono di 6px; il campo ha un faro
che pulsa piano. Con "riduci movimento" tutto fermo.

Il saluto usa il nome di battesimo dell'account (mai scritto nel codice): una
frase per caricamento della pagina, scelta a caso fra il saluto dell'ora del
dispositivo (Good morning fino alle 12, Good afternoon fino alle 18, Good
evening dopo) e le frasi di SALUTI_DASHBOARD in index.html. Tono da cockpit:
sobrio, niente battute.

### Flight strips (signature, Dashboard)
Una striscia per volo, come le strisce di progresso volo dei controllori:
la miniatura della traccia, caselle separate da filetti per marca e modello,
rotta (DEP → ARR, alternato, waypoint in Mono), stato con data, e l'azione del
momento ("Update weather" per chi aspetta il briefing: METAR e TAF della rotta
da Skybrief, e il volo diventa pronto; "Documents" per chi e' pronto). Le
azioni stanno su una riga: quella del momento piena, "Update weather" a
contorno, "Edit" come testo, e Delete come icona del cestino oltre un filo
sottile (rossa al passaggio del mouse, con conferma). Su iPad e schermi medi la miniatura e' alta due righe e le azioni
stanno sotto; sul telefono: stato in alto, miniatura e rotta, due caselle di
dati, azioni a tutta larghezza.

### Save e uscita dal volo
Save sta in fondo alla riga degli step, allineato a destra: un pulsante a
contorno che salva e lascia dove si e'. Un puntino d'accento davanti a Save
segna le modifiche non salvate; salvando il puntino resta e diventa verde con
"Saved", fino alla modifica successiva. Salvando il puntino resta fermo e
cambia colore, e dal puntino un'onda verde molto tenue (ok-bg) riempie tutto
il pulsante; quando arriva ai bordi questi si accendono di verde (ok), in 420 ms. Un volo riaperto gia' salvato e' verde senza onda; con "riduci
movimento" niente onda. Chi lascia il
volo con modifiche vede una finestra (riquadro raised, entra con scala .97 e
opacita' in 150 ms): Save, Don't save, Cancel. Il menu "…" tiene solo quello
che non c'e' altrove: Document Preview, Documents e le voci del conto.

### Track thumbnail
La forma della rotta dai punti del volo, in ordine: ogni tratta con la sua
rotta magnetica e la sua distanza dal NavLog (senza vento). Linea d'accento
1.5px, cerchio vuoto alla partenza, punto pieno all'arrivo; un giro che torna
al campo si chiude distribuendo lo scarto lungo la strada. Fondo raised nelle
strisce, nessun fondo nelle righe delle rotte standard.

### ACV standard routes (Import)
Nella pagina Import, in una scheda tutta loro: tutte le rotte di
rotte-acv.js, una scheda ciascuna con la traccia, il nome, la distanza e i
punti, e una ricerca per nome o waypoint. La scelta e' la riga d'accento sotto
la scheda; toccandola di nuovo si toglie. Sotto, la traccia in grande, i
punti in Mono e la tabella dei waypoint chiusa. Il NavLog di ForeFlight sta
in un riquadro separato e lo sostituisce se caricato dopo.

### Testi
Import e wizard non spiegano da dove arrivano i dati ne' cosa si calcola:
restano etichette, placeholder essenziali e messaggi di stato, avviso ed
errore. Le spiegazioni stanno nel manuale.

### Documents
La pagina dei tre documenti di un volo (OFP, NAV-FLIGHTPLAN, navlog
dell'Aeroclub Varese): una riga per documento con icona del file, titolo,
descrizione, nome del file in Mono e il suo pulsante Download; in testa
"Download all" (primario) e "Edit flight", sopra il ritorno a Flights.
Indirizzo per volo #/flights/<id>/documents. E' l'unico punto da cui si
scaricano i documenti.

### Vertical profile (signature, Navlog)
Il profilo del volo in scala sulla rotta del navplan, tratta per tratta, con
le quote della colonna Alt.: si ridisegna mentre si scrive. Salita col
gradiente della salita del piano (AFM fig. 5-6, stesso TOC del carburante),
discese a 500 ft/min, discesa finale sul campo (TOD); tacche ai waypoint con i
nomi che non si sovrappongono, il touch & go evidenziato, scala delle quote a
sinistra in Mono. La linea e' la serie principale, nel colore d'accento; una
quota che la tratta non permette di raggiungere diventa ambra (--warn) con la
quota voluta tratteggiata. Collegato alla tabella: la riga in cui si scrive
evidenzia la sua tratta (fondo raised), toccare una tratta porta alla sua
casella Alt. Su tablet e desktop resta fermo in alto mentre si scorrono le
tratte e si restringe seguendo lo scorrimento (disegno da 170 a 88 px, titolo
da 20 a 15 px), ridisegnato e non scalato: cifre e linee restano della loro
misura. Lo spazio nella pagina non cambia, quindi la tabella non salta. Sul
telefono scorre con la pagina, intero.

### Fuel totalizer
Il piano carburante come lo stampa l'OFP, in una fila di caselle: Taxi, Trip,
Contingency, Alternate, Final reserve, Minimum required (fondo raised), Extra
(con il segno +), Block. Litri in Figure lead, minuti sotto. I totali si
calcolano dalle voci mostrate.

### Documenti stampati
OFP, NAV-FLIGHTPLAN e Navigation Log: nero su bianco, Courier, tabelle a
riquadri, righe "...." da compilare a mano. Non seguono il tema
dell'interfaccia.

### Manuale sfogliabile (manuale.html)
Un libro su un tavolo (modalita' Read di Impeccable): la cornice segue i token
dell'interfaccia, la carta resta carta in entrambi i temi.
- **Cornice:** barra con indice, posizione in lettura (sezione e paragrafo),
  pagina, PDF, tema; sotto, il nome della sezione in lettura, lo stepper delle
  sezioni (un trattino di 2px per sezione, tutti uguali: le lette piene, quella
  in lettura che si riempie d'accento con le sue pagine, le altre accennate;
  toccandolo o trascinandolo si va a una sezione, con la bolla di pagina e
  titolo) e un anello di 18px con il numero di pagina. Solo scaleX e
  opacita'.
- **Indice laterale:** voci con numero e pagina in Figure; la voce in lettura
  segnata dalla riga d'accento, non da un fondo colorato.
- **Carta:** Inter per il testo, blu inchiostro (#1f3a5f) per titoli e
  struttura, ruggine (#c2410c) per numeri di passo e richiami. Apertura di
  sezione con il numero nel blocco blu; la stessa forma torna nei segnalibri:
  linguette che escono dal taglio del libro, una per sezione alla stessa
  altezza in tutto il libro, angoli esterni arrotondati, solo il nome breve in
  maiuscolo piccolo. Quella della sezione in lettura e' ruggine; a destra le
  sezioni che vengono, a sinistra quelle passate, blu. Avvisi WARNING /
  CAUTION / NOTE in riquadri interi con filetto sottile e segno disegnato.
- **Movimento:** il foglio si arrotola come la carta (la piega a cilindro di
  sfoglia.js, `curva:true`): si prende in qualsiasi punto e segue il dito,
  lasciato e' portato da una molla che si posa con un filo di slancio. Le
  copertine girano rigide sulla costola. Le ombre (cilindro, lembo, gola,
  lamina) crescono e calano con continuita' con la geometria: nessuna si
  accende o salta di pagina in un fotogramma. L'ombra del ricciolo ha il
  massimo sul suo colmo ed e' larga 2,5 raggi; il retro del foglio ripiegato
  e' il 7% piu' scuro della pagina. Il lembo getta un'ombra sola, con la sua
  forma esatta e il bordo sfumato, attaccata al suo bordo su tutti i lati e
  continua da una pagina all'altra e oltre la piega, sulla carta che si alza;
  una luce sola per tutte le ombre. Il lembo sta in una scena sua sopra le
  fasce del cilindro e la sua ombra fuori dalla scena 3D, cosi' il browser
  non taglia ne' l'uno ne' l'altra. Il testo del foglio resta nitido quanto la pagina vera:
  le copie sono dipinte alla scala dello schermo, il libro sta su pixel
  interi, e la parte distesa e' ritagliata dalla piega senza rotazioni. Tastiera senza animazione;
  "riduci movimento" solo dissolvenze.
- **Apertura:** dalla sezione Manuals ogni manuale si apre sopra la pagina, in
  un riquadro (`manuale.html?embed=1&libro=...`), mai in una scheda nuova: il
  foglio resta com'e' e Close o Esc riportano dov'eravamo.
- **Flight Manual ricostruito** (`?libro=afm-ccaf`): le pagine sono quelle
  digitali (impaginazione "media"); nella barra l'interruttore **Original /
  Digital** (i due nomi ai lati, quello in vista in text; la levetta scorre in
  200 ms ease-out e la pista prende l'accento su Digital) mostra al posto di
  ogni pagina la scansione originale intera e diritta, e ritorno. La scelta
  resta per la volta dopo. Al tocco la pagina cambia in dissolvenza (160 ms),
  da tastiera (O) subito.

### Rotta AV
La rotta dell'aeroclub resta solo nella pagina di accesso, disegnata una
volta con un tratto di 1.5px nel colore d'accento, senza alone; assente con
"riduci movimento".

### Passaggi fra schermate e tema
- **Fra pagine** (accesso, Dashboard, import, foglio): View Transitions fra
  documenti; la rail resta ferma, il contenuto sfuma e sale di 6 px (220 ms).
- **Fra step**, a mano: il foglio esce verso il lato da cui si arriva (100 ms)
  e il nuovo entra dall'altro (230 ms, ease-out); la riga d'accento sotto gli
  step scivola fino al nuovo (260 ms, ease-in-out). Da tastiera nessun
  movimento.
- **Fra Dashboard e foglio**: dissolvenza con il nuovo che sale.
- **Tema**: il pulsante apre la scelta (Night, Day, Match system); il nuovo
  tema si allarga come un cerchio dal pulsante (450 ms). Il cerchio e'
  un'animazione CSS (vt-cerchio) sullo pseudo-elemento della View
  Transition, con centro e raggio in tre variabili su <html>: non si anima da
  JavaScript, che Safari non esegue ovunque. Senza View Transitions lo stesso
  cerchio lo disegna un velo del colore nuovo.
- **Fra Dashboard e Manuals**: il contenuto scorre nel verso della rail (verso
  Manuals il vecchio esce in alto, 140 ms, e il nuovo sale di 48 px, 260 ms
  ease-out; tornando il contrario; sul telefono di lato) e la riga d'accento
  scivola alla voce nuova. Dal foglio la dissolvenza solita; da tastiera nessun
  movimento.
- Con "riduci movimento" restano solo le dissolvenze.

## Do's and Don'ts

### Do:
- **Do** segnare ogni selezione con la sola riga d'accento di 1px (The One Line Rule).
- **Do** scrivere numeri, codici ICAO, marche, orari e frequenze in JetBrains Mono a cifre tabellari (The Figure Rule).
- **Do** mettere a ogni stato una parola e a ogni differenza il suo segno (The Never Alone Rule).
- **Do** mostrare in ambra o rosso, nel sito e nel documento, ogni dato stimato, fuori tabella, mancante o in conflitto.
- **Do** dare a ogni controllo almeno 44px al tocco e una risposta alla pressione (scala 0.97).
- **Do** animare solo con uno scopo, sotto 300 ms, con le curve --ease-out, --ease-in-out o --ease-drawer.
- **Do** controllare ogni modifica in Notte, in Giorno e su telefono, e passarla con `inspect.mjs --app` della Taste Skill.

### Don't:
- **Don't** usare gradienti, aloni, neon, vetro o `backdrop-filter`, griglie di sfondo.
- **Don't** usare fondi navy, ardesia, crema o carta calda nell'interfaccia (The Neutral Ground Rule).
- **Don't** usare etichette maiuscole spaziate o testo sotto gli 11px.
- **Don't** scrivere frasi intere in monospazio.
- **Don't** mettere ombre sulle schede del tema Giorno, ne' bordo e ombra insieme.
- **Don't** usare il rosso dell'aeroclub come colore di allarme o decorazione.
- **Don't** usare saluti, schede di benvenuto illustrate o pastiglie piene per lo step attivo.
- **Don't** applicare il tema scuro o chiaro ai documenti stampati.
- **Don't** usare hover sui dispositivi touch, ease-in o `transition: all`.
