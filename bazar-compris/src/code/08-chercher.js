/* Chercher : comprendre la demande, noter chaque document, choisir la phrase qui répond. */
var POIDS = { titre: 5, cles: 5, intertitre: 2, dossier: 2.2, genre: 1.5, annee: 2.5 },
  ENTIER = 1,
  DEBUT = 0.45,
  EQUIVALENT = 0.55,
  SATURE = 1.4,
  LONGUEUR = 0.5,
  GENRES = {
    fiche: "fiche action procedure",
    lire: "document",
    courrier: "courrier lettre",
    formulaire: "formulaire imprime trame modele",
    mail: "mail courriel message",
    lien: "lien",
  },
  FORMATS = {
    pdf: "pdf",
    word: "word",
    excel: "excel tableau tableur classeur",
    diapo: "presentation diaporama powerpoint",
    image: "image photo",
  },
  DEMANDE_PIECE = [
    ["facture", /^factures?$/],
    ["devis", /^devis$/],
    ["deliberation", /^(deliberations?|delibs?)$/],
    ["bon", /^(bons? de commandes?|bc)$/],
    ["convention", /^conventions?$/],
    ["contrat", /^contrats?$/],
    ["avenant", /^avenants?$/],
    ["arrete", /^arretes?$/],
    ["decision", /^decisions?$/],
    ["courrier", /^(courriers?|lettres?)$/],
    ["seance", /^(comptes? rendus?|cr|proces verb(al|aux)|pv)$/],
  ],
  DEMANDE_METHODE = /\b(comment|procedure|procedures|marche a suivre|mode d emploi|modele|modeles|trame|formulaire|regles?)\b/,
  pieceDemandee = (t) => (DEMANDE_PIECE.find((x2) => x2[1].test(t)) || [""])[0],
  DEMANDE_SOMME = /^(prix|tarif|montant|cout|coute|couter)$/,
  SOMME = /\d\s?(?:€|euros?\b|eur\b)/i,
  TRACE =
    / (comptes? rendus?|cr|pv|proces verb\w*|(notes?|points?) d(e|u) (reunion|service|equipe)|releves? de decisions?|ordres? du jour|reunions?|bilans? (annuels?|d activites?)|rapports? d activites?|emargements?) /,
  DEMANDE_TRACE =
    / (comptes? rendus?|cr|pv|proces verb\w*|notes? de reunion|releves? de decisions?|ordres? du jour|bilans? (annuels?|d activites?)|rapports? d activites?|emargements?) /,
  jourIso = (j) => new Date(j * 864e5 + 432e5).toISOString().slice(0, 10);
function preparer(doc) {
  let debuts = [],
    texte3 = "";
  for (let [genre, t] of doc.b || [])
    (debuts.push(texte3.length),
      genre !== "pg" && (texte3 += t),
      (texte3 += `
`));
  let intertitres = (doc.b || []).filter((b) => b[0] === "h" || b[0] === "t").map((b) => b[1]).join(`
`),
    dossiers = doc.c.split("/").slice(0, -1),
    F = doc.F,
    piece2 = pieceDe(doc),
    annees = new Set(
      (doc.c.match(new RegExp("(?<!\\d)(?:19|20)\\d\\d(?!\\d)", "g")) || [])
        .concat(F ? String(new Date(F.t).getFullYear()) : [])
        .concat([...piece2.jours].map((j) => String(new Date(j * 864e5).getUTCFullYear()))),
    ),
    rep = new Map();
  for (let [, , cles] of reperes(doc.n + " " + (doc.o || ""))) cles.forEach((c) => rep.set(c, [-1]));
  doc.A && rep.set("a:" + cleActe(doc.A.n), [-1]);
  let R = reperes(texte3);
  for (let [d, , cles] of R)
    for (let c of cles) {
      let l = rep.get(c);
      l ? l.length < 20 && l.push(d) : rep.set(c, [d]);
    }
  let enPlat = " " + plier(texte3);
  return {
    doc,
    debuts,
    texte: texte3,
    plie: enPlat,
    sature: R.length >= 3e3,
    valeurs: Object.keys(VALEURS).filter((k) => valeurs(enPlat, k, 1).length),
    titre:
      " " +
      plier(
        doc.n +
          " " +
          (doc.o || "") +
          (/\p{Ll}\p{Lu}|\p{L}{3}\d{1,2}(?!\d)/u.test(doc.n)
            ? " " + doc.n.replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2").replace(/(\p{L}{3,})(\d{1,2})(?!\d)/gu, "$1 $2")
            : ""),
      ) +
      " ",
    dossier:
      " " +
      plier(
        dossiers.map((x2) => decouperDossier(x2).nom).join(" ") +
          (doc.A ? " " + [doc.A.p, doc.A.c, doc.A.r].filter(Boolean).join(" ") : ""),
      ) +
      " ",
    annees,
    reperes: rep,
    jours: new Set([...piece2.jours].flatMap((j) => ["j:" + jourIso(j), "m:" + jourIso(j).slice(0, 7)])),
    piece: piece2.genre,
    somme: SOMME.test(texte3),
    placard: auPlacard(doc.c),
    trace: !doc.f && TRACE.test(" " + plierMot(doc.n + " " + dossiers.map((x2) => decouperDossier(x2).nom).join(" ")) + " "),
    cles: " " + plier(doc.f ? doc.f.cles.join(" , ") + " " + doc.f.titre : "") + " ",
    intertitres: " " + plier(intertitres) + " ",
    genre: " " + (GENRES[nature(doc)] || "") + " " + (FORMATS[famille(doc)] || "") + " ",
  };
}
var variantes2 = (terme) => (terme.includes("oe") ? [terme, terme.replace(/oe/g, "œ")] : [terme]),
  EXPRESSIONS = new Map();
