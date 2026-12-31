/* Le fil rouge : suivre les renvois (« votre lettre du 2 février ») et réunir les pièces d’une même affaire. */
var JOUR2 = 864e5,
  sansAccent2 = (t) =>
    t
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase(),
  PIECES = {
    courrier: "lettre",
    deliberation: "délibération",
    arrete: "arrêté",
    convention: "convention",
    avenant: "avenant",
    contrat: "contrat",
    marche: "marché",
    devis: "devis",
    facture: "facture",
    bon: "bon de commande",
    decision: "décision",
    seance: "compte rendu",
    reference: "pièce",
  },
  MOTS =
    "bons? de commande|comptes? rendus?|proces[- ]verba(?:l|ux)|deliberations?|conventions?|courriers?|decisions?|avenants?|contrats?|factures?|arretes?|lettres?|demandes?|marches?|devis|refs?|references?",
  genreDe = (mot) =>
    /^bon/.test(mot)
      ? "bon"
      : /^(compte|proces)/.test(mot)
        ? "seance"
        : /^(courrier|lettre|demande)/.test(mot)
          ? "courrier"
          : /^ref/.test(mot)
            ? "reference"
            : mot === "devis"
              ? mot
              : mot.replace(/s$/, ""),
  MOIS3 = "janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre",
  DATE = `(?:\\d{1,2}(?:er)?\\s(?:${MOIS3})(?:\\s(?:19|20)\\d\\d)?|\\d{1,2}[/.]\\d{1,2}[/.](?:19|20)\\d\\d)`,
  NUM = "(?:n\\s?[°ºo]\\s?|numero\\s|:\\s?)([a-z]{0,4}[-_/. ]?\\d[\\da-z]*(?:[-_/.]\\d[\\da-z]*){0,4})",
  RENVOI = new RegExp(
    `\\b(${MOTS})\\b((?:(?!\\b(?:${MOTS})\\b)[^.;:!?]){0,60}?)(?:${NUM}([^.;!?]{0,24}?\\b(?:du|en date du|le)\\s(${DATE}))?|\\b(?:du|en date du)\\s(${DATE}))`,
    "g",
  ),
  AUTRE_CHOSE =
    /\b(compter|jusqu|echeance|expir|fin|periode|effet|avant|apres|vigueur|decret|loi|code|article|ministeriel\w*|interministeriel\w*|prefectoral\w*|prefet|prefete|ministre|conseil d.etat|recue?s?|session|semaine|budget)\b/,
  propre2 = (n) =>
    n
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "-")
      .replace(/^-|-$/g, ""),
  numero = (n) => {
    let x2 = propre2(n).replace(/(^|-)0+(?=\d)/g, "$1");
    return x2.replace(/\D/g, "").length >= 3 ? x2 : "";
  },
  jourDe = (t) => Math.floor(t / JOUR2);
function lireJour(t) {
  let m = /(\d{1,2})[/.](\d{1,2})[/.](\d{4})/.exec(t) || new RegExp(`(\\d{1,2})(?:er)?\\s(${MOIS3})\\s(\\d{4})`).exec(t);
  if (!m) return 0;
  let mois = /\d/.test(m[2]) ? +m[2] - 1 : MOIS3.split("|").indexOf(m[2]),
    x2 = Date.UTC(+m[3], mois, +m[1], 12);
  return mois < 12 && +m[1] > 0 && new Date(x2).getUTCDate() === +m[1] ? x2 : 0;
}
function dater(texte3, repere) {
  let t = lireDate(texte3);
  if (t || !repere) return t;
  let an = new Date(repere).getUTCFullYear();
  for (let a of [an, an - 1]) {
    let x2 = lireDate(texte3 + " " + a);
    if (x2 && x2 <= repere + JOUR2) return x2;
  }
  return 0;
}
var RENVOIE = /^\W{0,3}(vu|consid[ée]rant|par|selon|suite|en r[ée]ponse|conform[ée]ment)\b/i,
  EN_TETE = new RegExp(`^\\W{0,3}(?:${MOTS})\\b.{0,80}$`);
