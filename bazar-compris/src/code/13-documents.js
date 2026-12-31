/* Montrer un document : sa fiche, ses passages, ses dates, ce qui a changé, son affaire. */
var $ = (id) => document.getElementById(id),
  fin = 0;
function annoncer(t) {
  (($("annonce").textContent = t),
    clearTimeout(fin),
    (fin = setTimeout(() => {
      $("annonce").textContent = "";
    }, 4600)));
}
var titreInterne = (d) => {
    let b = (d.b || []).find((x2) => x2[0] !== "pg");
    return b && /^[th]$/.test(b[0]) && b[1].length > 5 && b[1].length <= 90 && new RegExp("\\p{L}{3}", "u").test(b[1]) ? b[1] : "";
  },
  titre = (d) => (d.f ? d.f.titre : d.o || (nomPeuClair(titreDepuisNom(d.n)) && titreInterne(d)) || d.T),
  titrePiece = (d) => (d.f ? d.f.titre : d.o || titreInterne(d) || d.T),
  nomReel = (d, dit = titre(d)) => (dit === d.T || d.f ? "" : d.c.split("/").pop()),
  chemin = (d) =>
    d.c
      .split("/")
      .slice(0, -1)
      .map((x2, i2) => (i2 ? x2 : decouperDossier(x2).nom))
      .join(" › ") || "À la racine du dossier",
  aSaPlace = () => {
    if (E.mode !== "partage" || !E.bazar.racine) return !0;
    let p = decodeURIComponent(location.pathname).split("/");
    return plierMot(p[p.length - 2] || "") === plierMot(E.bazar.racine);
  };
async function copier(t, dit) {
  try {
    (await navigator.clipboard.writeText(t), annoncer(dit));
  } catch {
    let z = el("textarea", { classe: "invisible" });
    ((z.value = t), document.body.append(z), z.select());
    let ok = !1;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = !1;
    }
    (z.remove(), annoncer(ok ? dit : t));
  }
}
var fondDe = (d) => papier(d.F ? d.F.t : 0, maintenant());
function direEcheance(e, quand = maintenant()) {
  let passe = e.t < quand - 864e5,
    j = jourLong(e.t);
  return e.genre === "limite"
    ? "Date limite : " + j
    : e.genre === "preavis"
      ? passe
        ? "Préavis à envoyer avant le " + j
        : "Pour arrêter, écrire avant le " + j
      : passe
        ? e.tacite
          ? "Premier terme le " + j + ", puis reconduction"
          : "Terminé le " + j
        : (e.tacite ? "Se reconduit après le " : "Se termine le ") + j;
}
var versAgenda = (e, d) =>
  bouton("lien", "Mettre dans l’agenda", () => {
    (telecharger(
      "Rappel " + new Date(e.t).toISOString().slice(0, 10) + ".ics",
      agenda(direEcheance(e) + " (" + titrePiece(d) + ")", e.t, "« " + e.phrase + " » Source : " + d.c.split("/").join(" > "), Date.now()),
      "text/calendar;charset=utf-8",
    ),
      annoncer("Rappel téléchargé. L’ouvrir l’ajoute à l’agenda."));
  });
function affaireQuiReunit(resultat2) {
  let { idees: idees2, epars } = resultat2;
  if (!E.fil || !resultat2.partiel || idees2.length < 2) return null;
  let a = new Map(epars.map((r) => [r.p.doc.i, idees2.filter((i2) => !r.manque.includes(i2.affiche)).map((i2) => i2.affiche)])),
    vus = new Set(),
    mieux = null;
  for (let r of epars.slice(0, 300)) {
    let i2 = E.fil.tete(r.p.doc.i);
    if (vus.has(i2) || !E.fil.voisins.has(i2)) continue;
    let l = filDe(E.fil, E.bazar.docs, i2)
      .filter((x2) => x2.doc && !x2.echeance && !x2.partout)
      .map((x2) => ({ doc: x2.doc, t: x2.t, mots: a.get(x2.doc.i) || [] }));
    (l.forEach((x2) => vus.add(x2.doc.i)),
      new Set(l.flatMap((x2) => x2.mots)).size === idees2.length && (!mieux || l.length < mieux.length) && (mieux = l));
  }
  return mieux;
}
function datesProches() {
  return E.fil ? aVenir(E.fil, E.bazar.docs, maintenant()) : [];
}
var lignes = (d) => (d.b || []).filter((b) => b[0] !== "pg" && b[1].trim()).map((b) => b[1].replace(/\s+/g, " ").trim()),
  jetons = (t) => t.replace(/\t|\|/g, " ").match(new RegExp("\\d+(?:[ .,]\\d+)*|\\p{L}+(?:[-'’]\\p{L}+)*|[^\\s\\p{L}\\d]", "gu")) || [];
