#!/bin/bash
# Doppio clic: prende gli oggetti registrati nell'app dell'archivio e li mette nel sito (cartella dati/).
# Usa l'export dell'app: solo immagini web, niente originali, GPS solo se attivato a mano.
# La prima volta chiede dov'è la cartella dell'app e se lo ricorda (file .percorso-app, non va su GitHub).

cd "$(dirname "$0")" || exit 1
SITO="$(pwd)"
MEMORIA="$SITO/.percorso-app"

fine() { echo; read -r -p "Premi Invio per chiudere questa finestra." _; exit "$1"; }

# 1. Dov'è l'app
APP=""
[ -f "$MEMORIA" ] && APP="$(cat "$MEMORIA")"
if [ ! -f "$APP/scripts/costruisci-sito.js" ]; then
  echo "Trascina qui la cartella dell'app dell'archivio (quella con dentro 'archivio', 'server', 'scripts')"
  read -r -p "e premi Invio: " APP
  APP="$(printf '%s' "$APP" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' -e "s/^[\"']//" -e "s/[\"']\$//" -e 's/\\ / /g' -e 's:/*$::')"   # spazi, virgolette, "\ ", / finale
  if [ ! -f "$APP/scripts/costruisci-sito.js" ] || [ ! -d "$APP/archivio/registrati" ]; then
    echo "Questa cartella non sembra l'app dell'archivio: $APP"; fine 1
  fi
  printf '%s' "$APP" > "$MEMORIA"
fi
echo "App: $APP"

# 2. Node: quello del computer, oppure quello che l'app porta con sé
NODE="$(command -v node)"
[ -z "$NODE" ] && [ -x "$APP/.node/bin/node" ] && NODE="$APP/.node/bin/node"
if [ -z "$NODE" ]; then echo "Non trovo Node. Avvia almeno una volta installa.command nella cartella dell'app."; fine 1; fi

# 3. Export dell'app in una cartella temporanea
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
echo; echo "Preparo l'export..."
if ! "$NODE" "$APP/scripts/costruisci-sito.js" "$APP/archivio" --dest "$TMP/sito"; then
  echo; echo "L'export non è riuscito: il messaggio qui sopra dice perché."; fine 1
fi
if [ ! -f "$TMP/sito/archivio.json" ] || [ ! -d "$TMP/sito/oggetti" ]; then echo "L'export è vuoto."; fine 1; fi

# 4. Sostituisce i dati del sito
rm -rf "$SITO/dati/oggetti" "$SITO/dati/archivio.json"
cp "$TMP/sito/archivio.json" "$SITO/dati/archivio.json"
cp -R "$TMP/sito/oggetti" "$SITO/dati/oggetti"

echo
echo "Fatto: i dati del sito sono aggiornati."
echo "Ora: doppio clic su anteprima.command per controllare, poi in GitHub Desktop"
echo "crea un ramo nuovo, Commit, Publish branch e Pull Request."
fine 0