var estListe = (d) =>
  /^(xlsx?|xlsm|ods|csv)$/.test(d.e) &&
  (d.b || []).slice(0, 60).filter((b) => b[0] === "tr" && b[1].split("\t").filter(Boolean).length > 3).length > 7;
function piece(d) {
  if (d.A && !d.A.x)
    return {
      genre: "deliberation",
      nums: new Set([...clesDeActe(d.A), numero(d.A.n)].filter(Boolean)),
      jours: new Set(d.A.j.map((j) => jourDe(midi(j)))),
      l: d.l,
    };
  let blocs = (estListe(d) ? [] : d.b || []).filter((b) => b[0] !== "pg").map((b) => b[1]),
    tete = blocs.slice(0, 40).map((t) => t.slice(0, 240)),
    nom = sansAccent2(
      d.n.replace(/_/g, " ") +
        " . " +
        (d.o || "") +
        " . " +
        tete
          .slice(0, 2)
          .filter((t) => !RENVOIE.test(t))
          .join(" . "),
    ),
    m = new RegExp(`\\b(${MOTS})\\b`).exec(nom.replace(/\bdemande/g, "")),
    lettre =
      estLettre(d) || (!m && !!dateDeCourrier((d.b || []).slice(0, 10)) && tete.slice(0, 14).some((t) => /^\W{0,3}objet\s?:/i.test(t))),
    genre = lettre ? "courrier" : m && genreDe(m[1]) !== "reference" ? genreDe(m[1]) : "",
    nums = new Set(),
    jours = new Set(),
    chercher2 = (t, tout) => {
      let re = new RegExp(
        (tout ? "" : `^\\W{0,3}(?:objet\\W{1,4})?(?:(?:nos?|n\\/)\\s?)?(?:n\\s?[°ºo]\\s(?:de )?)?(?:${MOTS})?[^.;]{0,30}?`) + NUM,
        tout ? "g" : "",
      );
      for (let x2 of tout ? t.matchAll(re) : [re.exec(t)]) x2 && numero(x2[1]) && nums.add(numero(x2[1]));
    };
  chercher2(sansAccent2(d.n), !0);
  let long = /\b([a-z]{0,3}[-_]?\d{2,4}(?:[-_/.]\d{2,4}){1,2})\b/.exec(sansAccent2(d.n));
  (long && numero(long[1]) && !lireDate(long[1]) && nums.add(numero(long[1])),
    tete.forEach((t, i2) => {
      let s = sansAccent2(t);
      /^\W{0,3}(vu|considerant|par|selon|suite|en reponse|conformement)\b/.test(s) ||
        ((i2 < 2 || new RegExp(`^\\W{0,3}(?:objet\\W{1,4})?(?:nos?\\s|n\\/)?(?:${MOTS}|n\\s?[°ºo])`).test(s)) && chercher2(s, !1));
    }));
  let l = d.l || (estListe(d) ? 0 : dateDeCourrier(d.b || []));
  return (
    l && jours.add(jourDe(l)),
    d.D && lireDate(d.D) && jours.add(jourDe(lireDate(d.D))),
    tete.slice(0, 14).forEach((t, i2) => {
      let s = sansAccent2(t);
      if (/^\W{0,3}(vu|considerant|par|selon|suite|en reponse|conformement|vos? ref)\b/.test(s)) return;
      i2 && !EN_TETE.test(s) && (s = s.replace(RENVOI, " "));
      let x2 = new RegExp((i2 < 3 ? "" : "^.{0,40}\\b(?:seance|reunion|date|signe|fait|etabli)\\w*.{0,30}?") + `\\b(${DATE})`).exec(s),
        j = x2 && lireDate(x2[1]);
      j && jours.add(jourDe(j));
    }),
    { genre, nums, jours, l }
  );
}
var PIECE = new WeakMap();
function pieceDe(d) {
  let x2 = d.b && PIECE.get(d.b);
  if (x2 && x2.n === d.n && x2.o === d.o) return x2.p;
  let p = piece(d);
  return (d.b && PIECE.set(d.b, { n: d.n, o: d.o, p }), p);
}
var DATEES = /^(courrier|facture|devis|deliberation|bon|arrete|decision|seance|avenant)$/;
function jourPropre(d) {
  if (d.l) return d.l;
  let p = pieceDe(d);
  return DATEES.test(p.genre) && p.jours.size ? ([...p.jours][0] + 0.5) * JOUR2 : 0;
}
function renvois(d, soi = piece(d), repere = soi.l || (d.F ? d.F.t : 0)) {
  let vus = new Map();
  for (let [g, brut] of d.b || []) {
    if (g === "pg" || brut.length < 8 || !/\d/.test(brut)) continue;
    let s = sansAccent2(brut.slice(0, 6e3)).replace(/[\s\u00a0\u202f]/g, " "),
      memeLongueur = s.length === Math.min(6e3, brut.length);
    for (let c of actesCites(brut))
      soi.nums.has(c.cle) ||
        vus.has(c.cle) ||
        vus.set(c.cle, { genre: "deliberation", num: c.n.replace(" ", ""), cle: c.cle, t: c.t, phrase: autour(brut, c.i, c.long) });
    for (let m of s.matchAll(RENVOI)) {
      let entre = m[2] + (m[4] || "");
      if (m[3] && /^delib/.test(m[1]) && [...vus.keys()].some((k) => k.startsWith("DELIB-" + cleActe(m[3]) + "-"))) continue;
      if (AUTRE_CHOSE.test(entre)) continue;
      let genre = genreDe(m[1]),
        num = m[3] ? numero(m[3]) : "",
        date = m[5] || m[6],
        t = date ? dater(date, repere) : 0;
      if (
        (!num && (!t || genre === "reference")) ||
        (num && soi.nums.has(num)) ||
        (t && !num && soi.jours.has(jourDe(t)) && (genre === soi.genre || !soi.genre)) ||
        (t && repere && t > repere + 2 * JOUR2 && !num)
      )
        continue;
      let cle = num || genre + jourDe(t);
      if (vus.has(cle)) continue;
      let phrase = memeLongueur ? autour(brut, m.index, m[0].length) : brut.slice(0, 160);
      if (
        (vus.set(cle, {
          genre,
          num: m[3] ? propre2(m[3]) : "",
          cle: num,
          t,
          phrase,
          loi:
            genre === "arrete" &&
            !num &&
            RENVOIE.test(brut) &&
            /^[\s,]*(?:modifie\w* )?(?:relatif|portant|fixant|pris |definissant|precisant)/.test(s.slice(m.index + m[0].length)),
        }),
        vus.size >= 40)
      )
        return [...vus.values()];
    }
  }
  return [...vus.values()];
}
function autour(t, i2, n) {
  let debut = Math.max(0, t.lastIndexOf(".", i2 - 1) + 1, i2 - 90),
    fin2 = Math.min(t.length, i2 + n + 70);
  return ((debut > 0 && t[debut - 1] !== "." ? "… " : "") + t.slice(debut, fin2).trim() + (fin2 < t.length ? " …" : "")).replace(
    /\s+/g,
    " ",
  );
}
var NOMBRES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, douze: 12, quinze: 15 },
  COMBIEN = `(\\d{1,2}|${Object.keys(NOMBRES).join("|")})(?:\\s?\\(\\d{1,2}\\))?`,
  combien = (t) => NOMBRES[t] || +t || 0,
  JOUR_PLEIN = `(\\d{1,2}(?:er)?\\s(?:${MOIS3})\\s(?:19|20)\\d\\d|\\d{1,2}[/.]\\d{1,2}[/.](?:19|20)\\d\\d)`,
  FIN = new RegExp(
    `(?:prend(?:ra)? fin|se termin\\w+|expir\\w+|s'acheve\\w*|arriv\\w+ a (?:echeance|terme)|echeance|terme|jusqu'au|soit au)\\s?(?:est |fixee? )?(?:le |au |: ?)?${JOUR_PLEIN}`,
    "g",
  ),
  LIMITE = new RegExp(`(?:avant le|au plus tard le|date limite[^.;]{0,40}?(?:le |: ?|au ))\\s?${JOUR_PLEIN}`, "g"),
  DUREE = new RegExp(
    `(?:\\bpour|\\bduree|\\bperiode d[e'])[^.;]{0,28}?\\b${COMBIEN}\\s(ans?|annees?|mois)\\b[^.;]{0,60}?(?:a compter|a partir|a dater|a effet|prenant effet)\\s(?:du|des|de|au|le)\\s${JOUR_PLEIN}`,
    "g",
  ),
  PREAVIS = new RegExp(`preavis d[e'][^.;]{0,20}?\\b${COMBIEN}\\s(mois|semaines?|jours)`),
  TACITE = /tacite(?:ment)?\s(?:re)?(?:conduct|condui|renouvel)|(?:reconduct|renouvel|reconduit)[^.;]{0,40}tacite/,
  plusMois = (t, n) => {
    let d = new Date(t),
      j = d.getUTCDate();
    return (
      d.setUTCDate(1),
      d.setUTCMonth(d.getUTCMonth() + n),
      d.setUTCDate(Math.min(j, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())),
      d.getTime()
    );
  };
