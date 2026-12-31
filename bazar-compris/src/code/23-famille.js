/* ---- Le bon fichier : une famille de versions, celui qui est à jour, celui qui fait foi, ceux à départager */
var anneesDuNom = (nom) => (nom.replace(/\d{5,}/g, " ").match(/(?<!\d)(?:19|20)\d\d(?!\d)/g) || []).map(Number);
function jourDuNom(nom) {
  let m = /(?<!\d)(20\d\d)[-_. ]?(0[1-9]|1[0-2])[-_. ]?(0[1-9]|[12]\d|3[01])(?!\d)/.exec(nom);
  if (m) return Date.UTC(+m[1], m[2] - 1, +m[3]);
  m = /(?<!\d)(0[1-9]|[12]\d|3[01])[-_. ]?(0[1-9]|1[0-2])[-_. ]?(20\d\d|[12]\d)(?!\d)/.exec(nom);
  return m ? Date.UTC(m[3].length < 3 ? 2e3 + +m[3] : +m[3], m[2] - 1, +m[1]) : 0;
}
/* le nom annonce-t-il que b est plus récent que a ? 1 oui, -1 non, 0 ne sait pas */
function nomPlusRecent(a, b) {
  let ya = anneesDuNom(a.n).pop(),
    yb = anneesDuNom(b.n).pop(),
    ja = jourDuNom(a.n),
    jb = jourDuNom(b.n),
    va = rangDe(a.n).v,
    vb = rangDe(b.n).v;
  if (ya && yb && ya !== yb) return yb > ya ? 1 : -1;
  if (ja && jb && ja !== jb) return jb > ja ? 1 : -1;
  if (va !== null && vb !== null && va !== vb) return vb > va ? 1 : -1;
  return 0;
}
var ISOLEE = /(?<![\p{L}\d'’])([A-Z])(?![\p{L}\d'’°º])/gu,
  lettresDe = (nom) => [...nom.replace(/_/g, " ").matchAll(ISOLEE)].map((m) => m[1]);
/* éditions : même nom, une année plus récente. L'ancienne n'est pas fausse, elle est d'avant. */
function reconnaitreEditions(docs, liens, series, editions) {
  let m = new Map();
  docs.forEach((d, i2) => {
    if (liens.has(i2) || series.has(i2) || estIndividuel(d) || TRACE.test(" " + plierMot(d.n) + " ")) return;
    let ans = anneesDuNom(d.n);
    if (!ans.length) return;
    let n = noyau(d.n);
    if (!n.l.length || n.l.join("").length < 6) return;
    let k = [...new Set(n.l)].sort().join(" ") + "|" + lettresDe(d.n).join("") + "|" + n.num + n.no;
    m.has(k) || m.set(k, []);
    m.get(k).push([Math.max(...ans), i2]);
  });
  for (let g of m.values()) {
    let der = Math.max(...g.map((x2) => x2[0])),
      bons = g.filter((x2) => x2[0] === der);
    if (g.length < 2 || bons.length === g.length) continue;
    let bon = bons.reduce((a, b) => (donneesDu(docs[b[1]]) > donneesDu(docs[a[1]]) ? b : a))[1];
    for (let [an, i2] of g) an < der && !editions.has(i2) && editions.set(i2, bon);
  }
  return editions;
}
var texteUtile = (d) =>
  (d.b || [])
    .filter((b) => b[0] !== "pg")
    .map((b) => b[1])
    .join(" ");
