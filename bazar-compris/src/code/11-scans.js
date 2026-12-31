/* Lire les scans : préparer la lecture des lettres, en arrière-plan, et ranger le texte trouvé. */
var TITRE = new RegExp("^\\s*(article|chapitre|titre|annexe|objet|r[ée]f[ée]rences?)\\b|^\\s*\\d{1,2}(\\.\\d{1,2})*[.)]\\s+\\p{Lu}", "iu");
function bruit(l) {
  let mots = l.match(/[\p{L}\d]+/gu) || [],
    lettres = l.replace(/[^\p{L}\d]/gu, "").length;
  return !mots.some((m) => m.length > 2 || /\d{2}/.test(m)) || lettres < l.replace(/\s/g, "").length * 0.6;
}
function blocsDuScan(pages) {
  let b = [],
    somme = 0,
    poids2 = 0;
  for (let { n, texte: texte3, sur } of pages) {
    let lignes2 = texte3
        .split(
          `
`,
        )
        .map(propre),
      utiles2 = lignes2.filter((l) => l && !bruit(l)),
      large = Math.max(0, ...utiles2.map((l) => l.length));
    b.push(["pg", String(n)]);
    let para = "",
      derniere = 0,
      vider = () => {
        (para && b.push([para.length < 90 && !/[.;,]$/.test(para) && TITRE.test(para) ? "h" : "p", para]), (para = ""));
      };
    for (let l of lignes2) {
      if (!l || bruit(l)) {
        l || vider();
        continue;
      }
      let avant = para
          .split(
            `
`,
          )
          .pop(),
        suite = para && !/[.:;!?]$/.test(avant) && (/^[\p{Ll}\d(«]/u.test(l) || derniere > large * 0.82);
      (suite || vider(),
        (para = suite
          ? new RegExp("\\p{L}-$", "u").test(para) && new RegExp("^\\p{Ll}", "u").test(l)
            ? para.slice(0, -1) + l
            : para + " " + l
          : l),
        (derniere = l.length));
    }
    vider();
    let c = utiles2.join("").length;
    ((somme += sur * c), (poids2 += c));
  }
  return { b: poids2 > 12 ? b : [], k: poids2 ? Math.round(somme / poids2) : 0 };
}
function completer(blocs, reconnus) {
  let parPage = (b) => {
      let m = new Map(),
        n = 0;
      for (let x2 of b) x2[0] === "pg" ? m.set((n = Number(x2[1])), []) : (m.get(n) || m.set(n, []).get(n)).push(x2);
      return m;
    },
    a = parPage(blocs || []);
  return (
    parPage(reconnus).forEach((l, n) => {
      (a.get(n) || []).length || a.set(n, l);
    }),
    [...a.entries()].sort((x2, y) => x2[0] - y[0]).flatMap(([n, l]) => [["pg", String(n)], ...l])
  );
}
var surete = (k) => (k >= 88 ? "bonne" : k >= 72 ? "moyenne" : "faible"),
  ACTES =
    /^(convention|avenant|contrat|arr[êe]t[ée]|d[ée]lib[ée]ration|d[ée]cision|attestation|proc[èe]s[ -]verbal|compte rendu|rapport|r[èe]glement|bail|march[ée])(?![\p{L}])/iu;
function objetDuScan(blocs) {
  let l = blocs.filter((b) => b[0] !== "pg").map((b) => b[1]),
    net2 = (t) =>
      (t === t.toUpperCase() ? t.charAt(0) + t.slice(1).toLowerCase() : t.charAt(0).toUpperCase() + t.slice(1))
        .replace(/[\s.,;:]+$/, "")
        .slice(0, 110);
  for (let t of l.slice(0, 16)) {
    let m = /^objet\s*:\s*(.{6,})$/iu.exec(t);
    if (m) return net2(m[1]);
  }
  let i2 = l.slice(0, 5).findIndex((t) => t.length < 110 && ACTES.test(t));
  if (i2 < 0) return "";
  let suite =
    l[i2 + 1] && l[i2 + 1].length < 60 && !/[.;:]$/.test(l[i2 + 1]) ? ", " + l[i2 + 1].charAt(0).toLowerCase() + l[i2 + 1].slice(1) : "";
  return net2(l[i2]) + suite;
}
var texte = (id) => document.getElementById(id).textContent.trim(),
  TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png" },
  PATIENCE = 12e4,
  aReconnaitre = (d) =>
    !d.ocr && (d.s === "scan" || (d.s === "ok" && d.x && d.x.length > 0) || (d.s === "nom" && !!TYPES[d.e] && d.t > 6e4)),
  pagesDe = (d) => (d.s === "ok" ? d.x.length : d.g || 1),
  possible = () =>
    typeof Worker < "u" && typeof OffscreenCanvas < "u" && !!document.getElementById("scan-lettres") && !!texte("scan-lettres"),
  combien2 = () => Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)),
  provisions = null;
