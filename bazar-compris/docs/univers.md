# Écrire l'univers de son métier

Un univers, c'est ce que l'outil sait d'avance d'un métier. Celui des collectivités est dans [`src/univers/collectivites.txt`](../src/univers/collectivites.txt). Il s'ouvre avec le Bloc-notes et se corrige sans savoir programmer.

## Trois parties

**[missions]** : ce que fait l'organisation. Une ligne par mission.

```
Eau et assainissement | Commune, intercommunalité ou syndicat | eau potable, *SATESE, boues
```

Le nom, puis qui en est chargé, puis les mots qui la signalent. Une étoile : le mot compte double. Un tilde (~) : il compte à moitié. Le singulier et le pluriel sont reconnus ensemble.

**[mots]** : les mots de tous les jours face aux mots officiels.

```
cantine = restauration scolaire = restaurant scolaire
```

**[pièces]** : les sigles à expliquer à qui vient d'arriver.

```
CCTP | cahier des clauses techniques particulières | Ce que l'entreprise doit faire, techniquement
```

Un second fichier, `collectivites-rangements.txt`, est fabriqué à partir de Dossiers au clair : ne pas le corriger à la main. Pour un autre métier, le supprimer.

## Trois conseils

1. **Partir des mots entendus**, au téléphone ou en réunion. Les mots officiels sont déjà dans les documents.
2. **Peu de mots, mais sûrs.** « Service » ou « dossier » sont partout : ils ne disent rien.
3. **Rien de daté.** Pas de montant, de seuil ni de nom de loi récente : personne ne pensera à les changer.

Ensuite : `python3 assembler.py`, puis essayer sur un vrai dossier.

## Pour un seul dossier, sans rien reprogrammer

Dans l'outil : « Préparer le fichier de l'équipe », puis « Les mots du métier ». Les équivalences ajoutées là valent pour ce dossier et pour l'équipe.

## Pour un autre métier

Aujourd'hui, l'outil ne porte qu'un univers. Pour un hôpital ou une entreprise, remplacer le contenu du fichier et adapter les mots qui l'allument, `MARQUES_COLLECTIVITE`, dans [`src/code/30-univers.js`](../src/code/30-univers.js). Quelques phrases de l'écran parlent de collectivités : elles sont dans le même fichier, et dans `15-aide.js`.