function commune(a, b, egal = (x2, y) => x2 === y) {
  let n = a.length,
    m = b.length,
    t = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i3 = n - 1; i3 >= 0; i3--)
    for (let j2 = m - 1; j2 >= 0; j2--) t[i3][j2] = egal(a[i3], b[j2]) ? t[i3 + 1][j2 + 1] + 1 : Math.max(t[i3 + 1][j2], t[i3][j2 + 1]);
  let paires = [],
    i2 = 0,
    j = 0;
  for (; i2 < n && j < m;) egal(a[i2], b[j]) ? paires.push([i2++, j++]) : t[i2 + 1][j] >= t[i2][j + 1] ? i2++ : j++;
  return paires;
}
function ressemblance(a, b) {
  let mots = (t) =>
      new Set(
        plierMot(t)
          .split(" ")
          .filter((m) => m.length > 2 && !/\d/.test(m))
          .map(racine),
      ),
    x2 = mots(a),
    y = mots(b);
  if (!x2.size || !y.size) return 0;
  let n = 0;
  return (
    x2.forEach((m) => {
      y.has(m) && n++;
    }),
    n / Math.max(x2.size, y.size)
  );
}
function motsChanges(avant, apres) {
  let a = jetons(avant),
    b = jetons(apres);
  if (a.length > 400 || b.length > 400)
    return [
      ["avant", avant],
      ["apres", apres],
    ];
  let sortie = [],
    pousser = (g, l) => {
      if (!l.length) return;
      let d = sortie[sortie.length - 1];
      d && d[0] === g ? d[1].push(...l) : sortie.push([g, [...l]]);
    },
    i2 = 0,
    j = 0;
  for (let [x2, y] of [...commune(a, b), [a.length, b.length]])
    (pousser("avant", a.slice(i2, x2)),
      pousser("apres", b.slice(j, y)),
      x2 < a.length && pousser("pareil", [a[x2]]),
      (i2 = x2 + 1),
      (j = y + 1));
  return sortie.map(([g, l]) => [
    g,
    l
      .join(" ")
      .replace(/ ([.,;:!?)»%])/g, "$1")
      .replace(/([(«]) /g, "$1"),
  ]);
}
function comparerVersions(ancien, nouveau, max2 = 600) {
  let a = lignes(ancien).slice(0, max2),
    b = lignes(nouveau).slice(0, max2),
    cle = (t) => plierMot(t),
    paires = commune(a.map(cle), b.map(cle)),
    gardesA = new Set(paires.map((p) => p[0])),
    gardesB = new Set(paires.map((p) => p[1])),
    restA = a.filter((_, i2) => !gardesA.has(i2)),
    restB = b.filter((_, i2) => !gardesB.has(i2)),
    changes = [],
    pris = new Set(),
    retires = [];
  for (let x2 of restA) {
    let mieux = -1,
      note = 0.5;
    (restB.forEach((y, k) => {
      if (pris.has(k)) return;
      let r = ressemblance(x2, y);
      r > note && ((note = r), (mieux = k));
    }),
      mieux < 0 ? retires.push(x2) : (pris.add(mieux), changes.push([x2, restB[mieux]])));
  }
  return { changes, retires, ajoutes: restB.filter((_, k) => !pris.has(k)), pareil: paires.length };
}
var INDIVIDUEL =
    / (convention|avenant|contrat|bail|arretes?|decision|notification|devis|facture|bon de commande|attestation|courrier|lettre|reponse|compte rendu|cr|pv|proces verbal) /,
  estIndividuel = (d) => !!d.A || INDIVIDUEL.test(" " + plierMot(d.n + " " + (d.o || "")) + " ") || estLettre(d),
  NOMBRES2 = {
    un: 1,
    une: 1,
    deux: 2,
    trois: 3,
    quatre: 4,
    cinq: 5,
    six: 6,
    sept: 7,
    huit: 8,
    neuf: 9,
    dix: 10,
    onze: 11,
    douze: 12,
    quinze: 15,
    vingt: 20,
    trente: 30,
    quarante: 40,
    cinquante: 50,
    soixante: 60,
  },
  UNITES = [
    [/^(euros?|€)$/, "euros"],
    [/^(jours?|jour)$/, "jours"],
    [/^semaines?$/, "semaines"],
    [/^mois$/, "mois"],
    [/^(ans?|annees?)$/, "ans"],
    [/^(heures?|h)$/, "heures"],
    [/^(minutes?|min)$/, "minutes"],
    [/^(%|pourcent)$/, "%"],
    [/^(km|kilometres?)$/, "km"],
    [/^personnes?$/, "personnes"],
    [/^repas$/, "repas"],
  ],
  uniteDe = (m) => {
    let u = UNITES.find((x2) => x2[0].test(m));
    return u ? u[1] : "";
  };
function mesures(phrase) {
  let net2 = phrase
      .replace(/(\d)[ \u00a0\u202f](?=\d{3}\b)/g, "$1")
      .replace(/€/g, " euros ")
      .replace(/%/g, " pourcent "),
    l = [],
    mots = (net2.match(/\d+(?:,\d+)?|[\p{L}]+/gu) || []).map((m) => (/^\d/.test(m) ? m : plierMot(m)));
  return (
    mots.forEach((m, i2) => {
      let n = /^\d/.test(m) ? Number(m.replace(",", ".")) : NOMBRES2[m];
      if (n === void 0) return;
      let unite = uniteDe(mots[i2 + 1] || "");
      if (!unite || (/^(un|une)$/.test(m) && unite !== "jours")) return;
      let autour2 = new Set();
      (mots.forEach((x2, k) => {
        k !== i2 &&
          k !== i2 + 1 &&
          Math.abs(k - i2) <= 9 &&
          x2.length > 2 &&
          !/^\d/.test(x2) &&
          NOMBRES2[x2] === void 0 &&
          !VIDES.has(x2) &&
          autour2.add(racine(x2));
      }),
        l.push({ n, unite, autour: autour2 }));
    }),
    l
  );
}
function contradictions(feuilles, voulus = []) {
  let tout = [];
  feuilles.forEach(({ doc, phrases: phrases2 }) =>
    phrases2.forEach((p) => {
      p.length < 400 && mesures(p).forEach((m) => tout.push({ ...m, doc, phrase: p }));
    }),
  );
  let utiles2 = tout.filter(
      (m) => m.autour.size >= 2 && (!voulus.length || voulus.some((v) => [...m.autour].some((a) => a.startsWith(v) || v.startsWith(a)))),
    ),
    groupes = [];
  for (let m of utiles2) {
    let g = groupes.find(
      (x2) =>
        x2.unite === m.unite &&
        x2.membres.some((y) => {
          let k = 0;
          return (
            m.autour.forEach((a) => {
              y.autour.has(a) && k++;
            }),
            k >= 2 && k / Math.min(m.autour.size, y.autour.size) >= 0.6 && k / Math.max(m.autour.size, y.autour.size) >= 0.45
          );
        }),
    );
    g ? g.membres.push(m) : groupes.push({ unite: m.unite, membres: [m] });
  }
  return groupes
    .map((g) => {
      let parDoc = new Map();
      g.membres.forEach((m) => {
        let k = parDoc.get(m.doc) || [];
        (k.push(m), parDoc.set(m.doc, k));
      });
      let l = [...parDoc.values()]
        .filter((x2) => new Set(x2.map((m) => m.n)).size === 1)
        .map((x2) => x2[0])
        .sort((a, b) => (b.doc.F ? b.doc.F.t : 0) - (a.doc.F ? a.doc.F.t : 0));
      return { unite: g.unite, valeurs: l.map(({ n, doc, phrase }) => ({ n, doc, phrase })) };
    })
    .filter((g) => {
      let n = new Set(g.valeurs.map((v) => v.n)).size;
      return n > 1 && n <= 5;
    })
    .slice(0, 3);
}
function phrasesUtiles(doc, trouve) {
  let l = [];
  for (let [g, t] of doc.b || [])
    if (!(g === "pg" || g === "t" || g === "h")) {
      for (let p of t.length < 240 ? [t] : t.match(/[^.!?;]+[.!?;]+(?=\s|$)|[^.!?;]+$/g) || [t])
        /\d|\b(deux|trois|quatre|cinq|six|sept|huit|dix|quinze|trente)\b/i.test(p) && trouve(p) && l.push(p.trim());
      if (l.length > 30) break;
    }
  return l;
}
var majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1),
  jourMois = (t) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" }),
  jour2 = (t) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }),
  annee = (t) => (t ? String(new Date(t).getUTCFullYear()) : "Sans date");