function memeContenu(a, b) {
  let x2 = empreinteTexte(a),
    y = empreinteTexte(b);
  if (x2.size < 20 || y.size < 20) return plierMot(texteUtile(a)).slice(0, 4e3) === plierMot(texteUtile(b)).slice(0, 4e3);
  let n = 0;
  for (let s of x2) y.has(s) && n++;
  return n >= 0.93 * Math.max(x2.size, y.size);
}
function foiDe(d) {
  let f = E.bazar && E.bazar.foi;
  if (!f) return null;
  return Object.prototype.hasOwnProperty.call(f, d.c) && f[d.c] && f[d.c].le ? f[d.c] : null;
}
function poserFamilles() {
  let docs = E.bazar.docs,
    auto = E.liensAuto || E.liens,
    series = (E.fil && E.fil.series) || new Map(),
    fam = new Map(),
    liens = new Map(auto),
    chef = docs.map((_, i2) => i2),
    tete = (i2) => {
      for (; chef[i2] !== i2;) i2 = chef[i2] = chef[chef[i2]];
      return i2;
    },
    groupes = new Map();
  for (let [i2, l] of auto) chef[tete(i2)] = tete(l.vers);
  for (let [i2, k] of series) chef[tete(i2)] = tete(k);
  docs.forEach((_, i2) => {
    let t = tete(i2);
    groupes.has(t) || groupes.set(t, []);
    groupes.get(t).push(i2);
  });
  for (let g of groupes.values()) {
    let designes = g.filter((i2) => foiDe(docs[i2])).sort((a, b) => foiDe(docs[b]).le - foiDe(docs[a]).le);
    if (g.length < 2 && !designes.length) continue;
    let libres = g.filter((i2) => !auto.has(i2) && !series.has(i2)),
      bon = (libres.length ? libres : g).reduce((a, b) => (donneesDu(docs[b]) > donneesDu(docs[a]) ? b : a)),
      f = { membres: g, bon, foi: null, doute: null, rattrape: null };
    if (designes.length) {
      let i2 = designes[0],
        le = foiDe(docs[i2]).le,
        plus = g.filter((k) => k !== i2 && donneesDu(docs[k]) > le + 864e5 && donneesDu(docs[k]) > donneesDu(docs[i2]));
      f.bon = i2;
      f.foi = le;
      plus.length && (f.rattrape = plus.reduce((a, b) => (donneesDu(docs[b]) > donneesDu(docs[a]) ? b : a)));
      liens.delete(i2);
      for (let k of g)
        if (k !== i2) {
          let l = auto.get(k),
            copie =
              (l &&
                l.genre === "copie" &&
                (l.vers === i2 || (auto.get(i2) && auto.get(i2).genre === "copie" && auto.get(i2).vers === l.vers))) ||
              (auto.get(i2) && auto.get(i2).genre === "copie" && auto.get(i2).vers === k);
          liens.set(k, { vers: i2, genre: copie ? "copie" : "version" });
        }
    } else if (g.length < 13)
      for (let k of g) {
        if (k === bon || (auto.get(k) && auto.get(k).genre === "copie")) continue;
        let par = nomPlusRecent(docs[k], docs[bon]),
          ecart = donneesDu(docs[bon]) - donneesDu(docs[k]);
        if (
          (par < 0 && ecart >= 0) ||
          (par > 0 && ecart <= 36e5) ||
          (par === 0 &&
            Math.abs(ecart) <= 864e5 &&
            !(E.fil && E.fil.raisons && E.fil.raisons.has(k)) &&
            rangDe(docs[k].n).etat === rangDe(docs[bon].n).etat &&
            (rangDe(docs[k].n).v ?? 1) === (rangDe(docs[bon].n).v ?? 1))
        ) {
          if (memeContenu(docs[k], docs[bon]) && par === 0) continue;
          f.doute = k;
          break;
        }
      }
    for (let k of g) fam.set(k, f);
  }
  E.fam = fam;
  E.liens = liens;
}
var enDoute = (d) => {
    let f = familleDe(d);
    return !!f && f.doute === d.i && !f.foi;
  },
  familleDe = (d) => (E.fam && E.fam.get(d.i)) || null,
  plusRecent = (d) => {
    let f = familleDe(d);
    if (!f || f.bon === d.i) return null;
    let l = E.liens.get(d.i);
    return l && l.genre === "copie" ? null : E.bazar.docs[f.bon];
  },
  editionSuivante = (d) => {
    let k = E.fil && E.fil.editions ? E.fil.editions.get(d.i) : void 0;
    return k === void 0 || k === d.i ? null : E.bazar.docs[k];
  };