function preparerProvisions() {
  if (provisions) return provisions;
  let octets = (id) => {
    let s = atob(texte(id)),
      o = new Uint8Array(s.length);
    for (let i2 = 0; i2 < s.length; i2++) o[i2] = s.charCodeAt(i2);
    return gunzipSync(o);
  };
  return (
    (provisions = {
      code: URL.createObjectURL(
        new Blob(
          [
            ["lib-pdf", "scan-moteur", "scan-ouvrier"].map((id) => document.getElementById(id).textContent).join(`
;
`),
          ],
          { type: "text/javascript" },
        ),
      ),
      coeur: octets("scan-coeur"),
      lettres: octets("scan-lettres"),
      images: { "jbig2.wasm": octets("scan-jbig2"), "openjpeg.wasm": octets("scan-openjpeg") },
    }),
    provisions
  );
}
function embaucher() {
  let p = preparerProvisions(),
    w = new Worker(p.code),
    dire = null,
    page = () => {},
    garde = 0,
    finir2 = (r) => {
      clearTimeout(garde);
      let f = dire;
      ((dire = null), f && f(r));
    },
    veiller = () => {
      (clearTimeout(garde), (garde = setTimeout(() => finir2({ echec: "trop long" }), PATIENCE)));
    };
  ((w.onerror = (e) => finir2({ echec: e.message || "ouvrier arrêté" })),
    (w.onmessage = ({ data }) => {
      data.sourceName || (data.page ? (veiller(), page()) : finir2(data));
    }));
  let demander = (m, transfert) =>
    new Promise((r) => {
      ((dire = r), veiller(), w.postMessage(m, transfert));
    });
  return {
    pret: demander({ preparer: { coeur: p.coeur, lettres: p.lettres, images: p.images } }),
    lire: (m, surPage) => ((page = surPage), demander(m, [m.octets])),
    partir: () => w.terminate(),
  };
}
async function lireScans(docs, fichiers, jeton, { surPage, surDoc }) {
  let file = docs.filter((d) => fichiers.has(d.c)).sort((a, b) => pagesDe(a) - pagesDe(b)),
    no = 0,
    travailler = async () => {
      let w = embaucher();
      if ((jeton.ouvriers.add(w), (await w.pret).echec)) throw (w.partir(), new Error("moteur"));
      for (; file.length && !jeton.stop;) {
        let d = file.shift(),
          f = fichiers.get(d.c),
          type = famille(d) === "image" ? TYPES[d.e] : "",
          r;
        try {
          r = await w.lire({ no: ++no, octets: await f.arrayBuffer(), type, pages: d.s === "ok" ? d.x : null }, surPage);
        } catch (e) {
          r = { echec: String(e) };
        }
        if (jeton.stop) break;
        (r.echec
          ? (console.warn("Scan non lu :", d.c, r.echec),
            (d.ocr = -1),
            w.partir(),
            jeton.ouvriers.delete(w),
            (w = embaucher()),
            jeton.ouvriers.add(w),
            await w.pret)
          : ranger(d, r.pages),
          surDoc(d));
      }
      w.partir();
    };
  await Promise.all(Array.from({ length: Math.min(combien2(), Math.max(1, file.length)) }, travailler));
}
function ranger(d, pages) {
  let { b, k } = blocsDuScan(pages);
  ((d.ocr = b.length ? Math.max(1, k) : -1),
    b.length &&
      ((d.b = d.s === "ok" ? completer(d.b, b) : b),
      (d.s = "ok"),
      delete d.x,
      d.v || (d.v = dateAnnoncee(d.b) || void 0),
      poserActe(d),
      d.A || (d.l = dateDeCourrier(d.b) || void 0),
      !d.o && nomPeuClair(d.n) && (d.o = objetDuScan(d.b) || void 0)));
}