function affaireDe(d) {
  if (!E.fil || !d || estListe(d)) return { docs: [], absentes: [], dates: [] };
  let l = filDe(E.fil, E.bazar.docs, d.i).filter((x2) => !x2.partout),
    docs = l.filter((x2) => x2.doc && !x2.echeance);
  return {
    docs: docs.length > 1 ? docs : [],
    absentes: l.filter((x2) => x2.manque).slice(0, 3),
    dates: l.filter((x2) => x2.echeance && x2.t >= maintenant() - 864e5),
  };
}
function nommer(docs) {
  let mots = (t) =>
      new Set(
        (plierMot(t).match(/[a-z]{5,}/g) || []).filter((m) => !/^(demande|facture|devis|deliberation|courrier|lettre|numero)/.test(m)),
      ),
    corps = docs.map((d) =>
      mots(
        titrePiece(d) +
          " " +
          (d.b || [])
            .slice(0, 14)
            .map((b) => b[1])
            .join(" "),
      ),
    );
  return docs
    .map((d, k) => {
      let t = titrePiece(d),
        m = [...mots(t)];
      return {
        d,
        t,
        n:
          m.reduce((n, x2) => n + corps.filter((c, i2) => i2 !== k && c.has(x2)).length, 0) / Math.max(1, m.length) +
          (d.o ? 3 : 0) -
          (/\d/.test(t) ? 2 : 0),
      };
    })
    .sort((a, b) => b.n - a.n)[0];
}
var lesAffaires = () =>
  E.fil
    ? affaires(E.fil, E.bazar.docs).map((a) => {
        let docs = a.docs.map((i2) => E.bazar.docs[i2]),
          { d, t } = nommer(docs);
        return { ...a, docs, nom: t.replace(/^Annexe : /, ""), porte: d };
      })
    : [];
function ligneAffaire(a, ouvrir2) {
  let de = annee(a.de),
    au = annee(a.a);
  return el(
    "li",
    {},
    el(
      "button",
      { type: "button", classe: "ligne", surclick: () => ouvrir2(a) },
      el(
        "span",
        { classe: "quand" },
        de === au ? au : "De " + de + " à " + au,
        el("span", { texte: pluriel(a.docs.length, "document", "documents") }),
      ),
      el("strong", { texte: a.nom }),
      a.absentes > 0 &&
        el("small", { texte: pluriel(a.absentes, "pièce citée, absente du dossier", "pièces citées, absentes du dossier") }),
    ),
  );
}
function extrait(r, idees2) {
  if (!idees2.length) return null;
  let bref = r.p.doc.f && r.p.doc.f.bref[0];
  if (bref) return el("span", { classe: "passage" }, surligner(bref, zones(bref, idees2)));
  let x2 = passages(r.p, idees2, 1)[0];
  if (!x2) return null;
  let t = (x2.extrait === titre(r.p.doc) || x2.extrait === titrePiece(r.p.doc) ? x2.suite : x2.extrait).replace(/\t+/g, ", "),
    z0 = t ? zones(t, idees2) : [];
  if (!t || (!z0.length && t.length < 24)) return null;
  let z = zones(t, idees2)[0];
  return (
    z && z[0] > 24 && (t = "… " + t.slice(t.lastIndexOf(" ", z[0] - 14) + 1)),
    el("span", { classe: "passage" }, surligner(t, zones(t, idees2)))
  );
}
function ligne(r, { idees: idees2 = [], ouvrir: ouvrir2, mieux = !1, relie = !1, piece: piece2 = relie, dit }) {
  let d = r.p.doc,
    n = r.autres ? r.autres.length : 0,
    t = piece2 ? titrePiece(d) : titre(d),
    suivant = r.vieux ? null : plusRecent(d),
    notes = [
      noteActe(d),
      r.vieux && (r.vieux.genre === "copie" ? "Une copie" : "Dépassé, une version plus récente existe"),
      suivant &&
        (enDoute(d)
          ? "À départager avec « " + titre(suivant) + " »"
          : "Dépassé, une version plus récente existe" + (donneesDu(suivant) ? ", du " + jourLong2(donneesDu(suivant)) : "")),
      !r.vieux && !suivant && editionSuivante(d) && "Une édition plus récente existe",
      r.venu !== void 0 && !mieux && "Remplace « " + titre(E.bazar.docs[r.venu]) + " »",
      n > 0 && pluriel(n, "version plus ancienne ou copie", "versions plus anciennes ou copies"),
    ].filter(Boolean);
  return el(
    "li",
    { classe: relie ? "relie" : "" },
    el(
      "button",
      {
        type: "button",
        classe: "ligne",
        "data-i": d.i,
        "data-piece": piece2 ? "1" : null,
        style: { "--fond": fondDe(d) },
        surclick: () => ouvrir2(d, !0),
      },
      el(
        "span",
        { classe: "quand" },
        dit === void 0 ? (d.F ? jourMois(d.F.t) : "") : dit,
        mieux && el("b", { classe: "mieux", texte: motDuMieux(d) }),
      ),
      el("strong", {}, surligner(t, zones(t, idees2))),
      extrait(r, idees2),
      notes.length > 0 && el("small", { texte: notes.join(". ") }),
    ),
  );
}
var autreLigne = (classe, quand, dit, note) =>
  el(
    "li",
    { classe: "relie " + classe },
    el(
      "div",
      { classe: "ligne" },
      el("span", { classe: "quand", texte: quand }),
      el("strong", { texte: dit }),
      note && el("small", { texte: note }),
    ),
  );
function parAnnee(lot, options) {
  let { affaire = { docs: [], absentes: [], dates: [] }, ouvrir: ouvrir2, idees: idees2 } = options,
    relies = new Set(affaire.docs.map((x2) => x2.doc.i)),
    fil = affaire.docs.length > 0,
    rangs = [
      ...lot.map((r) => ({
        t: r.p.doc.F ? r.p.doc.F.t : 0,
        li: ligne(r, { idees: idees2, ouvrir: ouvrir2, relie: relies.has(r.p.doc.i) }),
      })),
      ...affaire.absentes.map((x2) => ({
        t: x2.t,
        li: autreLigne(
          "absente",
          x2.t ? jourMois(x2.t) : "",
          majuscule(nomPiece({ ...x2.manque, t: 0 })) +
            (/^(arrete|avenant|contrat|marche|devis|bon|seance)$/.test(x2.manque.genre) ? ", absent" : ", absente") +
            " du dossier",
          "Citée dans : " + x2.par.map(titrePiece).join(", "),
        ),
      })),
    ].sort((a, b) => b.t - a.t),
    sortie = [];
  affaire.dates
    .sort((a, b) => a.t - b.t)
    .slice(0, 2)
    .forEach((x2, k) => {
      (k || sortie.push(el("li", { classe: "an", texte: "À venir" })),
        sortie.push(
          autreLigne(
            "avenir",
            jour2(x2.t) + ", " + dansCombien(x2.t, maintenant()),
            direEcheance(x2.echeance).replace(/ (le|avant le) .*$/, (m) => m),
            "",
          ),
        ));
    });
  let an = "";
  for (let x2 of rangs) (annee(x2.t) !== an && sortie.push(el("li", { classe: "an", texte: (an = annee(x2.t)) })), sortie.push(x2.li));
  if (fil) {
    let k = sortie.map((x2, i2) => (x2.classList.contains("relie") ? i2 : -1)).filter((i2) => i2 >= 0);
    sortie.forEach((x2, i2) => {
      i2 > k[0] && i2 < k[k.length - 1]
        ? x2.classList.add("file")
        : i2 === k[0]
          ? x2.classList.add("file", "bout-haut")
          : i2 === k[k.length - 1] && x2.classList.add("file", "bout-bas");
    });
  }
  return el("ol", { classe: "lignes" + (fil ? " fil-tendu" : "") }, sortie);
}
var enVrac = (lot, options) =>
  el(
    "ol",
    { classe: "lignes" },
    lot.map((r) => ligne(r, { ...options, dit: r.p.doc.F ? jour2(r.p.doc.F.t) : "Sans date" })),
  );
