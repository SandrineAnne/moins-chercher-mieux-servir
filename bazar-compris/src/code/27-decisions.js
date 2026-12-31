/* ---- Les décisions (délibération, résolution, décision numérotée) : une délibération se reconnaît à son numéro, à sa séance et à son objet, pas au nom de son fichier */
var MOIS_LIT = "janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[uû]t|septembre|octobre|novembre|d[ée]cembre",
  NO_ACTE =
    "([A-Z]{1,3}[ -]?\\d{1,4}|\\d{2,4}\\s?[-/_.]\\s?\\d{1,4}(?:\\s?[-/_.]\\s?\\d{1,4})?(?:\\s?[-/_.]?[A-Z]{1,2})?|\\d{1,6})(?![\\p{L}\\d])",
  ACTE_NO = new RegExp(
    "(?<!(?:^|[\\s'’(])(?:la|de|des|par|les|cette|une|sa|ladite)\\s)(?<!\\p{L})(?:D[ée]lib[ée]rations?|D[EÉ]LIB[EÉ]RATIONS?)\\s+(?:du conseil[^\\d]{0,60}?\\s)?(?:[Nn]\\s?[°ºo]\\s?:?\\s?|(?=\\d{2,4}[-/_]\\d))" +
      NO_ACTE,
    "u",
  ),
  ACTE_ANNEXE = new RegExp(
    "(?<!\\p{L})annexes?\\s?(?:n\\s?[°ºo]\\s?)?\\d{0,2}\\s?(?:à|a|de) la d[ée]lib[ée]ration\\s+n\\s?[°ºo]\\s?:?\\s*" + NO_ACTE,
    "iu",
  ),
  /* ailleurs que dans une collectivité : « Résolution n° 2026-02 », « Décision n° 14 », seulement en tête de paragraphe */
  ACTE_AUTRE = new RegExp("^\\W{0,3}(R[ée]solution|R[ÉE]SOLUTION|D[ée]cision|D[ÉE]CISION)\\s+[Nn]\\s?[°ºo]\\s?:?\\s?" + NO_ACTE, "u"),
  ACTE_SEANCE =
    /(?<!\p{L})(commission permanente|session|assembl[ée]e g[ée]n[ée]rale(?: (?:extra)?ordinaire)?|comit[ée] (?:de direction|social et [ée]conomique|syndical|ex[ée]cutif)|s[ée]ance|r[ée]union du|conseil (?:municipal|communautaire|d[ée]partemental|syndical|de surveillance|d['’]administration))(?!\p{L})[^.;\d]{0,50}(?=\d)/iu,
  ACTE_SUITE =
    /^\W{0,3}([ée]taient|[ée]tait|pr[ée]sents?|absents?|vu|le conseil|la commission|l['’]an|date|rapporteur|consid[ée]rant|nombre|article|exercice)(?!\p{L})/iu,
  cleActe = (n) =>
    String(n)
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .replace(/^([A-Z]+)0+(?=\d)/, "$1"),
  isoJour = (t) => new Date(t).toISOString().slice(0, 10),
  midi = (j) => Date.parse(j + "T12:00:00Z");
/* « du jeudi 15 juin au vendredi 16 juin 2023 » : les deux jours comptent */
function joursDits(t) {
  let re = new RegExp("(\\d{1,2})(?:er)?(?:\\s+(" + MOIS_LIT + "))?(?:\\s+((?:19|20)\\d\\d))?(?![\\d/.-])", "giu"),
    l = [...t.slice(0, 160).matchAll(re)],
    s = [],
    mois = 0,
    an = 0,
    suite = -1;
  for (let k = l.length - 1; k >= 0; k--) {
    let m = l[k],
      fin2 = m.index + m[0].length;
    if (m[2]) {
      m[3] && (an = +m[3]);
      mois = moisDe(m[2]);
      if (!an) continue;
    } else if (suite < 0 || !/^\s*(?:,|et|au|et le|au le)?\s*(?:\p{L}+di|dimanche)?\s*$/iu.test(t.slice(fin2, suite))) continue;
    suite = m.index;
    let j = +m[1];
    mois && an && j > 0 && j < 32 && s.unshift(an + "-" + p2(mois) + "-" + p2(j));
  }
  if (!s.length) {
    let x2 = lireDate(t.slice(0, 160));
    x2 && s.push(isoJour(x2));
  }
  return s;
}
/* les étiquettes rangées dans le PDF par le logiciel des assemblées : type, séance, numéro, politique, service */
function etiquettesActe(et) {
  let m = /#\s*([^#]+?)\s*#\s*([^#\d]*?)\s*(?:du\s+)?(\d\d)\/(\d\d)\/(\d{4})\s*#\s*([A-Z]{0,3}\s?\d{1,4})\s*$/u.exec(et.k || "");
  if (!m) return null;
  let s = (et.s || "")
      .split("#")
      .map((x2) => propre(x2))
      .filter((x2) => x2.length > 3),
    r = (et.a || "").split("#")[0].trim();
  return {
    x: /d[ée]lib/i.test(m[1]) ? 0 : 1,
    s: m[2],
    j: m[5] + "-" + m[4] + "-" + m[3],
    n: m[6],
    p: s.length > 1 ? s[0] : "",
    c: s.length ? s[s.length - 1] : "",
    r: /^[A-Z0-9_ -]{2,40}$/.test(r) ? r.split("-").pop().trim() : "",
  };
}
function lireActe(blocs, et = {}) {
  let utiles2 = blocs.filter((b) => b[0] !== "pg").map((b) => b[1]),
    l = utiles2.slice(0, 16),
    e = etiquettesActe(et),
    no = "",
    x2 = 0,
    j = [],
    s = "",
    o = "",
    jour2 = "",
    ou = 0,
    sorte = "";
  for (let k = 0; k < l.length; k++) {
    let t = l[k],
      m;
    if (RENVOIE.test(t)) continue;
    if (!no && k < 8 && (m = ACTE_ANNEXE.exec(t))) {
      no = m[1];
      ou = k;
      x2 = 1;
      let g = /[«"]\s*([^»"]{8,400}?)\s*[»"]/.exec(t);
      g && (o = g[1]);
    } else if (!no && (m = ACTE_NO.exec(t))) ((no = m[1]), (ou = k));
    else if (!no && (m = ACTE_AUTRE.exec(t))) ((no = m[2]), (ou = k), (sorte = /^r/i.test(m[1]) ? "Résolution" : "Décision"));
    if (!x2 && t.length < 700 && k < 10 && (m = ACTE_SEANCE.exec(t))) {
      let js = joursDits(t.slice(m.index));
      js.length &&
        (j.push(...js),
        (s = s || propre(m[1]).replace(/ du$/i, "")),
        /^s/i.test(m[1]) && !/^session/i.test(m[1]) && js.length === 1 && (jour2 = js[0]));
    }
    if (!o && (m = /(?:^|\s)objet\s*:\s*(\S.{4,})$/iu.exec(t))) {
      o = m[1];
      for (let n = k + 1; n < l.length && (/:\s*$/.test(o) || /^\p{Ll}/u.test(l[n])) && !ACTE_SUITE.test(l[n]) && o.length < 500; n++)
        o += " " + l[n];
    }
  }
  if (e) {
    no = no || e.n;
    x2 = e.x;
    j = x2 ? [e.j] : [...new Set([...j.filter((k) => Math.abs(midi(k) - midi(e.j)) < 5 * 864e5), e.j])];
    s = e.s || s;
  } else if (j.length) j = j.filter((k) => Math.abs(midi(k) - midi(j[0])) < 5 * 864e5);
  if (!no || !j.length || (!e && !x2 && !o)) return null;
  /* un recueil contient plusieurs actes : il n'en est pas un */
  if (!e && !x2) {
    let n = new Set();
    for (let t of utiles2.slice(ou + 1)) {
      if (t.length > 400 || RENVOIE.test(t)) continue;
      let m = (sorte ? ACTE_AUTRE : ACTE_NO).exec(t);
      m && m.index < 60 && n.add(cleActe(m[sorte ? 2 : 1]));
    }
    n.delete(cleActe(no));
    if (n.size > 1) return null;
  }
  e && et.t && et.t.length > 5 && (o = propre(et.t));
  o = propre(o)
    .replace(/\s*(?:[ée]taient pr[ée]sents\b.*)$/i, "")
    .replace(/[\s;,]+$/, "")
    .slice(0, 400);
  let a = {
    n: propre(no)
      .toUpperCase()
      .replace(/^([A-Z]+)\s*(?=\d)/, "$1 "),
    j: [...new Set(j)].sort().slice(-4),
  };
  s && (a.s = majuscule(s.toLowerCase()));
  x2 && (a.x = 1);
  sorte && (a.g = sorte);
  e && e.p && (a.p = e.p);
  e && e.c && (a.c = e.c);
  e && e.r && (a.r = e.r);
  return { a, o, jour: e ? e.j : a.j.includes(jour2) ? jour2 : a.j[0] };
}
/* le titre rangé dans un PDF est souvent celui d'un ancien modèle : il ne sert que si le texte le confirme */
function titreConfirme(t, blocs) {
  t = propre(t || "")
    .replace(/^microsoft (?:word|excel|powerpoint) - /i, "")
    .replace(/\.(?:docx?|xlsx?|pptx?|pdf|odt)$/i, "");
  let mots = [
    ...new Set(
      plierMot(t)
        .split(" ")
        .filter((m) => m.length > 3 && !/^\d+$/.test(m)),
    ),
  ];
  if (mots.length < 2 || t.length > 200) return "";
  let texte3 =
    " " +
    plier(
      blocs
        .filter((b) => b[0] !== "pg")
        .slice(0, 40)
        .map((b) => b[1])
        .join(" ")
        .slice(0, 6e3),
    ).replace(/ +/g, " ") +
    " ";
  return mots.filter((m) => texte3.includes(" " + m)).length >= 0.8 * mots.length ? t : "";
}
function poserActe(d) {
  let et = d.et || {};
  delete d.et;
  delete d.A;
  if (!d.b || (!d.b.length && !et.k) || d.f || /^(excel|mail|lien|autre)$/.test(famille(d))) return;
  let r = lireActe(d.b, et);
  if (r) {
    d.A = r.a;
    r.o && (d.o = (r.a.x ? "Annexe : " : "") + r.o);
    d.l = midi(r.jour);
  } else if (et.t && !d.o && nomPeuClair(titreDepuisNom(d.n))) {
    let t = titreConfirme(et.t, d.b);
    t && (d.o = t);
  }
}
/* les actes cités : « n° E04 du 17 octobre 2024 » dans une phrase qui parle de délibération */
var ACTE_CITE = new RegExp(
  "n\\s?[°º]\\s?([A-Z]{1,2})\\s?-?0*(\\d{1,3})(?!\\d)([^.;]{0,90}?)(?<!\\p{L})(?:du|en date du)\\s+(\\d{1,2})(?:er)?\\s+(" +
    MOIS_LIT +
    ")\\s+((?:19|20)\\d\\d)",
  "giu",
);
function actesCites(t) {
  let l = [],
    d = t.search(/d[ée]lib[ée]ration/i);
  if (d < 0) return l;
  for (let m of t.matchAll(ACTE_CITE)) {
    if (m.index < d || /n\s?[°º]/.test(m[3]) || m[1] !== m[1].toUpperCase()) continue;
    let j = m[6] + "-" + p2(moisDe(m[5])) + "-" + p2(m[4]);
    l.push({
      n: m[1] + " " + p2(m[2]),
      cle: "DELIB-" + m[1] + m[2] + "-" + j,
      j,
      t: midi(j),
      i: m.index,
      long: m[0].length,
      dit: /commission permanente|session|conseil/i.test(t.slice(d, m.index) + m[3])
        ? /commission permanente/i.test(m[3] + t.slice(Math.max(d, m.index - 60), m.index))
          ? "commission permanente"
          : "session"
        : "",
    });
  }
  return l;
}
var sansNumero = (A) => /^0*$/.test(A.n),
  clesDeActe = (A) => (sansNumero(A) ? [] : A.j.map((j) => "DELIB-" + cleActe(A.n) + "-" + j)),
  TOUCHE = [
    [/abrog/, "abrogation"],
    [/(?<!\p{L})retir(?:er|e|ee?s?|es)(?!\p{L})|retrait/u, "retrait"],
    [/annul/, "annulation"],
    [/remplac/, "remplacement"],
    [/rectifi/, "rectification"],
    [/modifi/, "modification"],
    [/prolong|prorog/, "prolongation"],
    [/complet(?:er|ee?s?)(?!\p{L})/u, "complément"],
  ],
  motTouche = (t) => {
    let s = sansAccent2(t).replace(/(?:modifi|rectifi|complet)ee?s?\s+(?:par|le)\b/g, " ");
    let l = TOUCHE.map(([re, n]) => [s.search(re), n])
      .filter((x2) => x2[0] >= 0)
      .sort((a, b) => a[0] - b[0]);
    return l.length ? l[0][1] : "";
  };
/* le même sujet : mêmes mots dans l'objet, sans les années ni les rangs. L'ancienne décision reste valable. */
function sujetDeActe(o) {
  let l = [...new Set(noyau(o).l.filter((m) => !/^\d+(?:e|er|ere|eme|nd|nde)?$/.test(m)))].sort();
  return l.length > 2 ? l.join(" ") : "";
}
function poserActes() {
  let docs = E.bazar.docs,
    par = new Map(),
    A = {
      par,
      principal: new Map(),
      annexes: new Map(),
      suites: new Map(),
      touches: new Map(),
      sujets: new Map(),
      sujetDe: new Map(),
      politiques: new Map(),
      n: 0,
    },
    mettre = (m, k, v) => {
      m.has(k) ? m.get(k).includes(v) || m.get(k).push(v) : m.set(k, [v]);
    },
    original = (i2) => (E.liens.get(i2) || {}).genre !== "copie",
    l = docs.filter((d) => d.A && original(d.i));
  /* le même jour, la commission permanente et la session numérotent chacune leurs actes : E 02 peut exister deux fois */
  let mots = (d) =>
      new Set(
        plierMot(d.o || "")
          .split(" ")
          .filter((m) => m.length > 4),
      ),
    acteVise = (cle, d, dit) => {
      let c = (par.get(cle) || []).filter((k) => k !== d.i);
      if (c.length < 2) return c[0];
      let cp = /commission permanente/i,
        b = dit ? c.filter((k) => cp.test(docs[k].A.s || "") === cp.test(dit)) : c;
      if (b.length === 1) return b[0];
      let ici = mots(d),
        n = c.map((k) => [[...mots(docs[k])].filter((m) => ici.has(m)).length, k]).sort((a, b2) => b2[0] - a[0]);
      return n[0][0] > n[1][0] + 1 ? n[0][1] : void 0;
    };
  E.actes = null;
  if (!l.length) return;
  for (let d of l)
    if (!d.A.x) {
      A.n++;
      for (let k of clesDeActe(d.A)) mettre(par, k, d.i);
    }
  for (let d of l) {
    if (d.A.x) {
      let k = sansNumero(d.A) ? void 0 : acteVise(clesDeActe(d.A)[0], d, d.A.s || "");
      k !== void 0 && (A.principal.set(d.i, k), mettre(A.annexes, k, d.i));
      continue;
    }
    let s = d.o ? sujetDeActe(d.o) : "";
    s && (mettre(A.sujets, s, d.i), A.sujetDe.set(d.i, s));
    d.A.p && mettre(A.politiques, d.A.p, d.i);
    for (let [g, t] of d.b) {
      if (g === "pg" || t.length > 6e3 || RENVOIE.test(t)) continue;
      let c = actesCites(t);
      if (!c.length) continue;
      let v = motTouche(t);
      if (!v) continue;
      for (let x2 of c) {
        let k = acteVise(x2.cle, d, x2.dit);
        if (k === void 0 || k === d.i || x2.j >= d.A.j[0]) continue;
        let deja = A.suites.get(k) || [];
        deja.some((y) => y.i === d.i) ||
          (deja.push({ i: d.i, v, phrase: t.length > 340 ? t.slice(0, t.lastIndexOf(" ", 320)) + " …" : t }),
          A.suites.set(k, deja),
          mettre(A.touches, d.i, k));
      }
    }
  }
  for (let [k, s] of A.sujets) s.length < 2 ? A.sujets.delete(k) : s.sort((a, b) => docs[b].l - docs[a].l);
  for (let s of A.suites.values()) s.sort((a, b) => docs[b.i].l - docs[a.i].l);
  E.actes = A;
}
/* un dossier fait surtout d'actes s'ouvre sur les politiques, les autres sur les affaires */
var surtoutDesActes = () => !!E.actes && E.actes.n > E.bazar.docs.length / 3,
  numeroActe = (d) => (d.A.g || "Délibération") + (sansNumero(d.A) ? "" : " " + d.A.n),
  jourActe = (d) => jourLong2(d.l),
  seanceActe = (d) => (d.A.s ? d.A.s + " du " : "Séance du ") + jourActe(d),
  suitesDe = (d) => (E.actes && E.actes.suites.get(d.i)) || [],
  sujetsDe = (d) => {
    let A = E.actes,
      s = A && A.sujetDe.get(d.i);
    return (s && A.sujets.get(s)) || [];
  };
function noteActe(d) {
  if (!d.A) return "";
  if (d.A.x) return "Avec la délibération" + (sansNumero(d.A) ? " du " + jourActe(d) : " " + d.A.n);
  return numeroActe(d) + (suitesDe(d).length ? ", modifiée depuis" : "");
}
/* dans la liste : la délibération devant son annexe, la décision la plus récente devant les précédentes sur le même sujet */
var DEMANDE_ACTE =
  /(?<!\p{L})(d[ée]lib|r[ée]solution|vot[ée]|d[ée]cision|d[ée]cid|commission permanente|session|assembl[ée]e|abrog|annexe)/iu;
function actesDevant(res) {
  let A = E.actes || { principal: new Map() };
  if (!res.resultats.length || !res.resultats.some((r) => r.p.doc.A)) return;
  let par = new Map(res.resultats.map((r) => [r.p.doc.i, r])),
    change = !1,
    precis = (res.voulu && res.voulu.a) || res.idees.some((i2) => i2.cles || i2.annee),
    devant = (r, k) => {
      let b = k === void 0 || k === r.p.doc.i ? null : par.get(k);
      b && b.total <= r.total && b.manque.length <= r.manque.length && ((b.total = r.total * 1.001), (change = !0));
    };
  let no = res.idees.find((i2) => i2.cles && i2.cles[0].startsWith("a:")),
    jour2 = res.idees.find((i2) => i2.cles && i2.cles[0].startsWith("j:"));
  let haut = res.resultats[0].total;
  if (no && jour2)
    for (let r of res.resultats)
      r.p.reperes.has(no.cles[0]) &&
        r.p.jours.has(jour2.cles[0]) &&
        ((r.total = haut * (!r.p.doc.A || r.p.doc.A.x ? 1.2 : jour2.cles[0].slice(2) === isoJour(r.p.doc.l) ? 1.4 : 1.3)), (change = !0));
  for (let r of [...res.resultats]) {
    let d = r.p.doc;
    if (!d.A) continue;
    if (d.A.x) devant(r, A.principal.get(d.i));
    else if (!precis) {
      let s = sujetsDe(d);
      s.length && devant(r, s[0]);
    }
  }
  /* à égalité, le document de travail passe devant l'acte, sauf si la question parle d'une décision */
  if (!no && !DEMANDE_ACTE.test(res.voulu ? res.voulu.mots : "")) {
    let tete = res.resultats.reduce((a, b) => (b.total > a.total ? b : a));
    if (tete.p.doc.A) {
      let autre = res.resultats
        .filter((x2) => !x2.p.doc.A && x2.manque.length <= tete.manque.length && x2.total >= 0.88 * tete.total)
        .sort((a, b) => b.total - a.total)[0];
      autre && ((autre.total = tete.total * 1.001), (change = !0));
    }
  }
  if (change) {
    res.resultats.sort((a, b) => b.total - a.total);
    let k = res.resultats.findIndex((r, i2) => i2 > 1 && r.total < 0.3 * res.resultats[0].total);
    res.coupure = k < 0 ? res.resultats.length : k;
  }
}
/* « délibération E05 du 16 juin 2023 », « E 05 » : le numéro devient une clé, s'il existe dans le dossier */
function numeroDemande(q, idees2, connu) {
  let seul = /^\s*[A-Z]{1,2}[ -]?\d{1,3}\s*$/.test(q),
    dit = /(?<!\p{L})d[ée]lib/iu.test(q),
    date = /\d\s*\/\s*\d|(?:19|20)\d\d/.test(q);
  if (!seul && !dit && !date) return q;
  return q.replace(
    dit
      ? /(?<![\p{L}\d-])(?:n\s?[°ºo]\s?)?([a-z]{1,2})[ -]?0*(\d{1,3})(?![\p{L}\d]|[-/.]\d)/giu
      : /(?<![\p{L}\d-])(?:n\s?[°ºo]\s?)?([A-Z]{1,2})[ -]?0*(\d{1,3})(?![\p{L}\d]|[-/.]\d)/gu,
    (m, a, b) => {
      let c = "a:" + a.toUpperCase() + b;
      if (!connu(c) || idees2.some((i2) => i2.cles && i2.cles[0] === c)) return m;
      idees2.push({ exact: plierMot(a + " " + p2(b)), autres: [], affiche: a.toUpperCase() + " " + p2(b), cles: [c] });
      return " ";
    },
  );
}
function carteActe(d, aller) {
  if (!d.A) return null;
  let A = E.actes,
    docs = E.bazar.docs,
    k = d.A.x && A ? A.principal.get(d.i) : void 0,
    suites = suitesDe(d),
    sujets = sujetsDe(d).filter((i2) => i2 !== d.i),
    neuve = sujets.length && docs[sujets[0]].l > d.l ? docs[sujets[0]] : null,
    annexes = ((A && A.annexes.get(d.i)) || []).map((i2) => docs[i2]),
    touches = ((A && A.touches.get(d.i)) || []).map((i2) => docs[i2]),
    lien = (x2) => bouton("lien", numeroActe(x2) + " du " + jourActe(x2), () => aller(x2)),
    pol = d.A.p && A && A.politiques.get(d.A.p);
  let lignes2 = lignesDeLActe(d);
  return el(
    "div",
    { classe: "avis acte" },
    el("b", { texte: d.A.x ? "Annexe de la délibération" + (sansNumero(d.A) ? "" : " " + d.A.n) : numeroActe(d) }),
    el(
      "p",
      {},
      seanceActe(d) + ".",
      pol && pol.length > 1
        ? [
            " ",
            bouton("lien", d.A.p + " : les " + pol.length + " décisions", () =>
              montrerGroupe(
                d.A.p,
                pol.map((i2) => docs[i2]),
                d,
              ),
            ),
          ]
        : d.A.p
          ? " " + d.A.p + "."
          : "",
    ),
    k !== void 0 &&
      el(
        "p",
        {},
        bouton("lien", "Ouvrir la délibération", () => aller(docs[k])),
      ),
    suites.length > 0 &&
      el(
        "div",
        { classe: "suites" },
        el("b", {
          texte: suites.length > 1 ? suites.length + " décisions plus récentes y touchent" : "Une décision plus récente y touche",
        }),
        el(
          "ul",
          {},
          suites.slice(0, 6).map((s) => el("li", {}, lien(docs[s.i]), el("small", { texte: majuscule(s.v) + " : " + s.phrase }))),
        ),
      ),
    touches.length > 0 &&
      el(
        "p",
        {},
        "Elle revient sur : ",
        touches.slice(0, 6).map((x2, n) => [n ? ", " : "", lien(x2)]),
        ".",
      ),
    neuve && el("p", {}, "Décision plus récente sur le même sujet : ", lien(neuve), "."),
    sujets.length > (neuve ? 1 : 0) &&
      el(
        "details",
        {},
        el("summary", { texte: sujets.length + 1 + " décisions sur ce sujet" }),
        el(
          "ul",
          {},
          [d, ...sujets.map((i2) => docs[i2])]
            .sort((a, b) => b.l - a.l)
            .slice(0, 40)
            .map((x2) => el("li", {}, x2 === d ? el("strong", { texte: numeroActe(x2) + " du " + jourActe(x2) }) : lien(x2))),
        ),
      ),
    lignes2.length > 0 &&
      el(
        "details",
        { open: lignes2.length < 6 },
        el("summary", { texte: pluriel(lignes2.length, "dossier suivi", "dossiers suivis") + " dans « " + titre(lignes2[0].x) + " »" }),
        el(
          "ul",
          {},
          lignes2.map((x2) =>
            el(
              "li",
              {},
              bouton("lien", x2.n, () => lancer(x2.n)),
              x2.dit ? " " + x2.dit : "",
            ),
          ),
        ),
      ),
    annexes.length > 0 &&
      el(
        "p",
        {},
        annexes.length > 1 ? "Ses annexes : " : "Son annexe : ",
        annexes.slice(0, 8).map((x2, n) => [n ? ", " : "", bouton("lien", nomComplet(x2), () => aller(x2))]),
        ".",
      ),
  );
}
/* à l'accueil : les décisions rangées par thème, quand les étiquettes des actes le permettent */
function parPolitique() {
  let A = E.actes;
  if (!A || A.politiques.size < 2 || E.lecture) return null;
  let docs = E.bazar.docs,
    l = [...A.politiques].filter((x2) => x2[1].length > 1).sort((a, b) => b[1].length - a[1].length);
  if (l.length < 2) return null;
  let li = ([p, ids]) =>
      el(
        "li",
        {},
        bouton("piste", p + " (" + ids.length + ")", () =>
          montrerGroupe(
            p,
            ids.map((i2) => docs[i2]).sort((a, b) => b.l - a.l),
          ),
        ),
      ),
    z = el("ul", { classe: "essayer" }, l.slice(0, 8).map(li));
  l.length > 8 &&
    z.append(
      el(
        "li",
        {},
        bouton("lien", "Voir les " + l.length + " thèmes", (e) => {
          e.currentTarget.parentNode.remove();
          z.append(...l.slice(8).map(li));
        }),
      ),
    );
  return rubrique("Les décisions, par thème", z);
}
async function etiquettesPdf(pdf) {
  try {
    let i2 = (await pdf.getMetadata()).info || {},
      t = (x2) => (typeof x2 === "string" ? x2.slice(0, 600) : "");
    return { t: t(i2.Title), s: t(i2.Subject), k: t(i2.Keywords), a: t(i2.Author) };
  } catch {
    return {};
  }
}
/* ---- Un tableau de suivi et les décisions parlent des mêmes dossiers : leur numéro fait le lien */
function colonneNumero(t) {
  return t.plats.findIndex(
    (p, k) =>
      p &&
      !COL_RANG.test(p) &&
      !COL_PERSONNE.test(p) &&
      !/(libelle|intitule|objet|description)/.test(p) &&
      !sorteDeColonne(t, k).date &&
      sorteDeColonne(t, k).long < 25 &&
      numerosDe(t, k),
  );
}
var clesDeNumero = (n) => {
    let l = reperes(n)
      .flatMap((x2) => x2[2])
      .filter((c) => c.startsWith("r:") && c.length > 7);
    return l.length ? [l.sort((a, b) => b.length - a.length)[0]] : [];
  },
  DOSSIER = [
    [/prolong|prorog/, "Délai prolongé"],
    [/transf/, "Transfert"],
    [/abrog|annul|(?<!\p{L})retir/u, "Annulation ou retrait"],
    [/modifi|rectifi/, "Modification"],
    [/attribu|accord|allou|octro/, "Attribution"],
  ];
function blocDuRepere(p, cle) {
  let i2 = (p.reperes.get(cle) || []).find((x2) => x2 >= 0);
  if (i2 === void 0) return "";
  let a = 0,
    z = p.debuts.length - 1;
  for (; a < z;) {
    let m = (a + z + 1) >> 1;
    p.debuts[m] <= i2 ? (a = m) : (z = m - 1);
  }
  return (p.doc.b[a] || ["", ""])[1];
}
function decisionsDuDossier(n) {
  if (!E.actes || !E.index || !n) return [];
  let cles = clesDeNumero(n);
  if (!cles.length) return [];
  return [...E.index.reperes(cles)]
    .map((i2) => E.bazar.docs[i2])
    .filter((d) => d && d.A && !d.A.x && (E.liens.get(d.i) || {}).genre !== "copie")
    .sort((a, b) => b.l - a.l)
    .slice(0, 4)
    .map((d) => {
      let t = blocDuRepere(E.prepares[d.i], cles[0]),
        s = sansAccent2(t),
        m = DOSSIER.find(([re]) => re.test(s));
      return { d, mot: m ? m[1] : "Cité", phrase: t.length > 300 ? t.slice(0, t.lastIndexOf(" ", 280)) + " …" : t };
    });
}
/* dans l'autre sens : les lignes de tableau dont parle une décision */
var RANGS = new WeakMap();
function rangsDuTableau(d, t) {
  let m = RANGS.get(t);
  if (m) return m;
  m = new Map();
  let k = colonneNumero(t);
  if (k >= 0)
    for (let i2 of t.lignes) {
      let c = clesDeNumero((d.b[i2][1].split("\t")[k] || "").trim())[0];
      c && !m.has(c) && m.set(c, i2);
    }
  RANGS.set(t, m);
  return m;
}
function lignesDeLActe(d) {
  if (!d.A || d.A.x || !E.index) return [];
  let l = [],
    cles = [...E.prepares[d.i].reperes.keys()].filter((c) => c.startsWith("r:") && c.length > 7),
    t0 = performance.now();
  if (!cles.length || cles.length > 300) return [];
  for (let x2 of E.bazar.docs) {
    if (famille(x2) !== "excel" || plusRecent(x2) || (E.liens.get(x2.i) || {}).genre === "copie") continue;
    if (performance.now() - t0 > 400) break;
    for (let t of tableauxDe(x2).slice(0, 4)) {
      if (estNominatif(t)) continue;
      let R = rangsDuTableau(x2, t),
        dire = (re) => t.plats.findIndex((c, k) => re.test(c) && !COL_PERSONNE.test(c) && !sorteDeColonne(t, k).nombre),
        no = colonneNumero(t),
        ici = cles.filter((c) => R.has(c));
      if (!ici.length) continue;
      let cols = [
        dire(/(^| )(tiers|client|fournisseur|beneficiaire|commune|collectivite|association|structure)( |$)/),
        dire(/(^| )(statut|etat|avancement)( |$)/),
      ].filter((k, n, l2) => k >= 0 && l2.indexOf(k) === n);
      for (let c of ici) {
        let r = x2.b[R.get(c)][1].split("\t");
        l.push({
          x: x2,
          n: r[no].trim(),
          dit: cols
            .map((k) => (r[k] || "").trim())
            .filter(Boolean)
            .join(", "),
        });
        if (l.length >= 20) return l;
      }
    }
  }
  return l;
}
/* les élus présents, leurs pouvoirs et la signature figurent dans chaque acte : ce n'est pas une donnée à signaler */
function sansLesElus(d, t) {
  if (!d.A) return t;
  if (/^\W{0,3}(?:[ée]taient pr[ée]sents|absents?|excus[ée]s)/i.test(t)) return "";
  return t
    .replace(
      /(?:vu le rapport de|compte tenu d\p{L}+ (?:pouvoirs?|votes?|abstentions?))[^,;]*[,;]?(?:\s*(?:et )?par (?:M\.|Mme|Madame|Monsieur)[^,;]*[,;]?)*/giu,
      " ",
    )
    .replace(/(?:M\.|Mme|Madame|Monsieur)\s+[^.,;\d]{2,60}?,?\s+(?:vice-)?pr[ée]sidente?(?!\p{L})/giu, " ")
    .replace(/repr[ée]sent[ée]e? par (?:M\.|Mme|Madame|Monsieur)\s+[^.,;\d]{2,60}[,;]/giu, " ");
}
/* tout, les documents de travail ou les délibérations : le choix vaut pour la question en cours */
function trierSortes(q, res) {
  let k = plierMot(q),
    l = regrouper(res.resultats, E.liens),
    actes = l.filter((r) => r.p.doc.A).length,
    n = l.length,
    s = E.sorte && E.sorte.q === k ? E.sorte.quoi : "tout";
  E.sorte = actes && actes < n ? { q: k, quoi: s, n, actes } : null;
  if (!E.sorte || s === "tout") return;
  res.resultats = res.resultats.filter((r) => !!r.p.doc.A === (s === "actes"));
  let c = res.resultats.findIndex((r, i2) => i2 > 1 && r.total < 0.3 * res.resultats[0].total);
  res.coupure = c < 0 ? res.resultats.length : c;
}
function choixSorte() {
  let s = E.sorte;
  if (!s) return null;
  let b = (quoi, t, n) =>
    bouton(
      "",
      t + " (" + n.toLocaleString("fr-FR") + ")",
      () => {
        E.sorte = { ...s, quoi };
        autres = 0;
        ouverte = null;
        rechercher();
        let x2 = document.querySelector('.sortes [data-sorte="' + quoi + '"]');
        x2 && x2.focus();
      },
      { "data-sorte": quoi, "aria-pressed": String(s.quoi === quoi) },
    );
  return el(
    "div",
    { classe: "sortes", role: "group", "aria-label": "Montrer" },
    b("tout", "Tout", s.n),
    b("travail", "Documents de travail", s.n - s.actes),
    b("actes", E.bazar.docs.some((d) => d.A && d.A.g) ? "Décisions" : "Délibérations", s.actes),
  );
}
