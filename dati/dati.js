// Lettura dei dati esportati dall'archivio (formato "cm-sito/1").
// Non serve modificarlo: per aggiornare i dati basta sostituire archivio.json e la cartella oggetti/.

const BASE = new URL('./', import.meta.url);

/** Tutto l'archivio: { oggetti: [...], campi: {...}, viste: [...] } */
export async function caricaArchivio() {
  const r = await fetch(new URL('archivio.json', BASE));
  return r.json();
}

/** Indirizzo di un'immagine. quadrante: 'mezzitoni' | 'tratto' | 'silhouette-piena' */
export function urlImmagine(oggetto, idImmagine, quadrante = 'mezzitoni') {
  return new URL(`oggetti/${oggetto.cartella}/web/${idImmagine}/${quadrante}.webp`, BASE).href;
}
