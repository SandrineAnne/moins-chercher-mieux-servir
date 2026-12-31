/* Lire les PDF et parcourir le dossier choisi, reprendre ce qui a déjà été lu. */
var PUCE2 = /^\s*(?:[•●▪■◦‣·–—\uf0b7\uf0a7\uf0d8\uf0fc➢➔→]|-)\s*/,
  NUMERO = /^\s*(?:\d{1,2}(?:\.\d{1,2})*[.)°]|[a-z]\)|article\s+\d+)/i,
  pause = () => new Promise((r) => setTimeout(r, 0));
function blocsDesPages(pages) {
  let poids2 = new Map(),
    lettres = 0;
  for (let lignes2 of pages)
    for (let l of lignes2) {
      let h = Math.round(l.h * 2) / 2;
      (poids2.set(h, (poids2.get(h) || 0) + l.t.length), (lettres += l.t.replace(/[^\p{L}]/gu, "").length));
    }
  let corps = [...poids2.entries()].sort((a, b3) => b3[1] - a[1])[0],
    base = corps ? corps[0] : 10,
    repetes = new Map(),
    cle = (t) => t.replace(/\d+/g, "#").trim();
  if (pages.length > 2)
    for (let lignes2 of pages) for (let t of new Set(lignes2.map((l) => cle(l.t)))) repetes.set(t, (repetes.get(t) || 0) + 1);
  let b = [],
    titre2 = !1;
  return (
    pages.forEach((lignes2, n) => {
      b.push(["pg", String(n + 1)]);
      let utiles2 = lignes2.filter((l) => !((repetes.get(cle(l.t)) || 0) > Math.max(2, pages.length * 0.6) && l.t.length < 160)),
        large = Math.max(0, ...utiles2.map((l) => l.x + l.w)),
        para = "",
        genre = "p",
        avant = null,
        vider = () => {
          let t = propre(para);
          (t && b.push([genre, t]), (para = ""), (genre = "p"));
        };
      for (let l of utiles2) {
        let gros = l.h > base * 1.15 && l.t.length < 160,
          puce = PUCE2.test(l.t) && new RegExp("\\p{L}", "u").test(l.t),
          ecart = avant ? avant.y - l.y : 0;
        (!avant ||
        ecart > 1.75 * Math.max(l.h, avant.h) ||
        ecart < -1 ||
        Math.abs(l.h - avant.h) > 0.15 * base ||
        puce ||
        NUMERO.test(l.t) ||
        (/[.:;!?]\s*$/.test(avant.t) && avant.x + avant.w < large * 0.86) ||
        (l.gras !== avant.gras && l.t.length < 90)
          ? (vider(),
            gros
              ? ((genre = titre2 ? "h" : "t"), (titre2 = !0))
              : l.gras && l.t.length < 90 && !/[.;,]\s*$/.test(l.t) && !puce
                ? (genre = "h")
                : (genre = puce ? "li" : "p"),
            (para = puce ? l.t.replace(PUCE2, "") : l.t))
          : (para =
              new RegExp("\\p{L}-$", "u").test(para) && new RegExp("^\\p{Ll}", "u").test(l.t)
                ? para.slice(0, -1) + l.t
                : /[\p{L}\d]-$/u.test(para) && /^[\p{Lu}\d]/u.test(l.t)
                  ? para + l.t
                  : para + " " + l.t),
          (avant = l));
      }
      vider();
    }),
    { b, lettres }
  );
}
async function lirePdf(octets, annule = () => !1) {
  let tache = globalThis.LecteurPdf.getDocument({
      data: octets,
      disableFontFace: !0,
      useSystemFonts: !1,
      isEvalSupported: !1,
      enableXfa: !1,
      verbosity: 0,
      stopAtErrors: !1,
    }),
    pdf;
  try {
    pdf = await tache.promise;
  } catch (e) {
    throw e && e.name === "PasswordException"
      ? new Illisible("protege", "Protégé par un mot de passe")
      : (console.warn("PDF non lu :", e && e.message), new Illisible("erreur", "PDF abîmé ou incomplet"));
  }
  try {
    let pages = [],
      sansTexte = [],
      et = await etiquettesPdf(pdf);
    for (let n = 1; n <= pdf.numPages; n++) {
      if (annule()) throw new Illisible("annule", "Lecture arrêtée");
      let page = await pdf.getPage(n),
        contenu = await page.getTextContent({ disableNormalization: !1 }),
        lignes2 = [],
        l = null,
        gras = {};
      for (let [k, v] of Object.entries(contenu.styles || {})) gras[k] = /bold|gras|black|heavy/i.test(v.fontFamily || "");
      for (let it of contenu.items) {
        if (it.str === void 0) continue;
        let h = Math.hypot(it.transform[2], it.transform[3]) || it.height || 10,
          x2 = it.transform[4],
          y = it.transform[5];
        if (it.str) {
          (!l || Math.abs(y - l.y) > 0.5 * Math.max(h, 4) || x2 < l.x - 2) &&
            ((l = { t: "", x: x2, y, h, w: 0, gras: !1 }), lignes2.push(l));
          let trou = x2 - (l.x + l.w);
          (l.t && trou > 0.18 * h && !/\s$/.test(l.t) && !/^\s/.test(it.str) && (l.t += " "),
            (l.t += it.str),
            (l.w = x2 + it.width - l.x),
            it.str.trim() && (l.h = Math.max(l.t === it.str ? 0 : l.h, h)),
            gras[it.fontName] && (l.gras = !0));
        }
        it.hasEOL && (l = null);
      }
      let net2 = lignes2.map((x2) => ({ ...x2, t: propre(x2.t) })).filter((x2) => x2.t);
      (net2.reduce((s, x2) => s + x2.t.length, 0) < 15 && sansTexte.push(n),
        pages.push(net2),
        page.cleanup(),
        n % 4 === 0 && (await pause()));
    }
    let { b, lettres } = blocsDesPages(pages),
      scan = lettres < 25 * Math.max(1, pages.length);
    return {
      b: scan && lettres < 40 ? [] : b,
      s: scan ? "scan" : "ok",
      g: pages.length,
      et,
      ...(sansTexte.length && !scan ? { x: sansTexte } : {}),
    };
  } finally {
    tache.destroy();
  }
}
var TAILLE_MAX = 8e7,
  AVANCE = 16,
  IGNORES = /^(~\$|\.|thumbs\.db$|desktop\.ini$)/i;
