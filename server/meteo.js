/* METEO AUTOMATICO — METAR, TAF e NOTAM da Skybrief (api.skybrief.it)

   Il foglio di volo chiede GET /api/meteo?icao=LILN,LIPO,... e riceve, per ogni
   aeroporto, le risposte di Skybrief cosi' come sono (METAR con le ultime
   osservazioni, TAF, NOTAM) o il loro errore. La chiave non passa mai dal
   browser: e' il segreto SKYBRIEF_KEY del progetto Cloudflare Pages, e la usa
   solo questo file. La rotta sta dietro l'accesso come tutte le /api/.

   Le risposte restano in memoria due minuti per indirizzo (anche i "non c'e'":
   un campo senza TAF non lo avra' fra dieci secondi), cosi' piu' piloti che
   chiedono lo stesso aeroporto, o lo stesso pilota che ripreme il pulsante, non
   consumano chiamate. */
const json = (dati, stato = 200) => new Response(JSON.stringify(dati), {
  status: stato, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
});
const BASE = 'https://api.skybrief.it/v1';
const ICAO = /^[A-Z]{4}$/;
const MAX_AEROPORTI = 12;
const DURATA = 120e3;
const MEMORIA = new Map();            // percorso -> { t, r }

async function chiedi(env, percorso, durata = DURATA) {
  const ora = Date.now(), m = MEMORIA.get(percorso);
  if (m && ora - m.t < durata) return m.r;
  let r;
  try {
    const res = await fetch(BASE + percorso, { headers: { Authorization: 'Bearer ' + env.SKYBRIEF_KEY, Accept: 'application/json' } });
    let dati = null; try { dati = await res.json(); } catch (e) { /* risposta non JSON */ }
    r = { ok: res.ok, stato: res.status, dati };
  } catch (e) {
    r = { ok: false, stato: 0, dati: { error: { code: 'network', message: 'Skybrief is not reachable.' } } };
  }
  // si ricordano le risposte vere (anche 404/503 "non c'e'"), non i guasti di rete o della chiave
  if (r.stato && r.stato !== 401 && r.stato !== 429 && r.stato < 500 || r.stato === 503) MEMORIA.set(percorso, { t: ora, r });
  if (MEMORIA.size > 500) MEMORIA.delete(MEMORIA.keys().next().value);
  return r;
}

export async function meteo(request, env) {
  if (!env.SKYBRIEF_KEY) return json({ errore: 'Automatic weather is not set up on this site (secret SKYBRIEF_KEY missing).' }, 503);
  const url = new URL(request.url);
  const codici = [...new Set(String(url.searchParams.get('icao') || '').toUpperCase().split(/[\s,]+/).filter((c) => ICAO.test(c)))].slice(0, MAX_AEROPORTI);
  if (!codici.length) return json({ errore: 'No ICAO code requested.' }, 400);
  const voce = async (tipo, c) => {
    const r = await chiedi(env, `/${tipo}?icao=${c}`);
    return r.ok ? r.dati : { errore: (r.dati && r.dati.error) || { code: 'http_' + r.stato, message: 'Skybrief error ' + r.stato } };
  };
  const aeroporti = {};
  /* elenco: gli aeroporti di cui Skybrief ha il meteo. Serve al foglio per
     cercare il METAR del campo piu' vicino quando uno della rotta non ce l'ha
     (Bresso -> Linate); cambia di rado, si tiene un'ora. */
  const [elenco] = await Promise.all([
    chiedi(env, '/airports', 3600e3).then((r) => (r.ok && r.dati && Array.isArray(r.dati.airports)) ? r.dati.airports : []),
    ...codici.map(async (c) => {
      const [metar, taf, notam] = await Promise.all(['metar', 'taf', 'notam'].map((t) => voce(t, c)));
      aeroporti[c] = { metar, taf, notam };
    })
  ]);
  return json({ ora: new Date().toISOString(), fonte: 'Skybrief', aeroporti, elenco });
}
