/* Les mots et les noms de fichiers : mettre à plat les accents, reconnaître un numéro de version, un brouillon, une copie. */
var TABLE = new Uint16Array(65536);
for (let i2 = 0; i2 < 65536; i2++) {
  if (i2 > 591 && (i2 < 7680 || i2 > 7935)) {
    TABLE[i2] = 32;
    continue;
  }
  let c = String.fromCharCode(i2).normalize("NFD").charAt(0).toLowerCase();
  TABLE[i2] = c.length === 1 && /[a-z0-9œæ]/.test(c) ? c.charCodeAt(0) : 32;
}
function plier(texte3) {
  let n = texte3.length,
    t = new Uint16Array(Math.min(n, 16384)),
    s = "";
  for (let i2 = 0; i2 < n; i2 += 16384) {
    let k = Math.min(16384, n - i2);
    for (let j = 0; j < k; j++) t[j] = TABLE[texte3.charCodeAt(i2 + j)];
    s += String.fromCharCode.apply(null, k === t.length ? t : t.subarray(0, k));
  }
  return s;
}
function plierMot(texte3) {
  return plier(texte3.normalize("NFC").replace(/œ/gi, "oe").replace(/æ/gi, "ae")).replace(/ +/g, " ").trim();
}
function racine(mot) {
  return mot.length > 4 && /[sx]$/.test(mot) ? mot.slice(0, -1) : mot;
}
var VIDES = new Set(
  "a au aux avec ce ces cette d dans de des du elle en est et eux il ils je l la le les leur lui ma mais me meme mes moi mon ne nos notre nous on ou par pas pour qu que qui s sa se ses son sur ta te tes toi ton tu un une vos votre vous c j m n t y ete etre ai as avons ont comment quand quoi quel quelle quels quelles combien faut faire fait dois doit doivent peut peux lequel laquelle".split(
    " ",
  ),
);
function propre(t) {
  return String(t)
    .normalize("NFC")
    .replace(/[\u00a0\u2007\u202f]/g, " ")
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f\u00ad\u200b-\u200d\ufeff]/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}
function titreDepuisNom(nom) {
  return propre(nom.replace(/\.[a-z0-9]{1,5}$/i, "").replace(/_/g, " "));
}
function extension(nom) {
  let m = /\.([a-z0-9]{1,5})$/i.exec(nom);
  return m ? m[1].toLowerCase() : "";
}
var estSommaire = (t) => /(?:\.{4}|…{2}|(?:\. ){4}|_{5})\s{0,3}\d{1,3}(?:\s|$)/.test(t),
  triNaturel = (a, b) => a.localeCompare(b, "fr", { numeric: !0, sensitivity: "base" });
