# Sécurité : 100 % local, rien ne sort

![21 chemins de sortie essayés depuis les deux outils, tous refusés](images/rien-ne-sort.webp)

**En une phrase, pour tout le monde :** les fichiers sont lus sur l'ordinateur, par une page à qui le navigateur interdit toute connexion. Pour le constater, débrancher Internet : tout marche.

**Pour un responsable informatique :** deux pages HTML autonomes. Ni serveur, ni compte, ni installation, ni mesure d'audience, ni IA. Elles lisent avec les droits de la personne qui les ouvre, pas un de plus.

La suite est pour les experts. Chaque ligne est vérifiable dans le code ou par un essai.

## Vérifier soi-même

```bash
npm install --no-save playwright@1.63.0 && npx playwright install chromium
node securite/rien-ne-sort.mjs
```

[Cet essai](securite/rien-ne-sort.mjs) ouvre un serveur piège sur l'ordinateur, puis attaque :

1. **D'abord une page sans protection.** Les 21 chemins atteignent le piège : l'essai vaut donc quelque chose.
2. **Puis chaque outil, ouvert d'un double-clic et en ligne.** Aucun des 21 n'arrive. Le piège compte toutes les connexions, même vides.
3. **Puis un dossier de documents piégés** : HTML, courriel, Word avec entité externe et modèle distant, PDF avec script, CSV avec formules, nom de fichier contenant du code. Aucune connexion, aucun code exécuté, aucun fichier lu hors du dossier, et pas un octet ni une date modifiés.
4. **Enfin un outil au code modifié** : il ne s'exécute pas.

Résultat du 31 décembre 2026, avec Chromium : 35 contrôles réussis sur 35. Ils sont rejoués à chaque changement du code.

<details>
<summary>Les 21 chemins</summary>

`fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource`, image, script, module, feuille de style, `preload`, `prefetch`, fond CSS, police, vidéo, `iframe`, `object`, `embed`, formulaire, `Worker`, image SVG, script ajouté dans la page.
</details>

## Les mesures

### 1. Le réseau

| Mesure | Détail |
|---|---|
| Tout est interdit par défaut | CSP dans la page : `default-src 'none'; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'` |
| Rien n'est chargé d'ailleurs | Polices, bibliothèques et modèles de lecture sont dans le fichier. Aucun CDN |
| Aucune mesure d'audience | Ni traceur, ni cookie, ni rapport d'erreur envoyé |
| Les liens sortants sont des clics | Vers des textes de loi, le code ou la carte postale, avec `noopener noreferrer` |

### 2. Le code

| Mesure | Détail |
|---|---|
| Scripts reconnus à leur empreinte | `script-src` ne contient que des SHA-256. Ni `unsafe-inline`, ni `unsafe-eval` |
| Une exception, dans Bazar compris | `wasm-unsafe-eval` et `worker-src blob:`, pour lire les PDF et les scans sans figer l'écran. Ces tâches de fond héritent de l'interdiction de connexion |
| Une exception pour les styles | `unsafe-inline` : pour toute la feuille dans Dossiers au clair, pour les seuls attributs dans Bazar compris |
| Pas d'écriture prévue | Aucune fonction d'écriture dans un dossier. Pour Dossiers au clair, la fabrication s'arrête si l'une d'elles, ou une connexion, apparaît |

### 3. Les documents ouverts

| Mesure | Détail |
|---|---|
| Le contenu reste du texte | Affiché par `textContent`, jamais interprété comme du HTML |
| Un fichier HTML ne s'ouvre jamais dans l'outil | Seule une copie est proposée |
| XML sans entités externes | Le lecteur maison ne les résout pas |
| Bombes de décompression | Arrêt à 250 Mo décompressés par archive. Archive à la taille incohérente : refusée |
| Fichiers énormes | Bazar compris ne lit pas au-delà de 80 Mo ni de 200 000 lignes, et le dit |
| Fichier qui bloque | Dans Bazar compris, un scan ou un document trop long est abandonné. La lecture continue |
| PDF | pdf.js, avec l'évaluation de code coupée (`isEvalSupported: false`) |
| Exports CSV | Les cellules qui commencent par `=`, `+`, `-`, `@`, une tabulation ou `|` sont neutralisées |
| Raccourcis Internet | Seules les adresses `http` et `https` sont acceptées |

