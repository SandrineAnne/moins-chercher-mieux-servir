# Comment Bazar compris a été fabriqué

*Pour qui veut comprendre, refaire, ou fabriquer le sien.*

Personne n'a écrit ce code à la main. Une agente publique, qui n'est pas informaticienne, a décrit son besoin et essayé chaque version. Claude, l'IA d'Anthropic, a écrit le code et passé les essais. Voici le chemin, avec les erreurs.

## Le départ : deux outils, et une question simple

Il existait deux pages : une qui cherchait dans un dossier, une qui signalait les défauts des tableaux. La première idée était de les fusionner.

**La question qui a tout changé : qu'est-ce qu'on y gagne, par rapport à la recherche de Windows ?** La réponse tenait en une phrase : « un accès au bon fichier, le plus à jour, ce serait déjà super ». La fusion a été abandonnée. Les deux outils restent séparés, chacun avec un seul métier.

> **À retenir.** Demander ce que l'outil fait *de plus* que l'existant, avant de demander ce qu'il pourrait faire.

## Les étapes

```mermaid
flowchart TD
  A[0.2 : chercher dans un dossier en désordre] --> B[0.3 : le bon fichier d'abord, un chiffre avec sa règle]
  B --> C[0.4 : reconnaître les décisions]
  C --> D[0.4.1 : rendre leur place aux documents de travail]
  D --> E[0.5 : lire beaucoup plus vite]
  E --> F[0.6 : servir à toute organisation, comprendre un métier]
```

### 1. Regarder le vrai désordre

L'outil a d'abord été essayé sur un vrai dossier de travail, noms de fichiers d'abord, avec un tri automatique qui écartait tout ce qui ressemblait à une donnée personnelle. C'est là que les vrais problèmes sont apparus. Aucun n'aurait été imaginé au bureau :

- deux extractions du même logiciel, avec deux noms sans rapport ;
- des dates Windows fausses, changées par une simple copie ;
- un « modèle 09 » et un « modèle 10 » pris pour deux versions, alors que ce sont deux modèles ;
- des montants enregistrés comme du texte, qu'Excel oublie dans ses sommes.

### 2. Le bon fichier d'abord (0.3)

L'outil a appris à réunir les versions d'un même document **par leur nom, leur texte ou leurs colonnes**, puis à choisir la plus à jour en disant pourquoi. Quand rien ne permet de trancher, il le dit et laisse une personne du métier décider.

Puis il a appris à compter, avec une règle stricte : **un mot non compris, pas de chiffre**. Un chiffre faux est pire qu'une absence de réponse.

### 3. S'entraîner en grand (0.4)

1 996 délibérations publiques d'un département ont servi de terrain d'essai. Elles portent des noms comme « D1NB8.pdf » : impossible de tricher avec le nom du fichier. L'outil a appris à reconnaître un numéro, une séance, un objet, et la décision qui en abroge une autre.

### 4. L'erreur (0.4.1)

L'utilisatrice a prévenu : « on est bien d'accord que l'outil cherche dans tous les documents, pas seulement les délibérations ? »

Elle avait raison de se méfier. Vérification faite, dans 2 questions sur 40, une délibération passait devant le document de travail attendu. **À force de s'entraîner sur un seul genre de documents, l'outil l'avait favorisé.** À égalité, le document de travail passe désormais devant.

> **À retenir.** Quand on améliore un outil sur un cas, mesurer aussitôt tous les autres.

### 5. Aller vite, sans rien perdre (0.5)

Sur un réseau lent, l'outil transportait aussi les photos contenues dans les fichiers Word, sans rien en lire. Il les laisse maintenant sur place, et lit plusieurs fichiers à la fois. Sur 39 fichiers bureautiques lourds et un réseau ralenti exprès, la lecture est passée de 13,4 à 1,1 seconde.

La vraie question était : le texte lu est-il le même ? **12 191 fichiers ont été relus par l'ancienne et la nouvelle version, et comparés un par un : aucune différence.**

Au passage, un défaut ancien est apparu : le fichier de l'équipe devait éviter de tout relire. Il ne l'avait jamais fait. Personne ne s'en était aperçu, faute de test.

### 6. Pour tout le monde (0.6)

Trois organisations inventées, une menuiserie, une association de marcheurs et une clinique, ont servi à vérifier que l'outil n'était pas réservé aux collectivités. Premier essai : 14 bonnes réponses sur 18. Il ne comprenait ni « factures impayées », ni « reste à encaisser », ni « combien de factures en cours », et confondait deux assemblées générales. Tout est corrigé.

### 7. Comprendre un métier, sans IA

Dernière demande : que l'outil comprenne d'emblée l'univers des collectivités. Trois idées ont été écartées :

| Idée | Pourquoi non |
|---|---|
| Mettre une IA dans l'outil | Il ne serait plus autonome, et les documents pourraient sortir |
| Embarquer la jurisprudence et les réponses des ministres | Elles vieillissent. L'outil, sans connexion, donnerait un jour une réponse périmée |
| Construire une grande carte des notions (une « ontologie ») | Trop lourd à tenir à jour pour ceux qui l'utilisent |