function motif(terme) {
  let re = EXPRESSIONS.get(terme);
  return (
    re ||
      (EXPRESSIONS.size > 3e3 && EXPRESSIONS.clear(),
      (re = new RegExp(" " + terme.split(" ").join("[esx]{0,2} +"), "g")),
      EXPRESSIONS.set(terme, re)),
    (re.lastIndex = 0),
    re
  );
}
var NOMBRE = "(?:\\d{1,3}|une?|deux|trois|quatre|cinq|six|sept|huit|dix|douze|quinze|vingt|trente|quarante cinq|soixante)",
  UNITE = "(?:heures?|jours?|semaines?|mois|ans?|annees?)",
  VALEURS = {
    "#delai": new RegExp(
      " (?:(?:au (?:moins|plus)|au plus tard|dans (?:les|un|le)|delais? (?:de|d|maximum|minimum|est de|est fixe a)|delai|sous|maximum|minimum)(?: (?:delai|de|d|un|maximum|minimum|les|suivant))* " +
        NOMBRE +
        " " +
        UNITE +
        "|" +
        NOMBRE +
        " " +
        UNITE +
        "(?: (?:ouvres?|ouvrables?|calendaires?|francs?|maximum|minimum|au plus|au moins))? (?:avant|apres|suivant|a compter|a partir))(?= |$)",
      "g",
    ),
    "#tel": / (?:0|33 ?)[1-9](?: ?\d\d){4}(?= |$)/g,
  };
function valeurs(botte, cle, max2) {
  let re = new RegExp(VALEURS[cle].source, "g"),
    l = [],
    m;
  for (; l.length < max2 && (m = re.exec(botte));) l.push([m.index, m[0].length - 1]);
  return l;
}
var quelleValeur = (t) => (t === "delai" ? "#delai" : t === "telephone" || t === "tel" ? "#tel" : "");
function positions(botte, terme, max2) {
  if (terme[0] === "#") return VALEURS[terme] ? valeurs(botte, terme, max2) : [];
  let trouve = [];
  for (let v of variantes2(terme)) {
    if (v.includes(" ")) {
      if (!botte.includes(" " + v.slice(0, v.indexOf(" ")))) continue;
      let re = motif(v),
        m;
      for (; trouve.length < max2 && (m = re.exec(botte));) (trouve.push([m.index, m[0].length - 1]), (re.lastIndex = m.index + 1));
      continue;
    }
    let i2 = botte.indexOf(" " + v);
    for (; i2 !== -1 && trouve.length < max2;)
      ((v === "delai" && botte.slice(i2 - 5, i2) === " sans") || trouve.push([i2, v.length]), (i2 = botte.indexOf(" " + v, i2 + 1)));
  }
  return trouve;
}
var contientMot = (p, m) =>
    [p.plie, p.titre, p.dossier].some(
      (b) =>
        b.includes(" " + m + " ") ||
        b.includes(
          " " +
            m +
            `
`,
        ),
    ),
  contient = (botte, terme) => variantes2(terme).some((v) => botte.includes(" " + v));
function entier(botte, i2, longueur) {
  let k = i2 + 1 + longueur,
    n = 0;
  for (; n < 3 && k < botte.length && "esx".includes(botte[k]);) (k++, n++);
  return k >= botte.length || botte[k] === " ";
}
function force(botte, terme, idee) {
  let f = 0;
  for (let [i2, n] of positions(botte, terme, 12)) {
    if (entier(botte, i2, n)) return ENTIER;
    idee.strict || (f = DEBUT);
  }
  return f;
}
var souche = (m) => {
    let r = racine(m);
    return (r.length > 6 && /ee$/.test(r)) || (r.length > 6 && /au$/.test(r) && /aux$/.test(m)) ? r.slice(0, -1) : r;
  },
  racineExpression = (e) => e.split(" ").map(souche).join(" ");
