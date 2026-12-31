/* L’index : ranger les mots, les numéros et les dates de chaque document, apprendre les sigles du dossier. */
function regrouper(resultats, liens) {
  let rang = new Map(resultats.map((r) => [r.p.doc.i, r])),
    sortie = [];
  for (let r of resultats) {
    let l = liens.get(r.p.doc.i),
      bon = l && rang.get(l.vers);
    bon ? (bon.autres = bon.autres || []).push({ r, genre: l.genre }) : (r.vieux = l || null);
  }
  for (let r of resultats) {
    let l = liens.get(r.p.doc.i);
    (!l || !rang.has(l.vers)) && sortie.push(r);
  }
  return sortie;
}
var variantes = (t) => (t.includes("oe") ? [t, t.replace(/oe/g, "œ")] : [t]),
  Lexique = class {
    constructor() {
      ((this.mots = new Map()), (this.ranges = null));
    }
    poser(i2, p) {
      let vus = new Set((p.titre + p.dossier + p.cles + p.genre + p.plie + " " + [...p.annees].join(" ")).split(" "));
      for (let c of p.reperes.keys()) vus.add("#" + c);
      for (let v of p.valeurs || []) vus.add(v);
      for (let m of vus) {
        if (!m) continue;
        let l = this.mots.get(m);
        l ? l[l.length - 1] !== i2 && l.push(i2) : (this.mots.set(m, [i2]), (this.ranges = null));
      }
    }
    *commencent(debut) {
      let r = this.ranges || (this.ranges = [...this.mots.keys()].sort()),
        a = 0,
        b = r.length;
      for (; a < b;) {
        let m = (a + b) >> 1;
        r[m] < debut ? (a = m + 1) : (b = m);
      }
      for (; a < r.length && r[a].startsWith(debut); a++) yield r[a];
    }
    contient(debut) {
      return variantes(debut).some((v) => !this.commencent(v).next().done);
    }
    a(mot) {
      return this.mots.has(mot);
    }
    reperes(cles) {
      return new Set(cles.flatMap((c) => this.mots.get("#" + c) || []));
    }
    documents(terme) {
      let s = new Set();
      for (let v of variantes(terme)) {
        let mot = v.split(" ").reduce((x2, y) => (y.length > x2.length ? y : x2), "");
        for (let m of this.commencent(mot)) for (let i2 of this.mots.get(m)) s.add(i2);
      }
      return s;
    }
  };
function indexer(prepares) {
  let l = new Lexique();
  return (prepares.forEach((p, i2) => l.poser(i2, p)), l);
}
async function indexerDoucement(prepares, arret, tranche = 14) {
  let l = new Lexique(),
    t = performance.now();
  for (let i2 = 0; i2 < prepares.length; i2++)
    if ((l.poser(i2, prepares[i2]), performance.now() - t > tranche)) {
      if ((await new Promise((r) => setTimeout(r, 0)), arret())) return null;
      t = performance.now();
    }
  return (l.commencent("").next(), l);
}
var MOIS = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"],
  NOMS = "janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[uû]t|septembre|octobre|novembre|d[ée]cembre",
  p2 = (n) => String(n).padStart(2, "0"),
  moisDe = (t) =>
    MOIS.indexOf(
      t
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, ""),
    ) + 1,
  TOUT = new RegExp(
    [
      `(?<![\\p{L}\\d])(?:(\\d{1,2})(?:er)?\\s+)?(${NOMS})\\s+((?:19|20)\\d\\d)(?!\\d)`,
      "(?<![\\d]|\\d[./-])(\\d{1,2})([./-])(\\d{1,2})\\5((?:19|20)?\\d\\d)(?![./-]?\\d)",
      "(?<!\\d)((?:19|20)\\d\\d)([-_.])(0[1-9]|1[0-2])\\9(0[1-9]|[12]\\d|3[01])(?!\\d)",
      "(?<![\\d.,\\p{L}-])(\\d{1,3}(?:[ .\\u00a0\\u202f]\\d{3})+)(?:,(\\d{1,2}))?(?![\\d])",
      "(?<![\\p{L}\\d])([a-z]{1,5}[-_/.]?)?(\\d{2,4}[-_/](?!janv|f[ée]vr|mars|avr|mai|juin|juil|ao[uû]t|sept|oct|nov|d[ée]c)[a-z]{1,5}[-_/]\\d{2,6}(?![\\da-z])|\\d[\\da-z]*(?:[-_/.]\\d[\\da-z]*){0,4})(?:,(\\d{1,2})(?!\\d))?(?!\\p{L})(\\s?(?:€|euros?\\b|eur\\b))?",
    ].join("|"),
    "giu",
  ),
  UTILE = /\d{4}|\d[ .\u00a0\u202f]\d{3}|\d[./-]\d|\d[a-z]?\d{3}/i,
  jour = (a, m, j) => (m >= 1 && m <= 12 && j >= 1 && j <= 31 ? ["j:" + a + "-" + p2(m) + "-" + p2(j), "m:" + a + "-" + p2(m)] : []);
