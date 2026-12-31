/* Le bazar vu de dessus, et le fichier de l’équipe. */
var ANS = 365.25 * 864e5;
function vuDeDessus(docs, liens, maintenant2 = Date.now(), normaux = {}, manquantes = []) {
  let constats = [],
    ajouter3 = (cle, un, des, aide, elements) => {
      elements.length && constats.push({ cle, un, des, aide, elements });
    },
    de = (genre) =>
      [...liens]
        .filter(([, l]) => l.genre === genre)
        .map(([i2, l]) => [docs[i2], (genre === "copie" ? "Copie de " : "Dépassé par ") + "« " + docs[l.vers].n + " »"]),
    accepte = (d) => normaux[d.c] === (d.m || 1),
    dits = docs.filter((d) => !accepte(d)).map((d) => [d, reperer(d)]),
    personnes = dits
      .map(([d, l]) => [d, l.filter((q) => q.niveau === 1).map((q) => q.quoi + (q.extrait ? " (" + q.extrait + ")" : ""))])
      .filter((x2) => x2[1].length)
      .map(([d, l]) => [d, "Semble contenir " + l.join(" et ")]),
    signales = new Set(personnes.map((x2) => x2[0])),
    regarder = dits
      .filter(([d]) => !signales.has(d))
      .map(([d, l]) => [d, l.filter((q) => q.niveau === 2).map((q) => q.quoi + (q.extrait ? " (" + q.extrait + ")" : ""))])
      .filter((x2) => x2[1].length)
      .map(([d, l]) => [d, "Contient " + l.join(", ")]);
  (ajouter3(
    "personnes",
    "document avec des données de personnes",
    "documents avec des données de personnes",
    "À ouvrir et à vérifier avant tout partage. Un simple nom n’est pas toujours repéré.",
    personnes,
  ),
    ajouter3(
      "regarder",
      "document à regarder",
      "documents à regarder",
      "Un nom ou un numéro de portable : souvent normal pour un contact, à retirer pour une personne suivie.",
      regarder,
    ),
    ajouter3("copies", "copie", "copies", "Repliées sous l’original dans les résultats. Rien à faire.", de("copie")),
    ajouter3("versions", "ancienne version", "anciennes versions", "Repliées sous la plus récente. Rien à faire.", de("version")),
    ajouter3(
      "anciens",
      "document de plus de dix ans",
      "documents de plus de dix ans",
      "Le papier est jaune : à relire avant de s’en servir.",
      docs
        .map((d, i2) => [d, i2])
        .filter(([d, i2]) => d.F && !liens.has(i2) && maintenant2 - d.F.t > 10 * ANS)
        .sort((a, b) => a[0].F.t - b[0].F.t)
        .map(([d]) => [d, "Mis à jour le " + d.F.date]),
    ),
    ajouter3(
      "partiels",
      "tableau lu en partie",
      "tableaux lus en partie",
      "Trop de lignes : les dernières ne sont pas cherchées. Découper le tableau, par année par exemple.",
      docs.filter((d) => d.q).map((d) => [d, pluriel(d.q, "ligne non lue", "lignes non lues")]),
    ),
    ajouter3(
      "muets",
      "document sans texte lisible",
      "documents sans texte lisible",
      "Une photo, un scan pas encore lu, un mot de passe : seul le nom est cherché.",
      docs
        .filter((d) => d.s !== "ok" && d.s !== "coupe" && !d.u)
        .map((d) => [d, d.ocr < 0 ? "Aucun texte reconnu sur l’image" : ETATS[d.s] || d.s]),
    ),
    ajouter3(
      "malLus",
      "scan mal lu",
      "scans mal lus",
      "Une photocopie pâle ou tachée : des mots peuvent manquer, des chiffres être faux. À vérifier sur la page.",
      docs.filter((d) => d.ocr > 0 && surete(d.ocr) !== "bonne").map((d) => [d, "Lecture " + surete(d.ocr) + " (" + d.ocr + " sur 100)"]),
    ),
    ajouter3(
      "flous",
      "nom qui ne dit rien",
      "noms qui ne disent rien",
      "Cela n’empêche pas de les trouver : l’outil lit ce qu’il y a dedans.",
      docs.map((d) => [d, nomPeuClair(titreDepuisNom(d.n))]).filter((x2) => x2[1]),
    ),
    ajouter3(
      "absentes",
      "pièce citée, absente d’ici",
      "pièces citées, absentes d’ici",
      "Une feuille en parle, le dossier ne la contient pas. À chercher, ou à demander.",
      manquantes,
    ));
  let lettres = docs.filter(estLettre).length,
    coupes = docs.filter((d) => d.s === "coupe").length;
  return {
    constats,
    coupes,
    personnes: personnes.length,
    correspondance: lettres >= 5 && lettres / Math.max(1, docs.length) >= 0.2 ? lettres : 0,
    refuse: personnes.length >= 5 && personnes.length / Math.max(1, docs.length) >= 0.2,
  };
}
var VERSION = "{{VERSION}}",
  $2 = (id) => document.getElementById(id),
  SCANS = ["scan-moteur", "scan-ouvrier", "scan-coeur", "scan-lettres", "scan-jbig2", "scan-openjpeg"],
  jourFichier = () => new Date(maintenant()).toLocaleDateString("fr-FR").split("/").reverse().join("-");