function desaccordCourt(g, ouvrir2) {
  let vus = new Map();
  return (
    g.valeurs.forEach((v) => {
      vus.has(v.n) || vus.set(v.n, v);
    }),
    el(
      "div",
      { classe: "avis chiffres" },
      el("b", { texte: "Ces documents ne disent pas la même chose" }),
      el(
        "p",
        {},
        [...vus.values()]
          .slice(0, 4)
          .map((v, k) => [
            k ? " " : "",
            el(
              "button",
              { type: "button", surclick: () => ouvrir2(v.doc, !0) },
              el("b", { texte: v.n.toLocaleString("fr-FR") + " " + g.unite }),
              " " + (v.doc.F ? "en " + annee(v.doc.F.t) : "sans date"),
            ),
          ]),
      ),
    )
  );
}
var GENRES2 = [
    { cle: "quoi", nom: "De quoi il s’agit", max: 1 },
    { cle: "faire", nom: "Que faire", max: 5 },
    { cle: "delai", nom: "Délais", max: 2 },
    { cle: "pieces", nom: "Pièces et formulaires", max: 3 },
    { cle: "noter", nom: "À noter", max: 2 },
  ],
  T = {
    quoi: /^ ?(objet|objectifs?|finalite|contexte|preambule|cadre|definition|presentation|principes?)( |$)/,
    faire: /(procedure|demarche|modalites?|etapes?|marche a suivre|deroulement|mise en oeuvre|circuit|traitement|instruction)/,
    delai: /(delais?|echeances?|calendrier)/,
    pieces: /(pieces?|documents? a|formulaires?|justificatifs?|annexes?|dossier a)/,
    noter: /(attention|vigilance|important|a noter|rappel)/,
  },
  DELAI =
    / (\d{1,3}|un|deux|trois|quatre|huit|quinze|trente) (heures?|jours?|semaines?|mois|ans?)( |$)| sans delai | immediatement | au plus tard | delai (de|d|maximum|legal) /,
  PIECES2 = / (joindre|jointe?s? a|pieces? a|a fournir|justificatifs?|formulaire|imprime|copie d|attestation|certificat) /,
  NOTER =
    / (attention|ne (pas|jamais)|obligatoire(ment)?|obligatoirement|imperativement|en aucun cas|sauf urgence|en cas d urgence|il est interdit) /,
  ACTION =
    /^ ?(l |le |la |les )?(\w+ ){0,5}(doit|doivent|transmet|transmettent|informe|informent|adresse|adressent|saisit|saisissent|redige|redigent|valide|valident|signe|signent|convoque|organise|complete|completent|remplit|verifie|contacte|previent|envoie|enregistre|propose|etablit|recueille) /,
  INFINITIF =
    /^ ?(informer|transmettre|adresser|saisir|rediger|valider|signer|convoquer|organiser|completer|remplir|verifier|contacter|prevenir|envoyer|enregistrer|proposer|etablir|recueillir|joindre|demander|recevoir|reunir|preparer|presenter|classer|rencontrer|evaluer|ouvrir|creer|faire|telephoner|appeler|noter|planifier|accompagner|archiver|mettre|rappeler|solliciter|consulter|inscrire) /,
  phrases = (t) =>
    t.length < 260 ? [t] : (t.slice(0, 5e3).match(/[^.!?;]+[.!?;]+(?=\s|$)|[^.!?;]+$/g) || [t]).map((x2) => x2.trim()).filter(Boolean);
