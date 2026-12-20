// Finestra modale con la scheda di un oggetto (area condivisa di Rocco ed Eli).
import { urlImmagine } from '../dati/dati.js';

const dialogo = document.createElement('dialog');
dialogo.className = 'scheda';
document.body.append(dialogo);
// clic fuori dalla scheda: si chiude
dialogo.addEventListener('click', (e) => { if (e.target === dialogo) dialogo.close(); });

const testo = (v) => (Array.isArray(v) ? v.join(', ') : v?.valore ?? v ?? '');
const linkSicuro = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };

/**
 * Apre la scheda. idImmagine: la foto cliccata nella griglia (se manca, la principale).
 * Dopo l'apertura manda l'evento "scheda-aperta" con detail.uid (serve a segnare gli oggetti già visti).
 */
export function apriScheda(oggetto, idImmagine) {
  const n = oggetto.nativi ?? {};
  const immagini = oggetto.immagini.filter((i) => i.tassonomie !== false);
  const foto = immagini.find((i) => i.id === idImmagine)
    ?? immagini.find((i) => i.ruolo === 'principale') ?? immagini[0];
  // campi mostrati: [etichetta, valore]. Si aggiungono o tolgono qui.
  const campi = [
    ['Codice', oggetto.codice],
    ['Datazione', testo(n.datazione)],
    ['Cultura', testo(n.cultura)],
    ['Luogo', testo(n.luogo_rinvenimento)],
    ['Materiali', testo(n.materiali)],
    ['Temi', testo(oggetto.aggiunti?.tema)],
  ].filter(([, v]) => v);

  dialogo.innerHTML = `
    <button class="chiudi" aria-label="Chiudi">✕</button>
    <h2 class="t-sottotitolo"></h2>
    <img alt="">
    <p class="descrizione"></p>
    <dl></dl>
    <p class="fonte t-didascalia"></p>`;
  dialogo.querySelector('h2').textContent = oggetto.titolo;
  const img = dialogo.querySelector('img');
  if (foto) img.src = urlImmagine(oggetto, foto.id, 'mezzitoni'); else img.remove();
  dialogo.querySelector('.descrizione').textContent = testo(n.descrizione);
  const dl = dialogo.querySelector('dl');
  for (const [etichetta, valore] of campi) {
    dl.insertAdjacentHTML('beforeend', '<dt></dt><dd></dd>');
    dl.lastElementChild.previousElementSibling.textContent = etichetta;
    dl.lastElementChild.textContent = valore;
  }

  // Fonte e link con cui l'oggetto è stato registrato: si mostra sempre, quando c'è.
  const fonte = dialogo.querySelector('.fonte');
  const url = linkSicuro(n.fonte?.url);
  if (n.fonte?.nome) fonte.append(`Fonte: ${n.fonte.nome}`);
  if (url) {
    if (fonte.childNodes.length) fonte.append(' · ');
    const a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = 'Vedi la scheda di registrazione ↗';
    fonte.append(a);
  }
  if (!fonte.childNodes.length) fonte.remove();

  dialogo.querySelector('.chiudi').addEventListener('click', () => dialogo.close());
  dialogo.showModal();
  document.dispatchEvent(new CustomEvent('scheda-aperta', { detail: { uid: oggetto.uid } }));
}