function pageComplete(donnees, nom) {
  let m = (id) => $2(id).textContent,
    s = (id, contenu, type) =>
      '<script id="' +
      id +
      '"' +
      (type ? ' type="' + type + '"' : "") +
      ">" +
      contenu +
      `<\/script>
`,
    propre3 = nom.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return (
    `<!DOCTYPE html>
<html lang="fr">
<head>
` +
    m("tete-html").replace(/<title>[^<]*<\/title>/, () => "<title>" + propre3 + "</title>") +
    `
<style id="style">` +
    m("style") +
    `</style>
</head>
<body>
<div id="appli"></div>
<template id="page">` +
    $2("page").innerHTML +
    `</template>
` +
    s("tete-html", m("tete-html"), "text/plain") +
    s("donnees-bazar", donnees, "text/plain") +
    s("donnees-exemple", "", "text/plain") +
    s("lib-pdf", m("lib-pdf"), "text/plain") +
    SCANS.map((id) => s(id, m(id), "text/plain")).join("") +
    s("code", m("code")) +
    `</body>
</html>
`
  );
}
function ecranPartage(zone, { aller, relire: relire2, rafraichir, offreScans: offreScans2 }) {
  let b = E.bazar,
    refaire = () => ecranPartage(zone, { aller, relire: relire2, rafraichir, offreScans: offreScans2 }),
    feuille = (...x2) => zone.replaceChildren(el("div", { classe: "atelier" }, ...x2));
  if (!b)
    return feuille(
      el("h2", { tabindex: "-1", texte: "Préparer le fichier de l’équipe" }),
      el("p", {
        texte:
          "Une personne lit le dossier et prépare un fichier. Les autres l’ouvrent d’un double-clic et cherchent, sans rien installer.",
      }),
      bouton("plein", "Choisir le dossier", relire2),
    );
  if (E.lecture)
    return feuille(
      el("h2", { tabindex: "-1", texte: "Préparer le fichier de l’équipe" }),
      el("p", { texte: "La lecture du dossier n’est pas finie. Le fichier se prépare quand tous les textes sont lus." }),
    );
  if (dossierTropLarge(plierMot(b.racine)) && E.mode !== "exemple")
    return feuille(
      el("h2", { tabindex: "-1", texte: "Ce dossier est trop large pour être partagé" }),
      el("p", {
        texte:
          "« " +
          b.racine +
          " » contient sans doute des documents que tout le monde ne doit pas lire. Choisir un dossier de travail précis.",
      }),
      bouton("plein", "Choisir un autre dossier", relire2),
    );
  let etat = vuDeDessus(
      b.docs,
      E.liens,
      maintenant(),
      b.normaux,
      E.fil ? absentes(E.fil, b.docs).map(([d, r]) => [d, "Cite : " + nomPiece(r)]) : [],
    ),
    lus = b.docs.filter((d) => d.s === "ok").length,
    connus = memoire.lire("retires", { dossiers: [], docs: [] }),
    aRetirer = b.docs.filter((d) => connus.dossiers.includes(domaine(d)) || connus.docs.includes(d.c)),
    ecarter = (docs, dossiers = []) => {
      memoire.ecrire("retires", {
        dossiers: [...new Set([...connus.dossiers, ...dossiers])],
        docs: [...new Set([...connus.docs, ...(dossiers.length ? [] : docs.map((d) => d.c))])],
      });
      let h = new Set(docs),
        nom2 = b.docs.length;
      ((b.docs = b.docs.filter((d) => !h.has(d))),
        charger(b, E.mode),
        rafraichir(),
        refaire(),
        annoncer(
          pluriel(nom2 - b.docs.length, "feuille retirée", "feuilles retirées") + " du fichier à partager. Le vrai dossier n’a pas bougé.",
        ));
    },
    ligne2 = (cle, [d, detail]) =>
      el(
        "li",
        { style: { "--fond": fondDe(d) } },
        bouton("lien", d.n, () => aller(d)),
        el("small", { texte: detail + ". " + chemin(d) }),
        /^(personnes|regarder)$/.test(cle) &&
          el(
            "span",
            { classe: "choix-ligne" },
            bouton(
              "lien",
              "C’est normal",
              () => {
                (((b.normaux = b.normaux || {})[d.c] = d.m || 1), refaire());
              },
              { "aria-label": "C’est normal : " + d.n },
            ),
            bouton("lien", "Ne pas partager", () => ecarter([d]), { "aria-label": "Ne pas partager : " + d.n }),
          ),
      ),
    constat = (c) =>
      el(
        "details",
        { classe: "constat", open: c.cle === "personnes" },
        el("summary", {}, el("b", { texte: c.elements.length.toLocaleString("fr-FR") }), " " + (c.elements.length > 1 ? c.des : c.un)),
        el("p", { classe: "note", texte: c.aide }),
        el(
          "ul",
          {},
          c.elements.slice(0, 80).map((x2) => ligne2(c.cle, x2)),
        ),
        c.elements.length > 80 && el("p", { classe: "note", texte: "Les 80 premiers. La liste complète est dans l’export." }),
      ),
    rubriques = parDossier(b.docs).filter((g) => g.dossier),
    cases = rubriques.map((g, i2) => {
      let k = el("input", { type: "checkbox", id: "r" + i2 });
      return ((k.checked = !0), [g, k]);
    }),
    champ = (id, nom2, valeur, aide, plus = {}) => {
      let x2 = el(plus.rows ? "textarea" : "input", {
        id,
        type: plus.rows ? void 0 : "text",
        spellcheck: "false",
        "aria-describedby": id + "-aide",
        ...plus,
      });
      return (
        (x2.value = valeur || ""),
        [el("label", { for: id, texte: nom2 }), el("p", { classe: "note", id: id + "-aide", texte: aide }), x2]
      );
    },
    nom = champ("z-titre", "Nom du bazar", b.titre, "Celui que l’équipe verra en haut de la page.", { maxlength: "80" }),
    ref = champ(
      "z-referent",
      "À qui signaler une erreur",
      b.referent,
      "Une fonction ou une boîte partagée, plutôt qu’un nom. Facultatif.",
      { maxlength: "80" },
    ),
    eq = champ(
      "z-equiv",
      "Les mots qui veulent dire la même chose",
      b.equiv ||
        EQUIVALENCES_DEPART.join(`
`),
      "Un groupe par ligne, à compléter avec les mots du métier. Exemple : poubelle = bac = ordures ménagères",
      { rows: "7" },
    );
  (nom[2].addEventListener("change", () => (b.titre = nom[2].value.trim().slice(0, 80) || b.racine)),
    ref[2].addEventListener("change", () => (b.referent = ref[2].value.trim().slice(0, 80))),
    eq[2].addEventListener("change", () => (b.equiv = eq[2].value)));
  let accord = (id, texte3) => {
      let k = el("input", { type: "checkbox", id });
      return [k, el("label", { classe: "accord", for: id }, k, el("span", { texte: texte3 }))];
    },
    droits = accord("a-droits", "Toutes les personnes qui recevront ce fichier ont le droit de lire tous les documents de ce dossier."),
    personnes = etat.personnes ? accord("a-personnes", "Les documents signalés pour des données de personnes ont été vérifiés.") : null,
    lettres = etat.correspondance
      ? accord("a-lettres", "Ce fichier ira seulement aux personnes qui ont déjà accès à ce dossier de courriers.")
      : null,
    manque = el("p", { classe: "manque", role: "alert" }),
    enregistrer = () => {
      ((b.titre = nom[2].value.trim().slice(0, 80) || b.racine), (b.referent = ref[2].value.trim().slice(0, 80)), (b.equiv = eq[2].value));
      let reste = [droits, personnes, lettres].filter((x2) => x2 && !x2[0].checked);
      if (etat.coupes) {
        manque.textContent = "Des fichiers étaient inaccessibles pendant la lecture : relire d’abord le dossier.";
        return;
      }
      if (reste.length) {
        ((manque.textContent = reste.length > 1 ? "Cocher toutes les cases avant d’enregistrer." : "Cocher la case avant d’enregistrer."),
          reste[0][0].focus());
        return;
      }
      manque.textContent = "";
      let page = pageComplete(emballer(b), b.titre),
        fichier = nomDeFichier(b.titre),
        mo = page.length / 1048576;
      (telecharger(fichier, page, "text/html;charset=utf-8"),
        charger(b, E.mode),
        suite.replaceChildren(
          el(
            "div",
            { classe: "fait", role: "status" },
            el("strong", { texte: "Le fichier est dans les téléchargements." }),
            el("p", { texte: "« " + fichier + " », " + mo.toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " Mo." }),
            el(
              "ol",
              {},
              el("li", { texte: "Le déposer dans le dossier « " + b.racine + " », juste sous son nom." }),
              el("li", { texte: "Le mettre en lecture seule pour l’équipe, si c’est possible." }),
              el("li", { texte: "Prévenir l’équipe : un double-clic suffit." }),
            ),
            el("p", {
              classe: "note",
              texte:
                "Des documents changent ? Refaire le fichier et remplacer l’ancien. Il ne se met pas à jour tout seul." +
                (mo > 30 ? " Il est lourd : mieux vaut découper le dossier." : ""),
            }),
          ),
        ));
    },
    suite = el("div", {}),
    n = b.neuf,
    neufs = n ? n.nouveaux.length + n.modifies.length + n.retires.length : 0;
  feuille(
    el("h2", { tabindex: "-1", texte: "Préparer le fichier de l’équipe" }),
    el("p", { classe: "chapo", texte: "Un seul fichier, que chacun ouvre d’un double-clic. Rien à installer, rien en ligne." }),
    E.mode === "exemple" && el("p", { classe: "muet", texte: "Ici, le dossier est inventé. Tout peut s’essayer." }),
    el(
      "section",
      {},
      el("h3", { texte: "Le bazar, vu de dessus" }),
      el("p", {
        texte:
          pluriel(b.docs.length, "document", "documents") +
          ", dont " +
          lus.toLocaleString("fr-FR") +
          " avec un texte lisible. Pas de note, pas de reproche : ranger est facultatif.",
      }),
      etat.coupes
        ? el("p", {
            classe: "muet",
            role: "alert",
            texte:
              pluriel(etat.coupes, "fichier inaccessible", "fichiers inaccessibles") + " pendant la lecture, sans doute à cause du réseau.",
          })
        : null,
      offreScans2(),
      etat.constats.map(constat),
      el(
        "div",
        { classe: "gestes" },
        etat.constats.length > 0 &&
          bouton("", "Exporter ces constats", () => {
            (telecharger(
              "Bazar vu de dessus " + jourFichier() + ".csv",
              csv([
                ["Constat", "Document", "Emplacement", "Détail"],
                ...etat.constats.flatMap((c) => c.elements.map(([d, x2]) => [c.des, d.n, d.c, x2])),
              ]),
              "text/csv;charset=utf-8",
            ),
              annoncer("La liste est dans les téléchargements."));
          }),
        bouton("", "Exporter le sommaire", () => {
          (telecharger(
            "Sommaire " + jourFichier() + ".csv",
            sommaireCsv(b.docs, (d) => {
              let l = E.liens.get(d.i);
              return l ? (l.genre === "copie" ? "Copie de " : "Dépassé par ") + b.docs[l.vers].n : "";
            }),
            "text/csv;charset=utf-8",
          ),
            annoncer("Le sommaire est dans les téléchargements."));
        }),
        E.mode !== "exemple" && bouton("", "Relire le dossier", relire2),
      ),
    ),
    n && neufs
      ? el(
          "section",
          {},
          el("h3", { texte: "Depuis le " + new Date(n.depuis).toLocaleDateString("fr-FR") }),
          el("p", {
            texte:
              [
                n.nouveaux.length && pluriel(n.nouveaux.length, "nouveau document", "nouveaux documents"),
                n.modifies.length && pluriel(n.modifies.length, "document modifié", "documents modifiés"),
                n.retires.length && pluriel(n.retires.length, "document retiré", "documents retirés"),
              ]
                .filter(Boolean)
                .join(", ") + ".",
          }),
          bouton("lien", "Copier l’annonce pour l’équipe", () =>
            copier(annonceEquipe(n, b.docs, b.titre), "Annonce copiée. À coller dans la messagerie."),
          ),
        )
      : null,
    etat.refuse
      ? el(
          "section",
          {},
          el("h3", { texte: "Ce dossier ne se partage pas" }),
          el("p", {
            texte:
              "Un document sur cinq au moins semble contenir des données de personnes : ce sont des dossiers individuels. La recherche fonctionne ici, pour soi, mais aucun fichier à partager ne sera préparé.",
          }),
        )
      : [
          rubriques.length > 1
            ? el(
                "section",
                {},
                el("h3", { texte: "Ce qui sera partagé" }),
                el("p", {
                  classe: "note",
                  texte: "Décocher un sous-dossier réservé à quelques personnes : il disparaît complètement du fichier.",
                }),
                el(
                  "ul",
                  { classe: "cases" },
                  cases.map(([g, k]) =>
                    el("li", {}, el("label", { for: k.id }, k, el("span", { texte: g.nom + " (" + g.docs.length + ")" }))),
                  ),
                ),
                bouton("lien", "Retirer les sous-dossiers décochés", () => {
                  let hors = new Set(cases.filter((x2) => !x2[1].checked).map((x2) => x2[0].dossier));
                  if (!hors.size) return annoncer("Tout est coché : rien à retirer.");
                  ecarter(
                    b.docs.filter((d) => hors.has(domaine(d))),
                    [...hors],
                  );
                }),
              )
            : null,
          aRetirer.length > 0 &&
            el(
              "p",
              { classe: "muet" },
              "La dernière fois, " +
                pluriel(aRetirer.length, "document avait été retiré", "documents avaient été retirés") +
                " du fichier. ",
              bouton("lien", "Les retirer à nouveau", () => ecarter(aRetirer)),
            ),
          el(
            "section",
            {},
            el("h3", { texte: "Les réglages" }),
            nom,
            ref,
            el("details", {}, el("summary", { texte: "Les mots du métier" }), eq),
          ),
          el(
            "section",
            {},
            el("h3", { texte: "Enregistrer" }),
            droits[1],
            personnes && personnes[1],
            etat.correspondance > 0 &&
              el("p", {
                classe: "muet",
                texte:
                  "Ce dossier contient " +
                  pluriel(etat.correspondance, "lettre", "lettres") +
                  ". Le fichier contiendra leur texte entier : les noms, les adresses, les situations. Demander l’avis du délégué à la protection des données avant de le distribuer.",
              }),
            lettres && lettres[1],
            el(
              "p",
              { classe: "avis depasse interne" },
              el("b", { texte: "Usage interne. " }),
              "Ce fichier contient le texte de tous les documents retenus. Ne pas l’envoyer à l’extérieur, ne pas le mettre en ligne.",
            ),
            bouton("plein", "Enregistrer le fichier à partager", enregistrer),
            manque,
            suite,
          ),
        ],
  );
}
function reprendre(bazar, ancien) {
  ancien &&
    ((bazar.titre = ancien.titre || bazar.titre),
    (bazar.referent = ancien.referent || bazar.referent),
    (bazar.equiv = ancien.equiv || bazar.equiv),
    (bazar.univers = bazar.univers ?? ancien.univers),
    (bazar.regles = { ...reglesSaines(ancien.regles), ...bazar.regles }),
    (bazar.normaux = ancien.normaux ? { ...ancien.normaux } : bazar.normaux),
    (bazar.foi = { ...foiSaine(ancien.foi), ...bazar.foi }),
    (bazar.neuf = nouveautes(ancien, bazar.docs, Date.now()) || void 0));
}