function essentiel(doc) {
  if (doc.f) return null;
  let blocs = doc.b || [],
    prises = { quoi: [], faire: [], delai: [], pieces: [], noter: [] },
    vu = new Set(),
    section = "",
    prendre = (cle, texte3, note, i2) => {
      let k = plierMot(texte3);
      k.length < 18 || texte3.length > 420 || vu.has(cle + k) || (vu.add(cle + k), prises[cle].push({ texte: texte3, note, i: i2 }));
    },
    premier = "";
  (blocs.forEach(([genre, texte3], i2) => {
    if (genre === "pg" || estSommaire(texte3)) return;
    let plie = plierMot(texte3),
      court = texte3.length < 90 && !/[.;]$/.test(texte3),
      mots = plie.split(" ").length,
      intertitre =
        genre === "h" ||
        (genre === "p" && court && mots <= 5 && Object.keys(T).some((k) => T[k].test(plie))) ||
        (genre === "p" && court && (/:$/.test(texte3) || /^\s*(\d+(\.\d+)*[.)]|[IVX]+[.)]|article \d+)/i.test(texte3)));
    if (genre === "t") return;
    if (intertitre) {
      section = Object.keys(T).find((k) => T[k].test(plie)) || "";
      return;
    }
    let m = /^objet\s*:\s*(.+)$/i.exec(texte3);
    if (m) {
      prendre("quoi", m[1], 9, i2);
      return;
    }
    genre !== "tr" &&
      (!premier &&
        texte3.length > 60 &&
        !/^(vu|considérant|le président|la commission permanente|monsieur|madame|bonjour|raccourci|lien vers|dans la ged)/i.test(texte3) &&
        (premier = [texte3, i2]),
      section === "quoi" && prendre("quoi", phrases(texte3)[0], 7, i2),
      phrases(texte3).forEach((ph) => {
        if (/\?\s*$|\[(adresse|numéro) masqué/.test(ph)) return;
        let p = " " + plierMot(ph).replace(/ (nous|me|vous) joindre /g, " ") + " ";
        (section === "faire" && (genre === "li" || INFINITIF.test(p) || ACTION.test(p))
          ? prendre("faire", ph, 5, i2)
          : INFINITIF.test(p)
            ? prendre("faire", ph, genre === "li" ? 4 : 3, i2)
            : ACTION.test(p) && prendre("faire", ph, 2, i2),
          DELAI.test(p) && prendre("delai", ph, section === "delai" ? 5 : 3, i2),
          section === "pieces" && genre === "li" ? prendre("pieces", ph, 4, i2) : PIECES2.test(p) && prendre("pieces", ph, 2, i2),
          NOTER.test(p) ? prendre("noter", ph, section === "noter" ? 4 : 2, i2) : section === "noter" && prendre("noter", ph, 3, i2));
      }));
  }),
    !prises.quoi.length && premier && prises.quoi.push({ texte: phrases(premier[0])[0], note: 1, i: premier[1] }));
  let dejaDit = new Set(),
    sortie = [];
  for (let g of GENRES2) {
    let choix = prises[g.cle]
      .filter((x2) => !dejaDit.has(plierMot(x2.texte)))
      .sort((a, b) => b.note - a.note || a.i - b.i)
      .slice(0, g.max)
      .sort((a, b) => a.i - b.i);
    (choix.forEach((x2) => dejaDit.add(plierMot(x2.texte))),
      choix.length && sortie.push({ cle: g.cle, nom: g.nom, lignes: choix.map((x2) => ({ texte: x2.texte, bloc: x2.i })) }));
  }
  return sortie.length ? sortie : null;
}
var OUVRABLES = /^(pdf|docx?|docm|dotx?|odt|rtf|xlsx?|xlsm|ods|csv|pptx?|odp|msg|eml|txt|jpe?g|png|gif|tiff?)$/,
  JOUR4 = { day: "numeric", month: "long", year: "numeric" },
  jourLong2 = (t) => new Date(t).toLocaleDateString("fr-FR", { ...JOUR4, timeZone: "UTC" }),
  poids = (o) =>
    o
      ? o < 1e6
        ? Math.max(1, Math.round(o / 1024)).toLocaleString("fr-FR") + " Ko"
        : (o / 1048576).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " Mo"
      : "";