À la place : [un fichier de texte](src/univers/collectivites.txt), que chacun peut relire. Il contient 29 missions, des mots de tous les jours face aux mots officiels, et 36 sigles expliqués. Il a été écrit d'après des sources publiques :

- **les compétences des intercommunalités** (base nationale BANATIC, ministère de l'Intérieur) ;
- **le code général des collectivités territoriales** (articles L. 1111-4, L. 1111-9, L. 3211-1, L. 5214-16) et le code de l'action sociale (L. 214-1-3) ;
- **600 questions de sénateurs** et leurs thèmes, pour les sujets et la façon de les dire ;
- **les rubriques du Conseil d'État**, pour le vocabulaire du juge ;
- **3 000 objets de délibérations** de deux régions (GIP RECIA et Mégalis Bretagne), déjà classés par les collectivités elles-mêmes.

Aucun de ces textes n'est dans l'outil. Il n'en reste que des mots, sans rien de daté.

### 8. Se faire juger par un autre

L'outil se croyait savant sur les collectivités. Puis il a été essayé sur des noms de fichiers de mairie écrits pour l'autre outil du kit, Dossiers au clair : « OM/composteurs commande », « CM/2026/DCM 22 ». Des noms courts, avec des abréviations. **Il n'en reconnaissait bien qu'un sur trois.** Il avait appris sur des délibérations, qui ont de longs titres. Les vrais fichiers n'en ont pas.

D'où deux corrections. D'abord, comprendre les abréviations : sur 73 noms jamais regardés, l'outil passe de 24 à 44 bonnes missions. Ensuite, partager le vocabulaire de Dossiers au clair, environ 3 000 mots.

Cette seconde correction a été annoncée un jour trop tôt. **Les mots étaient dans le fichier, mais l'outil les lisait au mauvais moment et les ignorait.** Les essais étaient tous verts : aucun ne posait la question. Le défaut a été vu le lendemain, en comptant les mots vraiment chargés. Une fois corrigé : 66 bonnes missions sur 73, 1 nom laissé de côté, 6 erreurs.

> **À retenir.** Un outil se juge mal lui-même. Un jeu d'essai écrit par d'autres montre ce qu'on ne voyait pas. Et un essai vert ne prouve que ce qu'il vérifie.

## Les mesures

| Mesure | Avant | Après |
|---|---|---|
| 40 questions sur un vrai dossier : le bon fichier en premier | 30 (0.2.5) | **39** |
| La même chose, en triant simplement par nom et par date | 24 | |
| 300 sujets sur 1 996 délibérations | 251 (0.3) | **286** |
| 144 sujets votés plusieurs fois : le plus récent en premier | 61 (0.3) | **122** |
| 60 numéros de délibération avec leur date | 0 (0.3) | **60** |
| 200 questions sur le texte même des articles | 147 (0.3) | **154** |
| 227 objets bretons servant de questions : la bonne matière en premier | 89 (sans l'univers) | **100** |
| 73 noms de fichiers de mairie, très courts : la bonne mission | 24 (0.6.0) | **66** |
| 20 questions avec des mots de tous les jours | 9 (sans l'univers) | **14** |

Le classement par mission a été comparé aux étiquettes posées par les collectivités : **76 % d'accord** sur les titres des délibérations du département, **69 %** sur les objets bretons, dont les erreurs n’ont jamais été regardées pour régler l’outil. Une partie des écarts n'en sont pas : un « budget de l'eau » est classé en finances par les uns, en eau par les autres.

**Ce que ces chiffres ne disent pas.**

- Les 20 questions en mots de tous les jours, et les réponses attendues, ont été écrites par Claude. C'est un indice, pas une preuve.
- Les noms de fichiers de mairie sont inventés, eux aussi.
- Les 40 questions viennent d'un seul dossier, d'une seule équipe.
- L'univers ajoute peu quand la question emploie déjà les mots officiels. Son intérêt est pour les autres questions.
- Rien n'a encore été mesuré avec des collègues qui cherchent vraiment.

## La méthode, pour fabriquer le sien

1. **Partir d'une gêne précise**, dite avec les mots de tous les jours.
2. **Essayer sur du vrai désordre**, pas sur trois fichiers propres.
3. **Mesurer avant de changer**, avec des questions tirées au sort.
4. **Garder ce qui améliore, retirer le reste.** Lire les gros PDF par morceaux n'apportait rien : supprimé.
5. **Modifier, ne pas réécrire.** Une version toute neuve oublie les petites corrections que personne ne pense à redemander.
6. **Un défaut corrigé, un test ajouté.** Il y en a 108.
7. **Écouter celle qui utilise l'outil.** La meilleure correction de la 0.4 vient d'une question posée au bon moment.
8. **Dire ce qui n'est pas prouvé.**

## Les garde-fous

- Aucun document réel n'est dans ce dépôt. Les documents d'essai sont tous inventés, et des programmes les refabriquent.
- Pendant la fabrication, rien n'a été modifié sur l'ordinateur qui a servi aux essais.
- Aucune fiche, aucun calcul sur une personne.
- Les délibérations publiques ont servi aux mesures, jamais au contenu de l'outil.
