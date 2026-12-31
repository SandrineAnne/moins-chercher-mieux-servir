/* Trouver la vraie date d’un document : dans ses propriétés, dans son texte, dans son nom, et seulement ensuite celle de Windows. */
var finir = (r) => ({ ...r, s: r.b.some((x2) => x2[0] !== "pg") ? "ok" : "vide" });
var latin = (o) => new TextDecoder("latin1").decode(o),
  JOUR = 864e5,
  plausible = (t) => (Number.isFinite(t) && t > Date.UTC(1985, 0, 2) && t < Date.now() + 2 * JOUR ? t : 0),
  iso = (s) => {
    let m = /(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(s || "");
    return m ? plausible(Date.UTC(+m[1], m[2] - 1, +m[3], +(m[4] || 12), +(m[5] || 0))) : 0;
  };
function dansArchive(o) {
  let z = unzipSync(o, { filter: (f) => /^(docProps\/core\.xml|meta\.xml)$/i.test(f.name) && (f.originalSize || 0) < 2e6 }),
    x2 = Object.values(z)[0];
  if (!x2) return {};
  let t = new TextDecoder().decode(x2).slice(0, 2e5),
    balise = (n) => iso((new RegExp("<" + n + "[^>]{0,120}>([^<]{4,40})<").exec(t) || [])[1]);
  return { modifie: balise("dcterms:modified") || balise("dc:date"), cree: balise("dcterms:created") || balise("meta:creation-date") };
}
function dansConteneur(o) {
  let flux = ouvrirConteneur(o),
    nom = [...flux.keys()].find((k) => /^\W?SummaryInformation$/.test(k));
  if (!nom) return {};
  let s = flux.get(nom)(),
    v = new DataView(s.buffer, s.byteOffset, s.byteLength),
    base = v.getUint32(44, !0),
    n = Math.min(60, v.getUint32(base + 4, !0)),
    d = {};
  for (let i2 = 0; i2 < n; i2++) {
    let id = v.getUint32(base + 8 + i2 * 8, !0),
      p = base + v.getUint32(base + 12 + i2 * 8, !0);
    if ((id === 12 || id === 13) && v.getUint32(p, !0) === 64) {
      let t = plausible(Number(v.getBigUint64(p + 4, !0) / 10000n) - 116444736e5);
      t && (d[id === 13 ? "modifie" : "cree"] = t);
    }
  }
  return d;
}
var pdfDate = (s) => {
  let m = /D:(\d{4})(\d\d)?(\d\d)?(\d\d)?/.exec(s || "");
  return m ? plausible(Date.UTC(+m[1], (m[2] || 1) - 1, +(m[3] || 1), +(m[4] || 12))) : 0;
};
function dansPdf(o) {
  let t = o.length > 6e6 ? latin(o.subarray(0, 2e6)) + latin(o.subarray(o.length - 2e6)) : latin(o),
    dernier = (re, f) => {
      let x2 = 0,
        m;
      for (; (m = re.exec(t));) x2 = Math.max(x2, f(m[1]));
      return x2;
    };
  return {
    modifie: dernier(/\/ModDate\s{0,3}\(([^)]{6,30})\)/g, pdfDate) || dernier(/<xmp:ModifyDate>([^<]{8,40})</g, iso),
    cree: dernier(/\/CreationDate\s{0,3}\(([^)]{6,30})\)/g, pdfDate) || dernier(/<xmp:CreateDate>([^<]{8,40})</g, iso),
  };
}
function dansRtf(o) {
  let t = latin(o.subarray(0, 6e4)),
    lire = (nom) => {
      let m = new RegExp("\\\\" + nom + "\\s*\\\\yr(\\d{4})\\s*\\\\mo(\\d{1,2})\\s*\\\\dy(\\d{1,2})").exec(t);
      return m ? plausible(Date.UTC(+m[1], m[2] - 1, +m[3], 12)) : 0;
    };
  return { modifie: lire("revtim"), cree: lire("creatim") };
}
function datesInternes(nom, o) {
  try {
    let e = extension(nom);
    if (o[0] === 80 && o[1] === 75) return dansArchive(o);
    if (o[0] === 208 && o[1] === 207) return dansConteneur(o);
    if (e === "pdf") return dansPdf(o);
    if (o[0] === 123 && o[1] === 92) return dansRtf(o);
    if (e === "eml") {
      let m = /^Date:\s*([^\r\n]{8,60})/im.exec(latin(o.subarray(0, 2e4)));
      return { modifie: plausible(m ? Date.parse(m[1]) : NaN) };
    }
  } catch {
    return {};
  }
  return {};
}
var MOIS2 = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"],
  sansAccent = (t) =>
    t
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
function lireDate(t) {
  let m = /\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-]((?:19|20)\d\d)\b/.exec(t);
  return m && +m[2] <= 12 && +m[1] <= 31
    ? plausible(Date.UTC(+m[3], m[2] - 1, +m[1], 12))
    : ((m =
        /\b(?:(\d{1,2})(?:er)?\s+)?(janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)\s+((?:19|20)\d\d)\b/.exec(
          sansAccent(t),
        )),
      m ? plausible(Date.UTC(+m[3], MOIS2.indexOf(m[2]), +(m[1] || 1), 12)) : 0);
}
var MENTION =
  /(mise? à jour|actualisée?|révisée?|dernière (?:révision|version|modification)|version (?:du|de)|validée? (?:le|en)|en vigueur (?:au|depuis|à compter)|applicable (?:au|depuis|à compter))[^\d\n]{0,28}(\d{1,2}(?:er)?[\/.\- ][^\n]{4,22}|(?:janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[uû]t|septembre|octobre|novembre|d[ée]cembre) \d{4})/i;
