# Pagina di ambiguazione — piano di lavoro

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** costruire la pagina archivio (`archivio.html`) con cerca a tag, griglia di immagini, rese al passaggio, colonne, ordine, telefono.

**Architecture:** pagina statica su GitHub Pages. La logica di ricerca sta in un modulo puro (`archivio/cerca.js`) testato con `node --test`; lo stato condivisibile (link) e i "già visti" in `archivio/stato.js`; l'interfaccia in `archivio/archivio.js`. La scheda (`scheda/scheda.js`) riceve l'immagine da cui aprirsi e mostra il link di registrazione.

**Tech Stack:** HTML, CSS, JavaScript a moduli, nessuna libreria. Test: `node --test test/`.

**Spec:** `docs/superpowers/specs/2026-12-20-pagina-di-ambiguazione-design.md`

## Global Constraints

- Nessuna libreria esterna, nessun passaggio di build: i file si servono così come sono.
- Funziona da 360 px. Su telefono: 3 colonne di partenza, pizzico da 2 a 5, nessun toggle "tratto", nessun comando colonne/ordina.
- Desktop: 4 densità di colonne (3, 5, 7, 10; partenza 5), tasti + e −.
- Rese: base `silhouette-piena`; al passaggio `mezzitoni`, o `tratto` con il toggle acceso.
- Ordine: cronologico crescente/decrescente su `nativi.datazione.da`; senza anno sempre in fondo.
- Testi dell'interfaccia in italiano.

## Review Focus

- Tag scritto a mano che non esiste: si aggiunge, la griglia mostra "Nessun risultato" e il tag si può togliere.
- Maiuscole e accenti diversi ("Città" / "citta"): stesso tag.
- Oggetto senza immagini con rese (`tassonomie` falso o lista vuota): non compare e non rompe la pagina.
- Link con parametri sbagliati (`col=99`, `ord=x`): si torna ai valori di partenza.
- Tag con caratteri speciali (`&`, `<`): mostrati come testo, mai come HTML.

---

### Task 1: Motore di ricerca (`archivio/cerca.js`)

**Files:** Create `archivio/cerca.js`, `test/cerca.test.js`

**Interfaces — Produces:**
- `normalizza(s: string): string` — minuscole, senza accenti, spazi compattati.
- `costruisciIndice(oggetti): Indice` — per ogni oggetto: `{ oggetto, tagOggetto:Set, paroleDescrizione:Set, immagini:[{id, tag:Set}], principale:string, anno:number|null }` più `etichette: Map<normalizzato, testo da mostrare>` (solo tag suggeribili, non le parole della descrizione) e `conteggio: Map<normalizzato, n. oggetti>`.
- `filtra(indice, tag: string[]): Risultato[]` con `Risultato = { oggetto, immagini: string[] }`.
- `suggerisci(indice, tag: string[], testo: string, max = 8): string[]` — testi da mostrare.
- `ordina(risultati, verso: 'cresc'|'decr'): Risultato[]`.

Tag dell'oggetto: tutti i valori di `aggiunti` + dei nativi brevi (titolo, tipologia, cultura, luogo_rinvenimento, luogo_conservazione, soggetti_fonte, materiali, tecniche, categoria, datazione.valore). Parole della descrizione: cercabili, non suggerite. Tag delle immagini: valori di `immagini[].aggiunti`. Solo immagini con `tassonomie: true`.

- [ ] Test (fixture in memoria): senza tag ogni oggetto esce con la sola principale; "caccia" (foto 3) + "cavallo" (foto 5) → stesso oggetto con `['img03','img05']`; tag d'oggetto → principale; "Città" trova "citta"; parola della descrizione trova l'oggetto ma `suggerisci` non la propone; `suggerisci` esclude tag già scelti e tag che porterebbero a zero; `ordina` mette gli oggetti senza anno in fondo in entrambi i versi; oggetto senza immagini valide escluso.
- [ ] `node --test test/` → FAIL, poi implementazione, poi PASS. Commit.

### Task 2: Stato condivisibile e già visti (`archivio/stato.js`)

**Files:** Create `archivio/stato.js`, `test/stato.test.js`

**Interfaces — Produces:**
- `leggiStato(search: string, telefono: boolean): {tag:string[], col:number, ord:'cresc'|'decr', tratto:boolean}` — parametri `tag` (ripetuto), `col`, `ord`, `tratto=1`. Valori non validi → partenza (col 5 desktop / 3 telefono, `cresc`, false). Su telefono `col` 2–5 e `tratto` sempre false; su desktop `col` ∈ {3,5,7,10}.
- `scriviStato(stato): string` — la query (`?tag=a&tag=b&col=5…`), senza i valori di partenza.
- `visti(memoria = localStorage): {ha(uid):boolean, segna(uid):void}` — chiave `cm-visti`.

- [ ] Test: andata e ritorno di uno stato; `col=99` → partenza; telefono ignora `tratto`; `visti` con una memoria finta. FAIL → implementazione → PASS. Commit.

### Task 3: Stile del sito

**Files:** Modify `stile/stile.css`; Create `stile/font/InterVariable.woff2`, `InterVariable-Italic.woff2`, `LICENSE-Inter.txt`

- [ ] Portare dall'app (`shared/stile/stile.css`) font Inter, variabili (colori, corpi, pesi), base, controlli, pillola, interruttore, dialog. Niente JetBrains Mono (serve solo al PDF). Commit.

### Task 4: Pagina (`archivio.html`, `archivio/archivio.js`, `archivio/archivio.css`)

**Interfaces — Consumes:** Task 1, Task 2, `caricaArchivio`/`urlImmagine` da `dati/dati.js`, `apriScheda` (Task 5).

- [ ] Layout: colonna sinistra (cerca, pillole dei tag, colonne, ordina + bottone "Ordina", toggle "tratto"), destra conteggio "N oggetti · M immagini" e griglia. Sotto 700 px: cerca fisso in alto, pillole in riga scorrevole, nient'altro.
- [ ] Cerca: Invio aggiunge il suggerimento evidenziato o il testo scritto; frecce su/giù per scegliere; × toglie; Backspace a campo vuoto toglie l'ultimo.
- [ ] Griglia: ogni casella ha due immagini sovrapposte (base silhouette, sopra mezzitoni/tratto) con `loading="lazy"`. Desktop: la seconda si vede con `:hover` (solo `@media (hover:hover)`). Telefono: dito tenuto 200 ms mostra la seconda, rilascio la nasconde e non apre la scheda; tocco breve apre la scheda. Già visti (solo telefono): base mezzitoni.
- [ ] Colonne: pallini desktop + tasti +/− (non mentre si scrive nel cerca); pizzico a due dita sulla griglia (rapporto > 1,25 → meno colonne, < 0,8 → più), `touch-action: pan-y`. Cambio animato con View Transitions dove c'è.
- [ ] Ogni cambio aggiorna il link con `history.replaceState`.
- [ ] Prova manuale con Playwright a 1280 px e 360 px sui dati di prova. Commit.

### Task 5: Scheda

**Files:** Modify `scheda/scheda.js`, `scheda/scheda.css`

- [ ] `apriScheda(oggetto, idImmagine?)`: mostra quell'immagine; sotto, "Fonte: <nome>" e, se c'è `nativi.fonte.url`, il link "Vedi la scheda di registrazione ↗" (`target=_blank`, `rel=noopener`). Evento `scheda-aperta` con `detail.uid` per segnare i già visti. Commit.
