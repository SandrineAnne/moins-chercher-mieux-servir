/* Les écrans : départ, accueil, résultats, choix du dossier. */
var $3 = (id) => document.getElementById(id),
  DOUZE = 12,
  SUITE = 40,
  QUESTIONS = ["toiture du gymnase", "caution salle des fêtes", "un chien perdu"],
  tas,
  vue = "",
  resultat = null,
  liste = [],
  autres = 0,
  ouverte = null,
  groupe = null,
  minuterie = 0;
function changer(v) {
  return vue === v ? !1 : ((vue = v), (document.body.dataset.vue = v), document.body.classList.remove("lit", "rien"), !0);
}
function entete() {
  let b = E.bazar,
    e = $3("etat");
  (($3("b-ouvrir").hidden = E.mode === "partage" || !b),
    ($3("b-ouvrir").textContent = E.mode === "exemple" ? "Choisir un vrai dossier" : "Changer de dossier"),
    ($3("b-partager").textContent = E.mode === "partage" ? "Mettre à jour" : "Préparer le fichier de l’équipe"),
    ($3("b-partager").hidden = !b),
    (document.title = b ? b.titre + " - Bazar compris" : "Bazar compris"),
    e.replaceChildren(),
    b
      ? E.lecture ||
        e.append(
          E.mode === "partage" ? el("b", { classe: "interne", texte: "Usage interne" }) : "",
          el("b", { texte: b.titre }),
          ", " + pluriel(b.docs.length, "document", "documents"),
          E.mode === "exemple"
            ? ". Tout est inventé."
            : ", lus le " + new Date(b.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }),
        )
      : (e.textContent = "Tout reste sur cet ordinateur. Rien n’est envoyé, rien n’est modifié."),
    $3("scans").replaceChildren(rappelScans() || ""));
}
var feuillesDuTas = () => E.bazar.docs.map((d) => ({ i: d.i, date: d.F ? d.F.t : 0, genre: famille(d), lu: d.s !== "attente" }));
function poserTas(anime = !0) {
  if (!tas.combien() || getComputedStyle($3("scene")).display === "none") return;
  tas.taille();
  let t = $3("tas").getBoundingClientRect(),
    q = $3(vue === "depart" ? "b-dossier" : "b-chercher").getBoundingClientRect(),
    zone = { x: 0, y: t.height * 0.26, l: t.width, h: t.height * 0.76 };
  (tas.eclairage({
    nuit: 1,
    depart: t.width < 700 ? null : { x: q.right - t.left - 8, y: q.top - t.top + q.height / 2, h: q.height * 0.8 },
    rayon: Math.max(110, Math.min(t.height * 0.32, 230)),
    repos: { x: t.width * 0.66, y: t.height * 0.68, l: t.width * 0.5, h: t.height * 0.4 },
  }),
    tas.vrac(zone, 0.6),
    tas.partir(anime ? 950 : 0));
}
var decor = () =>
  Array.from({ length: 170 }, (_, i2) => ({
    i: -1 - i2,
    date: Date.now() - ((i2 * 73) % 100) ** 1.5 * 52e7,
    genre: ["word", "pdf", "excel", "word", "image", "mail"][i2 % 6],
  }));
