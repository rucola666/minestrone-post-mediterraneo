# Pagina di ambiguazione: progetto

Data: 20 dicembre 2026 · Richiesto da Rocco · Stato: approvato da Rocco

## A cosa serve

È la pagina dell'archivio del sito pubblico (`archivio.html`, area di Rocco). Sostituisce la consultazione a viste/filtri/tassonomie del sito di metà laboratorio con un modo più esplorativo: **il cerca a tag è l'interazione centrale**. Si parte da tutto l'archivio in silhouette e si restringe aggiungendo tag; il passaggio del mouse (o il dito, sul telefono) rivela le altre rese.

## Requisiti generali (da Rocco)

- Si pubblicano solo le elaborazioni web (WebP, max 1600 px), mai le foto originali. Dalle immagini si tolgono i dati EXIF.
- Sito di sola consultazione.
- **Tutti gli oggetti vanno online**, anche quelli senza diritti dichiarati. Se qualcosa viene escluso (per esempio per un errore nei dati), finisce in un rapporto.
- Il GPS si pubblica solo dove attivato a mano.
- Funziona su telefono (da 360 px), è leggera, e ogni vista si può condividere con un link.

## Desktop

```
┌──────────────┬──────────────────────────────────────┐
│ [cerca…    ] │  12 oggetti · 15 immagini            │
│ caccia ×     │  ▢ ▢ ▢ ▢ ▢                           │
│ vaso ×       │  ▢ ▢ ▢ ▢ ▢                           │
│              │  ▢ ▢ ▢ ▢ ▢                           │
│ Colonne ●●○○ │                                      │
│ [Cron.▾|↑|Ordina]│                                      │
│ [Mez|Tra|Sil]│                                      │
└──────────────┴──────────────────────────────────────┘
```

Due colonne: a sinistra una colonna stretta con cerca e comandi, a destra la griglia.

### Cerca (funzione centrale)

- Si scrive un tag e si preme Invio: il tag si aggiunge alla ricerca e restano solo le immagini che lo contengono.
- **Più tag si sommano** (devono valere tutti). Ogni tag scelto si vede come pillola con la × per toglierlo.
- **Suggerimenti mentre si scrive**: sono tag possibili, ma solo quelli che, sommati ai tag già scelti, danno ancora almeno un risultato.
- **Cosa conta come tag**:
  - tutti i tag dei partecipanti (`aggiunti`: tema, evoca, autenticità, soggetti…), sia dell'oggetto sia delle singole immagini;
  - i dati nativi brevi come tag interi: titolo, tipologia, cultura, luoghi, soggetti della fonte, materiali, tecniche, categoria, datazione (testo);
  - la descrizione è cercabile a parole, ma le sue parole **non** finiscono tra i suggerimenti (si riempirebbero di "con", "della"…).
- maiuscole e accenti non contano nel confronto.

### Cosa mostra la griglia: immagini, non oggetti

- Senza tag si vede l'immagine principale di ogni oggetto.
- Un tag messo su una singola foto fa uscire **quella foto**. Un tag dell'oggetto o dei dati nativi fa uscire la principale.
- Con più tag: un oggetto esce se, unendo oggetto e foto, li ha tutti. Escono **tutte le foto** che portano uno dei tag cercati (esempio: "caccia" sulla foto 3 e "cavallo" sulla foto 5 → escono la 3 e la 5). Se nessun tag cade su una foto precisa, esce la principale.
- Quindi un oggetto può comparire più volte. In cima: "N oggetti · M immagini".
- Non c'è più "mostra tutte le immagini": ci pensa la ricerca.
- Un clic su un'immagine apre la scheda dell'oggetto, già posizionata su quella foto.

### Colonne

- Niente cursore. 4 densità come pallini cliccabili (4, 6, 8, 10; partenza 6), a pulsanti a segmenti come la scelta della tassonomia nell'app, con i tasti + e − come scorciatoia. Il cambio è animato.
- Griglia "a cascata" come nel sito di metà laboratorio: colonne di pari larghezza, ogni immagine con le sue proporzioni, nella colonna più corta. Su desktop una colonna non scende sotto i 90 px: le densità che non ci stanno sono spente.

