# Contribuer

Les retours sont les bienvenus, même en une phrase :
- une question qui ne donne pas le bon fichier : la question, le **genre** de document attendu, et ce qui est sorti à la place ;
- un mot du métier que l'outil ne connaît pas ;
- une phrase difficile à comprendre.

**Jamais de vrai document, jamais de nom de personne, jamais de fichier « INTERNE - … »**, ni dans un ticket, ni dans une proposition. Un exemple inventé suffit.

## Changer le code

1. Modifier un fichier de `src/`. Ne pas toucher à `Bazar-compris.html` : il est fabriqué.
2. `python3 assembler.py`
3. Lancer les contrôles :

```bash
pip install python-docx openpyxl
npm install --no-save playwright@1.63.0 && npx playwright install chromium
node tests/verifier.mjs
```

## Les règles

- **Un défaut corrigé, un test ajouté**, dans `tests/verifier.mjs`.
- **Modifier, ne pas réécrire.** Ce qui disparaît est dit dans le journal des versions.
- **Un mot non compris, pas de chiffre.**
- **Aucun calcul sur des personnes.**
- **Aucune connexion.** La page porte une règle de sécurité qui bloque tout. Ne pas l'assouplir.
- **Changer la façon de lire un document** demande de passer au numéro suivant (0.6 → 0.7) : l'outil relit alors tout, au lieu de reprendre l'ancien texte.
- Tout document d'essai est inventé. Pour un numéro de téléphone, prendre dans les plages réservées à la fiction (02 61 91 …).