### 4. Les fichiers et les droits

| Mesure | Détail |
|---|---|
| Lecture seule | Le navigateur donne une copie en lecture, sur un dossier choisi à la main |
| Aucun droit de plus | Un fichier interdit à la personne reste interdit à l'outil |
| Dossier trop large | « Documents », un disque entier : Bazar compris refuse d'en faire un fichier d'équipe |
| Données de personnes | Numéros de sécurité sociale, IBAN, dates de naissance : signalés avant tout partage. Aucune fiche ni calcul sur une personne |
| Relevé pour serveur, facultatif | [Script PowerShell](dossiers-au-clair/dsi/releve-serveur.ps1) en lecture seule : il n'ouvre aucun document, ne relève aucun nom d'agent, et refuse d'écraser un fichier |

### 5. Ce qui reste après l'usage

| Quoi | Où | Contenu |
|---|---|---|
| Des réglages | Mémoire du navigateur (`localStorage`) | Bazar compris : nom des douze derniers documents ouverts, documents épinglés, choix de version, règles de calcul, sous-dossiers écartés. Dossiers au clair : réglages, arrêts terminés, adresse du dossier si elle est saisie. **Jamais le texte d'un document** |
| Le fichier d'équipe « INTERNE - … » | Là où la personne l'enregistre | **Le texte de tous les documents, non chiffré.** À protéger comme le dossier lui-même |
| Les exports Word, Excel et CSV | Téléchargements | Ce que la personne a demandé |

Pour effacer les réglages : supprimer les données du site dans le navigateur.

### 6. La fabrication

| Mesure | Détail |
|---|---|
| Fabrication identique | `python3 assembler.py` redonne les deux outils à l'octet près, sur tous les ordinateurs. GitHub le vérifie à chaque changement. Rien n'est téléchargé. Un zip peut varier d'une machine à l'autre, pas son contenu |
| Empreintes publiées | [`EMPREINTES-SHA256.txt`](EMPREINTES-SHA256.txt). Sous Windows : `Get-FileHash fichier`. Ailleurs : `sha256sum -c EMPREINTES-SHA256.txt` |
| Composants figés et listés | [Bazar compris](bazar-compris/LICENCES-TIERS.md), [Dossiers au clair](dossiers-au-clair/LICENCES-TIERS.md) |
| Essais automatiques | 107 contrôles pour Bazar compris, 213 règles et 18 étapes pour Dossiers au clair, 35 pour la sécurité |
| Robot d'essais | Droits en lecture seule, actions épinglées à une version exacte |
| Aucun document réel dans ce dépôt | Tous les exemples sont inventés |

**Fabriquer et utiliser sont deux choses.** Le code a été écrit avec Claude (Anthropic), un service en ligne. Les outils, eux, n'appellent aucune IA.

## Les limites, à connaître

- **Aucun audit extérieur** ni test d'intrusion indépendant n'a eu lieu.
- **Deux sorties échappent à la CSP** : le changement de page et WebRTC. Il faudrait qu'un code étranger s'exécute déjà dans l'outil, ce que l'empreinte des scripts empêche. L'essai le mesure et l'affiche.
- **Une extension du navigateur** peut lire la page, comme n'importe quelle page. Un poste déjà piraté aussi.
- **En ligne, la page elle-même vient de GitHub**, qui voit l'adresse IP du visiteur, comme tout site. Les réglages y sont aussi partagés avec les autres pages de `sandrineanne.github.io`. Pour de vrais dossiers, **préférer le kit enregistré sur l'ordinateur**.
- **Les pages d'un PDF** s'affichent avec le lecteur du navigateur. Un lien cliqué dans un PDF ouvre un site.
- **Le repérage des données de personnes** aide, il ne voit pas tout.
- **Les composants embarqués ne se mettent pas à jour seuls.** pdf.js est à surveiller en premier.
- **Les fichiers ne sont pas signés.** L'empreinte SHA-256 en tient lieu.
- **Firefox et Safari** n'ont pas été essayés. Le relevé PowerShell n'a pas encore tourné sous Windows.

## Signaler une faille

Écrire une [carte postale](https://sandrineanne.github.io/ecrire/) avec le mot « faille », sans donner le détail en public. Une réponse dira comment l'envoyer.