/* dans une liste de résultats, le fichier à jour passe devant ceux qu'il remplace, même s'il ne contient pas tous les mots */
function plusRecentDevant(res) {
  if (!E.fil || (res.voulu && res.voulu.a) || !res.resultats.length) return;
  let par = new Map(res.resultats.map((r) => [r.p.doc.i, r])),
    change = !1,
    ans = (res.idees || []).filter((i2) => i2.annee).map((i2) => i2.exact);
  for (let tour = 0; tour < 2; tour++)
    for (let r of [...res.resultats]) {
      let d = r.p.doc,
        bon = tour ? editionSuivante(d) : plusRecent(d);
      if (
        !bon ||
        bon === d ||
        (tour && foiDe(d)) ||
        (ans.length && !ans.some((a) => (" " + plierMot(bon.n) + " ").includes(a)) && ans.some((a) => plierMot(d.n).includes(a)))
      )
        continue;
      let b = par.get(bon.i);
      b || ((b = { ...r, p: E.prepares[bon.i], total: 0, venu: d.i }), par.set(bon.i, b), res.resultats.push(b));
      b.total <= r.total && ((b.total = r.total * 1.001), b.manque.length > r.manque.length && (b.manque = r.manque), (change = !0));
    }
  for (let r of res.resultats) foiDe(r.p.doc) && ((r.total *= 1.25), (change = !0));
  if (change) {
    res.resultats.sort((a, b) => b.total - a.total);
    let k = res.resultats.findIndex((r, i2) => i2 > 1 && r.total < 0.3 * res.resultats[0].total);
    res.coupure = k < 0 ? res.resultats.length : k;
  }
}
function designerFoi(d, oui) {
  let b = E.bazar,
    f = familleDe(d);
  b.foi = { ...(b.foi || {}) };
  for (let k of f ? f.membres : [d.i]) delete b.foi[b.docs[k].c];
  oui && (b.foi[d.c] = { le: Date.now() });
  E.mode === "session" && memoire.ecrire("foi", b.foi);
  poserFamilles();
  annoncer(
    oui
      ? "C’est noté : « " + titre(d) + " » fait foi. Le fichier de l’équipe gardera ce choix."
      : "Ce fichier n’est plus désigné. L’outil reprend le plus à jour.",
  );
  revoirResultat(d);
}
var enDate = (t) => (t ? jourLong2(t) : "date inconnue"),
  dateDuContenu = (d) =>
    dateDonneesLue(d)
      ? "Données du " + enDate(donneesDu(d))
      : d.F
        ? (d.F.ecrite ? "Daté du " : "Mis à jour le ") + jourLong2(d.F.t)
        : "Sans date";
