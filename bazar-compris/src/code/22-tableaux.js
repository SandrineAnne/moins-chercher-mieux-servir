/* ---- Les tableaux : titres de colonnes, lignes utiles, date des données, colonne qui sert de numéro */
var TABLEAUX = new WeakMap(),
  TITRE_VIDE = /^[\d\s.,;:%€+\-/]*$/,
  LIGNE_TOTAL = /^(?:sous[ -]?)?tota(?:l|ux)\b(?: general| generaux)?/,
  COL_MAJ =
    /^(edit ?date|date d ?edit|last ?edit(ed)?( ?date)?|(date )?(de )?(derniere )?(mise a jour|maj|actualisation|extraction|export|edition)( le)?)$/,
  COL_AN = /^(annee|millesime|exercice|exer|an|annee budgetaire)$/,
  COL_RANG = /^(objectid|object id|fid|gid|oid|id|n|no|num|numero|rang|ordre|index|ligne|numero de ligne|n ligne)$/;
function tableauxDe(d) {
  if (!d || !d.b || famille(d) !== "excel") return [];
  let deja = TABLEAUX.get(d.b);
  if (deja) return deja;
  let lots = [],
    s = null,
    rang = -1,
    nom = "",
    sortie = [];
  for (let i2 = 0; i2 < d.b.length; i2++) {
    let [g, t] = d.b[i2];
    if (g === "h" || g === "t") {
      s = null;
      rang++;
      nom = t;
      continue;
    }
    if (g !== "tr") {
      s = null;
      continue;
    }
    if (!s) {
      s = { feuille: nom, rang: Math.max(0, rang), l: [] };
      lots.push(s);
    }
    s.l.push(i2);
  }
  for (let lot of lots) {
    if (lot.l.length < 3) continue;
    let tete = lot.l.slice(0, 30).map((i2) => d.b[i2][1].split("\t")),
      plein = (r) => r.reduce((n, c) => n + (c.trim() ? 1 : 0), 0),
      large = Math.max(...tete.map(plein)),
      k = -1;
    for (let i2 = 0; i2 < Math.min(15, tete.length - 1); i2++) {
      let r = tete[i2].filter((c) => c.trim()),
        titres = r.filter((c) => c.length < 90 && (!TITRE_VIDE.test(c) || /^(19|20)\d\d$/.test(c.trim())));
      if (
        r.length >= 3 &&
        r.length >= 0.6 * large &&
        titres.length >= 0.85 * r.length &&
        new Set(r.map(plierMot)).size >= 0.85 * r.length
      ) {
        k = i2;
        break;
      }
    }
    if (k < 0) continue;
    let titres = tete[k].map((c) => c.trim()),
      plats = titres.map(plierMot),
      lignes2 = [],
      totaux = 0;
    for (let i2 of lot.l.slice(k + 1)) {
      let debut = d.b[i2][1]
        .slice(0, 400)
        .split("\t")
        .filter((c) => c.trim())
        .slice(0, 3);
      if (debut.length < 1) continue;
      if (debut.some((c) => LIGNE_TOTAL.test(plierMot(c)))) {
        totaux++;
        continue;
      }
      lignes2.push(i2);
    }
    lignes2.length > 1 &&
      sortie.push({
        d,
        feuille: lot.feuille,
        rang: lot.rang,
        titres,
        plats,
        lignes: lignes2,
        totaux,
        sig: [...new Set(plats.filter(Boolean))].sort().join("|"),
        cols: new Map(),
      });
  }
  sortie.sort((a, b) => b.lignes.length - a.lignes.length);
  TABLEAUX.set(d.b, sortie);
  return sortie;
}
function colonneDe(t, k) {
  let l = t.cols.get(k);
  if (!l) {
    l = new Array(t.lignes.length);
    for (let n = 0; n < l.length; n++) {
      let c = t.d.b[t.lignes[n]][1].split("\t")[k];
      l[n] = c === void 0 ? "" : c;
    }
    t.cols.set(k, l);
    if (t.cols.size > 24) t.cols.delete(t.cols.keys().next().value);
  }
  return l;
}
/* quelques milliers de lignes prises régulièrement, découpées une seule fois : assez pour juger une colonne */
function echantillon(t, k) {
  if (!t.ech) {
    let n = t.lignes.length,
      pas = Math.max(1, n / 3e3);
    t.ech = [];
    for (let x2 = 0; x2 < n; x2 += pas) t.ech.push(t.d.b[t.lignes[Math.floor(x2)]][1].split("\t"));
  }
  return t.ech.map((r) => (r[k] === void 0 ? "" : r[k]));
}
/* un montant ou un nombre, écrit à la française ou non ; NaN si le texte n'est pas un nombre, null si la case est vide */
function nombreDe(texte3) {
  let s = String(texte3 ?? "")
    .replace(/[\s\u00a0\u202f']/g, "")
    .replace(/(€|eur|euros?|ttc|ht)$/i, "");
  if (!s || s === "-") return null;
  let moins = /^\(.*\)$/.test(s) || /^-/.test(s) || /-$/.test(s);
  s = s.replace(/^\((.*)\)$/, "$1").replace(/^[-+]|-$/g, "");
  if (/[.,]/.test(s)) {
    let p = s.lastIndexOf("."),
      v = s.lastIndexOf(",");
    if (p >= 0 && v >= 0) {
      let dec = p > v ? "." : ",";
      s = s
        .split(dec === "." ? "," : ".")
        .join("")
        .replace(dec, ".");
    } else {
      let c = p >= 0 ? "." : ",",
        n = s.split(c).length - 1;
      s = n > 1 ? (/^\d{1,3}(?:[.,]\d{3})+$/.test(s) ? s.split(c).join("") : "x") : s.replace(c, ".");
    }
  }
  if (!/^(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i.test(s)) return NaN;
  return moins ? -Number(s) : Number(s);
}
function jourDeCase(c) {
  let m = /^\s*(20\d\d|19\d\d)-(\d\d)-(\d\d)/.exec(c);
  if (m) return Date.UTC(+m[1], m[2] - 1, +m[3]);
  m = /^\s*(\d{1,2})[/.](\d{1,2})[/.](20\d\d|19\d\d)/.exec(c);
  return m && +m[2] < 13 ? Date.UTC(+m[3], m[2] - 1, +m[1]) : 0;
}
/* la date des données elles-mêmes, quand une colonne la porte ; sinon la date du fichier */
var DATES_DONNEES = new WeakMap();
function donneesDu(d) {
  if (!d) return 0;
  let fichier = d.F ? d.F.t : 0;
  if (!d.b || famille(d) !== "excel") return fichier;
  let v = DATES_DONNEES.get(d.b);
  if (v === void 0) {
    v = 0;
    let t = tableauxDe(d)[0];
    if (t) {
      let k = t.plats.findIndex((p) => COL_MAJ.test(p));
      if (k >= 0)
        for (let c of colonneDe(t, k)) {
          let j = jourDeCase(c);
          j > v && j < Date.now() + 2 * 864e5 && (v = j);
        }
    }
    DATES_DONNEES.set(d.b, v);
  }
  return v || fichier;
}
var dateDonneesLue = (d) => !!(d && d.b && donneesDu(d) && DATES_DONNEES.get(d.b));
/* deux tableaux racontent-ils la même chose ? mêmes titres de colonnes, puis mêmes numéros de lignes */
function numerosDe(t, k) {
  let e = echantillon(t, k).filter((c) => c.trim());
  if (e.length < 0.8 * t.ech.length || new Set(e).size < 0.95 * e.length) return null;
  let l = colonneDe(t, k),
    vus = new Set(),
    pleins = 0;
  for (let n = 0; n < l.length; n++) {
    let c = l[n].trim();
    if (!c) continue;
    pleins++;
    vus.add(c.toUpperCase());
  }
  return pleins >= 0.9 * l.length && vus.size >= 0.95 * pleins ? vus : null;
}
function parenteTableaux(a, b) {
  let communs = a.plats.map((p, k) => [p, k, b.plats.indexOf(p)]).filter((x2) => x2[0] && x2[2] >= 0),
    na = new Set(a.plats.filter(Boolean)).size,
    nb = new Set(b.plats.filter(Boolean)).size;
  if (communs.length < 4 || communs.length < 0.7 * Math.max(na, nb)) return null;
  let an = communs.find((x2) => COL_AN.test(x2[0]));
  if (an) {
    let va = new Set(echantillon(a, an[1]).filter(Boolean)),
      vb = new Set(echantillon(b, an[2]).filter(Boolean));
    if (va.size === 1 && vb.size === 1 && [...va][0] !== [...vb][0]) {
      for (let [p, i2, j] of communs) {
        if (COL_AN.test(p)) continue;
        let x2 = new Set(echantillon(a, i2)),
          y = new Set(echantillon(b, j));
        x2.delete("");
        y.delete("");
        if (
          x2.size < 15 ||
          y.size < 15 ||
          x2.size > 0.7 * a.ech.length ||
          [...x2].slice(0, 40).filter((c) => /[a-z]{3}/i.test(c)).length < 20
        )
          continue;
        let n = 0;
        for (let c of x2) y.has(c) && n++;
        return n >= 0.8 * Math.min(x2.size, y.size) ? { genre: "exercice", de: [...va][0], vers: [...vb][0] } : null;
      }
      return null;
    }
  }
  let mieux = null;
  for (let [p, i2, j] of communs) {
    let ech = echantillon(a, i2).slice(0, 40).filter(Boolean);
    if (!ech.length || ech.filter((c) => /^-?\d+[.,]\d+$/.test(c) || jourDeCase(c)).length > 0.3 * ech.length) continue;
    let x2 = numerosDe(a, i2);
    if (!x2) continue;
    let y = numerosDe(b, j);
    if (!y) continue;
    let n = 0;
    for (let c of x2) y.has(c) && n++;
    let note = n / Math.min(x2.size, y.size) - (COL_RANG.test(p) ? 0.5 : 0);
    (!mieux || note > mieux.note) && (mieux = { genre: "tableau", titre: a.titres[i2], note, communs: n, na: x2.size, nb: y.size });
  }
  return mieux && mieux.note > 0.4 ? mieux : null;
}
var anneeDuFichier = (d) => {
  let l = d.c.split("/"),
    nom = l.pop();
  return (
    anneesDuNom(nom).pop() || (/^\D{0,12}(?:19|20)\d\d\D{0,3}$/.test(l[l.length - 1] || "") ? anneesDuNom(l[l.length - 1]).pop() : 0) || 0
  );
};
/* peu de tableaux : toutes les paires. Beaucoup : seulement ceux qui partagent un même numéro de ligne */
function* pairesATester(g) {
  if (g.length <= 120) {
    for (let x2 = 1; x2 < g.length; x2++) for (let y = 0; y < x2; y++) yield [x2, y];
    return;
  }
  let m = new Map(),
    vues = new Set();
  g.forEach(([, t], n) => {
    let k = t.plats.findIndex((p, j) => {
      if (!p || COL_RANG.test(p)) return !1;
      let e = echantillon(t, j).filter((c) => c.trim());
      return e.length >= 0.8 * t.ech.length && new Set(e).size >= 0.95 * e.length && !/^-?\d+[.,]\d+$/.test(e[0]) && !jourDeCase(e[0]);
    });
    if (k < 0) return;
    for (let c of new Set(echantillon(t, k).filter((_, j) => j % Math.ceil(t.ech.length / 200) === 0))) {
      let x2 = k + "|" + c;
      m.has(x2) || m.set(x2, []);
      m.get(x2).push(n);
    }
  });
  for (let l of m.values())
    if (l.length > 1 && l.length <= 25)
      for (let a = 1; a < l.length; a++)
        for (let b = 0; b < a; b++) {
          let c = l[a] * g.length + l[b];
          if (!vues.has(c)) {
            vues.add(c);
            yield [l[a], l[b]];
          }
        }
}
function* reconnaitreTableaux(docs, liens) {
  let l = [],
    series = new Map(),
    editions = new Map(),
    raisons = new Map();
  for (let i2 = 0; i2 < docs.length; i2++) {
    if ((liens.has(i2) && liens.get(i2).genre === "copie") || famille(docs[i2]) !== "excel") continue;
    let t = tableauxDe(docs[i2])[0];
    t && t.lignes.length >= 10 && t.titres.length >= 4 && l.push([i2, t]);
    yield;
  }
  let paquets = new Map();
  if (l.length > 400)
    for (let x2 of l) {
      let k = x2[1].sig;
      paquets.has(k) || paquets.set(k, []);
      paquets.get(k).push(x2);
    }
  else paquets.set("", l);
  for (let g of paquets.values()) {
    if (g.length < 2) continue;
    for (let [x2, y] of pairesATester(g)) {
      let [a, ta] = g[x2],
        [b, tb] = g[y],
        qa = donneesDu(docs[a]),
        qb = donneesDu(docs[b]),
        r;
      if (qa > qb || (qa === qb && ta.lignes.length > tb.lignes.length)) {
        [a, ta, b, tb] = [b, tb, a, ta];
        [qa, qb] = [qb, qa];
      }
      r = parenteTableaux(ta, tb);
      if (!r) {
        yield;
        continue;
      }
      let xa = anneeDuFichier(docs[a]),
        xb = anneeDuFichier(docs[b]);
      xa && xb && xa !== xb && (r = { genre: "exercice", de: xa, vers: xb });
      if (r.genre === "exercice") {
        let [de, vers] = +r.de < +r.vers ? [a, b] : [b, a],
          deja = editions.get(de);
        (deja === void 0 || donneesDu(docs[deja]) < donneesDu(docs[vers])) && editions.set(de, vers);
        yield;
        continue;
      }
      if (r.communs >= 0.8 * r.na && qb - qa > 864e5) {
        let deja = series.get(a);
        if (deja === void 0 || donneesDu(docs[deja]) < qb || (donneesDu(docs[deja]) === qb && r.nb > raisons.get(a).nb)) {
          series.set(a, b);
          raisons.set(a, { ...r, de: qa, vers: qb });
        }
      }
      yield;
    }
  }
  return { series, editions, raisons };
}
