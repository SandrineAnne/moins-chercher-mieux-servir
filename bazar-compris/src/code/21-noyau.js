/* ---- Reconnaître un même document sous des noms différents */
var MOIS_NOM =
    "janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre janv fevr avr juil sept oct nov dec".split(" "),
  NEUTRE =
    /^(projet|proj|version|provisoire|brouillon|definitif|definitive|def|final|finale|vf|v\d{0,2}|copie|copy|relu|relue|valide|validee|ok|maj|draft|post|nouveau|nouvelle|ancien|ancienne|new|old|vu[a-z]{0,3})$/,
  DE_REFERENCE =
    /\b(chartes?|notices?|guides?|reglements?|procedures?|modes? d emploi|livrets?|trames?|modeles?|formulaires?|consignes?|instructions?|statuts)\b/,
  A_PART = / (factures?|courriers?|lettres?|devis|bons?|mails?|convocations?|attestations?|arretes?|deliberations?) /,
  REVISION =
    /(?:^|[ _-])(?:(?:post|vue?s?|relue?s?|modif\w*|corrig\w*)[ _-]+(?:(?:par|r[ée]union|relecture|travail|retours?|avis)(?=[ _-]|$)[ _-]*)*(?:[A-Z]{2,4}(?![\p{L}\d]))?|(?:apr[èe]s|suite)[ _-]+(?:r[ée]union|relecture|retours?|avis)(?:[ _-]+[A-Z]{2,4}(?![\p{L}\d]))?)(?=[ _-]|$)/gu;
function noyau(nom) {
  let brut = nom
      .replace(/^\s*\[[^\]]{1,12}\]\s*/, "")
      .replace(/\s*\(\d{1,2}\)\s*$/, "")
      .replace(/(\S)-\d{1,2}$/, "$1"),
    num = (/^\s*(\d{1,3})\s*[-.)_](?=\s*\D)/.exec(brut) || [])[1] || "",
    no = (/n\s?[°º]\s?(\d{1,4})/i.exec(brut) || [])[1] || "",
    jour = jourDuNom(brut),
    lettres = lettresDe(brut).join("");
  jour &&
    (brut = brut.replace(
      /(?<!\d)(?:20\d\d[-_. ]?(?:0[1-9]|1[0-2])[-_. ]?(?:0[1-9]|[12]\d|3[01])|(?:0[1-9]|[12]\d|3[01])[-_. ]?(?:0[1-9]|1[0-2])[-_. ]?(?:20\d\d|[12]\d))(?!\d)/,
      " ",
    ));
  brut = brut
    .replace(REVISION, " ")
    .replace(/\ben[ _]cours\b/gi, " ")
    .replace(/\bv(?:ersion)?[ _.]?\d{1,2}(?:[._]\d{1,2})*/gi, " ")
    .replace(/_v\d{1,2}(?=_|$)/gi, " ")
    .replace(/(\p{L}{3,})(\d{1,2})(?!\d)/gu, "$1 $2")
    .replace(/_/g, " ");
  let mots = plierMot(brut).split(" ").filter(Boolean),
    ans = [],
    mois = [],
    l = [];
  for (let m of mots) {
    let x2 = /^([a-z]+)((?:19|20)\d\d)$/.exec(m);
    if (/^(19|20)\d\d$/.test(m)) {
      ans.push(m);
      continue;
    }
    if (/^\d{5,8}$/.test(m)) {
      mois.push(m);
      continue;
    }
    if (x2 && MOIS_NOM.includes(x2[1])) {
      mois.push(x2[1]);
      ans.push(x2[2]);
      continue;
    }
    if (MOIS_NOM.includes(m)) {
      mois.push(m);
      continue;
    }
    NEUTRE.test(m) || VIDES.has(m) || l.push(racine(m));
  }
  let plat = " " + plierMot(nom) + " ";
  return {
    num,
    no,
    l,
    ans: ans.join(" "),
    mois: mois.join(" "),
    jour,
    lettres,
    ref: DE_REFERENCE.test(mots.join(" ")),
    part: TRACE.test(plat) || A_PART.test(plat),
  };
}
var memeMot = (a, b) =>
  a === b ||
  (a.length > 1 &&
    b.length > 1 &&
    Math.abs(a.length - b.length) === 1 &&
    Math.min(a.length, b.length) < 4 &&
    (a.startsWith(b) || b.startsWith(a)));
