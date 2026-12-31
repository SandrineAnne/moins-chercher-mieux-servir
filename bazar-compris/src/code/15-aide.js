/* La fenêtre « Bien chercher ». */
function ouvrirAide(lancer2) {
  let d = document.getElementById("d-aide"),
    fermer = () => d.close(),
    essai = (q2, dit) =>
      el(
        "li",
        {},
        lancer2
          ? bouton("piste", q2, () => {
              (fermer(), lancer2(q2));
            })
          : el("span", { classe: "piste", texte: q2 }),
        el("span", { texte: dit }),
      ),
    partie2 = (t, ...x2) => el("section", {}, el("h3", { texte: t }), ...x2),
    q = (t, r) => el("details", {}, el("summary", { texte: t }), el("p", { texte: r }));
  (d.replaceChildren(
    el("div", { classe: "tete-aide" }, el("h2", { id: "t-aide", texte: "Bien chercher" }), bouton("", "Fermer", fermer)),
    partie2(
      "Le bon fichier, le plus à jour",
      el("p", {
        texte:
          "Un même document existe souvent en plusieurs versions, sous des noms différents. L’outil les reconnaît à leur nom et à leur texte, et deux extractions d’un même tableau à leurs colonnes. Il met la plus récente devant et dit pourquoi.",
      }),
      el("p", {
        texte:
          "Quand rien ne permet de trancher, il montre les deux. Le bouton « C’est celui-ci qui fait foi » enregistre le choix, et le fichier de l’équipe le garde.",
      }),
    ),
    partie2(
      "Retrouver une décision",
      el("p", {
        texte:
          "Une délibération, une résolution ou une décision numérotée se reconnaît à son numéro, sa séance et son objet, quel que soit le nom du fichier. « résolution 2026-02 » suffit.",
      }),
      el("p", {
        texte:
          "Tous les autres documents sont cherchés en même temps : au-dessus des résultats, un choix montre seulement les documents de travail, ou seulement les décisions.",
      }),
      el("p", {
        texte:
          "L’outil met la décision la plus récente devant, et prévient quand une autre l’a abrogée, modifiée ou retirée. Il ne connaît que les décisions du dossier lu : l’absence d’alerte ne prouve pas qu’une décision est toujours en vigueur.",
      }),
      el("p", { texte: "Quand un tableau de suivi et une décision citent le même numéro de dossier, chacun renvoie à l’autre." }),
    ),
    partie2(
      "Lire plus vite la fois suivante",
      el("p", {
        texte:
          "Préparer le fichier de l’équipe, puis le ranger dans le dossier lu, au premier niveau. À la lecture suivante, seuls les documents nouveaux ou modifiés sont relus.",
      }),
      el("p", { texte: "Ce fichier contient le texte des documents : le ranger seulement là où tous les lecteurs ont déjà accès." }),
    ),
    partie2(
      "Compter dans un tableau",
      el(
        "ul",
        { classe: "essais" },
        essai("en attente de paiement", "Accordé, commandé ou facturé, mais pas entièrement payé."),
        essai("combien de dossiers en cours", "Compte les lignes qui ont ce statut."),
        essai("reste à payer 2026", "Une année, un nom, un lieu : le mot est cherché dans les cases."),
      ),
      el("p", {
        texte:
          "La règle appliquée, le fichier et sa date sont toujours affichés. La règle se change et se garde pour l’équipe. Si un mot n’est pas compris, l’outil ne donne pas de chiffre.",
      }),
    ),
    partie2(
      "Écrire comme on parle",
      el(
        "ul",
        { classe: "essais" },
        essai("contrat entretien", "Tous les mots comptent, les plus rares d’abord."),
        essai('"mode d’emploi"', "Entre guillemets : l’expression exacte."),
        essai("facture sauf devis", "« sauf » écarte un mot."),
        essai("compte rendu 2024", "L’année du document compte aussi."),
      ),
    ),
    partie2(
      "Toute l’affaire",
      el("p", {
        texte:
          "Les papiers se citent : « votre lettre du 2 février », « le devis n° 2023-22 ». L’outil suit ces renvois et réunit l’affaire, reliée par un fil rouge. Une pièce citée mais introuvable garde sa place, « absente ». Deux papiers qui ne se citent pas ne sont pas reliés.",
      }),
    ),
    partie2(
      "Le vocabulaire des collectivités",
      el("p", {
        texte:
          "Quand un dossier parle de collectivités, l’outil le voit : « cantine » trouve aussi « restauration scolaire », un sigle comme CCTP est expliqué, et l’accueil montre les missions présentes. Ailleurs, rien ne change.",
      }),
      el("p", {
        texte:
          "Les missions sont devinées d’après les mots, sans intelligence artificielle. La compétence est donnée « en principe » : seuls les textes font foi. Un bouton, à l’accueil, coupe ce vocabulaire.",
      }),
    ),
    partie2(
      "Lire la date",
      el("p", {
        texte:
          "Windows change la date d’un fichier quand on le copie. L’outil cherche mieux : la date enregistrée dans le document, une mention comme « mis à jour le », ou la date écrite dans le nom. Il dit toujours laquelle il a prise.",
      }),
      el("p", { texte: "Le papier jaunit avec l’âge. Jaune ne veut pas dire faux : cela veut dire « à relire »." }),
    ),
    partie2(
      "Lire les scans",
      el("p", {
        texte:
          "Un courrier signé puis scanné est une image. Sur demande, l’outil en reconnaît les lettres, en arrière-plan, à raison d’une seconde environ par page. Il lit aussi une page à l’envers. Il ne lit pas l’écriture à la main, et une photocopie pâle se lit mal : la page fait toujours foi.",
      }),
    ),
    partie2(
      "Préparer le fichier de l’équipe",
      el("p", {
        texte:
          "Une personne lit le dossier et enregistre un fichier. Déposé dans le dossier, il s’ouvre d’un double-clic chez chacun. Il ne se met pas à jour seul. Une fois par mois, par exemple, une personne le refait : seuls les fichiers nouveaux ou modifiés sont relus.",
      }),
    ),
    partie2(
      "Écrire une fiche qui s’affiche en étapes",
      el("p", {
        texte:
          "Un document Word dont le nom commence par « Fiche action » est mis en forme : ses étapes se cochent. Titres reconnus : Mots-clés, En bref, Marche à suivre, Documents associés, À savoir, Validée le.",
      }),
    ),
    partie2(
      "Questions fréquentes",
      q(
        "Un document ne sort pas",
        "Il a pu être ajouté après la lecture : relire le dossier. Un scan ne se trouve que par son nom tant qu’il n’est pas lu : le bouton « Lire les scans », en bas de l’écran, s’en charge.",
      ),
      q(
        "Qu’est-ce qui est lu ?",
        "Seulement le dossier choisi et ses sous-dossiers. Word, Excel, PowerPoint, LibreOffice, PDF, mails, textes, anciens formats compris.",
      ),
      q(
        "Est-ce que quelque chose est envoyé ?",
        "Non. Le navigateur bloque toute connexion depuis cette page. L’outil fonctionne Internet débranché.",
      ),
      licences(),
      q(
        "Et si un document contient des données de personnes ?",
        "La recherche reste sur l’ordinateur. Avant de partager un fichier, l’outil signale ce qui ressemble à un numéro de sécurité sociale, un IBAN, une date de naissance ou un champ rempli. Ce filet ne voit pas tout.",
      ),
    ),
    partie2(
      "Au clavier",
      el("p", { texte: "/ pour chercher, flèches haut et bas pour passer d’un document à l’autre, Échap pour tout effacer." }),
    ),
    el(
      "p",
      { classe: "note" },
      "Bazar compris, version " +
        VERSION +
        ". Gratuit et libre (EUPL 1.2). Accessibilité : non conforme, aucun audit n’a été fait. Les licences des éléments repris sont listées plus haut. ",
      el("a", {
        href: "https://sandrineanne.github.io/ecrire/?outil=bazar-compris",
        target: "_blank",
        rel: "noopener noreferrer",
        texte: "Écrire un mot à l’atelier",
      }),
      " ou ",
      el("a", {
        href: "https://github.com/SandrineAnne/moins-chercher-mieux-servir",
        target: "_blank",
        rel: "noopener noreferrer",
        texte: "voir le code",
      }),
      ".",
    ),
    el(
      "p",
      { classe: "note" },
      "Au travail : les documents d’un service citent des gens. L’avis du DPO et du RSSI avant de s’en servir. Aucun de ces documents dans une IA. Une personne vérifie et décide. ",
      el("a", {
        href: "https://sandrineanne.github.io/mentions/#travail",
        target: "_blank",
        rel: "noopener noreferrer",
        texte: "Précautions et mentions légales",
      }),
      ". ",
      el("a", {
        href: "https://sandrineanne.github.io/mettre-a-jour/?outil=bazar-compris&v={{VERSION}}",
        target: "_blank",
        rel: "noopener noreferrer",
        texte: "Vérifier si cette version est à jour",
      }),
      ".",
    ),
  ),
    d.showModal ? d.showModal() : d.setAttribute("open", ""),
    (d.scrollTop = 0));
}