function echeances(d, soi = piece(d)) {
  let l = [],
    poser = (x2) => {
      x2.t && !l.some((y) => y.genre === x2.genre && Math.abs(y.t - x2.t) < 3 * JOUR2) && l.push(x2);
    },
    blocs = (d.b || []).filter((b) => b[0] !== "pg" && b[1].length > 10),
    plat = blocs.map((b) =>
      sansAccent2(b[1].slice(0, 6e3))
        .replace(/[\s\u00a0\u202f]/g, " ")
        .replace(/’/g, "'"),
    ),
    contrat = /^(convention|avenant|contrat|marche)$/.test(soi.genre);
  if (
    (plat.forEach((s, i2) => {
      if (!/\d{4}/.test(s)) return;
      let phrase = (m) => autour(blocs[i2][1], m.index, m[0].length);
      if (contrat) for (let m of s.matchAll(FIN)) poser({ t: lireJour(m[1]), genre: "fin", phrase: phrase(m) });
      for (let m of s.matchAll(LIMITE)) poser({ t: lireJour(m[1]), genre: "limite", phrase: phrase(m) });
    }),
    !contrat)
  )
    return l.slice(0, 6);
  plat.forEach((s, i2) => {
    for (let m of s.matchAll(DUREE)) {
      let debut = lireJour(m[3]),
        n = combien(m[1]) * (m[2] === "mois" ? 1 : 12);
      debut &&
        n &&
        poser({ t: plusMois(debut, n) - JOUR2, mois: n, genre: "fin", calcule: !0, phrase: autour(blocs[i2][1], m.index, m[0].length) });
    }
  });
  let tout = plat.join(" . "),
    fins = l.filter((x2) => x2.genre === "fin");
  if (
    fins.length &&
    TACITE.test(tout) &&
    !/(sans|pas de|exclu\w* (?:toute )?|aucune) (?:possibilite de )?tacite|ne [^.;]{0,30}tacite/.test(tout)
  ) {
    let p = PREAVIS.exec(tout),
      f = fins.sort((a, b) => b.t - a.t)[0],
      pas = f.mois || (/tacite[^.;]{0,80}(?:d.un an|annuelle|chaque annee|d.annee en annee|par periodes? d.un an)/.test(tout) ? 12 : 0),
      ici = maintenant();
    f.tacite = !0;
    if (pas && f.t < ici - JOUR2) {
      let depart3 = f.t + JOUR2,
        n = 1;
      for (; plusMois(depart3, pas * n) - JOUR2 < ici - JOUR2 && n < 200;) n++;
      let suivante = { ...f, t: plusMois(depart3, pas * n) - JOUR2, calcule: !0 };
      (l.push(suivante), (f = suivante));
    }
    if (p) {
      let n = combien(p[1]),
        t = p[2] === "mois" ? plusMois(f.t, -n) : f.t - n * (/^sem/.test(p[2]) ? 7 : 1) * JOUR2;
      poser({ t, genre: "preavis", calcule: !0, phrase: phraseDe(blocs, plat, PREAVIS) });
    }
  }
  return l.slice(0, 6);
}
function phraseDe(blocs, plat, re) {
  let i2 = plat.findIndex((s) => re.test(s)),
    m = i2 < 0 ? null : re.exec(plat[i2]);
  return m ? autour(blocs[i2][1], m.index, m[0].length) : "";
}
var BANALS = new Set(
    "commune communes mairie maire monsieur madame lettre courrier objet reference place conseil municipal departement president presidente association service services dossier demande decision deliberation seance votre notre cette janvier fevrier mars avril juillet septembre octobre novembre decembre bonjour suite entre article euros".split(
      " ",
    ),
  ),
  MEME_NUMERO =
    /\b(dossiers?|operations?|chantiers?|affaires?|sinistres?|commandes?|engagements?|marches?|permis(?: de construire)?|declaration prealable|subventions?|conventions?|contrats?)\s(?:n\s?[°ºo]\s?|numero\s|ref(?:erence)?s?\s?:?\s?|:\s?)(\d{2,4}[-_/][a-z]{1,5}[-_/]\d{2,6}|[a-z]{0,4}[-_/. ]?\d[\da-z]*(?:[-_/.]\d[\da-z]*){0,4})/g,
  MOYEU = 12;
