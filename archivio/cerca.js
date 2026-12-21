// Motore di ricerca della pagina di ambiguazione. Non tocca la pagina: riceve dati, restituisce dati.
// Un "tag" è qualsiasi parola chiave: i tag dei partecipanti, i dati nativi brevi, le parole della descrizione.

/** Minuscole, senza accenti, spazi compattati: così "Città" e "citta" sono lo stesso tag. */
export function normalizza(s) {
  return String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

// Dati nativi che diventano tag interi (la descrizione invece si spezza in parole).
const NATIVI_TAG = ['titolo', 'tipologia', 'cultura', 'luogo_rinvenimento', 'luogo_conservazione',
  'soggetti_fonte', 'materiali', 'tecniche', 'categoria', 'datazione'];

const valori = (v) => {
  if (v == null || v === '') return [];
  if (Array.isArray(v)) return v.flatMap(valori);
  if (typeof v === 'object') return 'valore' in v ? valori(v.valore) : [];
  return [String(v)];
};
const tuttiIValori = (gruppi) => Object.values(gruppi ?? {}).flatMap(valori);

/** Prepara una volta sola, all'apertura della pagina, tutto ciò che serve per cercare. */
export function costruisciIndice(oggetti) {
  const etichette = new Map(); // tag normalizzato → testo da mostrare (solo tag suggeribili)
  const conteggio = new Map(); // tag normalizzato → in quanti oggetti compare
  const voci = [];
  for (const oggetto of oggetti) {
    const immagini = (oggetto.immagini ?? []).filter((i) => i.tassonomie)
      .map((i) => ({ id: i.id, tag: new Set(tuttiIValori(i.aggiunti).map(normalizza)) }));
    if (!immagini.length) continue;
    const n = oggetto.nativi ?? {};
    const testiOggetto = [...tuttiIValori(oggetto.aggiunti), ...NATIVI_TAG.flatMap((k) => valori(n[k]))];
    const testiImmagini = (oggetto.immagini ?? []).flatMap((i) => tuttiIValori(i.aggiunti));
    const visti = new Set();
    for (const t of [...testiOggetto, ...testiImmagini]) {
      const k = normalizza(t);
      if (!k) continue;
      if (!etichette.has(k)) etichette.set(k, t.trim());
      if (!visti.has(k)) { visti.add(k); conteggio.set(k, (conteggio.get(k) ?? 0) + 1); }
    }
    const scelta = oggetto.copertina?.immagine;
    const principale = (immagini.find((i) => i.id === scelta)
      ?? immagini.find((i) => oggetto.immagini.find((x) => x.id === i.id)?.ruolo === 'principale')
      ?? immagini[0]).id;
    const anno = Number.isFinite(n.datazione?.da) ? n.datazione.da : null;
    voci.push({
      oggetto, immagini, principale, anno,
      tagOggetto: new Set(testiOggetto.map(normalizza)),
      paroleDescrizione: new Set(normalizza(valori(n.descrizione).join(' ')).split(/[^\p{L}\p{N}]+/u).filter(Boolean)),
    });
  }
  return { voci, etichette, conteggio };
}

const haTag = (voce, k) => voce.tagOggetto.has(k) || voce.paroleDescrizione.has(k)
  || voce.immagini.some((i) => i.tag.has(k));

/** Gli oggetti che hanno tutti i tag, ognuno con le immagini da mostrare. */
export function filtra(indice, tag) {
  const chiavi = [...new Set(tag.map(normalizza).filter(Boolean))];
  const out = [];
  for (const voce of indice.voci) {
    if (!chiavi.every((k) => haTag(voce, k))) continue;
    const foto = voce.immagini.filter((i) => chiavi.some((k) => i.tag.has(k))).map((i) => i.id);
    out.push({ oggetto: voce.oggetto, immagini: foto.length ? foto : [voce.principale] });
  }
  return out;
}

/** Tag possibili per il testo scritto, solo se sommati a quelli scelti danno ancora risultati. */
export function suggerisci(indice, tag, testo, max = 8) {
  const q = normalizza(testo);
  if (!q) return [];
  const scelti = new Set(tag.map(normalizza));
  const voci = indice.voci.filter((v) => [...scelti].every((k) => haTag(v, k)));
  const candidati = [];
  for (const [k, etichetta] of indice.etichette) {
    if (scelti.has(k) || !k.includes(q)) continue;
    const quanti = voci.filter((v) => v.tagOggetto.has(k) || v.immagini.some((i) => i.tag.has(k))).length;
    if (quanti) candidati.push({ etichetta, quanti, inizia: k.startsWith(q) });
  }
  candidati.sort((a, b) => (b.inizia - a.inizia) || (b.quanti - a.quanti) || a.etichetta.localeCompare(b.etichetta, 'it'));
  return candidati.slice(0, max).map((c) => c.etichetta);
}

/**
 * campo 'crono': anno di inizio della datazione; chi non ha anno va sempre in fondo.
 * campo 'reg': ordine di registrazione (l'uid dell'oggetto è un ULID: cresce con la data in cui è stato registrato).
 */
export function ordina(risultati, campo = 'crono', verso = 'cresc') {
  const segno = verso === 'decr' ? -1 : 1;
  if (campo === 'reg') {
    return [...risultati].sort((a, b) => segno * (a.oggetto.uid < b.oggetto.uid ? -1 : a.oggetto.uid > b.oggetto.uid ? 1 : 0));
  }
  const anno = (r) => (Number.isFinite(r.oggetto.nativi?.datazione?.da) ? r.oggetto.nativi.datazione.da : null);
  return [...risultati].sort((a, b) => {
    const x = anno(a), y = anno(b);
    if (x === null || y === null) return (x === null) - (y === null);
    return segno * (x - y);
  });
}