async function fichiersDe(entree, base = "") {
  let chemin2 = base + entree.name;
  if (entree.isFile) return [[chemin2, await new Promise((o, n) => entree.file(o, n))]];
  let lecteur = entree.createReader(),
    tout = [];
  for (;;) {
    let lot = await new Promise((o, n) => lecteur.readEntries(o, n));
    if (!lot.length) break;
    for (let x2 of lot) tout.push(...(await fichiersDe(x2, chemin2 + "/")));
  }
  return tout;
}
var utiles = (liste2) =>
    liste2
      .map(([c, f]) => [c.split("/").slice(1).join("/"), f])
      .filter(([c]) => {
        let n = c.split("/").pop();
        return n && !IGNORES.test(n);
      }),
  tropLarge = (racine2) => /^([a-z]|windows|program files.*|programdata|appdata|users?|utilisateurs?)?$/.test(plierMot(racine2)),
  enAttente = (liste2) =>
    liste2.map(([c, f]) => {
      let nom = c.split("/").pop();
      return { c, n: titreDepuisNom(nom), e: extension(nom), m: dateWindows(f), t: f.size, b: [], s: "attente" };
    });
async function chargerPdf() {
  if (globalThis.LecteurPdf) return;
  let s = document.createElement("script");
  if (((s.textContent = document.getElementById("lib-pdf").textContent), document.head.append(s), !globalThis.LecteurPdf))
    throw new Error("Lecture des PDF indisponible");
}
async function relire(f) {
  for (let attente of [400, 1500]) {
    await new Promise((r) => setTimeout(r, attente));
    try {
      return await f.arrayBuffer();
    } catch (e) {
      if (attente === 1500) throw e;
    }
  }
}
var estUnBazar = (o) => new TextDecoder("latin1").decode(o).includes('<script id="donnees-bazar"');
async function lireUn(d, f, octets, arrete) {
  let nom = d.c.split("/").pop();
  d.s = "ok";
  try {
    if (f.size > TAILLE_MAX) d.s = "gros";
    else if (!f.size) d.s = d.m ? "vide" : "coupe";
    else if (SANS_TEXTE.test(d.e)) ((d.b = []), (d.s = "nom"));
    else {
      let o = new Uint8Array(await (octets || apporter(f, d.e)).catch(() => relire(f)));
      if (((d.p = datesInternes(nom, o).modifie || void 0), d.e === "pdf"))
        (await chargerPdf(), Object.assign(d, await lirePdf(o, arrete)));
      else {
        if (/^html?$/.test(d.e) && estUnBazar(o)) return ((d.ancien = lireAncien(o)), "bazar");
        Object.assign(d, lireDocument(nom, o));
      }
    }
  } catch (e) {
    ((d.b = []),
      e instanceof Illisible
        ? (d.s = e.etat)
        : e instanceof DOMException && /^Not(Readable|Found)Error$/.test(e.name)
          ? (d.s = "coupe")
          : ((d.s = "erreur"), console.warn("Lecture impossible :", d.c, e && e.message)));
  }
  return (
    d.d && !d.p && (d.p = lireDate(d.d) || void 0),
    d.b && d.b.length && (d.v = dateAnnoncee(d.b) || void 0),
    poserActe(d),
    d.a && (d.n = (d.a.chemin.length ? d.a.chemin[d.a.chemin.length - 1] : d.n) + " (lien)"),
    famille(d) === "word" && d.b.length && estFiche(d.n) && (d.f = lireFiche(d.n, d.b)),
    d.s
  );
}
var estFichierPartage = (c) => !c.includes("/") && /^(?:interne\s*-\s*)?bazar[ -]compris\b.*\.html?$/i.test(c);
async function ancienPartage(liste2) {
  let mieux = null;
  for (let [c, f] of liste2)
    if (estFichierPartage(c) && f.size < 3e8) {
      let a = await f.arrayBuffer().then(
        (o) => lireAncien(new Uint8Array(o)),
        () => null,
      );
      a && (!mieux || a.date > mieux.date) && (mieux = a);
    }
  return mieux;
}
var REPRIS = ["b", "s", "q", "z", "g", "x", "o", "a", "u", "f", "p", "v", "l", "n", "ocr", "A"],
  SURS = /^(ok|scan|vide|protege|ancien|nom)$/;