function* tendre(docs, liens) {
  let series = yield* reconnaitreSeries(docs, liens),
    tab = yield* reconnaitreTableaux(docs, liens),
    raisons = tab.raisons,
    editions;
  for (let [k, v] of tab.series) series.set(k, v);
  editions = reconnaitreEditions(docs, liens, series, tab.editions);
  yield;
  let parNum = new Map(),
    parJour = new Map(),
    soi = [],
    mettre = (m, k, i2) => {
      (m.has(k) || m.set(k, []), m.get(k).includes(i2) || m.get(k).push(i2));
    },
    tete = (i2) => (liens.has(i2) ? liens.get(i2).vers : i2);
  for (let i2 = 0; i2 < docs.length; i2++) {
    let p = pieceDe(docs[i2]);
    (soi.push(p),
      p.nums.forEach((n) => mettre(parNum, n, i2)),
      p.genre && p.jours.forEach((j) => mettre(parJour, p.genre + j, i2)),
      i2 % 100 === 99 && (yield));
  }
  let sortants = new Map(),
    absents = new Map(),
    dates = new Map(),
    voisins = new Map(),
    nouer = (a, b) => {
      a !== b &&
        (voisins.has(a) || voisins.set(a, new Set()),
        voisins.has(b) || voisins.set(b, new Set()),
        voisins.get(a).add(b),
        voisins.get(b).add(a));
    },
    mots = (d) =>
      new Set(
        sansAccent2(
          d.n +
            " " +
            (d.o || "") +
            " " +
            (d.b || [])
              .slice(0, 12)
              .map((b) => b[1])
              .join(" "),
        ).match(/[a-z]{5,}/g) || [],
      );
  for (let i2 = 0; i2 < docs.length; i2++) {
    let l = renvois(docs[i2], soi[i2]);
    for (let r of l) {
      let c = (r.cle && parNum.get(r.cle)) || [],
        memeGenre = c.filter((k) => r.genre === "reference" || !soi[k].genre || soi[k].genre === r.genre);
      ((c = memeGenre.length || r.cle.replace(/\D/g, "").length < 6 ? memeGenre : c),
        !c.length && r.t && !/^DELIB-/.test(r.cle) && (c = parJour.get(r.genre + jourDe(r.t)) || []));
      let t = [...new Set(c.filter((k) => k !== i2).map(tete))].filter((k) => k !== tete(i2));
      if (t.length > 1) {
        let ici = mots(docs[i2]),
          notes = t.map((k) => [[...mots(docs[k])].filter((m) => ici.has(m)).length, k]).sort((a, b) => b[0] - a[0]);
        r.vers = notes[0][0] > notes[1][0] + 1 ? notes[0][1] : -2;
      } else r.vers = t.length ? t[0] : c.length ? -2 : -1;
      (r.vers === -1 && r.loi && (r.genre = "reference"), r.vers >= 0 && nouer(tete(i2), r.vers));
    }
    for (let r of l) r.vers === -1 && r.genre !== "reference" && mettre(absents, r.cle || r.genre + jourDe(r.t), i2);
    l.length && sortants.set(i2, l);
    let e = echeances(docs[i2], soi[i2]);
    (e.length && dates.set(i2, e), i2 % 100 === 99 && (yield));
  }
  let communs = new Map();
  for (let i2 = 0; i2 < docs.length; i2++) {
    let d = docs[i2];
    if (/^(msg|eml)$/.test(d.e)) {
      let s = sansAccent2(d.n)
        .replace(/^(?:\s*(?:re|tr|fw|fwd)\s?[ _:-]\s*)+/, "")
        .replace(/[\s_()\d-]+$/, "")
        .replace(/[\s_]+/g, " ")
        .trim();
      s.length >= 12 && mettre(communs, "mail " + s, tete(i2));
    }
    for (let [g, t] of d.b || [])
      if (!(g === "pg" || t.length > 6e3 || !/\d{3}/.test(t)))
        for (let m of sansAccent2(t).matchAll(MEME_NUMERO)) {
          let n = numero(m[2]);
          n.replace(/\D/g, "").length >= 4 && (/[A-Z-]/.test(n) || m[2].length > 4) && mettre(communs, n, tete(i2));
        }
    i2 % 100 === 99 && (yield);
  }
  for (let l of communs.values()) if (l.length > 1 && l.length <= MOYEU) for (let k = 1; k < l.length; k++) nouer(l[0], l[k]);
  for (let [cle, l] of absents) {
    let t = [...new Set(l.map(tete))];
    if (t.length < 2 || t.length > MOYEU) continue;
    let sujets = /-\d|\d-|^\d/.test(cle) ? null : t.map((k) => mots(docs[k]));
    for (let a = 1; a < t.length; a++)
      for (let b = 0; b < a; b++)
        (!sujets || [...sujets[a]].filter((m) => sujets[b].has(m) && !BANALS.has(m)).length > 1) && nouer(t[a], t[b]);
  }
  return { voisins, sortants, dates, soi, tete, series, raisons, editions };
}
var jourDuDoc = (F, d, i2) => F.soi[i2].l || ([...F.soi[i2].jours][0] || 0) * JOUR2 || (d.F ? d.F.t : 0);
function filDe(F, docs, i2, max2 = 14) {
  let depart2 = F.tete(i2),
    pris = new Map([[depart2, 0]]),
    file = [depart2];
  for (; file.length && pris.size < max2;) {
    let a = file.shift(),
      v = F.voisins.get(a);
    if (!(!v || pris.get(a) >= 6 || (a !== depart2 && v.size > MOYEU)))
      for (let b of v) pris.has(b) || pris.size >= max2 || (pris.set(b, pris.get(a) + 1), file.push(b));
  }
  let l = [],
    manques = new Map();
  for (let k of pris.keys()) {
    let d = docs[k],
      hors = k !== depart2 && (F.voisins.get(k) || []).size > MOYEU;
    if ((l.push({ t: jourDuDoc(F, d, k), doc: d, ici: k === depart2, partout: hors }), !hors)) {
      for (let r of F.sortants.get(k) || []) {
        if (r.vers !== -1 || r.genre === "reference") continue;
        let c = r.cle || r.genre + jourDe(r.t);
        manques.has(c) ? manques.get(c).par.push(d) : manques.set(c, { t: r.t, manque: r, par: [d] });
      }
      for (let e of F.dates.get(k) || []) l.push({ t: e.t, echeance: e, doc: d });
    }
  }
  return [...l, ...manques.values()].sort((a, b) => (a.t || 1 / 0) - (b.t || 1 / 0) || (a.echeance ? 1 : 0) - (b.echeance ? 1 : 0));
}
function absentes(F, docs) {
  let vus = new Set(),
    l = [];
  for (let [i2, renvoisDe] of F.sortants)
    if (F.tete(i2) === i2)
      for (let r of renvoisDe) {
        let c = r.cle || r.genre + jourDe(r.t);
        r.vers !== -1 || r.genre === "reference" || vus.has(c) || (vus.add(c), l.push([docs[i2], r]));
      }
  return l;
}
function aVenir(F, docs, maintenant2, mois = 6) {
  let l = [];
  for (let [i2, dates] of F.dates)
    if (F.tete(i2) === i2)
      for (let e of dates)
        e.t >= maintenant2 - JOUR2 &&
          e.t <= plusMois(maintenant2, mois) &&
          !(e.genre === "fin" && dates.some((x2) => x2.genre === "preavis" && x2.t >= maintenant2 - JOUR2)) &&
          l.push({ ...e, doc: docs[i2] });
  return l.sort((a, b) => a.t - b.t);
}
var jourLong = (t) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
  nomPiece = (r) => PIECES[r.genre] + (r.num ? " n° " + r.num : "") + (r.t ? " du " + jourLong(r.t) : "");
