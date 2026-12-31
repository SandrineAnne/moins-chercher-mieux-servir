/* Petits outils : fabriquer un élément de page, garder un réglage, emballer et déballer un dossier lu. */
var insecable = (t) =>
  String(t)
    .replace(/« /g, "« ")
    .replace(/ ([»?!:;])/g, " $1");
function el(nom, props = {}, ...enfants) {
  let e = document.createElement(nom);
  for (let [cle, v] of Object.entries(props))
    if (!(v == null || v === !1))
      if (cle === "classe") e.className = v;
      else if (cle === "texte") e.textContent = insecable(v);
      else if (cle === "style") for (let [p, x2] of Object.entries(v)) e.style.setProperty(p, x2);
      else cle.startsWith("sur") ? e.addEventListener(cle.slice(3), v) : e.setAttribute(cle, v === !0 ? "" : v);
  for (let x2 of enfants.flat(4)) x2 != null && x2 !== !1 && e.append(x2);
  return e;
}
var bouton = (classe, texte3, action, plus = {}) => el("button", { type: "button", classe, surclick: action, ...plus }, insecable(texte3)),
  pluriel = (n, un, des) => n.toLocaleString("fr-FR") + " " + (n > 1 ? des : un);
function surligner(texte3, zones2) {
  let f = document.createDocumentFragment(),
    p = 0,
    net2 = (t) => t.replace(/\t+/g, "  |  ");
  for (let [d, a] of zones2) (d > p && f.append(net2(texte3.slice(p, d))), f.append(el("mark", { texte: texte3.slice(d, a) })), (p = a));
  return (p < texte3.length && f.append(net2(texte3.slice(p))), f);
}
var espace = "",
  memoireDe = (nom) => {
    espace = nom ? nom + "." : "";
  },
  memoire = {
    lire(cle, defaut) {
      try {
        let v = localStorage.getItem("bazar-compris." + espace + cle);
        return v === null ? defaut : JSON.parse(v);
      } catch {
        return defaut;
      }
    },
    ecrire(cle, v) {
      try {
        return (localStorage.setItem("bazar-compris." + espace + cle, JSON.stringify(v)), !0);
      } catch {
        return !1;
      }
    },
  };
function telecharger(nom, contenu, type) {
  let u = URL.createObjectURL(new Blob([contenu], { type })),
    a = el("a", { href: u, download: nom });
  (document.body.append(a), a.click(), a.remove(), setTimeout(() => URL.revokeObjectURL(u), 6e4));
}
var E = {
    mode: "vide",
    bazar: null,
    prepares: [],
    index: null,
    surIndex: null,
    equiv: preparerEquivalences([]),
    sigles: [],
    liens: new Map(),
    fil: null,
    surFil: null,
    fichiers: new Map(),
    adresses: new Map(),
    lie: "",
    lecture: null,
  },
  maintenant = () => (E.mode === "exemple" ? E.bazar.date : Date.now());