function depart() {
  (changer("depart"),
    ($3("titre").textContent = "Le bazar est compris."),
    ($3("accroche").textContent = "Même en désordre, même mal nommés : tous les documents qui parlent d’un sujet, réunis en une seconde."),
    $3("gauche").replaceChildren(
      el(
        "ol",
        { classe: "trois" },
        el(
          "li",
          {},
          el("h2", { classe: "invisible", texte: "Choisir un dossier" }),
          bouton("grand", "Choisir un dossier", choisirDossier, { id: "b-dossier" }),
          el("p", { classe: "note", texte: "Le navigateur parle d’« importer ». En réalité, les fichiers sont lus sur place." }),
        ),
        el("li", {}, el("h2", { texte: "Écrire un sujet" }), el("p", { texte: "En haut. Un nom, un lieu, un numéro, une question." })),
        el("li", {}, el("h2", { texte: "Lire" }), el("p", { texte: "Les documents arrivent ici. Le meilleur s’ouvre à droite." })),
      ),
      $3("donnees-exemple").textContent.trim() ? choixExemple("Essayer d’abord avec un dossier inventé : ") : "",
    ),
    tas.taille(),
    tas.remplir(decor()),
    poserTas());
}
var rubrique = (nom, ...x2) => el("section", { classe: "rubrique", "aria-label": nom }, el("h2", { texte: nom }), ...x2);
function accueil(anime = !0) {
  if (!E.bazar) return depart();
  (changer("accueil"), (ouverte = null), (groupe = null), (liste = []));
  let reunies = lesAffaires(),
    dates = datesProches().length;
  (($3("titre").textContent = reunies.length || dates ? "Le bazar est compris." : "Que faut-il retrouver ?"),
    ($3("accroche").textContent =
      reunies.length || dates
        ? "À gauche, ce que l’outil a trouvé tout seul. Pour un autre sujet, l’écrire dans la case jaune."
        : "L’écrire dans la case jaune, juste au-dessus. Les documents qui en parlent sortent du tas."));
  let parChemin = new Map(E.bazar.docs.map((d) => [d.c, d])),
    pris = (c) =>
      memoire
        .lire(c, [])
        .map((x2) => parChemin.get(x2))
        .filter(Boolean),
    n = E.bazar.neuf,
    neufs = n ? [...n.nouveaux, ...n.modifies].map((c) => parChemin.get(c)).filter(Boolean) : [],
    gardes = pris("gardes").slice(0, 5),
    vus = pris("vus").slice(0, 4),
    essais = idees(),
    docs = (l) =>
      el(
        "ol",
        { classe: "lignes" },
        l.map((d) => ligne({ p: E.prepares[d.i] }, { ouvrir: montrerSeul, dit: d.F ? d.F.date : "Sans date" })),
      );
  ($3("gauche").replaceChildren(
    ...[
      !aSaPlace() && !E.fichiers.size
        ? el(
            "p",
            { classe: "avis" },
            "La recherche fonctionne. Pour ouvrir les documents, ranger ce fichier dans le dossier « " + E.bazar.racine + " », ou ",
            bouton("lien", "désigner ce dossier", designerDossier),
            ".",
          )
        : null,
      surtoutDesActes() ? parPolitique() : null,
      surtoutDesActes() ? lePouls() : null,
      reunies.length
        ? rubrique(
            pluriel(reunies.length, "affaire reconstituée", "affaires reconstituées"),
            el("p", { classe: "note", texte: "Des documents dispersés dans le dossier, qui se citent entre eux." }),
            listeAffaires(reunies),
          )
        : null,
      !E.lecture && inaccessibles(E.bazar).length
        ? el(
            "p",
            { classe: "avis depasse", role: "alert" },
            el("b", { texte: direInaccessibles(E.bazar) }),
            " Vérifier la connexion au réseau, puis ",
            bouton("lien", "relire le dossier", choisirDossier),
            ".",
          )
        : null,
      E.lecture || (!E.fil && E.bazar.docs.length > 1)
        ? rubrique(
            "Pendant la lecture",
            el("p", {
              texte:
                "L’outil repère les documents qui se citent entre eux. Les affaires reconstituées s’afficheront ici, une fois tout lu.",
            }),
          )
        : null,
      E.fil && !reunies.length && E.mode !== "exemple"
        ? el("p", { classe: "avis", texte: "Aucune affaire reconstituée : les documents de ce dossier ne se citent pas entre eux." })
        : null,
      el("div", { id: "dates" }),
      neufs.length
        ? rubrique(
            "Du neuf",
            bouton("lien", pluriel(neufs.length, "document nouveau ou modifié", "documents nouveaux ou modifiés"), () =>
              montrerGroupe("Nouveau ou modifié depuis le " + new Date(n.depuis).toLocaleDateString("fr-FR"), neufs),
            ),
          )
        : null,
      !surtoutDesActes() && lePouls(),
      remettreUnivers(),
      !surtoutDesActes() && parPolitique(),
      aDepartager(),
      autresExemples(),
      essais.length
        ? rubrique(
            "Pour essayer",
            el(
              "ul",
              { classe: "essayer" },
              essais.map((q) =>
                el(
                  "li",
                  {},
                  bouton("piste", q, () => lancer(q)),
                ),
              ),
            ),
          )
        : null,
      gardes.length ? rubrique("Gardés sous la main", docs(gardes)) : null,
      vus.length ? rubrique("Vus récemment", docs(vus)) : null,
      !essais.length &&
        !vus.length &&
        !E.lecture &&
        E.fil &&
        rubrique(
          "Ce qui marche bien",
          el(
            "ul",
            { classe: "marche" },
            [
              "Le nom d’une rue, d’un bâtiment, d’une association",
              "Un numéro de facture ou de délibération",
              "Une question, comme on la pose",
              "Un sujet et une année",
            ].map((t) => el("li", { texte: t })),
          ),
        ),
    ].filter(Boolean),
  ),
    ($3("gauche").scrollTop = 0),
    poserDates(),
    poserTas(anime));
}
function listeAffaires(l) {
  let z = el("ol", { classe: "lignes" }),
    ouvre = (a) => montrerGroupe(a.nom, a.docs, a.porte);
  return (
    z.append(...l.slice(0, 6).map((a) => ligneAffaire(a, ouvre))),
    l.length > 6 &&
      z.append(
        el(
          "li",
          {},
          bouton("lien", "Voir les " + l.length + " affaires", (e) => {
            (e.currentTarget.parentNode.remove(), z.append(...l.slice(6, 200).map((a) => ligneAffaire(a, ouvre))));
          }),
        ),
      ),
    z
  );
}
function poserDates() {
  let z = $3("dates");
  if (!z) return;
  let l = datesProches(),
    docs = [...new Set(l.map((e) => e.doc))];
  z.replaceChildren(
    l.length
      ? rubrique(
          "À ne pas rater",
          el(
            "ol",
            { classe: "lignes" },
            l
              .slice(0, 2)
              .map((e) =>
                el(
                  "li",
                  {},
                  el(
                    "button",
                    { type: "button", classe: "ligne", surclick: () => montrerSeul(e.doc) },
                    el("span", { classe: "quand", texte: dansCombien(e.t, maintenant()) }),
                    el("strong", { texte: titrePiece(e.doc) }),
                    el("span", { classe: "passage", texte: direEcheance(e) }),
                  ),
                ),
              ),
          ),
          docs.length > 2 &&
            bouton("lien", "Les " + docs.length + " dates d’ici six mois", () => montrerGroupe("À ne pas rater d’ici six mois", docs)),
        )
      : "",
  );
}
function lancer(q) {
  (($3("q").value = q), neuf(), $3("q").focus());
}
function neuf() {
  ((ouvrir.geste = !1), clearTimeout(minuterie), (autres = 0), (groupe = null), (ouverte = null), rechercher());
}
function rechercher() {
  let q = $3("q").value;
  if (!E.bazar) return;
  if (plierMot(q).length < 2) {
    (vue === "recherche" || vue === "partage") && accueil();
    return;
  }
  resultat = chercher(E.prepares, q, E.equiv, E.index);
  let corrige = "";
  if (!resultat.resultats.length || resultat.partiel) {
    let c = E.index ? corriger(E.prepares, q, E.equiv, E.index) : "";
    if (c) {
      let r = chercher(E.prepares, c, E.equiv, E.index);
      r.resultats.length && (!resultat.resultats.length || !r.partiel) && ((resultat = r), (corrige = accentuer(E.prepares, c)));
    }
  }
  (missionDevant(resultat),
    plusRecentDevant(resultat),
    actesDevant(resultat),
    repondre(q, resultat),
    trierSortes(q, resultat),
    resultat.resultats.forEach((r) => {
      ((r.autres = null), (r.vieux = null));
    }),
    (liste = regrouper(resultat.resultats, E.liens)),
    (resultat.corrige = corrige),
    (resultat.desaccords = desaccords()),
    afficher());
}
function desaccordNumero(ids) {
  let tel = ids.find((i2) => i2.valeur === "#tel");
  if (!tel || ids.length < 2) return null;
  let vus = new Map();
  for (let r of resultat.resultats.slice(0, 12)) {
    if ((E.liens.get(r.p.doc.i) || {}).genre === "copie") continue;
    let x2 = passages(r.p, ids, 1)[0],
      t = x2 && r.p.doc.b[x2.bloc][1];
    if (!t || t.length > 900) continue;
    let plat = " " + plier(t) + " ";
    if (ids.some((i2) => i2 !== tel && ![i2.exact, ...i2.autres].some((a) => force(plat, a, i2)))) continue;
    let n = valeurs(plat, "#tel", 2);
    if (n.length !== 1) continue;
    let nu = plat
      .slice(n[0][0], n[0][0] + n[0][1] + 1)
      .replace(/\D/g, "")
      .replace(/^33/, "0");
    vus.has(nu) || vus.set(nu, { n: nu.replace(/(\d\d)(?=\d)/g, "$1 "), doc: r.p.doc, phrase: t });
  }
  return vus.size > 1 && vus.size < 5
    ? { unite: "", valeurs: [...vus.values()].sort((a, b) => (b.doc.F ? b.doc.F.t : 0) - (a.doc.F ? a.doc.F.t : 0)) }
    : null;
}
function desaccords() {
  let ids = resultat.idees;
  if (!ids.length || resultat.partiel) return [];
  let num = desaccordNumero(ids);
  if (num) return [num];
  let feuilles = resultat.resultats
    .filter(
      (r) =>
        (E.liens.get(r.p.doc.i) || {}).genre !== "copie" &&
        !estIndividuel(r.p.doc) &&
        !((r.p.doc.b || []).length > 1500 && estListe(r.p.doc)),
    )
    .slice(0, 30)
    .map((r) => ({ doc: r.p.doc, phrases: phrasesUtiles(r.p.doc, (t) => zones(t, ids).length > 0) }));
  return contradictions(
    feuilles,
    ids
      .flatMap((i2) => [i2.exact, ...i2.autres])
      .flatMap((t) => t.split(" "))
      .filter((m) => m.length > 3),
  );
}
function montrerGroupe(nom, docs, ouvert = docs[0]) {
  ((E.reponse = null),
    ($3("q").value = ""),
    (groupe = { nom }),
    (autres = 0),
    (ouverte = ouvert),
    (resultat = { idees: [], proches: [], resultats: docs.map((d) => ({ p: E.prepares[d.i], manque: [], autres: null, vieux: null })) }),
    (liste = resultat.resultats),
    afficher());
}
var montrerSeul = (d) => {
    let a = affaireDe(d).docs.map((x2) => x2.doc);
    montrerGroupe(a.length ? "Autour de « " + titrePiece(d) + " »" : titre(d), a.length ? a : [d], d);
  },
  jour3 = (d) =>
    d.F ? new Date(d.F.t).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "Sans date",
  dansLaListe = (d) => !!document.querySelector('.ligne[data-i="' + d.i + '"]');
