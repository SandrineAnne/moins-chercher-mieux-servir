[![L'écran de départ : « Le bazar est compris. », un grand tas de papiers éclairé par un projecteur, et trois étapes à gauche : choisir un dossier, écrire un sujet, lire.](docs/captures/depart.jpg)](https://sandrineanne.github.io/moins-chercher-mieux-servir/bazar-compris/Bazar-compris.html)

# Bazar compris

**« Règlement VF », « Règlement V3 def », « copie de Règlement (2) » : lequel est le bon ?** Dans un dossier partagé, tout le monde a déjà posé cette question. Cet outil lit le dossier et répond : voici le plus à jour, voici pourquoi, et voici la phrase cherchée.

[**Ouvrir l'outil**](https://sandrineanne.github.io/moins-chercher-mieux-servir/bazar-compris/Bazar-compris.html) · [Voir le film, 1 min 08](https://sandrineanne.github.io/moins-chercher-mieux-servir/decouvrir.html#films) · [L'histoire de sa fabrication](HISTOIRE.md) · [Ce qui a changé](CHANGELOG.md)

Un seul fichier. Gratuit. Sans compte, sans installation, sans intelligence artificielle. Rien ne sort de l'ordinateur. Pour une entreprise, une association, un établissement de soins, une collectivité.

> **Fait partie du kit [Moins chercher, mieux servir](../README.md).** Pour ranger ensuite : [Dossiers au clair](../dossiers-au-clair).
>
> 🔒 **100 % local : rien ne sort de l'ordinateur.** [Les mesures de sécurité](../SECURITE.md).
>
> 🟢 **Utilisable dès maintenant, essayé en vrai** par une agente publique, sur ses dossiers de travail. Il aide à trouver, il ne décide pas : le document d'origine fait toujours foi.
>
> Un défaut, une idée ? [Écrire une carte postale](https://sandrineanne.github.io/ecrire/?outil=bazar-compris), sans compte.

<img alt="Version 0.6.3" src="https://img.shields.io/badge/version-0.6.3-1f7d9a"> <img alt="Licence EUPL 1.2" src="https://img.shields.io/badge/licence-EUPL%201.2-0b2f3d">

---

## Essayer en une minute

1. [Ouvrir l'outil](https://sandrineanne.github.io/moins-chercher-mieux-servir/bazar-compris/Bazar-compris.html), ou enregistrer `Bazar-compris.html` et l'ouvrir d'un double-clic, dans Chrome ou Edge.
2. Sous « Essayer d'abord avec un dossier inventé », choisir une mairie, une entreprise, une association ou un établissement de soins.
3. Cliquer sur une des questions proposées.

Pour un vrai dossier : « Choisir un dossier ». Le navigateur parle d'« importer », mais les fichiers sont lus sur place.

## Ce qu'il fait de plus qu'une recherche ordinaire

### 1. Le bon fichier, le plus à jour, en premier

Il reconnaît les versions d'un même document, même quand les noms ne se ressemblent pas. Il dit ce qui a changé : ici, la caution est passée de 300 à 500, puis 800 euros.

![La recherche « caution salle des fêtes » : le règlement le plus à jour est en tête, avec « C'est le plus à jour », les deux versions dépassées, et la phrase « La caution est de 800 euros » surlignée.](docs/captures/bon-fichier.jpg)

### 2. Un chiffre, avec sa règle

« Factures impayées », « combien de dossiers en cours » : l'outil compte dans les tableaux et montre toujours la règle appliquée, le fichier et sa date. **S'il ne comprend pas un mot, il ne donne pas de chiffre.**

![La recherche « factures impayées » : « 8 factures, 108 000 € à encaisser », puis la règle appliquée et le fichier source.](docs/captures/chiffre.jpg)

### 3. L'affaire entière

Un devis, un bon de commande, une réclamation, une fiche d'intervention, rangés dans quatre dossiers. Ces papiers se citent : l'outil suit le fil rouge et les réunit.

![Une affaire reconstituée : du devis de l'escalier à la réparation de la marche qui grince, quatre documents reliés par un fil rouge.](docs/captures/affaire.jpg)

### 4. La dernière décision

Résolutions, décisions, délibérations : la plus récente passe devant. L'outil prévient quand une autre l'a modifiée ou abrogée.

![La recherche « montant de la cotisation » : la résolution de 2026 devant celle de 2025.](docs/captures/decision.jpg)

### 5. Un univers : les collectivités

Quand un dossier parle de collectivités, l'outil le voit et sort son vocabulaire. « Cantine » trouve aussi « restauration scolaire ». CCTP est expliqué à qui vient d'arriver. L'accueil prend **le pouls du dossier** : les missions présentes, et les sujets qui montent.

![Le pouls du dossier d'une mairie inventée : assemblée et élus, personnel, écoles, associations, avec le nombre de documents pour chacun.](docs/captures/pouls.jpg)

Ailleurs, rien ne change. Ce vocabulaire est [un simple fichier de texte](src/univers/collectivites.txt), complété par les mots des rangements de [Dossiers au clair](../dossiers-au-clair), et [chaque métier peut écrire le sien](docs/univers.md).

## Le partager avec une équipe

```mermaid
flowchart LR
  A[Une personne lit le dossier] --> B[Elle prépare le fichier de l'équipe]
  B --> C[Elle le range dans ce même dossier]
  C --> D[Chacun l'ouvre d'un double-clic]
  D --> E[La recherche est prête, les documents s'ouvrent]
  C -. une fois par mois .-> A
```

Le fichier s'appelle « INTERNE - Bazar compris - … ». **Il contient le texte de tous les documents retenus.** Il reste dans le dossier, là où chacun a déjà le droit de lire. Il ne part ni par courriel, ni en ligne, ni sur GitHub.

[Le mode d'emploi pour la personne qui le prépare](docs/preparer-pour-une-equipe.md)

## Ce qu'il faut savoir

- **Rien n'est modifié.** L'outil lit. Il ne renomme, ne déplace et n'efface aucun fichier.
- **Rien n'est envoyé.** Le navigateur bloque toute connexion depuis la page. [Le vérifier](docs/pour-une-dsi.md).
- **Il ne calcule rien sur des personnes.** Un tableau avec des dates de naissance ou des numéros de sécurité sociale n'est jamais compté.
- **Il peut se tromper de version.** Quand rien ne permet de trancher, il montre les deux et laisse choisir.
- **Il ne connaît que le dossier lu.** L'absence d'alerte ne prouve pas qu'une décision est toujours en vigueur.
- **Il ne lit pas l'écriture à la main**, et une photocopie pâle se lit mal.
- **Pas encore essayé** : Firefox et Safari. Chrome ou Edge conviennent.
- **Accessibilité : non conforme.** Aucun audit RGAA n'a encore été mené.

## Ce qui a été mesuré

Les questions sont tirées au sort ou écrites par d'autres, pas choisies pour réussir.

| Essai | Résultat |
|---|---|
| 40 questions sur un vrai dossier de travail | le bon fichier en premier 39 fois |
| 300 sujets, sur 1 996 délibérations publiques d'un département | le bon acte en premier 286 fois |
| 60 numéros de délibération avec leur date | 60 fois |
| 200 questions sur le texte même des articles | un bon document en premier 154 fois |
| 20 questions pour une entreprise, une association et une clinique inventées | 20 fois |

[Comment ces mesures ont été faites, et ce qu'elles ne disent pas](HISTOIRE.md#les-mesures)

## Reprendre l'outil

Python suffit, sans rien installer :

```bash
python3 assembler.py      # écrit Bazar-compris.html
```

| Dossier | Ce qu'il contient |
|---|---|
| [`src/code/`](src/code) | Le code, un fichier par rôle, dans l'ordre où il est assemblé |
| [`src/univers/`](src/univers/collectivites.txt) | Le vocabulaire d'un métier, en texte simple |
| [`src/exemples/`](src/exemples) | Les quatre dossiers inventés |
| [`src/embarque/`](src/embarque) | Les éléments repris d'ailleurs (lecture des PDF, des scans, polices) |
| [`tests/`](tests) | 108 contrôles, et les programmes qui fabriquent les documents d'essai |

**DSI ?** [Une page pour décider](docs/pour-une-dsi.md). **Contribuer ?** [Le guide](CONTRIBUTING.md).

## Licences

Le code est sous [licence publique de l'Union européenne (EUPL 1.2)](LICENSE) : chacun peut l'utiliser, le modifier et le partager. Les éléments repris gardent leur licence, listée dans [LICENCES-TIERS.md](LICENCES-TIERS.md). Claude (Anthropic) a servi à fabriquer l'outil ; il n'y a aucune IA dedans.