function preparerEquivalences(groupes) {
  let termes = [];
  return (
    groupes.forEach((g, n) =>
      g.forEach((t) => {
        let p = plierMot(t);
        p && termes.push({ groupe: n, terme: racineExpression(p), mots: p.split(" ").length, affiche: t });
      }),
    ),
    termes.sort((a, b) => b.mots - a.mots || b.terme.length - a.terme.length),
    { termes, groupes }
  );
}
function lireDemande(demande) {
  let { reste, de, a } = periode(demande),
    { reste: mots, recent } = demandeRecent(reste);
  return { mots, de, a, recent };
}
function comprendre(demande, equiv, connu = () => !0) {
  let idees2 = [],
    exclus = [],
    brut = demande.replace(/"([^"]{2,80})"|«\s*([^»]{2,80}?)\s*»|“([^”]{2,80})”/g, (m, a, b, c) => {
      let t = plierMot(a || b || c);
      return (t && idees2.push({ exact: t, autres: [], affiche: "« " + (a || b || c).trim() + " »", strict: !0 }), " ");
    });
  brut = brut.replace(
    new RegExp("(^|\\s)(?:-(?=\\p{L})|sauf\\s+(?:les?\\s+|la\\s+|l['’]|des?\\s+|du\\s+)?)([\\p{L}\\d]{2,})", "giu"),
    (m, a, x2) => {
      let t = plierMot(x2);
      return (t && brut.trim() !== m.trim() && exclus.push(souche(t)), a);
    },
  );
  let net2 = demandeEnReperes(numeroDemande(brut, idees2, connu)),
    k = 0,
    sans = "";
  for (let [d, f, cles] of reperes(net2)) {
    let jours = cles.filter((c) => c[0] === "j"),
      voulues = (jours.length ? jours : cles).filter(connu);
    if (!voulues.length) continue;
    let dit = net2.slice(d, f).trim();
    (idees2.push({ exact: plierMot(dit), autres: [], affiche: dit, cles: voulues }), (sans += net2.slice(k, d) + " "), (k = f));
  }
  brut = k ? sans + net2.slice(k) : brut;
  let reste = " " + racineExpression(plierMot(brut)) + " ";
  for (let t of equiv.termes) {
    if (
      t.terme.length < 2 ||
      !reste.includes(" " + t.terme + " ") ||
      ((reste = reste.replace(" " + t.terme + " ", "  ")), idees2.some((i2) => i2.groupe === t.groupe))
    )
      continue;
    let autres2 = equiv.termes.filter((x2) => x2.groupe === t.groupe && x2.terme !== t.terme).map((x2) => x2.terme);
    idees2.push({
      groupe: t.groupe,
      exact: t.terme,
      autres: [...new Set(autres2)],
      affiche: t.affiche,
      sigle: !!equiv.groupes[t.groupe].sigle,
      metier: !!equiv.groupes[t.groupe].metier,
    });
  }
  let mots = reste.trim().split(/ +/).filter(Boolean),
    utiles2 = mots.filter((m) => !VIDES.has(m) && (m.length > 1 || /\d/.test(m)));
  !utiles2.length && !idees2.length && (utiles2 = mots);
  let tapes = new Map(
    brut
      .split(/[^\p{L}\d]+/u)
      .filter(Boolean)
      .map((m) => [souche(plierMot(m)), m.toLowerCase()]),
  );
  for (let m of utiles2)
    idees2.some((i2) => i2.exact === m) ||
      idees2.push({ exact: m, autres: [], affiche: tapes.get(m) || m, annee: /^(19|20)\d\d$/.test(m) });
  for (let i2 of idees2) {
    if (i2.strict || i2.cles) continue;
    let p = pieceDemandee(plierMot(i2.affiche));
    p && (i2.piece = p);
    let val = [i2.exact, ...i2.autres].map(quelleValeur).find(Boolean);
    val && ((i2.valeur = val), (i2.autres = [...i2.autres, val]));
    [i2.exact, ...i2.autres].some((t) => DEMANDE_SOMME.test(t)) && (idees2.somme = i2);
  }
  return (
    /\bcombien\b/i.test(demande) && (idees2.somme = idees2.somme || !0),
    idees2.somme && idees2.somme !== !0 && idees2.length > 1 && (idees2.somme.facultatif = !0),
    (idees2.exclus = exclus),
    idees2
  );
}
function recoller(q, existe) {
  return q.replace(new RegExp('(?<!["«“\\p{L}])(\\p{L}{3,})[ -](?=(\\p{L}{3,}))', "gu"), (m, a, b) => {
    let x2 = plierMot(a),
      y = plierMot(b);
    return (!existe(x2) || !existe(y)) && (existe(x2 + y) || existe(racine(x2 + y)) || existe(x2 + racine(y))) ? a : m;
  });
}
function noter(p, idee, moyenne, present) {
  let champs = 0,
    corps = 0,
    titre2 = 0,
    pos = [];
  if (idee.cles) {
    let l = idee.cles.flatMap((c3) => p.reperes.get(c3) || []);
    (l.includes(-1) && (champs = POIDS.titre), idee.cles.some((c3) => p.jours.has(c3)) && ((champs = POIDS.titre), corps++));
    for (let i2 of new Set(l)) i2 >= 0 && pos.length < 20 && (pos.push([i2, idee.exact.length]), corps++);
    p.sature &&
      !pos.length &&
      positions(p.plie, idee.exact, 20).forEach((x2) => {
        entier(p.plie, x2[0], x2[1]) && (pos.push(x2), corps++);
      });
    pos.some((x2) => x2[0] < 160) && (champs = Math.max(champs, 3));
    let c2 = corps * 1.5;
    return { champs: champs / (champs + SATURE), corps: c2 / (c2 + SATURE), s: champs + corps, titre: l.includes(-1) ? 1 : 0, pos };
  }
  let vaut = idee.valeur && (p.valeurs || []).includes(idee.valeur);
  ([idee.exact, ...idee.autres].forEach((terme, rang) => {
    if ((present && !present(terme)) || (vaut && terme !== idee.valeur)) return;
    let k = terme === idee.valeur ? 1 : rang ? (idee.sigle ? 0.95 : EQUIVALENT) : 1,
      court = terme.length < 4 || (!!idee.plein && !rang),
      dans = (botte) => {
        let f = force(botte, terme, idee);
        return court && f < ENTIER && !idee.dernier ? 0 : f * k;
      },
      t = dans(p.titre),
      c2 = dans(p.cles),
      n =
        POIDS.titre * t +
        POIDS.cles * c2 +
        POIDS.intertitre * dans(p.intertitres) +
        POIDS.dossier * dans(p.dossier) +
        (force(p.genre, terme, { strict: !0 }) ? POIDS.genre * k : 0);
    if (((champs = Math.max(champs, n)), (titre2 = Math.max(titre2, t, c2)), pos.length < 60))
      for (let [i2, long] of positions(p.plie, terme, p.plie.length > 2e5 ? 6e3 : 60)) {
        let e = entier(p.plie, i2, long);
        (!e && (idee.strict || (court && !idee.dernier))) || ((corps += (e ? ENTIER : DEBUT) * k), pos.push([i2, long]));
      }
  }),
    idee.annee && p.annees.has(idee.exact) && (champs = Math.max(champs, POIDS.annee)),
    idee.piece && p.piece === idee.piece && ((champs = Math.max(champs, POIDS.titre)), (titre2 = 1)));
  let c = corps / (1 - LONGUEUR + (LONGUEUR * p.plie.length) / moyenne);
  return { champs: champs / (champs + SATURE), corps: c / (c + SATURE), s: champs + corps, titre: titre2, pos };
}
function fenetre(listes) {
  let tout = listes.flatMap((l, n) => l.map(([i2, g]) => [i2, i2 + g, n])).sort((a, b) => a[0] - b[0]),
    vus = new Array(listes.length).fill(0),
    reste = listes.length,
    d = 0,
    mieux = 1 / 0;
  for (let f = 0; f < tout.length; f++)
    for (vus[tout[f][2]]++ || reste--; !reste;) ((mieux = Math.min(mieux, tout[f][1] - tout[d][0])), --vus[tout[d][2]] || reste++, d++);
  return mieux;
}
function phraseQuiRepond(p, idees2, vaut) {
  let autres2 = idees2.filter((i2) => i2 !== vaut && !i2.facultatif),
    plein = autres2.reduce((s, i2) => s + i2.poids, 0),
    mieux = 0;
  if (!plein) return 0;
  for (let [i2] of valeurs(p.plie, vaut.valeur, 400)) {
    let a = 0,
      z = p.debuts.length - 1;
    for (; a < z;) {
      let m = (a + z + 1) >> 1;
      p.debuts[m] <= i2 ? (a = m) : (z = m - 1);
    }
    let bloc = " " + p.plie.slice(p.debuts[a] + 1, a + 1 < p.debuts.length ? p.debuts[a + 1] : p.plie.length) + " ";
    if (bloc.length > 3e3) continue;
    let n = autres2.reduce((s, x2) => s + x2.poids * Math.max(...[x2.exact, ...x2.autres].map((t) => force(bloc, t, x2))), 0) / plein;
    if (n > mieux && (mieux = n) > 0.98) break;
  }
  return mieux;
}
function chercher(prepares, demande, equiv, index = null) {
  let voulu = lireDemande(demande),
    connu = index ? (c) => index.a("#" + c) : (c) => prepares.some((p) => p.reperes.has(c)),
    existe = index ? (m) => index.a(m) : prepares.length > 2e3 ? () => !1 : (m) => prepares.some((p) => contientMot(p, m)),
    idees2 = comprendre(recoller(voulu.mots, existe), motsConnusIci(equiv, voulu.mots, prepares, index), connu);
  for (let i2 of idees2)
    if (!i2.strict && !i2.cles && !i2.annee && !i2.piece && !i2.exact.includes(" ")) {
      let l = memeFamille(i2.exact, existe).filter((x2) => !i2.autres.includes(x2));
      l.length && (i2.autres = [...i2.autres, ...l]);
    }
  let lettres = lettresVoulues(voulu.mots),
    colles = abreviations(voulu.mots, index, prepares);
  for (let [a, b, m] of colles)
    for (let i2 of idees2)
      !i2.strict &&
        (i2.exact === a || i2.exact === b || i2.exact === souche(a) || i2.exact === souche(b)) &&
        !i2.autres.includes(m) &&
        (i2.autres = [...i2.autres, m]);
  if (!idees2.length) return { idees: idees2, resultats: [], proches: [], epars: [], partiel: !1, coupure: 0, voulu };
  for (let i2 of idees2) !i2.strict && !i2.cles && !i2.annee && /^[a-z]{2,4}$/.test(i2.exact) && existe(i2.exact) && (i2.plein = !0);
  let der = idees2[idees2.length - 1];
  !der.cles &&
    !der.plein &&
    !/\s$/.test(demande) &&
    plierMot(demande).endsWith(der.exact) &&
    !/^\d{1,2}$/.test(der.exact) &&
    (der.dernier = !0);
  let N = prepares.length,
    moyenne = Math.max(200, prepares.reduce((s, p) => s + Math.min(p.plie.length, 1e6), 0) / Math.max(1, N)),
    lignes2 = [],
    vus = idees2.map(() => 0),
    ou = index && new Map(idees2.flatMap((i2) => (i2.cles ? [] : [i2.exact, ...i2.autres])).map((t) => [t, index.documents(t)])),
    parRepere = index
      ? idees2
          .filter((i2) => i2.cles)
          .flatMap((i2) => [index.reperes(i2.cles), [...index.documents(i2.exact)].filter((n) => prepares[n] && prepares[n].sature)])
      : [],
    pieces = new Set(DEMANDE_METHODE.test(plierMot(demande)) ? [] : idees2.map((i2) => i2.piece).filter(Boolean)),
    candidats = ou
      ? [...new Set([...ou.values(), ...parRepere].flatMap((s) => [...s]))].sort((a, b) => a - b).filter((i2) => i2 < N)
      : prepares.map((_, i2) => i2);
  for (let n of candidats) {
    let p = prepares[n];
    if (
      (voulu.a && ![...p.annees].some((a) => +a >= voulu.de && +a <= voulu.a)) ||
      (idees2.exclus.length &&
        idees2.exclus.some(
          (x2) =>
            force(p.titre + p.dossier + p.cles, x2, { strict: !0 }) ||
            positions(p.plie, x2, 200).some(([i2, long]) => entier(p.plie, i2, long)),
        ))
    )
      continue;
    let notes = idees2.map((i2) => noter(p, i2, moyenne, ou && ((t) => ou.get(t).has(n))));
    !notes.some((n2) => n2.s) ||
      idees2.some((i2, k) => i2.strict && !notes[k].s) ||
      (notes.forEach((n2, k) => {
        n2.s && vus[k]++;
      }),
      lignes2.push({ p, notes }));
  }
  idees2.forEach((i2, k) => {
    i2.poids = Math.log(1 + (N - vus[k] + 0.5) / (vus[k] + 0.5)) + 0.15;
    /* une expression du métier remplace plusieurs mots : elle pèse comme eux */
    i2.metier && (i2.poids *= 1 + 0.6 * (i2.exact.split(" ").filter((m) => !VIDES.has(m)).length - 1));
  });
  let plein = idees2.reduce((s, i2) => s + i2.poids, 0),
    expression = plierMot(demande.replace(/["«»“”]/g, " ")),
    veutTrace = DEMANDE_TRACE.test(" " + expression + " "),
    plusieurs = idees2.length > 1,
    tous = [];
  for (let { p, notes } of lignes2) {
    let l = notes.filter((n) => n.pos.length).map((n) => n.pos),
      pres = !plusieurs || l.length < 2 ? (plusieurs ? 0.35 : 1) : l.length / idees2.length / (1 + Math.max(0, fenetre(l) - 40) / 160),
      total = 0,
      couvert = 0,
      enTitre = 0;
    notes.forEach((n, k) => {
      let w = idees2[k].poids;
      ((total += w * (n.champs + (1 - n.champs) * n.corps * (0.3 + 0.7 * pres))),
        (n.s || idees2[k].facultatif) && (couvert += w),
        (enTitre += w * n.titre));
    });
    let manque = idees2.filter((i2, k) => !notes[k].s && !i2.facultatif).map((i2) => i2.affiche);
    ((couvert = (couvert / plein + (idees2.length - manque.length) / idees2.length) / 2),
      plusieurs &&
        ((enTitre /= plein),
        (total += plein * (0.35 * enTitre + 0.65 * enTitre * enTitre) + plein * 0.35 * pres),
        expression.includes(" ") &&
          (contient(p.titre, expression) ? (total += plein * 0.5) : contient(p.plie, expression) && (total += plein * 0.3)),
        (total *= couvert ** 3.2)),
      pieces.size && (total *= pieces.has(p.piece) ? 2.4 : p.piece ? 0.7 : 1),
      idees2.somme && (total *= p.somme ? (/^(facture|devis|deliberation|bon|contrat|convention)$/.test(p.piece) ? 2.2 : 1) : 0.6),
      p.doc.f && (total *= 1.35),
      p.placard && (total *= 0.7),
      p.trace && !veutTrace && (total *= 0.6),
      lettres.length &&
        (p.lettres || (p.lettres = lettresDe(p.doc.n)),
        p.lettres.length && (total *= lettres.every((x2) => p.lettres.includes(x2)) ? 1.4 : 0.5)),
      p.doc.F && (total *= 1 - 0.1 * Math.min(1, Math.max(0, Date.now() - p.doc.F.t) / 32e10)),
      tous.push({ p, total, trouvees: idees2.length - manque.length, manque, couvert, pres, enTitre }));
  }
  let vaut = plusieurs && idees2.find((i2) => i2.valeur);
  if (
    (vaut &&
      (tous.sort((a, b) => b.total - a.total),
      tous.slice(0, 30).forEach((r) => {
        r.total *= 1 + 1.5 * phraseQuiRepond(r.p, idees2, vaut) ** 2;
      })),
    tous.sort((a, b) => b.total - a.total || (a.p.doc.n < b.p.doc.n ? -1 : 1)),
    voulu.recent)
  ) {
    let vrais = tous.filter(
      (r) =>
        !r.manque.length &&
        !r.p.trace &&
        (r.total >= 0.55 * tous[0].total || r.pres > 0.5) &&
        (!pieces.size || pieces.has(r.p.piece) || !pieces.has(tous[0].p.piece)),
    );
    vrais.sort((a, b) => (b.p.doc.F ? b.p.doc.F.t : 0) - (a.p.doc.F ? a.p.doc.F.t : 0));
    let haut2 = tous.length ? tous[0].total : 0;
    (vrais.forEach((r, k) => (r.total = haut2 * (2 - k / vrais.length))), tous.sort((a, b) => b.total - a.total));
  }
  let complet = tous.some((r) => !r.manque.length),
    partiel = tous.length > 0 && !complet,
    haut = tous.length ? tous[0].total : 0,
    dedans = (r) => !r.manque.length || (r.couvert >= 0.5 && r.total >= 0.7 * haut),
    resultats = partiel ? (tous.some((r) => r.couvert >= 0.5) ? tous.filter((r) => r.couvert >= 0.5) : tous) : tous.filter(dedans),
    proches = partiel || resultats.length > 7 ? [] : tous.filter((r) => !dedans(r) && r.couvert >= 0.5).slice(0, 8),
    coupure = resultats.findIndex((r, i2) => i2 > 1 && r.total < 0.3 * resultats[0].total);
  return (
    coupure < 0 && (coupure = resultats.length),
    {
      idees: idees2,
      partiel,
      resultats,
      coupure,
      proches,
      epars: partiel ? tous : [],
      voulu,
      colles: [...new Set(colles.map((x2) => x2[2]))],
    }
  );
}
function pourquoi(p, idees2) {
  let raisons = [],
    listes = [];
  for (let idee of idees2) {
    let termes = [idee.exact, ...idee.autres],
      la = (botte) =>
        termes.some((t) => {
          let f = force(botte, t, idee);
          return f === ENTIER || (f && (t.length > 3 || idee.dernier));
        }),
      ou = [];
    (la(p.titre) && ou.push("dans le nom du document"),
      la(p.cles) && ou.push("dans les mots-clés de la fiche"),
      la(p.intertitres) && ou.push("dans un titre"),
      la(p.dossier) && ou.push("dans le nom du dossier"),
      idee.annee && p.annees.has(idee.exact) && ou.push("dans la date"),
      idee.piece && p.piece === idee.piece && ou.push("c’en est un exemplaire"));
    let z = zones(p.texte, [idee]);
    z.length &&
      (ou.push(z.length > 1 ? z.length + " fois dans le texte" : "une fois dans le texte"), listes.push(z.map(([d, f]) => [d, f - d])));
    let vu = z.length ? p.texte.slice(z[0][0], z[0][1]) : "",
      autre = vu && !positions(" " + plier(vu), idee.exact, 1).length;
    if (!ou.length) {
      raisons.push(["manque", "« " + net(idee.affiche) + " » n’y est pas"]);
      continue;
    }
    raisons.push([
      "mot",
      "« " +
        net(idee.affiche) +
        " » : " +
        (ou.length > 1 ? ou.slice(0, -1).join(", ") + " et " + ou[ou.length - 1] : ou[0]) +
        (autre ? ", sous la forme « " + vu.toLowerCase() + " »" : ""),
    ]);
  }
  if (listes.length > 1) {
    let f = fenetre(listes);
    raisons.push([
      "pres",
      f < 90 ? "Ces mots se touchent presque" : f < 260 ? "Ces mots sont dans le même passage" : "Ces mots sont éloignés l’un de l’autre",
    ]);
  }
  return (
    p.placard && raisons.push(["recul", "Rangé dans un dossier d’archives : il recule"]),
    p.trace && raisons.push(["recul", "C’est un compte rendu : il passe après les documents de référence"]),
    raisons
  );
}
var net = (t) => t.replace(/^«\s*|\s*»$/g, "");
function zones(texte3, idees2) {
  let plie = " " + plier(texte3),
    z = [];
  for (let idee of idees2) {
    if (idee.cles) {
      for (let [d, f, cles] of reperes(texte3)) cles.some((c) => idee.cles.includes(c)) && z.push([d, f]);
      continue;
    }
    for (let terme of [idee.exact, ...idee.autres])
      for (let [debut, long] of positions(plie, terme, 200)) {
        if ((idee.strict || (terme.length < 4 && !idee.dernier) || (idee.plein && terme === idee.exact)) && !entier(plie, debut, long))
          continue;
        let fin2 = debut + long;
        for (; fin2 < texte3.length && plie[fin2 + 1] !== " ";) fin2++;
        z.push([debut, fin2]);
      }
  }
  z.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  let net2 = [];
  for (let [d, f] of z) {
    let der = net2[net2.length - 1];
    der && d <= der[1] ? (der[1] = Math.max(der[1], f)) : net2.push([d, f]);
  }
  return net2;
}
function blocsTouches(p, idees2) {
  if (!p.debuts || p.debuts.length < 3e3) return null;
  let s = new Set();
  for (let idee of idees2)
    for (let terme of [idee.exact, ...idee.autres])
      for (let [i2] of positions(p.plie, terme, 2e5)) {
        let a = 0,
          z = p.debuts.length - 1;
        for (; a < z;) {
          let m = (a + z + 1) >> 1;
          p.debuts[m] <= i2 ? (a = m) : (z = m - 1);
        }
        s.add(a);
      }
  return s;
}
function passages(p, idees2, combien3 = 1) {
  let blocs = p.doc.b || [],
    notes = [],
    nom = plierMot(p.doc.n),
    touches = blocsTouches(p, idees2);
  return (
    blocs.forEach(([genre, t], i2) => {
      if (touches && !touches.has(i2)) return;
      if (genre === "pg" || !t || (t.length < 160 && plierMot(t) === nom)) return;
      let plie = " " + plier(t) + " ",
        n = 0,
        k = 0;
      for (let idee of idees2) {
        let f = idee.cles
          ? +reperes(t).some((x2) => x2[2].some((c) => idee.cles.includes(c)))
          : Math.max(force(plie, idee.exact, idee), ...idee.autres.map((a) => force(plie, a, idee) * (a === idee.valeur ? 1.5 : 0.6)));
        f && ((n += f * (idee.poids || 1)), k++);
      }
      n && notes.push({ i: i2, n: n * k - (genre === "t" ? 0.8 : genre === "h" ? 0.35 : 0) - (estSommaire(t) ? 50 : 0) - i2 * 1e-5 });
    }),
    notes.sort((a, b) => b.n - a.n),
    notes
      .slice(0, combien3)
      .map(({ i: i2 }) => ({
        bloc: i2,
        page: pageDuBloc(blocs, i2),
        extrait: couper(blocs[i2][1], idees2),
        suite: sous(blocs, i2, idees2),
      }))
  );
}
function sous(blocs, i2, idees2) {
  if (blocs[i2][0] !== "h" && blocs[i2][0] !== "t") return "";
  for (let k = i2 + 1; k < Math.min(blocs.length, i2 + 4); k++) {
    if (blocs[k][0] === "h" || blocs[k][0] === "t") return "";
    if (blocs[k][0] !== "pg") return couper(blocs[k][1], idees2);
  }
  return "";
}
function pageDuBloc(blocs, i2) {
  for (let k = i2; k >= 0; k--) if (blocs[k][0] === "pg") return Number(blocs[k][1]);
  return 0;
}
function couper(texte3, idees2, large = 230) {
  let t = texte3.replace(/\s+/g, " ");
  if (t.length <= large) return t;
  let z = zones(t, idees2),
    centre = z.length ? z[0][0] : 0,
    mieux = 0;
  z.forEach(([d2], i2) => {
    let n = 0;
    for (; z[i2 + n] && z[i2 + n][1] - d2 < large - 60;) n++;
    n > mieux && ((mieux = n), (centre = d2));
  });
  let d = Math.max(0, centre - 60),
    f = Math.min(t.length, d + large);
  if (d > 0) {
    let e = t.indexOf(" ", d);
    e !== -1 && e < centre && (d = e + 1);
  }
  if (f < t.length) {
    let e = t.lastIndexOf(" ", f);
    e > d && (f = e);
  }
  return (d > 0 ? "… " : "") + t.slice(d, f) + (f < t.length ? " …" : "");
}
function corriger(prepares, demande, equiv, index = indexer(prepares)) {
  let inconnus = plierMot(demande)
    .split(" ")
    .filter((m) => m.length > 3 && !VIDES.has(m) && !index.contient(racine(m)));
  if (!inconnus.length) return "";
  let lexique = new Map();
  for (let [m, l] of index.mots)
    m.length > 3 && m[0] !== "#" && !VIDES.has(m) && inconnus.some((x2) => Math.abs(x2.length - m.length) <= 2) && lexique.set(m, l.length);
  equiv.termes.forEach((t) => t.terme.split(" ").forEach((m) => m.length > 3 && lexique.set(m, (lexique.get(m) || 0) + 3)));
  let sortie = plierMot(demande),
    change = !1;
  for (let m of inconnus) {
    let max2 = m.length >= 8 ? 2 : 1,
      mieux = null;
    for (let [mot, n] of lexique) {
      if (m.length < 6 && mot[0] !== m[0]) continue;
      let d = distance(m, mot, max2);
      d <= max2 && (!mieux || d < mieux.d || (d === mieux.d && n > mieux.n)) && (mieux = { mot, d, n });
    }
    mieux && ((sortie = sortie.replace(m, mieux.mot)), (change = !0));
  }
  return change ? sortie : "";
}
function accentuer(prepares, phrase) {
  return phrase
    .split(" ")
    .map((mot) => {
      for (let p of prepares) {
        let i2 = p.plie.indexOf(" " + mot + " ");
        if (i2 !== -1) return p.texte.slice(i2, i2 + mot.length).toLowerCase();
      }
      return mot;
    })
    .join(" ");
}
function titrePropose(dossier) {
  let t = dossier
    .replace(/\s/.test(dossier) ? /_+/g : /[_-]+/g, " ")
    .replace(/^\s*\d{1,3}\s*[.)]?\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!t) return "Le bazar";
  let n = t === t.toUpperCase() ? t.toLowerCase() : t;
  return n.charAt(0).toUpperCase() + n.slice(1);
}
function nomDeFichier(titre2) {
  return (
    "INTERNE - Bazar compris - " +
    (titre2
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/œ/g, "oe")
      .replace(/[^A-Za-z0-9 ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 80)
      .trim() || "Le bazar") +
    ".html"
  );
}
var LARGES =
    /^(bureau|desktop|documents?|mes documents|my documents|telechargements?|downloads?|images?|pictures|users?|utilisateurs?|windows|program files.*|programdata|appdata|onedrive.*|public|communs?|partages?|temp|tmp|[a-z])$/,
  dossierTropLarge = (nomPlie) => !nomPlie || LARGES.test(nomPlie);
var EQUIVALENCES_DEPART = [
  "accusé de réception = accusé réception = AR",
  "agent = personnel = salarié = collaborateur",
  "arrêt de travail = arrêt maladie = congé maladie",
  "bon de commande = BC",
  "caution = dépôt de garantie",
  "clé = clef",
  "compte rendu = CR",
  "convention = contrat = accord",
  "courrier = lettre",
  "délai = échéance = date limite",
  "délibération = délib",
  "devis = offre de prix = proposition commerciale",
  "assemblée générale = AG",
  "mode opératoire = mode d’emploi",
  "demande = requête",
  "embauche = recrutement = arrivée",
  "formulaire = imprimé = trame = modèle",
  "imprimante = copieur = photocopieur = photocopieuse",
  "justificatif = pièce justificative = pièces à joindre",
  "mail = courriel = message électronique",
  "modification = modif = avenant",
  "panne = dépannage = hors service",
  "prix = tarif = montant = coût",
  "procès-verbal = PV",
  "recours = contestation = réclamation",
  "remboursement = rembourser = remboursé = défraiement",
  "réunion = séance = commission",
  "salle des fêtes = salle polyvalente = salle communale",
  "subvention = subv",
  "département = dpt",
  "télétravail = travail à distance = travail à domicile",
  "voiture = véhicule = automobile",
];
function lireEquivalences(texte3) {
  return texte3
    .split(/\n+/)
    .map((l) =>
      l
        .split("=")
        .map((t) => t.trim())
        .filter(Boolean),
    )
    .filter((g) => g.length > 1);
}