function dateAnnoncee(blocs) {
  let l = blocs.filter((b) => b[0] !== "pg"),
    lieux = l.length > 80 ? [...l.slice(0, 45), ...l.slice(-30)] : l,
    t = 0;
  for (let [, x2] of lieux) {
    let m = MENTION.exec(x2.length > 1500 ? x2.slice(0, 1500) : x2);
    m && (t = Math.max(t, lireDate(m[2])));
  }
  return t;
}
var jourFr = (t) => new Date(t).toLocaleDateString("fr-FR");
function ilYa(t, maintenant2 = Date.now()) {
  let j = Math.max(0, Math.floor((maintenant2 - t) / JOUR));
  if (j < 1) return "aujourd’hui";
  if (j < 45) return "il y a " + j + (j > 1 ? " jours" : " jour");
  let m = Math.round(j / 30.44);
  return m < 24 ? "il y a " + m + " mois" : "il y a " + Math.floor(j / 365.25) + " ans";
}
var LIEU_ET_DATE = new RegExp(
  "(?:^|[.\\s])\\p{Lu}[\\p{L}'’ -]{1,40},\\s*(?:en [^,]{3,40},\\s*)?le\\s+(\\d{1,2}(?:er)?\\s+\\p{L}{3,9}\\s+(?:19|20)\\d\\d)",
  "u",
);
function dateDeCourrier(blocs) {
  let l = blocs.filter((b) => b[0] !== "pg").map((b) => b[1]);
  for (let x2 of [...l.slice(0, 14), ...l.slice(-10).reverse()]) {
    let m = LIEU_ET_DATE.exec(x2.slice(0, 600)),
      t = m ? lireDate(m[1]) : 0;
    if (t) return t;
  }
  return 0;
}
function fraicheur(d, maintenant2 = Date.now(), ans = 3, propre3 = 0) {
  let nom = d.D ? lireDate(d.D) : 0,
    sources = [
      [d.p, "enregistrée dans le document"],
      [d.v, "annoncée dans le texte"],
      [nom, "écrite dans le nom"],
    ].filter((x2) => x2[0]),
    ecrite = d.l || (propre3 && propre3 < maintenant2 + 2 * JOUR ? propre3 : 0),
    [t, origine] = ecrite
      ? [ecrite, "écrite sur la page"]
      : sources.length
        ? sources.sort((a, b) => b[0] - a[0])[0]
        : [d.m ? d.m - 6e4 * new Date(d.m).getTimezoneOffset() : 0, "donnée par Windows"];
  if (!t) return null;
  let age = (maintenant2 - t) / (365.25 * JOUR),
    niveau = age <= 1 ? "recent" : age <= ans ? "suivi" : age <= 10 ? "relire" : "ancien";
  return {
    t,
    origine,
    niveau,
    date: jourFr(t),
    depuis: ilYa(t, maintenant2),
    mot: { recent: "Récent", suivi: "Moins de " + ans + " ans", relire: "À relire", ancien: "Très ancien" }[niveau],
    ecrite: !!ecrite,
    copie: (ecrite || sources.length) && d.m && d.m - t > 60 * JOUR ? jourFr(d.m) : "",
  };
}