function numeros(lettres, corps) {
  let l = lettres.toLowerCase().replace(/[^a-z]/g, ""),
    parts = corps.toLowerCase().split(/[-_/.]/),
    formes = new Set([parts.join(""), parts.map((x2) => x2.replace(/^0+(?=\d)/, "")).join("")]),
    s = [];
  for (let f of formes) f.replace(/\D/g, "").length < 4 || (s.push("r:" + f), l && s.push("r:" + l + f));
  return s;
}
function reperes(texte3, max2 = 3e3) {
  let l = [];
  if (!UTILE.test(texte3)) return l;
  TOUT.lastIndex = 0;
  let m;
  for (; l.length < max2 && (m = TOUT.exec(texte3));) {
    let cles = [];
    if (m[2]) {
      let a = m[3],
        mm = moisDe(m[2]);
      cles = m[1] ? jour(a, mm, +m[1]) : ["m:" + a + "-" + p2(mm)];
    } else if (m[4]) {
      let a = m[7].length === 2 ? (+m[7] > 60 ? "19" : "20") + m[7] : m[7];
      ((cles = jour(a, +m[6], +m[4])), cles.length || (cles = numeros("", m[4] + "-" + m[6] + "-" + m[7])));
    } else if (m[8]) cles = jour(m[8], +m[10], +m[11]);
    else if (m[12]) {
      let n = m[12].replace(/\D/g, "").replace(/^0+/, "");
      ((cles = ["n:" + n]), m[13] && +m[13] && cles.push("n:" + n + "," + m[13].padEnd(2, "0")));
    } else if (m[15]) {
      let seul = /^\d+$/.test(m[15]) && !m[14],
        annee2 = seul && /^(19|20)\d\d$/.test(m[15]);
      (seul &&
        m[15].length >= 4 &&
        m[15].length <= 9 &&
        (!annee2 || m[17]) &&
        (cles.push("n:" + m[15].replace(/^0+/, "")), m[16] && +m[16] && cles.push("n:" + m[15] + "," + m[16].padEnd(2, "0"))),
        annee2 || cles.push(...numeros(m[14] || "", m[15])));
      let d = seul && /^((?:19|20)\d\d)(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/.exec(m[15]);
      d && cles.push(...jour(d[1], +d[2], +d[3]));
    }
    (cles.length && l.push([m.index, m.index + m[0].length, cles]), m[0].length || TOUT.lastIndex++);
  }
  return l;
}
var demandeEnReperes = (q) =>
    q.replace(/(^|[^\d])((?:[a-z]{1,4}[-_/.]?|n\s?[°ºo]\s?)(?:19|20)\d\d) (\d{2,6})(?![\d ]*(?:€|euro|\d))/giu, "$1$2-$3"),
  AN = "((?:19|20)\\d\\d)",
  PERIODES = [
    [new RegExp(`\\b(?:entre|de|du)\\s+${AN}\\s+(?:et|à|a|au)\\s+${AN}\\b`, "iu"), (m) => [+m[1], +m[2]]],
    [new RegExp(`(?<![\\d-])${AN}\\s?[-–]\\s?${AN}(?![\\d-])`, "u"), (m) => [+m[1], +m[2]]],
    [new RegExp(`\\b(?:depuis|à partir de|a partir de|dès)\\s+(?:l['’]année\\s+)?${AN}\\b`, "iu"), (m) => [+m[1], 9999]],
    [new RegExp(`(?<!\\p{L})apr[èe]s\\s+${AN}\\b`, "iu"), (m) => [+m[1] + 1, 9999]],
    [new RegExp(`(?<!\\p{L})avant\\s+${AN}\\b`, "iu"), (m) => [0, +m[1] - 1]],
    [new RegExp(`(?<!\\p{L})jusqu['’](?:en|à|a|au)\\s+${AN}\\b`, "iu"), (m) => [0, +m[1]]],
  ];
function periode(q) {
  for (let [re, lire] of PERIODES) {
    let m = re.exec(q);
    if (!m) continue;
    let [de, a] = lire(m);
    if (de <= a) return { reste: q.replace(m[0], " "), de, a };
  }
  return { reste: q, de: 0, a: 0 };
}
var RECENT = new RegExp(
  "(?<!\\p{L})(?:(?:la |le |les |l['’])?(?:derni[èe]re?s?|plus r[ée]cente?s?)|derni[èe]re?s? en date|en cours|actuel(?:le)?s?)(?!\\p{L})",
  "giu",
);
function demandeRecent(q) {
  let reste = q.replace(RECENT, " ");
  return reste !== q && new RegExp("\\p{L}{3}", "u").test(reste) ? { reste, recent: !0 } : { reste: q, recent: !1 };
}
var PETITS = /^(?:de|du|des|d|la|le|les|l|a|au|aux|et|en|sur|pour|par|dans|ou|sous|un|une)$/,
  initiales = (mots, sigle) => {
    let k = 0,
      dedans = 0;
    return (
      mots.forEach((m, i2) => {
        if (k < 0) return;
        if (m[0] !== sigle[k]) {
          PETITS.test(m) || (k = -99);
          return;
        }
        k++;
        let ou = 1;
        for (; k < sigle.length && !mots.slice(i2 + 1).some((x2) => x2[0] === sigle[k]) && (ou = m.indexOf(sigle[k], ou)) > 0;)
          (k++, dedans++, ou++);
      }),
      k === sigle.length && dedans <= sigle.length * 0.4
    );
  };
function apprendre(docs) {
  let vus = new Map(),
    noter2 = (sigle, nom) => {
      let cle = sigle + "|" + plierMot(nom),
        v = vus.get(cle) || { sigle, nom, n: 0 };
      (v.n++, vus.set(cle, v));
    };
  for (let d of docs)
    for (let [g, t] of d.b || []) {
      if (g === "pg" || t.indexOf("(") < 0) continue;
      let texte3 = t.length > 4e3 ? t.slice(0, 4e3) : t;
      for (let m of texte3.matchAll(new RegExp("\\(\\s?((?:\\p{Lu}\\.?){2,9})\\s?\\)", "gu"))) {
        let sigle = plierMot(m[1].replace(/\./g, "")),
          mots = [...texte3.slice(Math.max(0, m.index - 110), m.index).matchAll(/[\p{L}\d]+/gu)];
        for (let n = 2; n <= Math.min(mots.length, sigle.length * 2 + 2); n++) {
          let l = mots.slice(-n);
          if (
            !(plierMot(l[0][0])[0] !== sigle[0] || PETITS.test(plierMot(l[0][0]))) &&
            initiales(
              l.map((x2) => plierMot(x2[0])),
              sigle,
            )
          ) {
            noter2(
              m[1],
              texte3.slice(Math.max(0, m.index - 110)).slice(l[0].index, mots[mots.length - 1].index + mots[mots.length - 1][0].length),
            );
            break;
          }
        }
      }
      for (let m of texte3.matchAll(new RegExp("(?<!\\p{L})(\\p{Lu}{2,9})\\s?\\(\\s?([^()]{6,110}?)\\s?\\)", "gu"))) {
        let mots = [...m[2].matchAll(/[\p{L}\d]+/gu)].map((x2) => plierMot(x2[0]));
        mots.length > 1 && initiales(mots, plierMot(m[1])) && noter2(m[1], m[2]);
      }
    }
  let par = new Map();
  for (let v of vus.values()) par.set(v.sigle, [...(par.get(v.sigle) || []), v]);
  return [...par.values()]
    .map((l) => l.sort((a, b) => b.n - a.n))
    .filter((l) => l.length < 2 || l[0].n >= 3 * l[1].n)
    .map((l) => Object.assign([l[0].sigle, l[0].nom], { sigle: !0 }));
}
var COUPLES =
    "louer location|payer paiement|construire construction|detruire destruction|ouvrir ouverture|fermer fermeture|acheter achat|vendre vente|elire election|inscrire inscription|preter pret|entretenir entretien|conduire conduite|recevoir reception|resoudre resolution|couvrir couverture|peindre peinture|refaire refection|accueillir accueil|ceder cession|conclure conclusion|resilier resiliation|nommer nomination|embaucher embauche|employer emploi|deplacer deplacement|permettre permission permis|interdire interdiction|voter vote|refuser refus|accorder accord|signer signature|assurer assurance|dissoudre dissolution|deliberer deliberation|decider decision|demissionner demission"
      .split("|")
      .map((x2) => x2.split(" ")),
  FINS = ["cation", "ation", "ition", "ateur", "atrice", "ement", "age", "ure", "er", "ir", "e", "ee", "eur", "euse", "ant", ""];
function memeFamille(mot, existe) {
  if (mot.length < 5 || /\d/.test(mot)) return [];
  let s = new Set();
  for (let c of COUPLES) c.includes(mot) && c.forEach((x2) => x2 !== mot && existe(x2) && s.add(x2));
  let fin2 = new RegExp("((?<=i)cation|ation|ition|ateur|atrice|ement|age|ure|er|ir|eur|euse)s?$").exec(mot);
  if (fin2) {
    let base = mot.slice(0, fin2.index);
    if (base.length >= 4) {
      for (let f of FINS)
        if (!(base + f === mot || (f.length < 2 && base.length < 6)))
          for (let x2 of [base + f, base + f + "s"]) x2 !== mot && existe(x2) && s.add(base + f);
    }
  }
  return [...s].filter((x2) => !x2.startsWith(mot)).slice(0, 5);
}
