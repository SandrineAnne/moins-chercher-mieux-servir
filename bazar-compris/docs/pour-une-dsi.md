# Pour une DSI : une page pour décider

Le détail des protections, des essais d'attaque et des limites est dans [SECURITE.md](../../SECURITE.md).

| Question | Réponse |
|---|---|
| Qu'est-ce que c'est ? | Une page HTML autonome de 5 Mo. Ni serveur, ni compte, ni installation |
| Où sont les données ? | Dans le navigateur, le temps de la session. Et dans le fichier « INTERNE - … », si quelqu'un l'enregistre |
| Que voit le réseau ? | Rien, à part la lecture des fichiers partagés eux-mêmes |
| Que modifie-t-il ? | Rien. Le navigateur donne un accès en lecture |
| Quels droits ? | Ceux de la personne qui l'ouvre, pas un de plus |
| Quels navigateurs ? | Chrome et Edge, qui ont le même moteur (essais automatiques faits avec Chromium). Firefox et Safari n'ont pas été essayés |
| Y a-t-il une IA ? | Non. La lecture des scans utilise Tesseract, sur l'ordinateur |

## Vérifier que rien ne sort

La page porte une règle de sécurité (CSP) : `default-src 'none'; connect-src 'none'; form-action 'none'`. Le navigateur refuse donc toute connexion. Les scripts et les styles ne sont acceptés que si leur empreinte SHA-256 est la bonne : un code ajouté ne s'exécute pas.

Pour le constater : ouvrir la page, puis l'onglet « Réseau » des outils du navigateur (F12), et chercher. Ou débrancher Internet : l'outil marche pareil. Seuls les liens cliqués dans l'aide ouvrent une page web.

## Reconstruire soi-même

`python3 assembler.py` refait `Bazar-compris.html` à l'identique et affiche son empreinte SHA-256. Elle doit être celle du fichier distribué. Aucune dépendance n'est téléchargée.

## Les points de vigilance

- **Le fichier « INTERNE - … » contient le texte des documents.** Le traiter comme le dossier lui-même : mêmes droits, même durée de conservation. Si des documents contiennent des données personnelles, demander l'avis du délégué à la protection des données.
- **L'outil signale** ce qui ressemble à un numéro de sécurité sociale, un IBAN, une date de naissance. Ce filet ne voit pas tout.
- **Les composants embarqués** ne se mettent pas à jour seuls : [leur liste et leurs versions](../LICENCES-TIERS.md). pdf.js est à surveiller en premier, car il lit des fichiers venus de l'extérieur.
- **Un grand dossier demande de la mémoire.** 1 996 PDF ont été lus en 28 secondes sur un disque local. Sur un réseau distant, compter davantage.
- **Pas encore essayé** : lecture à travers un VPN.
- **Accessibilité** : aucun audit RGAA.
