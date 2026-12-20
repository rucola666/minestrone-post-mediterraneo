// Stato della vista dentro il link (così si può condividere) e "già visti" salvati sul telefono.

export const COLONNE_DESKTOP = [4, 6, 8, 10];
export const RESE = ['mezzitoni', 'tratto', 'silhouette'];
export const COLONNE_TELEFONO = { min: 2, max: 5 };
const partenza = (telefono) => ({ tag: [], col: telefono ? 3 : 6, ord: 'crono', verso: 'cresc', resa: 'silhouette' });

/** Legge il link (la parte dopo "?"). Ciò che non è valido torna al valore di partenza. */
export function leggiStato(search, telefono) {
  const p = new URLSearchParams(search);
  const s = partenza(telefono);
  s.tag = [...new Set(p.getAll('tag').map((t) => t.trim()).filter(Boolean))];
  const col = Number(p.get('col'));
  const valida = telefono ? Number.isInteger(col) && col >= COLONNE_TELEFONO.min && col <= COLONNE_TELEFONO.max
    : COLONNE_DESKTOP.includes(col);
  if (valida) s.col = col;
  if (p.get('ord') === 'reg') s.ord = 'reg';
  if (p.get('verso') === 'decr' || p.get('ord') === 'decr') s.verso = 'decr'; // ord=decr: link di prima
  const resa = p.get('resa') ?? (p.get('tratto') === '1' ? 'tratto' : null); // tratto=1: link di prima
  if (!telefono && RESE.includes(resa)) s.resa = resa;
  return s;
}

/** Scrive lo stato nel link, tralasciando i valori di partenza. */
export function scriviStato(stato, telefono = false) {
  const base = partenza(telefono);
  const p = new URLSearchParams();
  for (const t of stato.tag) p.append('tag', t);
  if (stato.col !== base.col) p.set('col', stato.col);
  if (stato.ord !== base.ord) p.set('ord', stato.ord);
  if (stato.verso !== base.verso) p.set('verso', stato.verso);
  if (stato.resa !== base.resa) p.set('resa', stato.resa);
  const q = p.toString();
  return q ? `?${q}` : '';
}

/** Oggetti di cui si è già aperta la scheda. Se la memoria non c'è o è rotta, vale solo per questa visita. */
export function visti(memoria = globalThis.localStorage) {
  const CHIAVE = 'cm-visti';
  let insieme;
  try { insieme = new Set(JSON.parse(memoria?.getItem(CHIAVE) ?? '[]')); } catch { insieme = new Set(); }
  return {
    ha: (uid) => insieme.has(uid),
    segna(uid) {
      insieme.add(uid);
      try { memoria?.setItem(CHIAVE, JSON.stringify([...insieme])); } catch { /* memoria piena o vietata */ }
    },
  };
}