function compris({ voulu, idees: idees2, colles }) {
  let { de, a, recent } = voulu || {},
    aussi = [
      ...new Set(idees2.filter((i2) => i2.sigle || i2.metier).map((i2) => E.equiv.groupes[i2.groupe].find((t) => plierMot(t) !== plierMot(i2.affiche)))),
    ].filter(Boolean);
  return [
    a && (de && a < 9999 ? (de === a ? "En " + de : "De " + de + " à " + a) : de ? "Depuis " + de : "Jusqu’en " + a) + ".",
    recent && "Le plus récent d’abord.",
    (aussi.length || (colles && colles.length)) && "Cherché aussi : " + [...aussi, ...(colles || [])].join(", ") + ".",
  ]
    .filter(Boolean)
    .join(" ");
}
function afficher() {
  let g = $3("gauche"),
    entre = changer("recherche"),
    mots = resultat.idees;
  if (!liste.length) return rienTrouve();
  document.body.classList.remove("rien");
  let reunie = groupe ? null : affaireQuiReunit(resultat),
    coupe = resultat.resultats[resultat.coupure] ? liste.findIndex((r) => r.total <= resultat.resultats[resultat.coupure].total) : -1,
    forts = groupe || (coupe < 0 && liste.length <= 20) ? liste.length : Math.min(DOUZE, coupe > 0 ? coupe : liste.length),
    mieux = groupe ? null : reunie ? reunie.find((x2) => x2.mots.length).doc : liste[0].p.doc,
    affaire = affaireDe(groupe ? ouverte : mieux),
    trouve = (d) => liste.find((r) => r.p.doc === d) || { p: E.prepares[d.i], manque: [] },
    lies = affaire.docs.map((x2) => trouve(x2.doc)),
    dedans = new Set(lies.map((r) => r.p.doc.i).concat(mieux ? mieux.i : [])),
    premiers = (reunie ? [] : liste.slice(0, forts)).filter((r) => !dedans.has(r.p.doc.i)),
    suite = (reunie ? liste : liste.slice(forts)).filter((r) => !dedans.has(r.p.doc.i)),
    n = dedans.size + premiers.length + suite.length,
    options = { idees: mots, ouvrir },
    avis = !groupe && !reunie && (resultat.desaccords || [])[0],
    proches = groupe || suite.length ? [] : (resultat.proches || []).filter((r) => !E.liens.has(r.p.doc.i) && !dedans.has(r.p.doc.i)),
    defile = entre || !ouverte ? 0 : g.scrollTop;
  (g.replaceChildren(
    ...[
      el(
        "header",
        { classe: "combien" },
        el("h2", { texte: groupe ? groupe.nom : pluriel(n, "document", "documents") }),
        n > 60 && !groupe && el("p", { texte: "Un mot ou une année de plus resserre la liste." }),
        !groupe && compris(resultat) && el("p", { texte: compris(resultat) }),
        !groupe && sigleDemande($3("q").value),
        !groupe && choixSorte(),
        resultat.corrige && el("p", { texte: "Cherché avec « " + resultat.corrige + " »." }),
        !groupe && direBlocage(),
        reunie
          ? el("p", { classe: "avis", texte: "Aucun document ne contient tous ces mots. Ensemble, ceux-ci les réunissent." })
          : resultat.partiel && el("p", { classe: "avis", texte: "Aucun document ne contient tous ces mots. Voici les plus proches." }),
      ),
      mieux &&
        el(
          "ol",
          { classe: "lignes" },
          ligne(trouve(mieux), {
            ...options,
            mieux: n > 1 || motDuMieux(mieux) !== "Répond le mieux",
            dit: jour3(mieux),
            piece: lies.length > 0,
          }),
        ),
      !groupe &&
        E.reponse &&
        E.reponse.d === mieux &&
        el(
          "button",
          { type: "button", classe: "reponse-courte", surclick: () => ouvrir(mieux, !0) },
          el("strong", { texte: direReponse(E.reponse) }),
          el("small", { texte: dateDuContenu(mieux) + ". Voir le détail et la règle." }),
        ),
      avis && !E.reponse && desaccordCourt(avis, ouvrir),
      lies.length > 0 && [
        !groupe && el("h3", { texte: "Toute l’affaire" }),
        el("p", {
          classe: "legende",
          texte:
            "Ces documents se citent. Le plus récent est en haut." +
            (affaire.absentes.length ? (affaire.absentes.length > 1 ? " Des pièces manquent." : " Une pièce manque.") : ""),
        }),
        parAnnee(lies, { ...options, affaire }),
      ],
      premiers.length > 0 && [
        !groupe && el("h3", { texte: lies.length ? "Aussi sur ce sujet" : "Les autres, le plus récent en haut" }),
        parAnnee(premiers, options),
      ],
      suite.length > 0 &&
        autres > 0 && [el("h3", { texte: "De plus loin, le plus proche du sujet en haut" }), enVrac(suite.slice(0, autres), options)],
      suite.length > autres &&
        bouton("grand", autres ? "Montrer la suite" : pluriel(suite.length, "autre document", "autres documents"), () => {
          ((autres += SUITE), afficher());
        }),
      proches.length > 0 && [el("h3", { texte: "Presque : il manque un mot" }), enVrac(proches, options)],
    ]
      .flat()
      .filter(Boolean),
  ),
    (g.scrollTop = defile),
    ($3("lu").textContent = groupe ? "" : pluriel(n, "document trouvé", "documents trouvés") + ". Ouvert : " + titre(mieux)),
    ouvrir(ouverte && dansLaListe(ouverte) ? ouverte : mieux || liste[0].p.doc, !1));
}
function rienTrouve() {
  let q = $3("q").value.trim(),
    offre = offreScans();
  ((ouverte = null),
    (ouvrir.cle = ""),
    ($3("lu").textContent = "Aucun document trouvé."),
    $3("gauche").replaceChildren(
      ...[
        el(
          "header",
          { classe: "combien" },
          el("h2", { texte: "Aucun document" }),
          el("p", {
            texte:
              "Rien sur « " + q + " ». Essayer un mot plus court, ou plus général. Les fautes légères et les accents oubliés sont compris.",
          }),
        ),
        direBlocage(),
        offre ||
          (E.bazar.docs.some((d) => d.s === "scan") &&
            el("p", {
              classe: "avis",
              texte: "Ce dossier contient des scans dont le texte n’est pas lu : ils se trouvent seulement par leur nom.",
            })),
        E.mode === "partage" &&
          bouton("grand", "Demander ce document", () =>
            copier(
              ["Bonjour,", "", "Dans « " + E.bazar.titre + " », je n’ai rien trouvé sur : " + q, "Ce document existe-t-il ?", "", "Merci,"]
                .join(`
`),
              "Message copié" + (E.bazar.referent ? " pour " + E.bazar.referent : "") + ". À coller dans la messagerie.",
            ),
          ),
      ].filter(Boolean),
    ),
    document.body.classList.add("rien"),
    ($3("titre").textContent = "Rien dans le tas."),
    ($3("accroche").textContent = ""),
    poserTas(!1));
}
function ouvrir(d, geste) {
  (geste && (ouvrir.geste = !0),
    (ouverte = d),
    document.querySelectorAll(".ligne[data-i]").forEach((c) => {
      Number(c.dataset.i) === d.i ? c.setAttribute("aria-current", "true") : c.removeAttribute("aria-current");
    }));
  let cle = [
    d.i,
    d.s,
    (d.b || []).length,
    E.fil ? 1 : 0,
    E.fam ? 1 : 0,
    (foiDe(d) || {}).le || 0,
    (familleDe(d) || {}).bon,
    E.fichiers.size,
    resultat.idees.map((i2) => i2.exact).join("+"),
  ].join("|");
  ((cle !== ouvrir.cle || !$3("feuille").firstChild) &&
    ((ouvrir.cle = cle),
    montrerPiece($3("feuille"), E.prepares[d.i], resultat.idees, {
      nom: document.querySelector('.ligne[data-i="' + d.i + '"][data-piece]') ? titrePiece(d) : titre(d),
      aller: (x2) => ouvrir(x2, !0),
      affaire: montrerSeul,
      dansLaListe,
      designer: designerDossier,
      retour: () => {
        document.body.classList.remove("lit");
        let l = document.querySelector(".ligne[aria-current]");
        l && l.focus();
      },
    })),
    geste && (document.body.classList.add("lit"), window.innerWidth < 900 && $3("feuille").focus({ preventScroll: !0 })));
}
E.surFil = () => {
  if (vue === "accueil") {
    let ecrit = document.activeElement === $3("q");
    (accueil(!1), ecrit && $3("q").focus({ preventScroll: !0 }));
  }
  (vue === "partage" && !document.activeElement.closest("main") && partage(),
    vue === "recherche" &&
      (groupe ? liste.length && afficher() : plierMot($3("q").value).length > 1 && (ouvrir.geste || (ouverte = null), rechercher())));
};
function choisirDossier() {
  demanderDossier((l) => recevoir(l));
}
function demanderDossier(suite) {
  let x2 = el("input", {
      type: "file",
      webkitdirectory: !0,
      multiple: !0,
      classe: "invisible",
      id: "dossier",
      tabindex: "-1",
      "aria-label": "Dossier",
    }),
    ancien = $3("dossier");
  (ancien && ancien.remove(),
    document.body.append(x2),
    x2.addEventListener("change", () => {
      let l = [...x2.files].map((f) => [f.webkitRelativePath || f.name, f]);
      (x2.remove(), l.length ? suite(l) : annoncer("Ce dossier est vide."));
    }),
    x2.click());
}
function designerDossier() {
  demanderDossier((l) => {
    let racine2 = l[0][0].split("/")[0];
    if (plierMot(racine2) !== plierMot(E.bazar.racine))
      return annoncer("Ce n’est pas le dossier « " + E.bazar.racine + " » : rien n’a été ouvert.");
    ((E.fichiers = new Map(utiles(l))),
      annoncer("C’est prêt : les documents s’ouvrent."),
      vue === "recherche" ? ouverte && ouvrir(ouverte, !1) : accueil(!1));
  });
}
function refus(t) {
  annoncer(t);
}
var ESSAYE = 3e4;
function tresGrand(n) {
  return new Promise((r) => {
    let d = $3("d-aide"),
      dire = (v) => (d.close(), r(v));
    (d.replaceChildren(
      el("div", { classe: "tete-aide" }, el("h2", { id: "t-aide", texte: "Un très grand dossier" })),
      el("p", {
        texte:
          "Il contient " +
          n.toLocaleString("fr-FR") +
          " fichiers. L’outil a été essayé jusqu’à " +
          ESSAYE.toLocaleString("fr-FR") +
          ". Au-delà, la lecture est longue et le navigateur peut manquer de mémoire. Un sous-dossier, par service ou par année, marchera mieux.",
      }),
      el(
        "div",
        { classe: "gestes" },
        bouton("plein", "Choisir un sous-dossier", () => dire(!1)),
        bouton("", "Continuer quand même", () => dire(!0)),
      ),
    ),
      d.addEventListener("cancel", () => r(!1), { once: !0 }),
      d.showModal());
  });
}
async function recevoir(brute) {
  let racine2 = brute.length ? brute[0][0].split("/")[0] : "",
    tous = utiles(brute),
    liste2 = tous.filter(([c]) => !estFichierPartage(c));
  if (!liste2.length) return refus("Aucun document dans ce dossier.");
  if (tropLarge(racine2)) return refus("Ce dossier est trop large. Choisir un dossier de travail, pas un disque ni un dossier de Windows.");
  if (E.lie && plierMot(racine2) !== plierMot(E.lie))
    return refus("Ce fichier est lié au dossier « " + E.lie + " ». Il n’en lit pas d’autre.");
  if (liste2.length > ESSAYE && !(await tresGrand(liste2.length))) return choisirDossier();
  (E.lecture && (E.lecture.stop = !0), arreterScans());
  let avant = E.mode === "partage" ? E.bazar : null,
    docs = enAttente(liste2),
    jeton = { stop: !1 },
    partager = vue === "partage",
    trouve = avant || (await ancienPartage(tous)),
    repris = reprendreTextes(
      docs,
      trouve && memeLecture(trouve.version) ? trouve : trouve && { docs: trouve.docs.filter((d) => d.ocr > 0) },
    );
  (oublierFichiers(),
    (E.fichiers = new Map(liste2)),
    (E.lecture = jeton),
    charger(
      {
        v: 1,
        version: VERSION,
        date: Date.now(),
        racine: racine2,
        titre: (avant && avant.titre) || titrePropose(racine2),
        referent: (avant && avant.referent) || "",
        equiv: (avant && avant.equiv) || "",
        docs,
      },
      "session",
    ),
    commencerIndex());
  let B = E.bazar,
    f = $3("fond"),
    dit = el("span"),
    jauge = el("span");
  (f.replaceChildren(
    dit,
    el("div", { classe: "jauge", "aria-hidden": "true" }, jauge),
    bouton("lien", "Arrêter", () => {
      jeton.stop = !0;
    }),
  ),
    (f.hidden = !1),
    ($3("q").value = ""),
    tas.remplir(feuillesDuTas()),
    entete(),
    accueil(),
    $3("q").focus());
  let dernier = 0;
  if (
    (await lireTout(liste2, docs, jeton, (k, etat) => {
      let d = docs[k];
      (etat === "bazar" &&
        (d.ancien && (!trouve || d.ancien.date > trouve.date) && (trouve = d.ancien), (d.horsJeu = !0), (d.b = []), (d.s = "nom")),
        dater2(d),
        E.bazar === B && (poserDocument(k, d), tas.lire(k, d.F ? d.F.t : 0, famille(d), maintenant())),
        performance.now() - dernier > 120 &&
          ((dernier = performance.now()),
          (dit.textContent =
            "Lecture : " + (k + 1).toLocaleString("fr-FR") + " sur " + docs.length.toLocaleString("fr-FR") + ". La recherche marche déjà."),
          (jauge.style.width = (100 * (k + 1)) / docs.length + "%")));
    }),
    E.bazar === B)
  ) {
    if (
      ((E.lecture = null),
      (f.hidden = !0),
      (B.docs = docs.filter((d) => !d.horsJeu)),
      (B.date = Date.now()),
      reprendre(B, trouve ? { ...trouve } : null),
      charger(B, "session"),
      tas.remplir(feuillesDuTas()),
      entete(),
      annoncer(
        inaccessibles(B).length
          ? direInaccessibles(B)
          : jeton.stop
            ? "Lecture arrêtée. Les documents déjà lus se cherchent par leur texte, les autres par leur nom."
            : "Tout est lu." +
              (repris ? " " + pluriel(repris, "texte inchangé repris", "textes inchangés repris") + " du fichier précédent." : ""),
      ),
      partager || recevoir.partage)
    )
      return ((recevoir.partage = !1), partage());
    revoir();
  }
}
var scansRestants = () => (E.bazar && E.mode === "session" ? E.bazar.docs.filter((d) => aReconnaitre(d) && E.fichiers.has(d.c)) : []),
  combienDePages = (l) => l.reduce((n, d) => n + pagesDe(d), 0),
  duree = (ms) =>
    ms < 5e4
      ? "moins d’une minute"
      : ms < 54e5
        ? "environ " + pluriel(Math.round(ms / 6e4), "minute", "minutes")
        : "environ " + pluriel(Math.round(ms / 36e5), "heure", "heures");
