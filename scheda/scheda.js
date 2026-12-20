// Finestra modale con la scheda di un oggetto (area condivisa di Rocco ed Eli).
import { urlImmagine } from '../dati/dati.js';

const dialogo = document.createElement('dialog');
dialogo.className = 'scheda';
document.body.append(dialogo);
// clic fuori dalla scheda: si chiude
dialogo.addEventListener('click', (e) => { if (e.target === dialogo) dialogo.close(); });

const testo = (v) => (Array.isArray(v) ? v.join(', ') : v?.valore ?? v ?? '');

export function apriScheda(oggetto) {
  const n = oggetto.nativi ?? {};
  const principale = oggetto.immagini.find((i) => i.ruolo === 'principale') ?? oggetto.immagini[0];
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
    <h2></h2>
    <img alt="">
    <p class="descrizione"></p>
    <dl></dl>`;
  dialogo.querySelector('h2').textContent = oggetto.titolo;
  dialogo.querySelector('img').src = urlImmagine(oggetto, principale.id, 'mezzitoni');
  dialogo.querySelector('.descrizione').textContent = n.descrizione ?? '';
  const dl = dialogo.querySelector('dl');
  for (const [etichetta, valore] of campi) {
    dl.insertAdjacentHTML('beforeend', '<dt></dt><dd></dd>');
    dl.lastElementChild.previousElementSibling.textContent = etichetta;
    dl.lastElementChild.textContent = valore;
  }
  dialogo.querySelector('.chiudi').addEventListener('click', () => dialogo.close());
  dialogo.showModal();
}