function decouperDossier(dossier) {
  let m = /^\s*(\d{1,3})\s*[.\-_)]?\s+(.*)$/.exec(dossier) || /^\s*(\d{1,3})[.\-_)]\s*(.+)$/.exec(dossier);
  return m ? { numero: m[1], nom: m[2].trim() } : { numero: "", nom: dossier };
}
function distance(a, b, max2) {
  if (Math.abs(a.length - b.length) > max2) return max2 + 1;
  let avant = Array.from({ length: b.length + 1 }, (_, i2) => i2),
    plusTot = null;
  for (let i2 = 1; i2 <= a.length; i2++) {
    let ligne2 = [i2],
      mini = i2;
    for (let j = 1; j <= b.length; j++) {
      let cout = a[i2 - 1] === b[j - 1] ? 0 : 1,
        v = Math.min(avant[j] + 1, ligne2[j - 1] + 1, avant[j - 1] + cout);
      (plusTot && i2 > 1 && j > 1 && a[i2 - 1] === b[j - 2] && a[i2 - 2] === b[j - 1] && (v = Math.min(v, plusTot[j - 2] + 1)),
        (ligne2[j] = v),
        v < mini && (mini = v));
    }
    if (mini > max2) return max2 + 1;
    ((plusTot = avant), (avant = ligne2));
  }
  return avant[b.length];
}
function intitule(nom, blocs) {
  let t = nom,
    date = "",
    m = /^((?:19|20)\d{2})[-_. ]?(0[1-9]|1[0-2])[-_. ]?(0[1-9]|[12]\d|3[01])[-_. ]+(?=\S)/.exec(t);
  if ((m && ((date = m[3] + "/" + m[2] + "/" + m[1]), (t = t.slice(m[0].length))), t.length > 18 && !/\s/.test(t.trim()))) {
    let x2 = (blocs || []).slice(0, 12).find((b) => b[0] === "t"),
      y = x2 && x2[1].replace(/\s+/g, " ").trim();
    y &&
      y.length >= 10 &&
      y.length <= 120 &&
      /\s/.test(y) &&
      y.replace(/[^\p{L}\s]/gu, "").length > y.length * 0.8 &&
      !/www\.|https?:|@/i.test(y) &&
      (t = y);
  }
  return { titre: t.charAt(0).toUpperCase() + t.slice(1), date };
}
var ETATS = {
    ok: "Lu",
    scan: "Scan pas encore lu",
    protege: "Protégé par un mot de passe",
    ancien: "Format ancien",
    nom: "Nom seulement",
    vide: "Vide",
    erreur: "Illisible",
    attente: "Pas encore lu",
    gros: "Trop volumineux",
    coupe: "Fichier inaccessible pendant la lecture",
  },
  FAMILLES = {
    fiche: "Fiche action",
    pdf: "PDF",
    word: "Word",
    excel: "Excel",
    diapo: "Présentation",
    mail: "Mail",
    lien: "Lien",
    texte: "Texte",
    image: "Image",
    autre: "Autre",
  },
  PAR_EXTENSION = {
    pdf: "pdf",
    docx: "word",
    docm: "word",
    doc: "word",
    odt: "word",
    rtf: "word",
    dotx: "word",
    dot: "word",
    xlsx: "excel",
    xlsm: "excel",
    xls: "excel",
    ods: "excel",
    csv: "excel",
    pptx: "diapo",
    ppt: "diapo",
    odp: "diapo",
    msg: "mail",
    eml: "mail",
    url: "lien",
    lnk: "lien",
    txt: "texte",
    htm: "texte",
    html: "texte",
    jpg: "image",
    jpeg: "image",
    png: "image",
    gif: "image",
    tif: "image",
    tiff: "image",
  },
  famille = (doc) => (doc.f ? "fiche" : PAR_EXTENSION[doc.e] || "autre"),
  domaine = (doc) => (doc.c.includes("/") ? doc.c.split("/")[0] : "");