function dansCombien(t, maintenant2) {
  let j = jourDe(t) - jourDe(maintenant2),
    n = Math.abs(j),
    dire = n < 60 ? n + (n > 1 ? " jours" : " jour") : n < 730 ? Math.round(n / 30.44) + " mois" : Math.floor(n / 365.25) + " ans";
  return j ? (j > 0 ? "dans " + dire : "il y a " + dire) : "aujourd’hui";
}
var p22 = (n) => String(n).padStart(2, "0");
function agenda(titre2, t, detail, maintenant2 = Date.now()) {
  let j = (x2) => {
      let d = new Date(x2);
      return "" + d.getUTCFullYear() + p22(d.getUTCMonth() + 1) + p22(d.getUTCDate());
    },
    net2 = (s) =>
      s
        .replace(/[\r\n\t]+/g, " ")
        .replace(/([\\;,])/g, "\\$1")
        .slice(0, 400);
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Bazar compris//FR",
      "BEGIN:VEVENT",
      "UID:" + j(t) + "-" + Math.abs([...(titre2 + detail)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)) + "@bazar-compris",
      "DTSTAMP:" + new Date(maintenant2).toISOString().replace(/[-:]|\.\d+/g, ""),
      "DTSTART;VALUE=DATE:" + j(t),
      "DTEND;VALUE=DATE:" + j(t + JOUR2),
      "SUMMARY:" + net2(titre2),
      "DESCRIPTION:" + net2(detail),
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:" + net2(titre2),
      "TRIGGER:-P14D",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].map((x2) =>
      x2.replace(
        /(.{60})(?=.)/gu,
        `$1\r
 `,
      ),
    ).join(`\r
`) +
    `\r
`
  );
}
function affaires(F, docs, mini = 3) {
  let vus = new Set(),
    l = [];
  for (let i2 of F.voisins.keys()) {
    if (vus.has(i2) || F.voisins.get(i2).size > MOYEU) continue;
    let groupe2 = [],
      file = [i2];
    for (vus.add(i2); file.length;) {
      let k = file.shift();
      groupe2.push(k);
      for (let v of F.voisins.get(k)) !vus.has(v) && F.voisins.get(v).size <= MOYEU && (vus.add(v), file.push(v));
    }
    if (groupe2.length < mini) continue;
    let t = groupe2.map((k) => jourDuDoc(F, docs[k], k)).filter(Boolean),
      manque = new Set(
        groupe2.flatMap((k) =>
          (F.sortants.get(k) || []).filter((r) => r.vers === -1 && r.genre !== "reference").map((r) => r.cle || r.genre + jourDe(r.t)),
        ),
      );
    l.push({
      docs: groupe2,
      absentes: manque.size,
      de: t.length ? Math.min(...t) : 0,
      a: t.length ? Math.max(...t) : 0,
      tete: [...groupe2].sort((a, b) => F.voisins.get(b).size - F.voisins.get(a).size || a - b)[0],
    });
  }
  return l.sort((a, b) => b.a - a.a);
}
