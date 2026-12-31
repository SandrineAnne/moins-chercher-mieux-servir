#!/bin/sh
# Tout essayer : le fichier est-il à jour, les règles, puis le parcours dans un navigateur.
# Il faut Python 3, Node 22 ou plus, Chrome, et : npm install --no-save playwright
set -e
cd "$(dirname "$0")"
cp index.html /tmp/index-avant.html
python3 assembler.py
cmp -s index.html /tmp/index-avant.html || { echo "index.html n'était pas à jour : relancer python3 assembler.py et l'enregistrer"; exit 1; }
node tests/regles.cjs
node tests/parcours.cjs