function parDossier(docs) {
  let m = new Map();
  for (let d of docs) {
    let k = domaine(d);
    (m.has(k) || m.set(k, []), m.get(k).push(d));
  }
  return [...m.entries()]
    .sort((a, b) => (a[0] === "") - (b[0] === "") || triNaturel(a[0], b[0]))
    .map(([dossier, liste2]) => ({
      dossier,
      ...decouperDossier(dossier || "Racine du dossier"),
      docs: liste2.sort((a, b) => triNaturel(a.c, b.c)),
    }));
}
var cellule = (v) => {
    let s = String(v ?? "");
    return (/^\s*[=+\-@\t\r|]/.test(s) && (s = "'" + s), '"' + s.replace(/"/g, '""') + '"');
  },
  csv = (lignes2) =>
    "\uFEFF" +
    lignes2.map((l) => l.map(cellule).join(";")).join(`\r
`) +
    `\r
`;
function sommaireCsv(docs, version = () => "") {
  let lignes2 = [
    [
      "Dossier",
      "Emplacement",
      "Document",
      "Sert à",
      "Type",
      "Dernière mise à jour",
      "Origine de la date",
      "Fraîcheur",
      "Copie ou version",
      "Lecture",
    ],
  ];
  for (let g of parDossier(docs))
    for (let d of g.docs)
      lignes2.push([
        g.dossier || "Racine du dossier",
        d.c.split("/").slice(1, -1).join(" / "),
        d.n,
        NATURES[nature(d)],
        FAMILLES[famille(d)],
        d.F ? d.F.date : "",
        d.F ? d.F.origine : "",
        d.F ? d.F.mot : "",
        version(d),
        d.ocr > 0 ? "Scan lu (" + d.ocr + " sur 100)" : d.q ? "Lu en partie, " + d.q + " lignes non lues" : ETATS[d.s] || d.s,
      ]);
  return csv(lignes2);
}
var NATURES = {
    fiche: "Fiches action",
    lire: "À lire",
    courrier: "Courriers et décisions",
    formulaire: "Formulaires et trames",
    mail: "Mails",
    lien: "Liens",
  },
  NATURE_UN = {
    fiche: "Fiche action",
    lire: "Document à lire",
    courrier: "Courrier ou décision",
    formulaire: "Formulaire ou trame",
    mail: "Mail",
    lien: "Lien",
  };
function nature(doc) {
  if (doc.f) return "fiche";
  let f = famille(doc),
    n = " " + plierMot(doc.n) + " ";
  return f === "mail" || f === "lien"
    ? f
    : / (referentiels?|guides?|procedures?|protocoles?|circuits?|conventions?|reglements?|rapports?|livrets?|plaquettes?|mode d emploi) /.test(
          n.replace(/([a-z])-/g, "$1 "),
        ) && !/ (trames?|modeles?|formulaires?|cerfa|courriers?|lettres?) /.test(n)
      ? "lire"
      : / (cerfa|formulaires?|trames?|imprimes?|certificats?|attestations?|grilles?|questionnaires?|fiches?|evaluations?|bordereaux?|bulletins?|autorisations?) /.test(
            n,
          )
        ? "formulaire"
        : / (courriers?|lettres?|accuses?|ar|notifications?|decisions?|arretes?|convocations?|reponses?|relances?|refus|avis|dossier incomplet) /.test(
              n,
            ) && f !== "excel"
          ? "courrier"
          : / (modeles?|demande de) /.test(n) || f === "excel"
            ? "formulaire"
            : "lire";
}
var MARQUES = new Set(
    "vf def definitif definitive final finale ok copie copy brouillon relu relue modifie modifiee modif maj corrige corrigee valide validee".split(
      " ",
    ),
  ),
  AU_BORD = new Set("nouveau nouvelle ancien ancienne old new".split(" "));
function nomSansVersion(nom) {
  let t = plierMot(nom.replace(/\s*\(\d{1,2}\)\s*$/, ""))
      .replace(/\bmise? a jour\b/g, " ")
      .split(/ +/)
      .filter(Boolean),
    l = [];
  for (let i2 = 0; i2 < t.length; i2++) {
    if (/^v\d{1,2}$/.test(t[i2])) {
      for (; /^\d{1,2}$/.test(t[i2 + 1] || "");) i2++;
      continue;
    }
    if ((t[i2] === "v" || t[i2] === "version") && (/^\d{1,2}$/.test(t[i2 + 1] || "") || i2 === t.length - 1)) {
      for (; /^\d{1,2}$/.test(t[i2 + 1] || "");) i2++;
      continue;
    }
    if (MARQUES.has(t[i2])) {
      /^cop/.test(t[i2]) && /^(de|of)$/.test(t[i2 + 1] || "") && i2++;
      continue;
    }
    l.push(t[i2]);
  }
  for (; l.length > 1 && AU_BORD.has(l[0]);) l.shift();
  for (; l.length > 1 && AU_BORD.has(l[l.length - 1]);) l.pop();
  return l.join(" ");
}
var VAGUES =
    /^(document|doc|sans titre|nouveau( document.*)?|scan|numerisation|img|image|photo|copie|fichier|book|classeur|feuille|presentation|untitled|new|test|divers|autre|a (trier|voir|classer|ranger|faire)|tmp)?( ?\d+)*$/,
  COPIEUR =
    /^(?:(?:skm|scan|scn|brn|brw|kmbt|mfp|img|cci|xrx|hp|canon|epson|ricoh|xerox|toshiba|sharp|numerisation|copieur)[ a-z]{0,3}[a-z\d ]*\d{3}|\d[\d ]{7,}$)/;
function nomPeuClair(nom) {
  let n = plierMot(nom);
  return n.replace(/[^a-z]/g, "").length < 4 || VAGUES.test(n) || COPIEUR.test(n)
    ? "Nom trop vague"
    : nom.length > 24 && !/[\s_\-.]/.test(nom.trim())
      ? "Mots collés, difficile à lire"
      : "";
}
var PLACARD = /(^|\/)[^/]*\b(old|anciens?|anciennes?|archives?|obsoletes?|perimes?|sauvegardes?|backup|corbeille|a supprimer)\b[^/]*\//,
  auPlacard = (chemin2) => PLACARD.test(plierMot2(chemin2)),
  plierMot2 = (c) => c.split("/").map(plierMot).join("/"),
  FINI = / (vf|def|definitif|definitive|final|finale|valide|validee|signe|signee) /,
  ESQUISSE = / (brouillon|projet|copie|copy|a relire|en cours|provisoire|draft) /;
function rangDe(nom) {
  let n = " " + plierMot(nom) + " ",
    v = / (?:v|version) ?(\d{1,2})(?: (\d{1,2}))? /.exec(n),
    copie = /\(\d{1,2}\)\s*$/.test(nom) || / copie | copy /.test(n);
  return {
    v: v ? +v[1] + +(v[2] || 0) / 100 : null,
    etat: FINI.test(n) ? 2 : ESQUISSE.test(n) || copie ? 0 : 1,
    marque: !!v || FINI.test(n) || ESQUISSE.test(n) || copie,
  };
}
function comparer(a, b) {
  return ((a.r.v !== null && b.r.v !== null) || Math.abs(a.t - b.t) <= 1728e5) && (a.r.v ?? 1) !== (b.r.v ?? 1)
    ? (a.r.v ?? 1) - (b.r.v ?? 1)
    : a.placard !== b.placard
      ? a.placard
        ? -1
        : 1
      : a.r.etat !== b.r.etat
        ? a.r.etat - b.r.etat
        : a.t - b.t;
}
function parentes(fichiers) {
  let liens = new Map(),
    f = fichiers.map((x2, i2) => ({ ...x2, i: i2, r: rangDe(x2.n), placard: auPlacard(x2.c) })),
    par = (cle) => {
      let m = new Map();
      return (
        f.forEach((x2) => {
          let k = cle(x2);
          k && (m.has(k) || m.set(k, []), m.get(k).push(x2));
        }),
        [...m.values()].filter((g) => g.length > 1)
      );
    };
  for (let g of par((x2) => x2.h)) {
    let bon = [...g].sort(
      (a, b) =>
        a.placard - b.placard ||
        b.r.etat - a.r.etat ||
        /\bcopie|\(\d+\)\s*$/i.test(a.n) - /\bcopie|\(\d+\)\s*$/i.test(b.n) ||
        (a.c.includes("/") ? 0 : 1) - (b.c.includes("/") ? 0 : 1) ||
        a.c.split("/").length - b.c.split("/").length ||
        (a.c < b.c ? -1 : 1),
    )[0];
    g.forEach((x2) => {
      x2 !== bon && liens.set(x2.i, { vers: bon.i, genre: "copie" });
    });
  }
  for (let g of par((x2) => {
    let n = nomSansVersion(x2.n);
    return n.length > 3
      ? plierMot2(
          x2.c
            .split("/")
            .slice(0, -1)
            .filter((p) => !auPlacard(p + "/"))
            .join("/"),
        ) +
          "|" +
          n
      : "";
  })) {
    let seuls = g.filter((x2) => !liens.has(x2.i));
    if (
      seuls.length < 2 ||
      (new Set(seuls.map((x2) => plierMot(x2.n))).size < 2 && !seuls.some((x2) => x2.placard)) ||
      !seuls.some((x2) => x2.r.marque || x2.placard)
    )
      continue;
    let bon = seuls.reduce((a, b) => (comparer(b, a) > 0 ? b : a));
    seuls.forEach((x2) => {
      x2 !== bon &&
        comparer(x2, bon) < 0 &&
        !(plierMot(x2.n) === plierMot(bon.n) && !x2.placard) &&
        liens.set(x2.i, { vers: bon.i, genre: "version" });
    });
  }
  for (let [i2, l] of liens) {
    let k = l.vers,
      n = 0;
    for (; liens.has(k) && n++ < 9;) k = liens.get(k).vers;
    k !== i2 && liens.set(i2, { ...l, vers: k });
  }
  return liens;
}
