// Pagina di ambiguazione (area di Rocco): cerca a tag, griglia di immagini, rese che si rivelano.
// La logica di ricerca è in cerca.js, il link condivisibile e i "già visti" in stato.js.
import { caricaArchivio, urlImmagine } from '../dati/dati.js';
import { apriScheda } from '../scheda/scheda.js';
import { costruisciIndice, filtra, suggerisci, ordina, normalizza } from './cerca.js';
import { leggiStato, scriviStato, visti, COLONNE_DESKTOP, COLONNE_TELEFONO } from './stato.js';

const $ = (id) => document.getElementById(id);
const campo = $('cerca'), lista = $('suggerimenti'), scelti = $('tag-scelti');
const griglia = $('griglia'), conta = $('conta'), vuoto = $('vuoto');
const campoOrdine = $('campo-ordine'), verso = $('verso'), rese = $('rese'), pallini = $('colonne');

const misuraTelefono = matchMedia('(max-width: 699px)');
const giaVisti = visti();
const tocco = matchMedia('(hover: none)'); // telefono e tablet: i "già visti" valgono solo qui
const LARGHEZZA_MINIMA = 90; // px: sotto questa larghezza una colonna non scende (desktop)

const archivio = await caricaArchivio();
const indice = costruisciIndice(archivio.oggetti);
const perUid = new Map(archivio.oggetti.map((o) => [o.uid, o]));

let telefono = misuraTelefono.matches;
let stato = leggiStato(location.search, telefono);

// ---------- Stato → pagina ----------

function aggiornaLink() {
  history.replaceState(null, '', location.pathname + scriviStato(stato, telefono) + location.hash);
}

function disegna() {
  const risultati = ordina(filtra(indice, stato.tag), stato.ord, stato.verso);
  const nImmagini = risultati.reduce((n, r) => n + r.immagini.length, 0);
  conta.textContent = `${risultati.length} ${risultati.length === 1 ? 'oggetto' : 'oggetti'} · ${nImmagini} ${nImmagini === 1 ? 'immagine' : 'immagini'}`;
  vuoto.hidden = risultati.length > 0;

  // Griglia "a cascata" (come nel sito di metà laboratorio): colonne di pari larghezza, ogni immagine
  // con le sue proporzioni, messa nella colonna più corta così l'ordine di lettura resta da sinistra a destra.
  // Resa scelta > al passaggio del mouse: Mezzitoni > tratto, Tratti > mezzitoni, Silhouette > mezzitoni.
  // Sul telefono un oggetto già aperto nella scheda resta in mezzitoni (segno che è già stato navigato).
  const resaBase = { mezzitoni: 'mezzitoni', tratto: 'tratto', silhouette: 'silhouette-piena' }[stato.resa];
  const resaPassaggio = stato.resa === 'mezzitoni' ? 'tratto' : 'mezzitoni';
  const n = colonneEffettive();
  const colonne = Array.from({ length: n }, () => { const c = document.createElement('div'); c.className = 'colonna'; return c; });
  const altezze = new Array(n).fill(0);
  for (const { oggetto, immagini } of risultati) {
    for (const id of immagini) {
      const dati = oggetto.immagini.find((i) => i.id === id) ?? {};
      const proporzione = dati.larghezza && dati.altezza ? dati.altezza / dati.larghezza : 1;
      const b = document.createElement('button');
      b.className = 'casella';
      b.dataset.uid = oggetto.uid;
      b.dataset.img = id;
      b.title = oggetto.titolo;
      b.setAttribute('aria-label', oggetto.titolo);
      b.style.aspectRatio = dati.larghezza && dati.altezza ? `${dati.larghezza} / ${dati.altezza}` : '1';
      b.style.viewTransitionName = `c-${oggetto.uid}-${id}`.replace(/[^\w-]/g, '_');
      const base = new Image(), rivela = new Image();
      base.className = 'base'; rivela.className = 'rivela';
      base.alt = rivela.alt = ''; base.loading = rivela.loading = 'lazy'; base.decoding = rivela.decoding = 'async';
      base.draggable = rivela.draggable = false;
      base.src = urlImmagine(oggetto, id, tocco.matches && giaVisti.ha(oggetto.uid) ? 'mezzitoni' : resaBase);
      rivela.src = urlImmagine(oggetto, id, resaPassaggio);
      b.append(base, rivela);
      const i = altezze.indexOf(Math.min(...altezze));
      colonne[i].append(b);
      altezze[i] += proporzione;
    }
  }
  griglia.style.setProperty('--col', n);
  griglia.replaceChildren(...colonne);
  disegnaPallini();
  rese.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.resa === stato.resa)));
  disegnaTag();
}