function prete(d) {
  return Object.assign(preparer(d), { blocs: d.b, jour: d.F ? d.F.t : 0, objet: d.o });
}
function reindexer() {
  let l = E.prepares;
  ((E.index = null),
    indexerDoucement(l, () => E.prepares !== l).then((x2) => {
      !x2 || E.prepares !== l || E.index || ((E.index = x2), E.surIndex && E.surIndex());
    }));
}
async function tendreLeFil() {
  let docs = E.bazar.docs,
    liens = E.liens,
    g = tendre(docs, liens),
    perime = () => E.liens !== liens || E.lecture;
  if (((E.fil = null), await new Promise((s) => setTimeout(s, 0)), perime())) return;
  let t = performance.now(),
    r = g.next();
  for (; !r.done;) {
    if (performance.now() - t > 14) {
      if ((await new Promise((s) => setTimeout(s, 0)), perime())) return;
      t = performance.now();
    }
    r = g.next();
  }
  ((E.fil = r.value), poserFamilles(), poserActes(), poserUnivers(), E.surFil && E.surFil());
}
function commencerIndex() {
  ((E.index = new Lexique()), E.prepares.forEach((p, i2) => E.index.poser(i2, p)));
}
function poserDocument(i2, d) {
  ((E.prepares[i2] = prete(d)), E.index && E.index.poser(i2, E.prepares[i2]));
}
function dater2(d) {
  d.F = fraicheur(d, maintenant(), 3, jourPropre(d));
}
function charger(bazar, mode) {
  ((E.bazar = bazar),
    (E.mode = mode),
    bazar.docs.forEach((d, i2) => {
      d.i = i2;
      let t = intitule(d.n, d.b);
      ((d.T = t.titre), (d.D = t.date), dater2(d));
    }),
    memoireDe(mode === "exemple" ? "exemple" : plierMot(bazar.racine || "")),
    (E.liens = E.liensAuto = relier(bazar.docs)),
    (E.fam = null),
    (bazar.foi = choixRetenus("foi", bazar.foi, mode)),
    poserFamillesTot());
  let deja = new Map(E.prepares.map((p) => [p.doc, p])),
    avant = E.prepares;
  ((E.prepares = bazar.docs.map((d) => {
    let p = deja.get(d);
    return p && p.blocs === d.b && p.jour === (d.F ? d.F.t : 0) && p.objet === d.o ? p : prete(d);
  })),
    (!E.index || avant.length !== E.prepares.length || avant.some((p, i2) => p !== E.prepares[i2])) && reindexer(),
    (E.sigles = E.lecture ? [] : apprendre(bazar.docs)),
    (bazar.univers = bazar.univers ?? (mode === "session" ? memoire.lire("univers", void 0) : void 0)),
    (E.universVu = !E.lecture && bazar.univers === void 0 && parleDeCollectivites(bazar.docs)),
    (E.equiv = preparerEquivalences([
      ...lireEquivalences(
        bazar.equiv ||
          EQUIVALENCES_DEPART.join(`
`),
      ),
      ...E.sigles,
      ...motsDeLUnivers(),
    ])),
    (E.fil = null),
    (E.actes = null),
    (E.missions = null),
    (E.reponse = null),
    (bazar.regles = { ...(mode === "session" ? reglesSaines(memoire.lire("regles", {})) : {}), ...reglesSaines(bazar.regles) }),
    E.lecture || tendreLeFil());
}
function relier(docs) {
  return parentes(
    docs.map((d) => {
      let t = (d.b || [])
        .filter((b) => b[0] !== "pg")
        .map((b) => b[1])
        .join(" ");
      return { c: d.c, n: d.n, t: d.F ? d.F.t : 0, h: t.length >= 80 ? t.length + t : "" };
    }),
  );
}
function oublierFichiers() {
  (E.adresses.forEach((u) => URL.revokeObjectURL(u)), (E.adresses = new Map()));
}
function emballer(b) {
  let net2 = {
      v: 1,
      version: b.version,
      date: b.date,
      racine: b.racine,
      titre: b.titre,
      referent: b.referent,
      equiv: b.equiv,
      univers: b.univers,
      regles: reglesPartagees(b),
      neuf: b.neuf
        ? {
            depuis: b.neuf.depuis,
            nouveaux: b.neuf.nouveaux.filter((c) => b.docs.some((d) => d.c === c)),
            modifies: b.neuf.modifies.filter((c) => b.docs.some((d) => d.c === c)),
            retires: [],
          }
        : void 0,
      normaux: b.normaux ? Object.fromEntries(Object.entries(b.normaux).filter(([c]) => b.docs.some((d) => d.c === c))) : void 0,
      foi: foiPartagee(b),
      docs: b.docs.map(({ i: i2, T: T2, D, F, ancien, ...d }) => d),
    },
    o = gzipSync(strToU8(JSON.stringify(net2)), { level: 9 }),
    s = "";
  for (let i2 = 0; i2 < o.length; i2 += 32768) s += String.fromCharCode.apply(null, o.subarray(i2, i2 + 32768));
  return btoa(s);
}
function deballer(texte3) {
  let s = atob(texte3.trim()),
    o = new Uint8Array(s.length);
  for (let i2 = 0; i2 < s.length; i2++) o[i2] = s.charCodeAt(i2);
  return JSON.parse(strFromU8(gunzipSync(o)));
}
var RUBRIQUES = [
    ["cles", /^mots? cles?$/],
    ["bref", /^(en bref|a quoi ca sert|objet|quand l utiliser)$/],
    ["etapes", /^(marche a suivre|etapes|que faire)$/],
    ["docs", /^(documents? (associes?|utiles?|types?)|pieces( utiles| a joindre)?|courriers? types?)$/],
    ["gestes", /^((dans )?(le |l )?(logiciel|application|outil)( [a-z0-9 ]{2,30})?|dans [a-z0-9]{3,20})$/],
    ["savoir", /^(a savoir|points? de vigilance|attention)$/],
    ["valide", /^(validee?( le| par)?|validation|mise a jour)$/],
  ],
  estFiche = (nom) => /^\s*fiche[ _-]*action/i.test(nom);
