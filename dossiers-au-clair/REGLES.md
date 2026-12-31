# Les règles de l'outil

Des règles simples, écrites, les mêmes pour tous. Aucune IA. Tout ce qui est proposé se relit et se corrige.

## Ce qui est « en trop »

| Ce que l'outil dit | Comment il le sait |
|---|---|
| Copie exacte | Même taille, puis contenu identique, octet par octet (empreinte SHA-256) |
| Ancienne version | Même nom, à la mention près : « V2 », « def », « copie de » |
| Reste de logiciel | Fichiers vides ou temporaires, verrous d'Office, `Thumbs.db` |
| Logiciel | Un dossier de programmes n'est jamais proposé à la suppression |

Entre deux copies, l'original est gardé : celui qui n'est ni dans « Copie », ni dans « Divers », ni dans « A trier ».

## Ce qui est à protéger

- **Les tableaux** : titres de colonnes qui évoquent la santé, le handicap, les ressources, les prestations, l'identité, un compte bancaire.
- **Les fichiers et les dossiers** : noms qui évoquent un RIB, un CV, un bulletin de paie, un certificat médical, une personne suivie.
- Un dossier à protéger passe toujours en premier sur la carte.

## Ce qui est faux dans un tableau

SIRET ou SIREN à la mauvaise clé, date impossible, doublon, nombre enregistré comme du texte, formule cassée, deux écritures pour le même mot. L'outil donne l'adresse des cases, jamais leur contenu. Les critères s'inspirent de la norme ISO/IEC 25012 sur la qualité des données.

## Où ranger

1. Des mots conduisent à un sous-dossier. Ils sont écrits dans [`src/plans/`](src/plans), et se modifient dans Excel.
2. Le nom du fichier compte, puis celui de ses dossiers, puis les premières lignes du document si le nom ne dit rien.
3. Un dossier d'affaire reste entier.
4. « À relire » : un seul indice. Sans indice, l'outil ne devine pas : « à décider ».
5. Dans chaque sous-dossier, quatre tiroirs : Règles et modèles, En cours, Tableaux de suivi, Terminé.
6. « Terminé » : aucun changement depuis trois ans. Ces fichiers ne bougent pas.

7. Un dossier d'un seul mot (« Éco », « École »), dont les fichiers parlent de plusieurs sous-dossiers, est un domaine : chaque fichier va à sa place.

**Le rangement est une proposition.** À faire valider par la direction et par les Archives départementales avant tout usage réel. Il suit deux conseils des services d'archives : classer par activités plutôt que par organigramme, et peu de niveaux.

## Le pouls du dossier

- L'outil compte les fichiers de chaque sous-dossier, sans les copies en trop. **Il ne regarde jamais qui les a faits.**
- Un sujet est « en hausse » s'il a au moins cinq fichiers datés de la dernière année, moitié plus que l'année d'avant, et s'il grossit plus vite que l'ensemble.
- La dernière année se compte depuis le fichier le plus récent.
- Si les dates viennent d'une copie de serveur, ou s'il y a trop peu de fichiers anciens, l'outil ne dit rien.

## L'univers collectivités

**Quand il s'allume.** Trois indices différents (« conseil municipal », « état civil », « CLECT », « RSA »…), présents dans 2 % des fichiers au moins. Un service seul compte aussi : trois mots de métier différents, dans 30 % des fichiers. Un réglage permet de l'allumer ou de l'éteindre.

**Éteint**, il reste les neuf dossiers communs et les listes.

**D'où viennent ses mots.** Ils ont été relevés à la fabrication, puis relus et classés un par un. Aucun titre d'acte, aucun nom de personne n'est repris.