/** Colonne davvero usate: su desktop non più di quante ne stanno a LARGHEZZA_MINIMA px l'una. */
function colonneEffettive() {
  if (telefono) return stato.col;
  const larghezza = griglia.clientWidth || window.innerWidth;
  return Math.max(1, Math.min(stato.col, Math.floor(larghezza / LARGHEZZA_MINIMA)));
}

function disegnaPallini() {
  const massimo = Math.max(1, Math.floor((griglia.clientWidth || window.innerWidth) / LARGHEZZA_MINIMA));
  pallini.querySelectorAll('button').forEach((b) => {
    const n = Number(b.dataset.col);
    b.setAttribute('aria-pressed', String(n === stato.col));
    b.disabled = n > massimo && n !== stato.col; // non ci stanno nella finestra
  });
}

function disegnaTag() {
  scelti.replaceChildren(...stato.tag.map((t) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pillola';
    b.setAttribute('aria-label', `Togli il tag ${t}`);
    const testo = document.createElement('span'); testo.textContent = t;
    const x = document.createElement('span'); x.textContent = '×'; x.setAttribute('aria-hidden', 'true');
    b.append(testo, x);
    b.addEventListener('click', () => togliTag(t));
    li.append(b);
    return li;
  }));
}

function cambia(modifica, { animata = false } = {}) {
  modifica();
  aggiornaLink();
  if (animata && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.startViewTransition(disegna);
  } else {
    disegna();
  }
}

// ---------- Cerca ----------

let proposte = [], scelta = -1;

function aggiungiTag(t) {
  const testo = t.trim();
  campo.value = '';
  chiudiSuggerimenti();
  if (!testo || stato.tag.some((x) => normalizza(x) === normalizza(testo))) return;
  cambia(() => { stato.tag = [...stato.tag, testo]; });
}
function togliTag(t) {
  cambia(() => { stato.tag = stato.tag.filter((x) => x !== t); });
  campo.focus();
}

function mostraSuggerimenti() {
  proposte = suggerisci(indice, stato.tag, campo.value);
  scelta = -1;
  lista.replaceChildren(...proposte.map((p, i) => {
    const li = document.createElement('li');
    li.id = `sugg-${i}`;
    li.setAttribute('role', 'option');
    li.textContent = p;
    li.addEventListener('mousedown', (e) => e.preventDefault()); // il campo non perde il fuoco
    li.addEventListener('click', () => aggiungiTag(p));
    return li;
  }));
  lista.hidden = proposte.length === 0;
  campo.setAttribute('aria-expanded', String(!lista.hidden));
  campo.removeAttribute('aria-activedescendant');
}
function chiudiSuggerimenti() {
  proposte = []; scelta = -1;
  lista.hidden = true;
  lista.replaceChildren();
  campo.setAttribute('aria-expanded', 'false');
  campo.removeAttribute('aria-activedescendant');
}
function evidenzia(i) {
  scelta = (i + proposte.length) % proposte.length;
  lista.querySelectorAll('li').forEach((li, k) => li.setAttribute('aria-selected', String(k === scelta)));
  campo.setAttribute('aria-activedescendant', `sugg-${scelta}`);
}

campo.addEventListener('input', mostraSuggerimenti);
campo.addEventListener('blur', chiudiSuggerimenti);
campo.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' && proposte.length) { e.preventDefault(); evidenzia(scelta + 1); }
  else if (e.key === 'ArrowUp' && proposte.length) { e.preventDefault(); evidenzia(scelta - 1); }
  else if (e.key === 'Enter') {
    e.preventDefault();
    const esatta = proposte.find((p) => normalizza(p) === normalizza(campo.value));
    aggiungiTag(scelta >= 0 ? proposte[scelta] : esatta ?? campo.value);
  } else if (e.key === 'Escape') chiudiSuggerimenti();
  else if (e.key === 'Backspace' && !campo.value && stato.tag.length) togliTag(stato.tag.at(-1));
});

// ---------- Colonne, ordine, rese (desktop) ----------

for (const n of COLONNE_DESKTOP) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.col = n;
  b.textContent = n;
  b.setAttribute('aria-label', `${n} colonne`);
  b.addEventListener('click', () => cambia(() => { stato.col = n; }, { animata: true }));
  pallini.append(b);
}

function passoColonne(direzione) { // +1 = più colonne (immagini più piccole), -1 = meno colonne
  if (telefono) {
    const col = Math.min(COLONNE_TELEFONO.max, Math.max(COLONNE_TELEFONO.min, stato.col + direzione));
    if (col !== stato.col) cambia(() => { stato.col = col; }, { animata: true });
  } else {
    const i = COLONNE_DESKTOP.indexOf(stato.col) + direzione;
    if (i >= 0 && i < COLONNE_DESKTOP.length) cambia(() => { stato.col = COLONNE_DESKTOP[i]; }, { animata: true });
  }
}