function adresse(d) {
  if (d.u) return /^https?:\/\//i.test(d.u) ? d.u : "";
  if (!OUVRABLES.test(d.e)) return "";
  let f = E.fichiers.get(d.c);
  return f
    ? (E.adresses.has(d.c) || E.adresses.set(d.c, URL.createObjectURL(f)), E.adresses.get(d.c))
    : E.mode !== "partage" || !aSaPlace() || d.c.split("/").some((x2) => x2 === ".." || x2 === ".")
      ? ""
      : "./" + d.c.split("/").map(encodeURIComponent).join("/");
}
function emplacement(d) {
  if (location.protocol !== "file:" || E.mode !== "partage" || !aSaPlace()) return "";
  let p = decodeURIComponent(location.pathname).replace(/\/[^/]*$/, ""),
    windows = /^\/[A-Za-z]:/.test(p) || location.host;
  p = /^\/[A-Za-z]:/.test(p) ? p.slice(1) : (location.host ? "//" + location.host : "") + p;
  let c = p + "/" + d.c;
  return windows ? c.replace(/\//g, "\\") : c;
}
var retenir = (d) => {
    E.mode !== "exemple" && memoire.ecrire("vus", [d.c, ...memoire.lire("vus", []).filter((x2) => x2 !== d.c)].slice(0, 12));
  },
  partie = (classe, nom, ...x2) => el("section", { classe: "partie " + classe }, el("h3", { texte: nom }), ...x2);
function montrerPiece(zone, p, idees2, { nom, aller, affaire, dansLaListe: dansLaListe2, designer, retour }) {
  let d = p.doc,
    url = adresse(d),
    fam = famille(d),
    corps = el("div", { classe: "corps", tabindex: "0", role: "region", "aria-label": "Texte du document" }),
    blocs = d.b || [],
    trouves = idees2.length ? passages(p, idees2, 40).filter((x2) => !(x2.extrait === titre(d) && !x2.suite && blocs.length > 1)) : [],
    ordre = [...trouves].sort((a2, b) => a2.bloc - b.bloc),
    l = E.liens.get(d.i),
    bon = l && E.bazar.docs[l.vers],
    ici = ordre.indexOf(trouves[0]),
    compte = el("span", { "aria-live": "polite" }),
    eclairer = (k, doux2) => {
      ((ici = k), corps.querySelectorAll(".eclaire").forEach((x3) => x3.classList.remove("eclaire")));
      let x2 = ordre[k];
      if (!x2) return;
      compte.textContent = "Passage " + (k + 1) + " sur " + ordre.length;
      let e = corps.querySelector('[data-b="' + x2.bloc + '"]');
      if (!e) return;
      e.classList.add("eclaire");
      let suite = x2.suite && blocs[x2.bloc + 1][0] !== "tr" && corps.querySelector('[data-b="' + (x2.bloc + 1) + '"]');
      suite && suite.classList.add("eclaire");
      let haut = e.getBoundingClientRect().top - corps.getBoundingClientRect().top + corps.scrollTop;
      corps.scrollTo({
        top: k || haut > corps.clientHeight * 0.7 ? haut - corps.clientHeight * 0.28 : 0,
        behavior: doux2 ? "smooth" : "auto",
      });
    },
    pas = (n) => {
      (corps.querySelector(".texte") || voir("texte"), eclairer((ici + n + ordre.length) % ordre.length, !0));
    },
    rep = E.reponse && E.reponse.d === d ? E.reponse : null,
    vues = [
      rep && ["reponse", "Réponse"],
      (blocs.length || d.f) && ["texte", "Texte"],
      url && (fam === "pdf" || fam === "image") && ["pages", fam === "pdf" ? "Pages" : "Image"],
      ["details", "Détails"],
    ].filter(Boolean),
    onglets = el(
      "div",
      { classe: "onglets", role: "group", "aria-label": "Voir" },
      vues.map(([k, t]) => bouton("", t, () => voir(k), { "data-vue": k, "aria-pressed": "false" })),
    );
  function voir(k) {
    if (
      (onglets.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.vue === k))),
      corps.classList.toggle("plein-cadre", k === "pages" && fam === "pdf"),
      (corps.scrollTop = 0),
      (zone.dataset.vue = k),
      k === "reponse")
    )
      corps.replaceChildren(
        panneauReponse(rep, () => {
          ((ouvrir.cle = ""), rechercher());
        }),
      );
    else if (k === "pages") {
      let page = ordre[ici] && ordre[ici].page;
      corps.replaceChildren(
        fam === "pdf"
          ? el("iframe", {
              classe: "pages",
              title: "Pages de « " + titre(d) + " »",
              src: url + "#page=" + (page || 1) + "&navpanes=0&view=FitH",
            })
          : el("img", { src: url, alt: titre(d), classe: "photo" }),
      );
    } else
      k === "details"
        ? corps.replaceChildren(...details(p, idees2, aller, ordre[ici]))
        : (corps.replaceChildren(
            ...[
              d.ocr > 0 &&
                surete(d.ocr) !== "bonne" &&
                el("p", {
                  classe: "avis",
                  texte: "Ce scan se lit mal : des mots peuvent manquer, des chiffres être faux. Vérifier sur la page.",
                }),
              ...(d.f ? fiche(d, aller) : [texte2(d, idees2, ordre[ici] ? ordre[ici].bloc : 0, () => ici >= 0 && eclairer(ici, !1))]),
            ].filter(Boolean),
          ),
          ici >= 0 && eclairer(ici, !1));
  }
  let a = affaireDe(d),
    ailleurs = a.docs.filter((x2) => x2.doc !== d && !dansLaListe2(x2.doc)),
    date = a.dates.filter((x2) => x2.doc === d).sort((x2, y) => x2.t - y.t)[0];
  (zone.style.setProperty("--fond", fondDe(d)),
    zone.replaceChildren(
      ...[
        el(
          "header",
          { classe: "entete" },
          bouton("retour", "Revenir à la liste", retour),
          el(
            "div",
            { classe: "nom" },
            el(
              "div",
              {},
              el("h2", { texte: nom }),
              el("p", { classe: "lieu", texte: [chemin(d), nomReel(d, nom)].filter(Boolean).join(" › ") }),
            ),
            tampon(d),
          ),
          d.q &&
            el(
              "p",
              { classe: "avis" },
              el("b", { texte: "Tableau lu en partie." }),
              " " + pluriel(d.q, "ligne n’a pas été lue", "lignes n’ont pas été lues") + " : une recherche peut les manquer.",
            ),
          bon &&
            el(
              "p",
              { classe: "avis depasse" },
              el("b", { texte: l.genre === "copie" ? "C’est une copie." : "Ce document est dépassé." }),
              " ",
              bouton(
                "lien",
                "Ouvrir " + (l.genre === "copie" ? "l’original" : "le plus récent") + (bon.F ? ", du " + bon.F.date : ""),
                () => aller(bon),
              ),
            ),
          !bon &&
            plusRecent(d) &&
            !enDoute(d) &&
            el(
              "p",
              { classe: "avis depasse" },
              el("b", { texte: "Ce fichier est dépassé." }),
              " ",
              bouton("lien", "Ouvrir « " + titre(plusRecent(d)) + " », du " + enDate(donneesDu(plusRecent(d))), () => aller(plusRecent(d))),
            ),
          !bon && (!plusRecent(d) || enDoute(d)) && carteFamille(d, aller),
          carteActe(d, aller),
          carteUnivers(d),
          date &&
            el(
              "p",
              { classe: "avis echeance" },
              el("b", { texte: direEcheance(date.echeance) + ", " + dansCombien(date.t, maintenant()) + "." }),
              date.echeance.calcule ? " Date calculée, à vérifier. " : " ",
              versAgenda(date.echeance, d),
            ),
          el(
            "div",
            { classe: "gestes" },
            ouvrirLe(d, url, fam, designer),
            ordre.length > 0 &&
              !d.f &&
              el(
                "div",
                { classe: "pas" },
                ordre.length > 1 && bouton("", "‹", () => pas(-1), { "aria-label": "Passage précédent" }),
                compte,
                ordre.length > 1 && bouton("", "›", () => pas(1), { "aria-label": "Passage suivant" }),
              ),
            ailleurs.length > 0 && bouton("lien", pluriel(ailleurs.length, "document lié", "documents liés"), () => affaire(d)),
            onglets,
          ),
        ),
        corps,
      ].filter(Boolean),
    ),
    rep
      ? voir("reponse")
      : blocs.length || d.f
        ? voir("texte")
        : url && (fam === "pdf" || fam === "image")
          ? voir("pages")
          : corps.replaceChildren(el("p", { classe: "avis", texte: enClair(d) })),
    ordre.length === 1 && (compte.textContent = ""),
    retenir(d));
}
function texte2(d, idees2, autour2, remettre) {
  let zone = el("div", { classe: "texte" }),
    n = d.b.length,
    MAX = estListe(d)
      ? Math.max(200, Math.min(6e3, 2 * Math.round(12e3 / Math.max(4, d.b[Math.min(3, n - 1)][1].split("\t").length))))
      : 6e3;
  return n < 260
    ? (zone.append(...paragraphes(d, idees2, 0, n)), zone)
    : (zone.append(...paragraphes(d, idees2, Math.max(0, autour2 - 60), autour2 + 120)),
      setTimeout(() => {
        if (!zone.isConnected) return;
        let corps = zone.parentNode,
          touche = corps.dataset.touche === "1",
          avant = zone.getBoundingClientRect().height,
          de = Math.max(0, autour2 - MAX / 2);
        zone.prepend(...paragraphes(d, idees2, de, Math.max(0, autour2 - 60)));
        let pousse = zone.getBoundingClientRect().height - avant;
        (zone.append(...paragraphes(d, idees2, autour2 + 120, Math.min(n, de + MAX))),
          (de + MAX < n || de) &&
            zone.append(
              el("p", {
                classe: "note",
                texte: estListe(d)
                  ? "Grand tableau : une partie seulement est affichée ici, mais tout est cherché. Ouvrir une copie pour le voir en entier."
                  : "Document très long : ouvrir le document pour la suite.",
              }),
            ),
          touche ? (corps.scrollTop += pousse) : remettre());
      }, 700),
      zone);
}
function paragraphes(d, idees2, de, a) {
  let sortie = [],
    z = (t) => (idees2.length ? surligner(t, zones(t, idees2)) : t),
    liste2 = null,
    table = null;
  for (let i2 = de; i2 < Math.min(a, d.b.length); i2++) {
    let [g, t] = d.b[i2],
      b = { "data-b": i2 };
    (g !== "li" && (liste2 = null),
      g !== "tr" && (table = null),
      g === "pg"
        ? d.g > 1 && sortie.push(el("p", { classe: "saut-page", texte: "Page " + t }))
        : g === "li"
          ? (liste2 || sortie.push((liste2 = el("ul"))), liste2.append(el("li", b, z(t))))
          : g === "tr"
            ? (table ||
                ((table = el("tbody")),
                sortie.push(
                  el("div", { classe: "defile", tabindex: "0", role: "region", "aria-label": "Tableau" }, el("table", {}, table)),
                )),
              table.append(
                el(
                  "tr",
                  b,
                  t.split("	").map((c) => el("td", {}, z(c))),
                ),
              ))
            : sortie.push(el(g === "t" ? "h3" : g === "h" ? "h4" : "p", b, z(t))));
  }
  return sortie;
}
function details(p, idees2, aller, passage) {
  let d = p.doc,
    avant = versionAvant(d),
    ess = d.f ? null : essentiel(d);
  return [
    avant && changements(avant, d),
    identite(d, aller),
    ess &&
      partie(
        "essentiel",
        "L’essentiel",
        ess.map((g) =>
          el(
            "div",
            { classe: "groupe" },
            el("h4", { texte: g.nom }),
            el(
              "ul",
              {},
              g.lignes.map((x2) => el("li", { texte: x2.texte })),
            ),
          ),
        ),
        el("p", { classe: "note", texte: "Phrases recopiées du document, sans reformulation. Le document complet fait foi." }),
      ),
    idees2.length > 0 &&
      partie(
        "pourquoi",
        "Pourquoi ce document ?",
        el(
          "ul",
          {},
          pourquoi(p, idees2).map(([genre, t]) => el("li", { classe: genre, texte: t })),
        ),
        el("p", { classe: "note", texte: "Des règles écrites, les mêmes pour tous. Aucune IA n’a donné son avis." }),
      ),
    petitsGestes(d, passage),
  ].filter(Boolean);
}
function versionAvant(d) {
  let l = E.liens.get(d.i);
  return (l && l.genre === "version") || l
    ? null
    : E.bazar.docs
        .filter((x2) => {
          let y = E.liens.get(x2.i);
          return y && y.vers === d.i && y.genre === "version" && x2.b && x2.b.length;
        })
        .sort((a, b) => (b.F ? b.F.t : 0) - (a.F ? a.F.t : 0))[0] || null;
}
function changements(ancien, neuf2) {
  let r = comparerVersions(ancien, neuf2),
    n = r.changes.length + r.retires.length + r.ajoutes.length,
    quand = ancien.F ? "la version du " + ancien.F.date : "« " + ancien.n + " »";
  if (!n) return null;
  let ligne2 = (signe, nom, ...x2) =>
      el(
        "li",
        {},
        el("span", { classe: "signe", "aria-hidden": "true", texte: signe }),
        el("span", { classe: "invisible", texte: nom }),
        ...x2,
      ),
    l = [
      ...r.changes.map(([a, b]) =>
        ligne2(
          "≠",
          "Changé : ",
          motsChanges(a, b).flatMap(([g, t]) => [
            g === "avant" ? el("del", { texte: t }) : g === "apres" ? el("ins", { texte: t }) : t,
            " ",
          ]),
        ),
      ),
      ...r.ajoutes.map((t) => ligne2("+", "Ajouté : ", el("ins", { texte: t.replace(/\t/g, " | ") }))),
      ...r.retires.map((t) => ligne2("−", "Retiré : ", el("del", { texte: t.replace(/\t/g, " | ") }))),
    ];
  return partie(
    "changements",
    "Ce qui a changé",
    el("p", { classe: "note", texte: pluriel(n, "phrase", "phrases") + " depuis " + quand + "." }),
    el("ul", { classe: "change" }, l.slice(0, 40)),
    l.length > 40 && el("p", { classe: "note", texte: "Les 40 premiers changements." }),
  );
}
function tampon(d) {
  return d.F
    ? el(
        "p",
        { classe: "tampon " + d.F.niveau },
        el("span", { texte: d.F.ecrite ? "Daté du" : "Mis à jour le" }),
        el("strong", { texte: jourLong2(d.F.t) }),
        el("span", { texte: d.F.depuis }),
      )
    : el("p", { classe: "tampon vide" }, el("span", { texte: "Sans date" }));
}
function identite(d, aller) {
  let rang = (nom, ...x2) => [el("dt", { texte: nom }), el("dd", {}, ...x2)],
    lignes2 = [],
    b = E.bazar,
    l = E.liens.get(d.i),
    tete = l ? l.vers : d.i;
  (lignes2.push(rang("Fichier", d.c.split("/").pop())),
    lignes2.push(rang("Genre", FAMILLES[famille(d)] + (NATURE_UN[nature(d)] ? ", " + NATURE_UN[nature(d)].toLowerCase() : ""))),
    d.F &&
      lignes2.push(
        rang(
          d.l ? "Date de la lettre" : d.F.ecrite ? "Date du document" : "Mise à jour",
          el("span", { texte: jourLong2(d.F.t) + ", " + d.F.depuis }),
          el("small", { texte: "Date " + d.F.origine + "." }),
        ),
      ),
    d.F &&
      d.F.copie &&
      lignes2.push(
        rang(
          "Windows affiche",
          el("span", { texte: d.F.copie }),
          el("small", { texte: "Sans doute le jour d’une copie, pas celui du dernier travail." }),
        ),
      ),
    d.v && d.F && d.v !== d.F.t && lignes2.push(rang("Date écrite dedans", jourLong2(d.v))));
  let mots = (d.b || []).reduce((n, x2) => n + (x2[0] === "pg" ? 0 : x2[1].split(/\s+/).length), 0),
    taille = [d.g > 1 && d.g + " pages", mots && pluriel(mots, "mot", "mots"), poids(d.t)].filter(Boolean).join(", ");
  (taille && lignes2.push(rang("Taille", taille)),
    lignes2.push(rang("Emplacement", d.c.split("/").slice(0, -1).join(" › ") || "À la racine du dossier")));
  let freres = b.docs
    .filter((x2) => x2.i === tete || (E.liens.get(x2.i) || {}).vers === tete)
    .sort((x2, y) => (y.F ? y.F.t : 0) - (x2.F ? x2.F.t : 0));
  return (
    freres.length > 1 &&
      lignes2.push(
        rang(
          "Versions",
          el(
            "ol",
            { classe: "versions" },
            freres
              .slice(0, 8)
              .concat(freres.indexOf(d) > 7 ? [d] : [])
              .map((x2) =>
                el(
                  "li",
                  { style: { "--fond": fondDe(x2) }, classe: x2.i === tete ? "bonne" : "" },
                  x2 === d ? el("b", { texte: x2.n }) : bouton("lien", x2.n, () => aller(x2)),
                  el("small", {
                    texte:
                      (x2.F ? x2.F.date : "sans date") +
                      (x2.i === tete ? ", à utiliser" : (E.liens.get(x2.i) || {}).genre === "copie" ? ", copie" : ", dépassée"),
                  }),
                ),
              ),
          ),
          freres.length > 8 && el("small", { texte: "Et " + (freres.length - 8).toLocaleString("fr-FR") + " de plus." }),
        ),
      ),
    lignes2.push(
      d.ocr > 0
        ? rang(
            "Texte",
            el("span", { texte: "Reconnu sur le scan, lecture " + surete(d.ocr) + " (" + d.ocr + " sur 100)" }),
            el("small", { texte: "La page fait foi : vérifier un nom, une date ou un montant avant de s’en servir." }),
          )
        : rang(
            "Texte",
            d.q
              ? el("b", { texte: "Lu en partie : " + pluriel(d.q, "ligne non lue", "lignes non lues") + ", à la fin du tableau" })
              : d.s === "ok"
                ? "Lu en entier" + (d.x ? ", sauf les pages scannées : " + d.x.join(", ") : "")
                : enClair(d),
          ),
    ),
    partie("identite", "Carte d’identité", el("dl", {}, lignes2))
  );
}
function ouvrirLe(d, url, fam, designer) {
  let html = /^html?$/.test(d.e);
  return html && E.fichiers.has(d.c)
    ? bouton("plein", "Ouvrir une copie", () => copieDuFichier(d))
    : url && fam === "lien"
      ? el("a", { classe: "plein", href: url, target: "_blank", rel: "noopener noreferrer", texte: "Ouvrir le lien" })
      : html
        ? null
        : url && (fam === "pdf" || fam === "image" || d.e === "txt")
          ? el("a", { classe: "plein", href: url, target: "_blank", rel: "noopener", texte: "Ouvrir le document" })
          : url
            ? el("a", {
                classe: "plein",
                href: url,
                download: d.c.split("/").pop(),
                surclick: () => annoncer("Une copie est dans les téléchargements. L’original n’a pas bougé."),
                texte: "Ouvrir une copie",
              })
            : E.mode === "exemple"
              ? bouton("plein", "Ouvrir le document", () =>
                  annoncer("Dans l’exemple, seuls les textes sont là. Avec un vrai dossier, le document s’ouvre."),
                )
              : E.mode === "partage"
                ? bouton("plein", E.fichiers.size ? "Document absent du dossier" : "Désigner le dossier pour ouvrir", () =>
                    E.fichiers.size ? annoncer("Ce document a été déplacé ou renommé depuis la dernière mise à jour.") : designer(),
                  )
                : null;
}
var copierPassage = (d, x2) =>
  copier(
    [x2.extrait, x2.suite]
      .filter(Boolean)
      .join(x2.suite && !/[.:?!]$/.test(x2.extrait) ? ". " : " ")
      .replace(/\t+/g, " | ") +
      `

Source : ` +
      titre(d) +
      (d.F ? (d.F.ecrite ? ", daté du " : ", mis à jour le ") + d.F.date : "") +
      " (" +
      d.c.split("/").join(" > ") +
      ")",
    "Passage copié, avec sa source.",
  );
