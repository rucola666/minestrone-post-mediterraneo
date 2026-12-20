import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leggiStato, scriviStato, visti } from '../archivio/stato.js';

test('partenza desktop e telefono', () => {
  assert.deepEqual(leggiStato('', false), { tag: [], col: 6, ord: 'crono', verso: 'cresc', resa: 'silhouette' });
  assert.deepEqual(leggiStato('', true), { tag: [], col: 3, ord: 'crono', verso: 'cresc', resa: 'silhouette' });
});

test('andata e ritorno', () => {
  const s = { tag: ['caccia', 'Città & <b>'], col: 10, ord: 'reg', verso: 'decr', resa: 'tratto' };
  assert.deepEqual(leggiStato(scriviStato(s), false), s);
});

test('i valori di partenza non finiscono nel link', () => {
  assert.equal(scriviStato({ tag: [], col: 6, ord: 'crono', verso: 'cresc', resa: 'silhouette' }, false), '');
  assert.equal(scriviStato({ tag: [], col: 3, ord: 'crono', verso: 'cresc', resa: 'silhouette' }, true), '');
});

test('valori non validi tornano alla partenza', () => {
  assert.deepEqual(leggiStato('?col=99&ord=x&verso=y&resa=forse', false), { tag: [], col: 6, ord: 'crono', verso: 'cresc', resa: 'silhouette' });
  assert.equal(leggiStato('?col=2', false).col, 6);
  assert.equal(leggiStato('?col=4', true).col, 4);
  assert.equal(leggiStato('?col=7', true).col, 3);
});

test('sul telefono i bottoni delle rese non esistono', () => {
  assert.equal(leggiStato('?resa=tratto', true).resa, 'silhouette');
});

test('resa dal link, anche dai link di prima (tratto=1)', () => {
  assert.equal(leggiStato('?resa=mezzitoni', false).resa, 'mezzitoni');
  assert.equal(leggiStato('?resa=boh', false).resa, 'silhouette');
  assert.equal(leggiStato('?tratto=1', false).resa, 'tratto');
});

test('tag vuoti o ripetuti ignorati', () => {
  assert.deepEqual(leggiStato('?tag=&tag=vaso&tag=vaso', false).tag, ['vaso']);
});

test('già visti in memoria', () => {
  const m = new Map();
  const memoria = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  const v = visti(memoria);
  assert.equal(v.ha('A'), false);
  v.segna('A');
  assert.equal(visti(memoria).ha('A'), true);
});

test('memoria rotta o assente: nessun errore', () => {
  const v = visti({ getItem: () => '{rotto', setItem: () => { throw new Error('pieno'); } });
  assert.equal(v.ha('A'), false);
  v.segna('A');
  assert.equal(v.ha('A'), true);
  assert.equal(visti(null).ha('A'), false);
});

test('i vecchi link con ord=decr restano validi', () => {
  assert.deepEqual(leggiStato('?ord=decr', false), { tag: [], col: 6, ord: 'crono', verso: 'decr', resa: 'silhouette' });
});