function raisonDuChoix(d, f) {
  let vieux = f.membres.filter((k) => k !== d.i && (E.liens.get(k) || {}).genre !== "copie"),
    R = E.fil && E.fil.raisons,
    tab = vieux.filter((k) => R && R.get(k) && E.fil.series.get(k) !== void 0);
  if (f.foi) return "Désigné le " + enDate(f.foi) + (E.mode === "partage" ? " par la personne qui prépare ce fichier." : ".");
  if (!vieux.length) return "";
  let ancien = vieux.reduce((a, b) => (donneesDu(E.bazar.docs[b]) > donneesDu(E.bazar.docs[a]) ? b : a)),
    x2 = E.bazar.docs[ancien];
  return tab.length
    ? "Mêmes colonnes que " +
        (vieux.length > 1 ? vieux.length + " fichiers plus anciens" : "« " + titre(x2) + " »") +
        ", avec des données plus récentes : " +
        enDate(donneesDu(d)) +
        ", contre " +
        enDate(donneesDu(x2)) +
        "."
    : (vieux.length > 1 ? vieux.length + " versions plus anciennes ont été reconnues" : "Une version plus ancienne a été reconnue") +
        ", par leur nom et leur texte.";
}
function carteFamille(d, aller) {
  let f = familleDe(d),
    session = E.mode === "session" || E.mode === "exemple",
    ed = editionSuivante(d),
    docs = E.bazar.docs;
  if (!f)
    return ed
      ? el(
          "p",
          { classe: "avis" },
          el("b", { texte: "Une édition plus récente existe." }),
          " ",
          bouton("lien", "Ouvrir « " + titre(ed) + " »", () => aller(ed)),
        )
      : null;
  if (f.bon !== d.i && !enDoute(d)) return null;
  let vieux = f.membres
      .filter((k) => k !== d.i && (E.liens.get(k) || {}).genre !== "copie")
      .map((k) => docs[k])
      .sort((a, b) => donneesDu(b) - donneesDu(a)),
    copies = f.membres.length - 1 - vieux.length,
    raison = raisonDuChoix(d, f);
  if (!vieux.length && !f.foi) return null;
  let choisir = (x2) =>
    bouton("lien", "C’est celui-ci qui fait foi", () => designerFoi(x2, !0), {
      "aria-label": "C’est celui-ci qui fait foi : " + titre(x2),
    });
  if (f.doute !== null && !f.foi) {
    let autre = docs[f.doute === d.i ? f.bon : f.doute];
    return el(
      "div",
      { classe: "avis bonfichier doute" },
      el("b", { texte: "Deux fichiers à départager" }),
      el("p", { texte: "Leurs noms et leurs dates ne permettent pas de dire lequel est le bon." }),
      el(
        "ul",
        {},
        [d, autre].map((x2) =>
          el(
            "li",
            {},
            x2 === d ? el("strong", { texte: nomComplet(x2) }) : bouton("lien", nomComplet(x2), () => aller(x2)),
            el("small", { texte: dateDuContenu(x2) + ". " + chemin(x2) }),
            session && choisir(x2),
          ),
        ),
      ),
    );
  }
  return el(
    "div",
    { classe: "avis bonfichier" + (f.foi ? " foi" : "") },
    el("b", { texte: f.foi ? "Ce fichier fait foi" : "C’est le plus à jour" }),
    el("p", {
      texte: [raison, copies > 0 && pluriel(copies, "copie identique est rangée ailleurs", "copies identiques sont rangées ailleurs") + "."]
        .filter(Boolean)
        .join(" "),
    }),
    f.rattrape !== null &&
      el(
        "p",
        { classe: "alerte" },
        "Un fichier plus récent est arrivé depuis : ",
        bouton("lien", nomComplet(docs[f.rattrape]), () => aller(docs[f.rattrape])),
        ". À vérifier.",
      ),
    vieux.length > 0 &&
      el(
        "details",
        { open: vieux.length < 4 && !E.reponse },
        el("summary", { texte: pluriel(vieux.length, "fichier dépassé", "fichiers dépassés") }),
        el(
          "ul",
          {},
          vieux.slice(0, 12).map((x2) =>
            el(
              "li",
              {},
              bouton("lien", nomComplet(x2), () => aller(x2)),
              el("small", { texte: dateDuContenu(x2) + ". " + chemin(x2) }),
            ),
          ),
        ),
      ),
    session &&
      (f.foi
        ? bouton("lien", "Ne plus le désigner", () => designerFoi(d, !1))
        : vieux.length > 0 && bouton("grand", "C’est celui-ci qui fait foi", () => designerFoi(d, !0))),
  );
}
var nomComplet = (d) => d.c.split("/").pop();
var motDuMieux = (d) => {
  let f = familleDe(d);
  return f && f.foi && f.bon === d.i
    ? "Fait foi"
    : f && f.doute === null && f.bon === d.i && f.membres.some((k) => k !== d.i && (E.liens.get(k) || {}).genre !== "copie")
      ? "Le plus à jour"
      : "Répond le mieux";
};
/* les choix « fait foi » : un chemin et une date, rien d'autre */
function foiSaine(f) {
  let s = {};
  if (!f || typeof f !== "object") return s;
  for (let [c, v] of Object.entries(f).slice(0, 5e3))
    typeof c === "string" &&
      c.length < 1e3 &&
      c !== "__proto__" &&
      v &&
      Number(v.le) > 0 &&
      Number(v.le) < Date.now() + 2 * 864e5 &&
      (s[c] = { le: Number(v.le) });
  return s;
}
var foiPartagee = (b) => {
  let s = {};
  for (let d of b.docs) {
    let v = b.foi && Object.prototype.hasOwnProperty.call(b.foi, d.c) && b.foi[d.c];
    v && v.le && (s[d.c] = { le: v.le });
  }
  return Object.keys(s).length ? s : void 0;
};
function choixRetenus(cle, deja, mode) {
  return mode === "session" ? { ...foiSaine(memoire.lire(cle, {})), ...foiSaine(deja) } : foiSaine(deja);
}
function poserFamillesTot() {
  Object.keys(E.bazar.foi || {}).length && poserFamilles();
}
function revoirResultat(d) {
  if (vue !== "recherche") return;
  if (groupe) {
    ouvrir.cle = "";
    afficher();
    return;
  }
  ouvrir.cle = "";
  rechercher();
  d && dansLaListe(d) && ouvrir(d, !1);
}