function lireFiche(nom, blocs) {
  let f = { titre: "", cles: [], bref: [], etapes: [], docs: [], gestes: [], logiciel: "", savoir: [], valide: "" },
    rubrique2 = "";
  for (let [genre, texte3] of blocs) {
    if (genre === "pg" || !texte3) continue;
    let deux = /^([^:]{3,40}):\s*(.*)$/.exec(texte3),
      cherche = plierMot(deux ? deux[1] : texte3),
      r = RUBRIQUES.find((x2) => x2[1].test(cherche));
    if (r) {
      ((rubrique2 = r[0]),
        rubrique2 === "gestes" &&
          (f.logiciel = (deux ? deux[1] : texte3)
            .trim()
            .replace(/^dans\s+/i, "")
            .replace(/^logiciel\s+/i, "")),
        deux && deux[2] && ajouter2(f, rubrique2, deux[2]));
      continue;
    }
    if (!rubrique2) {
      f.titre || (f.titre = texte3.replace(/^fiche[ _-]*action\s*[-–:]?\s*/i, ""));
      continue;
    }
    ajouter2(f, rubrique2, texte3);
  }
  return (f.titre || (f.titre = nom.replace(/^\s*fiche[ _-]*action\s*[-–_:]?\s*/i, "")), f);
}
function ajouter2(f, rubrique2, texte3) {
  rubrique2 === "cles"
    ? f.cles.push(
        ...texte3
          .split(/[,;]/)
          .map((t) => t.trim())
          .filter(Boolean),
      )
    : rubrique2 === "valide"
      ? (f.valide = f.valide || texte3)
      : f[rubrique2].push(texte3.replace(/^\s*(?:\d{1,2}[.)]|[-•–])\s*/, ""));
}
function relier2(citation, docs, dossier) {
  let c = plierMot(citation.replace(/\.(docx?|pdf|xlsx?|pptx?|odt|msg)\b.*$/i, ""));
  if (c.length < 4) return null;
  let candidats = docs.filter((d) => !d.f).map((d) => ({ d, n: plierMot(d.n) })),
    memes = candidats.filter((x2) => x2.n === c),
    proches = memes.length ? memes : candidats.filter((x2) => x2.n.includes(c) || (c.includes(x2.n) && x2.n.length > 8));
  return (
    proches.sort((a, b) => (b.d.c.startsWith(dossier) ? 1 : 0) - (a.d.c.startsWith(dossier) ? 1 : 0) || a.n.length - b.n.length),
    proches.length ? proches[0].d : null
  );
}
var JOUR3 = 864e5,
  texteDe = (d) =>
    (d.b || [])
      .filter((b) => b[0] !== "pg")
      .map((b) => b[1])
      .join(" ");
function nouveautes(avant, docs, date) {
  if (!avant || !Array.isArray(avant.docs) || !avant.docs.length) return null;
  let vieux = new Map(avant.docs.filter((d) => d && typeof d.c == "string").map((d) => [d.c, d])),
    textes = new Set(avant.docs.map((d) => (d ? texteDe(d) : "")).filter((t) => t.length >= 80)),
    ici = new Set(docs.map((d) => d.c)),
    nouveaux = [],
    modifies = [];
  for (let d of docs) {
    let v = vieux.get(d.c),
      t = texteDe(d);
    v
      ? (d.s === "ok" && v.s === "ok" ? texteDe(v) !== t : Math.abs((d.m || 0) - (v.m || 0)) > JOUR3 && !(d.p && d.p === v.p)) &&
        modifies.push(d.c)
      : (t.length >= 80 && textes.has(t)) || nouveaux.push(d.c);
  }
  let maintenant2 = new Set(docs.map(texteDe).filter((t) => t.length >= 80)),
    retires = avant.docs
      .filter((d) => d && !ici.has(d.c) && !(texteDe(d).length >= 80 && maintenant2.has(texteDe(d))))
      .map((d) => d.n)
      .filter((n) => typeof n == "string");
  return { depuis: Number(avant.date) || date, nouveaux, modifies, retires };
}
function lireAncien(octets) {
  try {
    let m = /<script id="donnees-bazar"[^>]{0,60}>\s*([A-Za-z0-9+/=]{20,90000000})\s*</.exec(new TextDecoder("latin1").decode(octets));
    if (!m) return null;
    let s = atob(m[1]),
      o = new Uint8Array(s.length);
    for (let i2 = 0; i2 < s.length; i2++) o[i2] = s.charCodeAt(i2);
    if (new DataView(o.buffer).getUint32(o.length - 4, !0) > 2e8) return null;
    let g = JSON.parse(strFromU8(gunzipSync(o))),
      T2 = (x2, n) => (typeof x2 == "string" ? x2.slice(0, n) : "");
    return !g || !Array.isArray(g.docs)
      ? null
      : {
          date: Number(g.date) || 0,
          version: T2(g.version, 20),
          regles: reglesSaines(g.regles),
          racine: T2(g.racine, 200),
          titre: T2(g.titre, 200),
          equiv: T2(g.equiv, 6e4),
          univers: typeof g.univers == "boolean" ? g.univers : void 0,
          referent: T2(g.referent, 200),
          normaux: g.normaux && typeof g.normaux == "object" ? g.normaux : void 0,
          foi: foiSaine(g.foi),
          docs: g.docs,
        };
  } catch {
    return null;
  }
}
function annonceEquipe(n, docs, titre2) {
  let nom = (c) => {
      let d = docs.find((x2) => x2.c === c);
      return d ? (d.f ? d.f.titre : d.o || d.T || d.n) : c;
    },
    l = [],
    bloc = (t, x2) => {
      x2.length &&
        l.push("", t, ...x2.slice(0, 25).map((y) => "- " + y), ...(x2.length > 25 ? ["- et " + (x2.length - 25) + " autres"] : []));
    };
  return (
    bloc("Nouveau :", n.nouveaux.map(nom)),
    bloc("Mis à jour :", n.modifies.map(nom)),
    bloc("Retiré :", n.retires),
    [
      "Bonjour,",
      "",
      "« " + titre2 + " » vient d’être mis à jour.",
      ...l,
      "",
      "Pour l’ouvrir : le même fichier que d’habitude, dans le dossier.",
      "",
      "Bonne journée,",
    ].join(`
`)
  );
}
