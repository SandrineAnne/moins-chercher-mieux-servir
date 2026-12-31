# Contribuer

Une phrase suffit : [écrire une carte postale](https://sandrineanne.github.io/ecrire/), sans compte, ou ouvrir un ticket.

**Jamais de vrai document, de nom de personne ni de vrai nom de dossier.** Un exemple inventé suffit.

## Changer le code

| Pour changer | Modifier |
|---|---|
| Bazar compris | `bazar-compris/src/`, avec [ses règles](bazar-compris/CONTRIBUTING.md) |
| Dossiers au clair | `dossiers-au-clair/src/`, avec [ses règles](dossiers-au-clair/REGLES.md) |
| Les mots que les deux outils connaissent | `dossiers-au-clair/src/plans/` : Bazar compris les reprend tout seul |
| La page d'entrée | `accueil/page.html` |

Puis refaire et essayer :

```bash
python3 assembler.py
pip install python-docx openpyxl
npm install --no-save playwright@1.63.0 && npx playwright install chromium
(cd bazar-compris && node tests/verifier.mjs)
(cd dossiers-au-clair && sh essais.sh)
node securite/rien-ne-sort.mjs
```

Refaire les images, quand un écran change : `node outils/visuels.mjs`, puis `python3 outils/banniere.py`.

Les fichiers `.html` prêts à l'emploi et les `.zip` sont fabriqués : ne pas les corriger à la main.
