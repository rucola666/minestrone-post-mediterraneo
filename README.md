# Minestrone Post-Mediterraneo

Il sito del progetto, pubblicato con GitHub Pages.

- **Sito pubblico:** https://rucola666.github.io/minestrone-post-mediterraneo/
- Si aggiorna da solo un paio di minuti dopo ogni modifica approvata.

## Chi fa cosa

| Parte | File | Chi |
|---|---|---|
| Home | `index.html`, `home/` | Eli |
| Archivio | `archivio.html`, `archivio/` | Rocco |
| Scheda (finestra modale) | `scheda/` | insieme |
| Stile comune | `stile/` | insieme, con calma |
| Dati e immagini | `dati/` | si aggiornano dall'archivio |

Ognuno lavora soprattutto sui propri file: così è raro intralciarsi.

## Le parole da sapere

- **Repo**: la cartella del progetto, salvata su GitHub.
- **Commit**: un salvataggio, con una frase che dice cosa hai cambiato.
- **Ramo (branch)**: una copia di lavoro con un nome. `main` è il sito pubblicato: non si lavora mai direttamente lì.
- **Pull Request (PR)**: la richiesta di portare il tuo ramo dentro `main`. L'altra persona guarda, commenta e approva.

## Prima volta (una volta sola)

1. Installa [GitHub Desktop](https://desktop.github.com) e accedi con il tuo account GitHub.
2. *File → Clone repository*, scegli `rucola666/minestrone-post-mediterraneo` e una cartella sul computer.
3. Per modificare i file va bene qualsiasi editor; consigliato [Visual Studio Code](https://code.visualstudio.com).

## Ogni volta che lavori

1. In GitHub Desktop: **Fetch origin** (prende le novità dell'altra persona).
2. *Current branch → New branch*, con un nome che dice cosa fai, per esempio `home-titolo`.
3. Modifica i file e prova il sito (vedi *Provare il sito* qui sotto).
4. In GitHub Desktop scrivi una frase nel riquadro in basso a sinistra e premi **Commit**.
5. Premi **Publish branch**, poi **Create Pull Request**: si apre GitHub nel browser, premi ancora *Create pull request*.
6. Avvisa l'altra persona.

## Rivedere il lavoro dell'altra persona

1. Su GitHub apri la scheda **Pull requests** e scegli quella da guardare.
2. Per vederla dal tuo computer: in GitHub Desktop, *Current branch* → scegli il suo ramo, poi prova il sito.
3. Su GitHub, scheda **Files changed**: puoi commentare una riga. Puoi anche fare tu dei ritocchi sullo stesso ramo (commit + **Push origin**).
4. Quando va bene: **Review changes → Approve**, poi **Merge pull request**.
5. Dopo un paio di minuti il sito pubblico è aggiornato.

Se GitHub dice che c'è un **conflitto** (avete cambiato la stessa riga), non forzare: chiedete aiuto a Claude.

## Provare il sito sul computer

Il sito legge i dati da file, quindi non basta aprire `index.html` con un doppio clic.

- **Mac:** doppio clic su `anteprima.command` (la prima volta: tasto destro → *Apri*). Si apre il browser; per fermarla chiudi la finestra del Terminale.
- **In alternativa:** in Visual Studio Code installa l'estensione *Live Preview* e premi *Show Preview*.

## Aggiornare i dati dell'archivio

I dati del sito vengono dall'app dell'archivio (la versione con il server locale). Pubblica solo le immagini web, mai le foto originali, e il GPS solo dove è stato attivato a mano.

1. In GitHub Desktop: **Fetch origin**, poi *Current branch → New branch*, per esempio `dati-aggiornati`.
2. Doppio clic su **`aggiorna-dati.command`** (la prima volta: tasto destro → *Apri*).
   - Solo la prima volta ti chiede la cartella dell'app: trascinala nella finestra del Terminale e premi Invio. Poi se la ricorda.
   - Alla fine scrive quanti oggetti ha pubblicato, quali ha escluso e perché.
3. Controlla con `anteprima.command`.
4. In GitHub Desktop: **Commit**, **Publish branch**, **Create Pull Request**, poi *Merge pull request* su GitHub. Dopo un paio di minuti il sito pubblico è aggiornato.

## Invitare Eli (lo fa Rocco, una volta)

1. Su GitHub apri la repo → **Settings → Collaborators → Add people**.
2. Scrivi il nome utente di Eli e conferma. Eli riceve un'email e accetta l'invito.

## Regole di protezione (consigliate)

Per essere sicuri che ogni modifica passi da una revisione: **Settings → Branches → Add branch protection rule**, nome `main`, spunta *Require a pull request before merging* e *Require approvals* (1).