function petitsGestes(d, x2) {
  let g = el("div", { classe: "gestes petits" }),
    ou = emplacement(d);
  (x2 && g.append(bouton("", "Copier le passage", () => copierPassage(d, x2))),
    ou &&
      g.append(
        bouton("", "Copier l’emplacement", () => copier(ou, "Emplacement copié. À coller dans la barre d’adresse de l’explorateur.")),
      ));
  let garde = memoire.lire("gardes", []).includes(d.c),
    b = bouton(
      "",
      garde ? "Gardé sous la main" : "Garder sous la main",
      () => {
        let l = memoire.lire("gardes", []),
          y = l.includes(d.c),
          ok = memoire.ecrire("gardes", y ? l.filter((x3) => x3 !== d.c) : [d.c, ...l]);
        (b.setAttribute("aria-pressed", String(ok && !y)),
          (b.textContent = ok && !y ? "Gardé sous la main" : "Garder sous la main"),
          ok || annoncer("Ce navigateur ne permet pas de le retenir."));
      },
      { "aria-pressed": String(garde) },
    );
  return (
    g.append(
      b,
      bouton("", "Imprimer", () => window.print()),
    ),
    E.mode === "partage" &&
      g.append(
        bouton("", "Signaler", () =>
          copier(
            [
              "Bonjour,",
              "",
              "Dans « " + E.bazar.titre + " », ce document est à vérifier :",
              "- Document : " + titre(d),
              "- Emplacement : " + d.c.split("/").join(" > "),
              ...(d.F ? ["- Mis à jour le " + d.F.date] : []),
              "- Ce qui ne va pas : ",
              "",
              "Merci,",
            ].join(`
`),
            "Message copié" + (E.bazar.referent ? " pour " + E.bazar.referent : "") + ". À coller dans la messagerie.",
          ),
        ),
      ),
    g
  );
}
function fiche(d, aller) {
  let f = d.f,
    sortie = [],
    bloc = (nom, ...x2) => partie("", nom, ...x2),
    paras = (l) => l.map((t) => el("p", { texte: t }));
  if ((f.bref.length && sortie.push(bloc("En bref", paras(f.bref))), f.etapes.length)) {
    let ou = el("p", { classe: "note", "aria-live": "polite", texte: "Un clic marque l’étape comme faite. Rien n’est enregistré." });
    sortie.push(
      bloc(
        "Marche à suivre",
        el(
          "ol",
          { classe: "etapes" },
          f.etapes.map((t) =>
            el(
              "li",
              {},
              el("button", {
                type: "button",
                "aria-pressed": "false",
                texte: t,
                surclick: (e) => {
                  let b = e.currentTarget;
                  b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
                  let l = [...b.closest("ol").querySelectorAll("button")],
                    n = l.filter((x2) => x2.getAttribute("aria-pressed") === "true").length;
                  ou.textContent =
                    n === l.length
                      ? "Tout est fait."
                      : n
                        ? n + " sur " + l.length + "."
                        : "Un clic marque l’étape comme faite. Rien n’est enregistré.";
                },
              }),
            ),
          ),
        ),
        ou,
      ),
    );
  }
  return (
    f.docs.length &&
      sortie.push(
        bloc(
          "Documents associés",
          el(
            "ul",
            {},
            f.docs.map((t) => {
              let x2 = relier2(t, E.bazar.docs, d.c.split("/").slice(0, -1).join("/"));
              return el("li", {}, x2 ? bouton("lien", x2.n, () => aller(x2)) : el("span", { texte: t + " (introuvable dans le dossier)" }));
            }),
          ),
        ),
      ),
    f.gestes.length &&
      sortie.push(
        bloc(
          f.logiciel ? "À faire dans " + f.logiciel : "À faire dans le logiciel",
          el(
            "ul",
            {},
            f.gestes.map((t) => el("li", { texte: t })),
          ),
        ),
      ),
    f.savoir.length && sortie.push(bloc("À savoir", paras(f.savoir))),
    f.valide && sortie.push(el("p", { classe: "note", texte: "Fiche validée : " + f.valide })),
    sortie
  );
}