function reprendreTextes(docs, ancien) {
  if (!ancien) return 0;
  let m = new Map(ancien.docs.filter((d) => d && typeof d.c == "string" && Array.isArray(d.b) && SURS.test(d.s)).map((d) => [d.c, d])),
    n = 0;
  for (let d of docs) {
    let v = m.get(d.c);
    if (!(!v || !v.t || v.t !== d.t || v.m !== d.m)) {
      for (let c of REPRIS) v[c] !== void 0 && (d[c] = v[c]);
      ((d.repris = !0), n++);
    }
  }
  return n;
}
async function lireUnParUn(liste2, docs, jeton, surUn) {
  let avance = new Map(),
    souffle = 0;
  for (let k = 0; k < docs.length && !jeton.stop; k++) {
    if (docs[k].repris) {
      (delete docs[k].repris, docs[k].A || poserActe(docs[k]), surUn(k, docs[k].s));
      continue;
    }
    performance.now() - souffle > 90 && (await new Promise((r) => setTimeout(r, 0)), (souffle = performance.now()));
    for (let j = k; j < Math.min(k + AVANCE, docs.length); j++)
      if (!avance.has(j) && !docs[j].repris && liste2[j][1].size <= TAILLE_MAX && !SANS_TEXTE.test(docs[j].e)) {
        let x2 = apporter(liste2[j][1], docs[j].e);
        (x2.catch(() => {}), avance.set(j, x2));
      }
    let etat = await lireUn(docs[k], liste2[k][1], avance.get(k), () => jeton.stop);
    if ((avance.delete(k), etat === "annule")) {
      ((docs[k].s = "attente"), (docs[k].b = []));
      break;
    }
    surUn(k, etat);
  }
}