/* -1 : pas le même document. Sinon, la part de texte commune à exiger. */
function memesNoms(a, b, banal) {
  if (a.num !== b.num || a.no !== b.no || a.lettres !== b.lettres || !a.l.length || !b.l.length) return -1;
  let part = 0.33,
    ref = a.ref && b.ref;
  if (a.mois !== b.mois && a.mois && b.mois && !ref) return -1;
  if (a.ans !== b.ans && a.ans && b.ans && !ref) {
    if (a.part || b.part) return -1;
    part = 0.6;
  }
  if (a.jour && b.jour && a.jour !== b.jour && !ref) {
    if (a.part || b.part) return -1;
    part = Math.max(part, 0.5);
  }
  let sa = a.l.filter((m) => !b.l.some((x2) => memeMot(m, x2))),
    sb = b.l.filter((m) => !a.l.some((x2) => memeMot(m, x2)));
  if ((sa.length && sb.length) || sa.length + sb.length > 1 || a.l.length - sa.length < 2) return -1;
  let [seul] = [...sa, ...sb];
  return seul === void 0 || banal(seul) ? part : /^[a-z]{2}$/.test(seul) ? 0.75 : -1;
}
function empreinteTexte(d) {
  let mots = plier(
      (d.b || [])
        .filter((b) => b[0] !== "pg")
        .slice(0, 400)
        .map((b) => b[1])
        .join(" ")
        .slice(0, 2e4),
    )
      .split(/ +/)
      .filter(Boolean),
    s = new Set();
  for (let i2 = 0; i2 + 4 < mots.length; i2++) s.add(mots.slice(i2, i2 + 5).join(" "));
  return s;
}
function groupesDeMots(l, n) {
  if (n === 1) return l;
  let s = [];
  for (let a = 0; a < l.length; a++)
    for (let b = a + 1; b < l.length; b++)
      if (n === 2) s.push(l[a] + "|" + l[b]);
      else for (let c = b + 1; c < l.length; c++) s.push(l[a] + "|" + l[b] + "|" + l[c]);
  return s;
}
function* reconnaitreSeries(docs, liens) {
  let noyaux = docs.map((d, i2) => (liens.has(i2) || famille(d) === "excel" || !d.b || !d.b.length ? null : noyau(d.n))),
    parMot = new Map(),
    series = new Map(),
    df = new Map(),
    empreintes = new Map(),
    vues = new Set(),
    chef = new Map(),
    essais = 0,
    emp = (i2) => {
      let e = empreintes.get(i2);
      e || empreintes.set(i2, (e = empreinteTexte(docs[i2])));
      return e;
    },
    quand = (i2) => (docs[i2].F ? docs[i2].F.t : 0),
    tete = (k) => {
      for (; chef.has(k) && chef.get(k) !== k;) k = chef.get(k);
      return k;
    },
    commun = (a, b) => {
      let ea = emp(a),
        eb = emp(b);
      if (ea.size < 40 || eb.size < 40) return 0;
      let n = 0;
      for (let x2 of ea) eb.has(x2) && n++;
      return n;
    },
    banal = (m) => {
      if (docs.length < 10) return !1;
      if (!df.has(m)) {
        let n = 0;
        for (let d of docs) (d.b || []).slice(0, 60).some((b) => (" " + plier(b[1]) + " ").includes(" " + m + " ")) && n++;
        df.set(m, n / docs.length);
      }
      return df.get(m) >= 0.4;
    };
  /* un mot rare suffit à rapprocher deux noms ; pour des mots fréquents, il en faut deux ou trois en commun */
  let reste = [];
  noyaux.forEach((n, i2) => {
    n && n.l.length > 1 && reste.push([i2, [...new Set(n.l)].sort().slice(0, 9)]);
  });
  for (let taille = 1; taille < 4 && reste.length; taille++) {
    let m = new Map(),
      grands = new Set();
    for (let [i2, mots] of reste)
      for (let k of groupesDeMots(mots, taille)) {
        let l = m.get(k);
        l ? l.push(i2) : m.set(k, [i2]);
      }
    for (let [k, l] of m) l.length > 60 ? grands.add(k) : l.length > 1 && parMot.set(taille + k, l);
    reste = reste.filter(([, mots]) => groupesDeMots(mots, taille).some((k) => grands.has(k)));
    yield;
  }
  for (let l of [...parMot.values()].filter((x2) => x2.length > 1 && x2.length <= 60).sort((a, b) => a.length - b.length)) {
    if (essais > 4e5) break;
    for (let x2 = 1; x2 < l.length; x2++) {
      for (let y = 0; y < x2; y++) {
        let a = l[x2],
          b = l[y],
          cle = Math.min(a, b) * docs.length + Math.max(a, b);
        if (vues.has(cle)) continue;
        vues.add(cle);
        essais++;
        if (docs[a].A && docs[b].A && clesDeActe(docs[a].A)[0] !== clesDeActe(docs[b].A)[0]) continue;
        let part = memesNoms(noyaux[a], noyaux[b], banal);
        if (part < 0 || (tete(a) === tete(b) && chef.has(a) && chef.has(b))) continue;
        if (part === 0.6 && Math.abs(quand(a) - quand(b)) > 60 * JOUR2) continue;
        let n = commun(a, b);
        if (!n || n / Math.min(emp(a).size, emp(b).size) < part) continue;
        chef.has(a) || chef.set(a, a);
        chef.has(b) || chef.set(b, b);
        chef.set(tete(a), tete(b));
      }
      yield;
    }
  }
  let groupes = new Map();
  for (let i2 of chef.keys()) {
    let t = tete(i2);
    groupes.has(t) || groupes.set(t, []);
    groupes.get(t).push(i2);
  }
  for (let g of groupes.values()) {
    if (g.length < 2) continue;
    let bon = g.reduce((a, b) => {
      let ecart = quand(b) - quand(a),
        nom = nomPlusRecent(
          { n: docs[a].n.replace(/\bv(ersion)?[ _.]?\d+/gi, "") },
          { n: docs[b].n.replace(/\bv(ersion)?[ _.]?\d+/gi, "") },
        );
      if (nom && Math.abs(ecart) < 60 * JOUR2) return nom > 0 ? b : a;
      if (Math.abs(ecart) > 2 * JOUR2) return ecart > 0 ? b : a;
      let ra = rangDe(docs[a].n),
        rb = rangDe(docs[b].n);
      return (ra.v ?? 1) !== (rb.v ?? 1)
        ? (rb.v ?? 1) > (ra.v ?? 1)
          ? b
          : a
        : ra.etat !== rb.etat
          ? rb.etat > ra.etat
            ? b
            : a
          : ecart > 0
            ? b
            : a;
    });
    for (let x2 of g) {
      if (x2 === bon) continue;
      let rx = rangDe(docs[x2].n),
        rb = rangDe(docs[bon].n);
      if (
        Math.abs(quand(bon) - quand(x2)) <= 2 * JOUR2 &&
        rx.etat === rb.etat &&
        rx.v === rb.v &&
        commun(x2, bon) >= 0.95 * Math.max(emp(x2).size, emp(bon).size)
      )
        continue;
      series.set(x2, bon);
    }
    yield;
  }
  return series;
}
