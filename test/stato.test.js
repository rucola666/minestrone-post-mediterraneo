import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leggiStato, scriviStato, visti } from '../archivio/stato.js';

test('partenza desktop e telefono', () => {
  assert.deepEqual(leggiStato('', false), { tag: [], col: 6, ord: 'cresc', tratto: false });
  assert.deepEqual(leggiStato('', true), { tag: [], col: 3, ord: 'cresc', tratto: false });
});

test('andata e ritorno', () => {
  const s = { tag: ['caccia', 'Città & <b>'], col: 10, ord: 'decr', tratto: true };
  assert.deepEqual(leggiStato(scriviStato(s), false), s);
});

test('i valori di partenza non finiscono nel link', () => {
  assert.equal(scriviStato({ tag: [], col: 6, ord: 'cresc', tratto: false }, false), '');
  assert.equal(scriviStato({ tag: [], col: 3, ord: 'cresc', tratto: false }, true), '');
});

test('valori non validi tornano alla partenza', () => {
  assert.deepEqual(leggiStato('?col=99&ord=x&tratto=forse', false), { tag: [], col: 6, ord: 'cresc', tratto: false });
  assert.equal(leggiStato('?col=2', false).col, 6);
  assert.equal(leggiStato('?col=4', true).col, 4);
  assert.equal(leggiStato('?col=7', true).col, 3);
});

test('sul telefono il toggle tratto non esiste', () => {
  assert.equal(leggiStato('?tratto=1', true).tratto, false);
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