| Source | Ce qu'elle a apporté |
|---|---|
| [Délibérations publiées par Mégalis Bretagne](https://www.data.gouv.fr/datasets/deliberations-des-organismes-adherents-de-megalis-bretagne), 2023 à 2025 | les mots en usage dans plus de 1 700 organismes |
| [Délibérations du GIP RECIA](https://www.data.gouv.fr/datasets/deliberations-des-organismes-adherents-du-gip-recia) (Centre-Val de Loire), du [Cher](https://www.data.gouv.fr/datasets/deliberations-du-conseil-departemental-du-cher-et-de-la-commission-permanente), du Doubs, de la Dordogne, de l'Hérault, de Loire-Atlantique et de Savoie | la vérification hors de Bretagne, et les mots des départements |
| Tableaux de tri des Archives : [instruction de 2009](https://francearchives.gouv.fr/fr/circulaire/DPACI_RES_2009_018) et préconisations DGP/SIAF/2014/006 | les noms des pièces et des dossiers |
| [Base nationale sur les intercommunalités](https://www.data.gouv.fr/datasets/base-nationale-sur-les-intercommunalites) (BANATIC) | les compétences |
| Légifrance, 28 articles lus le 31 décembre 2026 | « Qui s'en charge ? » |

**Essayées, puis écartées** : les questions écrites du Sénat et la jurisprudence administrative. Ajoutées au vocabulaire, elles faisaient baisser le nombre de noms bien orientés (de 101 à 96 sur 203). Leurs réponses n'y sont pas non plus : sans connexion, elles vieilliraient sans prévenir.

**Ce que cela change.** Sur 117 noms inventés, figés avant la relecture des mots : 98 bien placés au lieu de 70, 7 laissés à décider au lieu de 30, 12 mal placés au lieu de 17. Ces noms sont écrits par le même auteur que l'outil : de vrais dossiers donneront un autre chiffre.

## Un trésor est « prêt à servir »

Cinq conditions : aucun défaut qui fausse les résultats, aucune autre liste qui le contredit, une mise à jour de moins d'un an, une personne qui en répond, un accès précisé. Un tableau repéré comme sensible n'est jamais proposé.

## Les textes

- **Aucune suppression sans visa** : [code du patrimoine, article R. 212-14](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000042982389), et [article L. 212-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000019202835).
- **Ce que sont les archives publiques** : [article L. 211-4](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032860057). **À quoi elles servent**, dont la justification des droits des personnes : [article L. 211-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006845560/2004-02-24).
- **Durées, « 2009 »** : [instruction DAF/DPACI/RES/2009/018 du 28 août 2009](https://francearchives.gouv.fr/fr/circulaire/DPACI_RES_2009_018), services communs des collectivités.
- **Durées, « 2021 »** : [instruction DGPA/SIAF/2021/001 du 19 janvier 2021](https://www.info.gouv.fr/upload/media/organization/0001/01/sites_default_files_contenu_piece-jointe_2021_01_commande_publique_referentiel_de_conservation_v1_def_.pdf), marchés publics.
- **« CNIL »** : [référentiel des durées de conservation du secteur social et médico-social](https://www.cnil.fr/sites/default/files/2023-11/referentiel_durees_de_conservation_social_et_medico-social.pdf), 2023.
- **La méthode des fiches** : INSPIRE, la directive européenne sur les données géographiques, étendue ici à tous les tableaux.

## Les durées de conservation utilisées

Relevées dans les textes ci-dessus le 29 décembre 2026. **À faire valider par les Archives départementales.** Le type est reconnu au nom du fichier ou du dossier : il peut être mal reconnu.

| Document | Durée | Ensuite | Source |
|---|---|---|---|
| Dossiers de personnes suivies (enfance, insertion, autonomie) | – | À voir avec les Archives | CNIL |
| Délibérations | 1 an | Garder : versement aux Archives | 2009, 2.1 |
| Procès-verbaux et comptes rendus d’assemblée ou de commission | 1 an | Garder : versement aux Archives | 2009, 1.1.3 et 3.1 |
| Arrêtés | 1 an | Garder : versement aux Archives | 2009, 2.2.1 |
| Arrêtés temporaires (voirie) | 5 ans | Trier avec les Archives | 2009, 2.2.1 |
| Recueil des actes administratifs | 1 an | Garder : versement aux Archives | 2009, 2.2.3 |
| Convocations et dossiers préparatoires de séance | 1 an | Supprimer, avec le visa | 2009, 1.1.1 |
| Bordereaux d’envoi au contrôle de légalité | 1 an | Supprimer, avec le visa | 2009, 2.3 |
| Discours, cartes de vœux, audiences | 1 an | Trier avec les Archives | 2009, 6 |
| Budgets, comptes administratifs, comptes de gestion | 5 ans | Garder : versement aux Archives | 2009, 5 § 1 |
| Préparation du budget | 2 ans | Trier avec les Archives | 2009, 5 § 1.3 |
| Grand livre | 10 ans | Garder : versement aux Archives | 2009, 5 § 3.1 |
| Suivi budgétaire et trésorerie | 1 an | Supprimer, avec le visa | 2009, 5 § 3.1 |
| Factures | 10 ans | Supprimer, avec le visa | 2009, 5 § 3.3 |
| Mandats et bordereaux de mandats | 10 ans | Supprimer, avec le visa | 2009, 5 § 3.3 |
| Titres de recettes | 10 ans | Supprimer, avec le visa | 2009, 5 § 3.2 |
| Bons de commande | 10 ans | Supprimer, avec le visa | 2009, 5 § 3.3 |
| Bons de livraison | 1 an | Supprimer, avec le visa | 2009, 5 § 3.3 |
| Emprunts, garanties et lignes de trésorerie | 10 ans | Supprimer, avec le visa | 2009, 5 § 3.1 et 3.2 |
| Subventions demandées sans suite | 2 ans | Supprimer, avec le visa | 2009, 5 § 3.2 |
| Subventions | 10 ans | Trier avec les Archives | 2009, 5 § 3.2 et 3.3 |
| Offres et candidatures non retenues | 5 ans | Supprimer, avec le visa | 2021, procédure de passation |
| Dossier de consultation des entreprises | 5 ans | Supprimer, avec le visa | 2009, 6 § 2 |
| Procédures infructueuses ou sans suite | 5 ans | Supprimer, avec le visa | 2009, 6 § 4.2 et 4.3 |
| Analyse des offres et procédure de passation | 5 ans | Trier avec les Archives | 2021, procédure de passation |
| Ordres de service, plannings de travaux | 10 ans | Supprimer, avec le visa | 2009, 6 § 5 |
| Pièces de marché | 10 ans | Trier avec les Archives | 2021, exécution |
| Demandes de congés et d’absence | 2 ans | Supprimer, avec le visa | 2009, 2 § 3.4 |
| Fiches horaires et pointages | 5 ans | Supprimer, avec le visa | 2009, 2 § 3.4 |
| Bulletins de paie | 5 ans | Supprimer, avec le visa | 2009, 2 § 3.2 |
| Frais de déplacement et ordres de mission | 10 ans | Supprimer, avec le visa | 2009, 2 § 3.5 |
| Recrutement : candidatures et jurys | 10 ans | Trier avec les Archives | 2009, 2 § 1 |
| Demandes et attestations de formation | 5 ans | Supprimer, avec le visa | 2009, 2 § 4.1.5 |
| Plans et bilans de formation | 5 ans | Garder : versement aux Archives | 2009, 2 § 2.1 |
| Convocations aux visites médicales | 2 ans | Supprimer, avec le visa | 2009, 2 § 4.1.6 |
| Dossiers et arrêtés de carrière | 90 ans | À voir avec les Archives | 2009, 2 § 4 |
| Demandes de stage refusées | 2 ans | Supprimer, avec le visa | 2009, 2 § 4.2 |
| Rapports de stage | 2 ans | Trier avec les Archives | 2009, 2 § 4.2 |
| Bilan social | 5 ans | Garder : versement aux Archives | 2009, 2 § 11 |
| Instances du personnel | 5 ans | Garder : versement aux Archives | 2009, 2 § 5 |
| Registres de sécurité et risques professionnels | 5 ans | Garder : versement aux Archives | 2009, 2 § 6.4 |
| Saisies sur salaire | 5 ans | Supprimer, avec le visa | 2009, 2 § 4.1.7 |
| Acquisitions et ventes de biens | 30 ans | Garder : versement aux Archives | 2009, 3 § 3 |
| Locations et mises à disposition | 10 ans | Supprimer, avec le visa | 2009, 3 § 1.1 |
| Amiante, radon, salubrité | 10 ans | Garder : versement aux Archives | 2009, 3 § 1.3 |
| Commission de sécurité | 2 ans | Garder : versement aux Archives | 2009, 3 § 1.2 |
| Permis de construire et déclarations de travaux | 1 an | Garder : versement aux Archives | 2009, 3 § 1.3 |
| Entretien courant des bâtiments | 10 ans | Supprimer, avec le visa | 2009, 3 § 1.3 |
| Carnets de bord, carburant, plannings de véhicules | 2 ans | Supprimer, avec le visa | 2009, 3 § 4.4 |
| Cartes grises et cessions de véhicules | 10 ans | Supprimer, avec le visa | 2009, 3 § 4.2 |
| Inventaires | 5 ans | Garder : versement aux Archives | 2009, 3 § 1.1 |
| Contentieux | 1 an | Trier avec les Archives | 2009, 4 § 2.1 |
| Consultations juridiques | 10 ans | Trier avec les Archives | 2009, 4 § 1 |
| Polices d’assurance | 5 ans | Supprimer, avec le visa | 2009, 4 § 3.1 |
| Sinistres | 30 ans | Trier avec les Archives | 2009, 4 § 3.2 |
| Maquettes et préparations de publications | 1 an | Supprimer, avec le visa | 2009, 9 § 2.1 |
| Affiches, plaquettes, publications | 1 an | Garder : versement aux Archives | 2009, 9 § 2.1 |
| Revues de presse | 1 an | Trier avec les Archives | 2009, 11 § 2 |
| Autorisations de droit à l’image | – | Supprimer, avec le visa | 2009, 9 § 2.4 |
| Correspondance avec les prestataires informatiques | 5 ans | Supprimer, avec le visa | 2009, 12 § 4 |
| Schéma directeur informatique | 5 ans | Garder : versement aux Archives | 2009, 12 § 1 |
| Bordereaux d’élimination et de versement | 5 ans | Garder : versement aux Archives | 2009, 10 § 2 |

Un contentieux, un contrôle ou un audit en cours suspend toute élimination : une case le dit à l'outil.