document.addEventListener('keydown', (e) => {
  if (e.target.closest?.('input, select, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === '+' || e.key === '=') passoColonne(-1);   // + ingrandisce
  else if (e.key === '-' || e.key === '_') passoColonne(+1);
});

// la freccia cambia il verso scelto; l'ordine si applica premendo "Ordina"
let versoScelto = 'cresc';
function mostraVerso() {
  const cresc = versoScelto === 'cresc';
  verso.textContent = cresc ? '↑' : '↓';
  verso.title = cresc ? 'Crescente' : 'Decrescente';
  verso.setAttribute('aria-label', verso.title);
}
verso.addEventListener('click', () => { versoScelto = versoScelto === 'cresc' ? 'decr' : 'cresc'; mostraVerso(); });
$('ordina').addEventListener('click', () => cambia(() => { stato.ord = campoOrdine.value; stato.verso = versoScelto; }));
rese.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-resa]');
  if (b) cambia(() => { stato.resa = b.dataset.resa; });
});

// ---------- Griglia: clic, dito tenuto, pizzico ----------

let timerTenuto = null, appenaTenuto = false;

griglia.addEventListener('click', (e) => {
  const b = e.target.closest('.casella');
  if (!b) return;
  if (appenaTenuto) { appenaTenuto = false; return; }  // il dito tenuto non apre la scheda
  const oggetto = perUid.get(b.dataset.uid);
  if (oggetto) apriScheda(oggetto, b.dataset.img);
});

griglia.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'touch') return;
  const b = e.target.closest('.casella');
  if (!b) return;
  appenaTenuto = false;
  clearTimeout(timerTenuto);
  timerTenuto = setTimeout(() => { b.classList.add('tenuto'); appenaTenuto = true; }, 200);
});
function lascia() {
  clearTimeout(timerTenuto);
  griglia.querySelectorAll('.tenuto').forEach((b) => b.classList.remove('tenuto'));
}
for (const tipo of ['pointerup', 'pointercancel', 'pointerleave']) griglia.addEventListener(tipo, lascia);
griglia.addEventListener('contextmenu', (e) => { if (e.target.closest('.casella')) e.preventDefault(); });

let pizzico = null;
const distanza = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
griglia.addEventListener('touchstart', (e) => {
  if (e.touches.length === 2) { pizzico = distanza(e.touches); lascia(); }
}, { passive: true });
griglia.addEventListener('touchmove', (e) => {
  if (e.touches.length !== 2 || !pizzico) return;
  e.preventDefault();                       // niente zoom della pagina
  const rapporto = distanza(e.touches) / pizzico;
  if (rapporto > 1.25) { passoColonne(-1); pizzico = distanza(e.touches); }      // allargo: meno colonne
  else if (rapporto < 0.8) { passoColonne(+1); pizzico = distanza(e.touches); }  // stringo: più colonne
}, { passive: false });
griglia.addEventListener('touchend', (e) => { if (e.touches.length < 2) pizzico = null; });

// ---------- Già visti (solo telefono): dopo la scheda l'oggetto resta in mezzitoni ----------

document.addEventListener('scheda-aperta', (e) => {
  if (!tocco.matches) return;
  const { uid } = e.detail;
  giaVisti.segna(uid);
  const oggetto = perUid.get(uid);
  griglia.querySelectorAll(`.casella[data-uid="${CSS.escape(uid)}"] .base`)
    .forEach((img) => { img.src = urlImmagine(oggetto, img.parentElement.dataset.img, 'mezzitoni'); });
});

// ---------- Passaggio desktop ↔ telefono (finestra ridimensionata) ----------

misuraTelefono.addEventListener('change', () => {
  telefono = misuraTelefono.matches;
  stato = leggiStato(scriviStato({ ...stato, col: NaN }, false), telefono); // colonne alla partenza del nuovo formato
  sincronizzaComandi();
  aggiornaLink();
  disegna();
});

function sincronizzaComandi() {
  campoOrdine.value = stato.ord;
  versoScelto = stato.verso;
  mostraVerso();
}

// la cascata si ridisegna quando cambia la larghezza della pagina
let larghezzaPrima = griglia.clientWidth;
new ResizeObserver(() => {
  if (Math.abs(griglia.clientWidth - larghezzaPrima) < 40) return;
  larghezzaPrima = griglia.clientWidth;
  disegna();
}).observe(griglia);

sincronizzaComandi();
disegna();
