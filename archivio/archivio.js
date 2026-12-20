// Pagina Archivio (area di Rocco): legge dati/archivio.json e mostra le copertine.
// Un clic su un oggetto apre la scheda (scheda/scheda.js).
import { caricaArchivio, urlImmagine } from '../dati/dati.js';
import { apriScheda } from '../scheda/scheda.js';

const archivio = await caricaArchivio();
const griglia = document.getElementById('griglia');

for (const oggetto of archivio.oggetti) {
  const c = oggetto.copertina ?? { immagine: oggetto.immagini[0]?.id, quadrante: 'mezzitoni' };
  const li = document.createElement('li');
  li.innerHTML = `<button><img alt="" loading="lazy"><span></span></button>`;
  li.querySelector('img').src = urlImmagine(oggetto, c.immagine, c.quadrante);
  li.querySelector('span').textContent = oggetto.titolo;
  li.querySelector('button').addEventListener('click', () => apriScheda(oggetto));
  griglia.append(li);
}