### Ordine

- Riquadro "Ordine": menu a tendina (cronologico / registrazione), bottone con freccia ↑/↓ (crescente/decrescente, si cambia cliccando) e bottone "Ordina", uniti come i pulsanti delle colonne. L'ordine si applica premendo "Ordina".
- Cronologico: anno numerico della datazione (`da`); gli oggetti senza anno vanno **sempre in fondo**.
- Registrazione: data in cui l'oggetto è stato registrato (l'uid è un ULID, che cresce con la data).
- Tolti: ordina per codice, ordina per titolo.

### Rese al passaggio del mouse

- Tre pulsanti uniti, senza intestazione, come quelli delle colonne: **Mezzitoni**, **Tratti**, **Silhouette** (partenza: Silhouette).
- Resa scelta > al passaggio del mouse: Mezzitoni > tratto; Tratti > mezzitoni; Silhouette > mezzitoni.
- **Oggetti già visti** (desktop e telefono): dopo aver aperto la scheda, l'oggetto resta in mezzitoni, qualunque resa sia scelta. Il segno resta nei giorni seguenti (salvato nel browser), senza tasto per azzerarlo.
- Il filtro tassonomie del vecchio sito è tolto.

## Telefono

```
┌───────────────────────┐
│ [cerca…             ] │
│ caccia × vaso × →     │
│ ▢ ▢ ▢                 │
│ ▢ ▢ ▢                 │
│ ▢ ▢ ▢                 │
└───────────────────────┘
```

- Cerca fisso in alto; sotto, i tag scelti in una riga che scorre di lato.
- Niente comandi per colonne e ordina. **3 colonne** di partenza; allargando o stringendo con due dita (come lo zoom di una foto) cambia il numero di colonne (da 2 a 5).
- Tenendo il dito su un'immagine compare la seconda resa (mezzitoni); lasciandolo torna la silhouette. Un tocco apre la scheda. I pulsanti delle rese non ci sono nel mobile (sempre silhouette).
- **Oggetti già visti**: dopo aver aperto la scheda di un oggetto, nella griglia le sue immagini restano in mezzitoni. Il segno resta anche tornando sul sito nei giorni seguenti (salvato nel browser). Non c'è un tasto per azzerarlo.

## Link condivisibili

il link della pagina si aggiorna da solo con tag scelti, colonne, ordine e resa. Chi lo apre vede la stessa vista.

## Scheda dell'oggetto (nota per la parte comune)

- Mostra **sempre il link con cui l'oggetto è stato registrato**, quando c'è (`nativi.fonte.url`; oggi c'è in 60 oggetti su 88).
- Si apre sulla foto cliccata.
- Il resto della scheda si progetta a parte, insieme a Eli.

## Stile

Si porta nel sito lo stile dell'app dell'archivio (`shared/stile/stile.css` con il font Inter variabile e i suoi pesi, più JetBrains Mono). Oggi il sito usa il font di sistema.

## Dati

L'export attuale (`cm-sito/1`) ha già quello che serve: tag per immagine (`immagini[].aggiunti`), anno numerico (`datazione.da`), link della fonte (`fonte.url`), cartelle WebP per resa. Da cambiare nell'export (`server/sito.js` nell'app): **pubblicare tutti gli oggetti**, non solo quelli con i diritti dichiarati.

## Come si costruisce

Una sola strada sensata: pagina statica, JavaScript semplice senza librerie, come lo scheletro attuale (`archivio/archivio.js` legge `dati/archivio.json` tramite `dati/dati.js`). L'indice dei tag si costruisce nel browser all'apertura: con 250 oggetti è istantaneo. Un framework appesantirebbe la pagina, e una ricerca lato server non funzionerebbe su GitHub Pages.

## Cosa non fa

- Niente modifiche, niente export dal sito.
- Niente filtro tassonomie, niente ordine per codice o titolo, niente "mostra tutte le immagini".

## Lasciato al costruttore

Animazioni, aspetto preciso dei suggerimenti (ordinati con i più frequenti tra i risultati), tastiera nel cerca (frecce per scegliere un suggerimento), messaggio quando non c'è nessun risultato.