function offreScans() {
  let l = scansRestants();
  if (!l.length || E.lecture || !possible()) return null;
  if (E.scans) return el("p", { classe: "avis", texte: "La lecture des scans est en cours. La recherche marche déjà." });
  let pages = combienDePages(l);
  return el(
    "div",
    { classe: "avis offre-scans" },
    el(
      "p",
      {},
      el("b", { texte: pluriel(l.length, "document est une image", "documents sont des images") + "." }),
      " Leur texte n’est pas encore cherché : " +
        pluriel(pages, "page", "pages") +
        ", " +
        duree((pages * 900) / Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1))) +
        ".",
    ),
    bouton("plein", l.length > 1 ? "Lire les " + l.length.toLocaleString("fr-FR") + " scans" : "Lire ce scan", lireLesScans),
    el("p", {
      classe: "note",
      texte:
        "Tesseract, un logiciel libre, reconnaît les lettres avec un petit réseau de neurones. Il est contenu dans ce fichier : rien n’est envoyé, rien n’est rédigé.",
    }),
  );
}
function rappelScans() {
  let l = scansRestants();
  return !l.length || E.lecture || E.scans || !possible()
    ? null
    : el(
        "span",
        { classe: "rappel-scans" },
        pluriel(l.length, "scan pas encore lu", "scans pas encore lus"),
        bouton("", l.length > 1 ? "Lire les scans" : "Lire ce scan", () => {
          let d = $3("d-aide"),
            offre = offreScans();
          offre &&
            (offre.classList.remove("avis"),
            offre.querySelector(".plein").addEventListener("click", () => d.close()),
            d.replaceChildren(
              el(
                "div",
                { classe: "tete-aide" },
                el("h2", { id: "t-aide", texte: "Lire les scans" }),
                bouton("", "Plus tard", () => d.close()),
              ),
              offre,
            ),
            d.showModal());
        }),
      );
}
function arreterScans() {
  E.scans && ((E.scans.stop = !0), E.scans.ouvriers.forEach((w) => w.partir()), (E.scans = null));
}
async function lireLesScans() {
  let B = E.bazar,
    l = scansRestants(),
    total = combienDePages(l),
    jeton = { stop: !1, ouvriers: new Set() },
    f = $3("fond"),
    dit = el("span"),
    jauge = el("span"),
    t0 = performance.now();
  if (!l.length || E.scans) return;
  E.scans = jeton;
  let pages = 0,
    lus = 0,
    vides = 0,
    montrer = () => {
      let passe = performance.now() - t0;
      ((dit.textContent =
        "Lecture des scans : page " +
        Math.min(total, pages + 1).toLocaleString("fr-FR") +
        " sur " +
        total.toLocaleString("fr-FR") +
        (pages > 3 ? ", encore " + duree((passe / pages) * (total - pages)) : "") +
        ". La recherche marche déjà."),
        (jauge.style.width = (100 * pages) / total + "%"));
    };
  (f.replaceChildren(
    dit,
    el("div", { classe: "jauge", "aria-hidden": "true" }, jauge),
    bouton("lien", "Arrêter", () => finir2("Lecture des scans arrêtée. Ceux déjà lus se cherchent par leur texte.")),
  ),
    (f.hidden = !1),
    montrer(),
    revoir(),
    annoncer("C’est parti. Les scans deviennent trouvables l’un après l’autre."));
  function finir2(message) {
    (E.scans === jeton && arreterScans(),
      E.bazar === B && ((f.hidden = !0), charger(B, E.mode), tas.remplir(feuillesDuTas(), maintenant()), annoncer(message), revoir()));
  }
  try {
    await lireScans(l, E.fichiers, jeton, {
      surPage: () => {
        (pages++, montrer());
      },
      surDoc: (d) => {
        E.bazar === B &&
          (d.ocr > 0 ? lus++ : vides++, dater2(d), poserDocument(d.i, d), tas.lire(d.i, d.F ? d.F.t : 0, famille(d), maintenant()));
      },
    });
  } catch {
    return finir2("Ce navigateur n’a pas pu lire les scans. La recherche par nom fonctionne.");
  }
  jeton.stop ||
    finir2(pluriel(lus, "scan lu", "scans lus") + "." + (vides ? " " + pluriel(vides, "image sans texte", "images sans texte") + "." : ""));
}
function revoir() {
  let ecrit = document.activeElement === $3("q");
  (entete(),
    vue === "accueil" ? accueil(!1) : vue === "partage" ? partage() : vue === "recherche" && !groupe && rechercher(),
    ecrit && $3("q").focus({ preventScroll: !0 }));
}
function ouvrirExemple(quoi) {
  let x2 = exempleVoulu(quoi);
  QUESTIONS = x2.questions;
  ((E.fichiers = new Map()),
    charger(x2.bazar, "exemple"),
    tas.taille(),
    tas.remplir(feuillesDuTas(), maintenant()),
    entete(),
    accueil(),
    $3("q").focus({ preventScroll: !0 }));
}
function partage() {
  if (E.mode === "partage")
    return (
      (recevoir.partage = !0),
      annoncer("Choisir le dossier « " + E.lie + " » : l’outil le relit, puis prépare le nouveau fichier."),
      choisirDossier()
    );
  (changer("partage"),
    ($3("q").value = ""),
    ecranPartage($3("atelier"), {
      aller: montrerSeul,
      offreScans,
      relire: () => {
        ((recevoir.partage = !0), choisirDossier());
      },
      rafraichir: () => {
        (tas.remplir(feuillesDuTas(), maintenant()), entete());
      },
    }),
    ($3("atelier").scrollTop = 0));
  let h = $3("atelier").querySelector("h2");
  h && h.focus({ preventScroll: !0 });
}
function brancher() {
  ($3("champ").addEventListener("submit", (e) => {
    (e.preventDefault(),
      neuf(),
      vue === "recherche" && liste.length && window.innerWidth < 900 && document.querySelector(".ligne[data-i]").focus());
  }),
    $3("q").addEventListener("input", () => {
      (clearTimeout(minuterie), (minuterie = setTimeout(neuf, vue === "recherche" ? 160 : 380)));
    }),
    $3("b-accueil").addEventListener("click", () => {
      (($3("q").value = ""), accueil(), E.bazar && $3("q").focus({ preventScroll: !0 }));
    }),
    $3("b-ouvrir").addEventListener("click", choisirDossier),
    $3("b-partager").addEventListener("click", partage),
    $3("b-aide").addEventListener("click", () => ouvrirAide(E.bazar ? lancer : null)));
  for (let g of ["wheel", "touchmove", "keydown", "pointerdown"])
    $3("feuille").addEventListener(
      g,
      (e) => {
        let c = e.target.closest(".corps");
        c && (c.dataset.touche = "1");
      },
      { passive: !0 },
    );
  let s = $3("scene"),
    ou = (e) => {
      let t = $3("tas").getBoundingClientRect();
      return [e.clientX - t.left, e.clientY - t.top];
    };
  (s.addEventListener("pointermove", (e) => {
    e.pointerType !== "touch" && tas.braquer(...ou(e));
    let i2 = tas.survoler(...ou(e)),
      b = $3("bulle"),
      nomme = i2 !== null && i2 >= 0 && E.bazar;
    if ((s.classList.toggle("sur-feuille", !!nomme), (b.className = nomme ? "vue" : ""), !nomme)) return;
    let d = E.bazar.docs[i2],
      r = s.getBoundingClientRect();
    (b.replaceChildren(el("b", { texte: titre(d) }), (d.F ? d.F.date + ", " : "") + chemin(d)),
      (b.style.left = Math.min(r.width - 270, Math.max(10, e.clientX - r.left - 130)) + "px"),
      (b.style.top = Math.max(6, e.clientY - r.top - 96) + "px"));
  }),
    s.addEventListener("pointerleave", () => {
      (tas.survoler(null), ($3("bulle").className = ""));
    }),
    s.addEventListener("click", (e) => {
      let i2 = tas.survoler(...ou(e));
      i2 !== null && i2 >= 0 && E.bazar && montrerSeul(E.bazar.docs[i2]);
    }),
    document.addEventListener("dragover", (e) => {
      (e.preventDefault(), E.mode !== "partage" && document.body.classList.add("depose"));
    }),
    document.addEventListener("dragleave", (e) => {
      e.relatedTarget || document.body.classList.remove("depose");
    }),
    document.addEventListener("drop", async (e) => {
      if ((e.preventDefault(), document.body.classList.remove("depose"), E.mode === "partage")) return;
      let x2 = [...e.dataTransfer.items].map((i2) => i2.webkitGetAsEntry && i2.webkitGetAsEntry()).find((i2) => i2 && i2.isDirectory);
      if (!x2) return annoncer("Déposer un dossier entier, pas des fichiers séparés.");
      recevoir(await fichiersDe(x2));
    }),
    window.addEventListener("resize", () => {
      (clearTimeout(brancher.t), (brancher.t = setTimeout(() => poserTas(!1), 160)));
    }),
    document.addEventListener("keydown", (e) => {
      if (document.querySelector("dialog[open]") || e.ctrlKey || e.metaKey || e.altKey) return;
      let a = document.activeElement,
        ecrit = /^(INPUT|TEXTAREA)$/.test(a.tagName);
      if (e.key === "/" && !ecrit) (e.preventDefault(), $3("q").focus(), $3("q").select());
      else if (e.key === "Escape" && vue === "recherche") (($3("q").value = ""), accueil(), $3("q").focus());
      else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && vue === "recherche" && (a === $3("q") || a.classList.contains("ligne"))) {
        let l = [...document.querySelectorAll(".ligne[data-i]")],
          i2 = l.indexOf(a),
          n = e.key === "ArrowDown" ? i2 + 1 : i2 - 1;
        n < 0
          ? (e.preventDefault(), $3("q").focus())
          : l[n] && (e.preventDefault(), l[n].focus(), ouvrir(E.bazar.docs[Number(l[n].dataset.i)], !1));
      }
    }));
}
E.surIndex = () => {
  vue === "recherche" && !groupe && resultat && (!resultat.resultats.length || resultat.partiel) && !resultat.corrige && rechercher();
};
