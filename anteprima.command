#!/bin/bash
# Doppio clic: apre il sito nel browser, dal computer, per provarlo prima di pubblicarlo.
# Per fermarla chiudi questa finestra del Terminale.
cd "$(dirname "$0")"
( sleep 1; open "http://localhost:8000" ) &
python3 -m http.server 8000
