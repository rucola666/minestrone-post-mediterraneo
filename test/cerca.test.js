import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizza, costruisciIndice, filtra, suggerisci, ordina } from '../archivio/cerca.js';

const img = (id, extra = {}) => ({ id, tassonomie: true, ...extra });
const oggetti = [
  {
    uid: 'V', codice: 'V-1', titolo: 'Vaso a figure nere',
    nativi: { titolo: 'Vaso a figure nere', cultura: 'Greca', luogo_rinvenimento: 'Città di Vulci',
      descrizione: 'Grande anfora con scena mitologica', datazione: { valore: '500 a.C.', da: -500 } },
    aggiunti: { tema: ['vaso', 'mito'] },
    immagini: [img('img01', { ruolo: 'principale' }), img('img02'),
      img('img03', { aggiunti: { tema: ['caccia'] } }), img('img04'),
      img('img05', { aggiunti: { soggetti: ['cavallo'] } })],
  },
  {
    uid: 'S', codice: 'S-1', titolo: 'Statuetta',
    nativi: { titolo: 'Statuetta', materiali: ['bronzo'], datazione: { valore: '1850-1899', da: 1850 } },
    aggiunti: { tema: ['cavallo', 'animali'] },
    immagini: [img('img01'), img('img02', { ruolo: 'principale' })],
  },
  {
    uid: 'G', codice: 'G-1', titolo: 'Giara',
    nativi: { titolo: 'Giara', datazione: { valore: 'Seconda parte XX secolo' } },
    aggiunti: { tema: ['vaso', 'animali'] },
    immagini: [img('img01')],
  },
  { uid: 'X', codice: 'X-1', titolo: 'Senza rese', nativi: {}, aggiunti: { tema: ['vaso'] },
    immagini: [{ id: 'img01', tassonomie: false }] },
];
const indice = costruisciIndice(oggetti);
const sintesi = (r) => r.map((x) => `${x.oggetto.uid}:${x.immagini.join(',')}`);

test('normalizza toglie maiuscole, accenti e spazi doppi', () => {
  assert.equal(normalizza('  Città   di  Vulci '), 'citta di vulci');
});

test('senza tag: ogni oggetto con la sua principale; esclusi quelli senza rese', () => {
  assert.deepEqual(sintesi(filtra(indice, [])), ['V:img01', 'S:img02', 'G:img01']);
});

test('tag su due foto diverse: escono tutte e due', () => {
  assert.deepEqual(sintesi(filtra(indice, ['caccia', 'cavallo'])), ['V:img03,img05']);
});

test("tag dell'oggetto: esce la principale", () => {
  assert.deepEqual(sintesi(filtra(indice, ['animali'])), ['S:img02', 'G:img01']);
});

test('tag su una foto e sull\'oggetto: escono le foto che lo portano', () => {
  assert.deepEqual(sintesi(filtra(indice, ['cavallo'])), ['V:img05', 'S:img02']);
});

test('dati nativi e accenti', () => {
  assert.deepEqual(sintesi(filtra(indice, ['citta di vulci'])), ['V:img01']);
  assert.deepEqual(sintesi(filtra(indice, ['BRONZO'])), ['S:img02']);
});

test('le parole della descrizione si cercano ma non si suggeriscono', () => {
  assert.deepEqual(sintesi(filtra(indice, ['anfora'])), ['V:img01']);
  assert.ok(!suggerisci(indice, [], 'anf').includes('anfora'));
});

test('tag sconosciuto: nessun risultato', () => {
  assert.deepEqual(filtra(indice, ['drago']), []);
});

test('suggerisci: niente tag già scelti né tag che porterebbero a zero', () => {
  const s = suggerisci(indice, ['animali'], 'ca');
  assert.ok(s.includes('cavallo'));
  assert.ok(!s.includes('caccia')); // animali + caccia = nessun oggetto
  assert.ok(!suggerisci(indice, ['vaso'], 'vas').includes('vaso'));
});

test('suggerisci mostra il testo originale', () => {
  assert.ok(suggerisci(indice, [], 'citt').includes('Città di Vulci'));
});

test('ordina: senza anno sempre in fondo', () => {
  const r = filtra(indice, []);
  assert.deepEqual(ordina(r, 'crono', 'cresc').map((x) => x.oggetto.uid), ['V', 'S', 'G']);
  assert.deepEqual(ordina(r, 'crono', 'decr').map((x) => x.oggetto.uid), ['S', 'V', 'G']);
});

test('ordina per registrazione: il codice uid cresce con la data di registrazione', () => {
  const r = filtra(indice, []);
  assert.deepEqual(ordina(r, 'reg', 'cresc').map((x) => x.oggetto.uid), ['G', 'S', 'V']);
  assert.deepEqual(ordina(r, 'reg', 'decr').map((x) => x.oggetto.uid), ['V', 'S', 'G']);
});
