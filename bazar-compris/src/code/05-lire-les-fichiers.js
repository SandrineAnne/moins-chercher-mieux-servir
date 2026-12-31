/* Lire le texte de chaque format : Word, Excel, PowerPoint, LibreOffice, mails, textes, anciens formats. */
var ENT = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  eacute: "é",
  egrave: "è",
  ecirc: "ê",
  agrave: "à",
  acirc: "â",
  ccedil: "ç",
  ocirc: "ô",
  ucirc: "û",
  ugrave: "ù",
  icirc: "î",
  iuml: "ï",
  euml: "ë",
  rsquo: "’",
  lsquo: "‘",
  laquo: "«",
  raquo: "»",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  euro: "€",
  deg: "°",
  oelig: "œ",
  bull: "•",
  Eacute: "É",
  Agrave: "À",
};
function entites(t) {
  return t.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (tout, e) => {
    if (e[0] !== "#") return Object.prototype.hasOwnProperty.call(ENT, e) ? ENT[e] : tout;
    let n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return n > 0 && n < 1114112 ? String.fromCodePoint(n) : "";
  });
}
function parcourir(xml, { ouvre, ferme, texte: texte3 }) {
  let n = xml.length,
    i2 = 0;
  for (; i2 < n;) {
    let d = xml.indexOf("<", i2);
    if ((d !== i2 && texte3 && texte3(entites(xml.slice(i2, d < 0 ? n : d))), d < 0)) return;
    if (xml.startsWith("<\!--", d)) {
      let f2 = xml.indexOf("-->", d + 4);
      if (f2 < 0) return;
      i2 = f2 + 3;
      continue;
    }
    if (xml.startsWith("<![CDATA[", d)) {
      let f2 = xml.indexOf("]]>", d + 9);
      if (f2 < 0) return;
      (texte3 && texte3(xml.slice(d + 9, f2)), (i2 = f2 + 3));
      continue;
    }
    let f = d + 1,
      guillemet = 0;
    for (; f < n; f++) {
      let c = xml.charCodeAt(f);
      if (guillemet) c === guillemet && (guillemet = 0);
      else if (c === 34 || c === 39) guillemet = c;
      else if (c === 62) break;
    }
    if (f >= n) return;
    i2 = f + 1;
    let premier = xml[d + 1];
    if (premier === "?" || premier === "!") continue;
    let m = /^(\/?)(?:[\w.\-]{1,80}:)?([\w.\-]{1,120})/.exec(xml.slice(d + 1, Math.min(f, d + 210)));
    if (!m) continue;
    if (m[1]) {
      ferme && ferme(m[2]);
      continue;
    }
    let vide = xml[f - 1] === "/";
    (ouvre && ouvre(m[2], xml.slice(d + 1 + m[0].length, vide ? f - 1 : f), vide), vide && ferme && ferme(m[2]));
  }
}
function attribut(attributs, nom) {
  let m = new RegExp("(?:^|\\s)(?:[\\w.\\-]+:)?" + nom + `\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(attributs);
  return m ? entites(m[1] !== void 0 ? m[1] : m[2]) : "";
}
var MAX_DEPLIE = 25e7,
  Illisible = class extends Error {
    constructor(etat, message) {
      (super(message), (this.etat = etat));
    }
  },
  utf8 = (o) => new TextDecoder("utf-8").decode(o),
  cp1252 = (o) => new TextDecoder("windows-1252").decode(o),
  utf16 = (o) => new TextDecoder("utf-16le").decode(o);
function texteSimple(o) {
  if (o[0] === 255 && o[1] === 254) return utf16(o.subarray(2));
  try {
    return new TextDecoder("utf-8", { fatal: !0 }).decode(o).replace(/^\ufeff/, "");
  } catch {
    return cp1252(o);
  }
}
function archive(octets, voulu) {
  let total = 0;
  return unzipSync(octets, {
    filter: (f) => {
      if (!voulu.test(f.name)) return !1;
      if (!f.originalSize && f.size > 8) throw new Illisible("erreur", "Archive incohérente");
      if (((total += f.originalSize || 0), total > MAX_DEPLIE)) throw new Illisible("gros", "Archive trop volumineuse");
      return !0;
    },
  });
}
var ajouter = (b, genre, t) => {
    let p = propre(t);
    p && b.push([genre, p]);
  },
  PUCE = /^\s*(?:[•●▪■◦‣·\-–—*o]|\uf0b7|\uf0a7|\uf0d8|\uf0fc|➢|➔|→)\s+/;
function ajouterLigne(b, t) {
  let p = propre(t);
  p && (PUCE.test(p) ? b.push(["li", p.replace(PUCE, "")]) : b.push(["p", p]));
}
function lireDocx(octets) {
  let z = archive(octets, /^word\/(document|styles|comments)\d*\.xml$/i),
    nom = Object.keys(z).find((n) => /document\d*\.xml$/i.test(n));
  if (!nom) throw new Illisible("erreur", "Document Word incomplet");
  let niveaux = {},
    styles = Object.keys(z).find((n) => /styles\d*\.xml$/i.test(n));
  if (styles) {
    let id = "";
    parcourir(utf8(z[styles]), {
      ouvre: (n, a) => {
        if (n === "style") id = attribut(a, "styleId");
        else if (n === "name" && id) {
          let v = attribut(a, "val").toLowerCase();
          /^(title|titre)$/.test(v) ? (niveaux[id] = "t") : (/^(heading|titre) \d/.test(v) || v === "subtitle") && (niveaux[id] = "h");
        }
      },
    });
  }
  let b = [],
    para = "",
    style = "",
    liste2 = !1,
    traces = new Set(z["word/comments.xml"] && /<w:comment /.test(utf8(z["word/comments.xml"])) ? ["commentaires"] : []),
    prof = 0,
    cellule2 = "",
    ligne2 = null,
    saute = 0,
    dansTexte = !1,
    titreVu = !1,
    supprime = !1;
  return (
    parcourir(utf8(z[nom]), {
      ouvre(n, a, vide) {
        (n === "Fallback" && !vide && saute++,
          !saute &&
            (n === "p"
              ? vide || ((para = ""), (style = ""), (liste2 = !1))
              : n === "pStyle"
                ? (style = attribut(a, "val"))
                : n === "numPr"
                  ? (liste2 = !0)
                  : n === "del" && !vide
                    ? ((supprime = !0), traces.add("corrections"))
                    : n === "ins" && !vide
                      ? traces.add("corrections")
                      : n === "t"
                        ? (dansTexte = !vide)
                        : n === "tab"
                          ? (para += " ")
                          : n === "br" || n === "cr"
                            ? (para += `
`)
                            : n === "tbl"
                              ? prof++
                              : n === "tr" && prof === 1
                                ? (ligne2 = [])
                                : n === "tc" && prof === 1 && (cellule2 = "")));
      },
      ferme(n) {
        if (n === "Fallback" && saute) {
          saute--;
          return;
        }
        if (!saute)
          if (n === "t") dansTexte = !1;
          else if (n === "del") supprime = !1;
          else if (n === "p") {
            if (prof) {
              ((cellule2 += (cellule2 && para ? " / " : "") + para.replace(/\n/g, " ")), (para = ""));
              return;
            }
            let genre = niveaux[style] || (liste2 ? "li" : "p");
            for (let l of para.split(`
`))
              genre === "t" && !titreVu && propre(l)
                ? ((titreVu = !0), ajouter(b, "t", l))
                : genre === "p"
                  ? ajouterLigne(b, l)
                  : ajouter(b, genre === "t" ? "h" : genre, l);
            para = "";
          } else
            n === "tc" && prof === 1 && ligne2
              ? ligne2.push(propre(cellule2))
              : n === "tr" && prof === 1 && ligne2
                ? (ligne2.some(Boolean) && b.push(["tr", ligne2.join("	")]), (ligne2 = null))
                : n === "tbl" && prof && prof--;
      },
      texte(t) {
        dansTexte && !saute && !supprime && (para += t);
      },
    }),
    traces.size ? { b, r: [...traces] } : { b }
  );
}
function rangCase(r) {
  let n = 0;
  for (let c of String(r || "").toUpperCase()) {
    if (c < "A" || c > "Z") break;
    n = n * 26 + c.charCodeAt(0) - 64;
  }
  return n - 1;
}
function poserCase(l, k, v) {
  for (; k < 2e3 && l.length < k;) l.push("");
  l.push(v);
}
function lireXlsx(octets) {
  let z = archive(octets, /^xl\/(workbook|sharedStrings|styles)\.xml$|^xl\/worksheets\/sheet\d+\.xml$|^xl\/_rels\/workbook\.xml\.rels$/i),
    partages = [],
    s = "",
    dans = !1,
    phon = 0;
  z["xl/sharedStrings.xml"] &&
    parcourir(utf8(z["xl/sharedStrings.xml"]), {
      ouvre: (n, a, v) => {
        n === "si" ? (s = "") : n === "rPh" && !v ? phon++ : n === "t" && (dans = !v);
      },
      ferme: (n) => {
        n === "t" ? (dans = !1) : n === "rPh" ? phon-- : n === "si" && partages.push(s);
      },
      texte: (t) => {
        dans && !phon && (s += t);
      },
    });
  let perso = {},
    dates = [],
    xfs = !1;
  z["xl/styles.xml"] &&
    parcourir(utf8(z["xl/styles.xml"]), {
      ouvre: (n, a) => {
        if (n === "numFmt") perso[attribut(a, "numFmtId")] = attribut(a, "formatCode");
        else if (n === "cellXfs") xfs = !0;
        else if (n === "xf" && xfs) {
          let id = attribut(a, "numFmtId");
          dates.push(
            (+id >= 14 && +id <= 17) || +id == 22 || /[dj].*[my]|[my].*[dja]/i.test((perso[id] || "").replace(/"[^"]*"|\[[^\]]*\]/g, "")),
          );
        }
      },
      ferme: (n) => {
        n === "cellXfs" && (xfs = !1);
      },
    });
  let liens = {},
    feuilles = [];
  (z["xl/_rels/workbook.xml.rels"] &&
    parcourir(utf8(z["xl/_rels/workbook.xml.rels"]), {
      ouvre: (n, a) => {
        n === "Relationship" && (liens[attribut(a, "Id")] = attribut(a, "Target").replace(/^\/?(xl\/)?/, "xl/"));
      },
    }),
    z["xl/workbook.xml"] &&
      parcourir(utf8(z["xl/workbook.xml"]), {
        ouvre: (n, a) => {
          n === "sheet" &&
            !/hidden/i.test(attribut(a, "state")) &&
            feuilles.push([attribut(a, "name"), liens[(/\br:id\s*=\s*"([^"]+)"/.exec(a) || [])[1]]]);
        },
      }));
  let b = [],
    perdues = 0,
    enTexte = {},
    rangF = -1;
  for (let [nom, chemin2] of feuilles) {
    if (!z[chemin2]) continue;
    rangF++;
    feuilles.length > 1 && ajouter(b, "h", nom);
    let ligne2 = [],
      place = -1,
      type = "",
      style = 0,
      v = "",
      lit = !1,
      compte = 0;
    parcourir(utf8(z[chemin2]), {
      ouvre(n, a, vide) {
        n === "row"
          ? (ligne2 = [])
          : n === "c"
            ? ((place = rangCase(attribut(a, "r"))), (type = attribut(a, "t")), (style = +attribut(a, "s") || 0), (v = ""))
            : (n === "v" || n === "t") && (lit = !vide);
      },
      ferme(n) {
        n === "v" || n === "t"
          ? (lit = !1)
          : n === "c"
            ? (type === "s"
                ? (v = partages[+v] || "")
                : (!type || type === "n") &&
                  v &&
                  dates[style] &&
                  +v > 59 &&
                  +v < 8e4 &&
                  (v = new Date(Math.round((+v - 25569) * 864e5)).toLocaleDateString("fr-FR", { timeZone: "UTC" })),
              type === "b" && (v = v === "1" ? "Oui" : "Non"),
              (type === "s" || type === "str" || type === "inlineStr") &&
                /^\s*-?\d[\d\s\u00a0\u202f]*(?:[.,]\d{1,4})?\s*€?\s*$/.test(v) &&
                ((enTexte[rangF] || (enTexte[rangF] = {}))[place] = (enTexte[rangF][place] || 0) + 1),
              poserCase(ligne2, place, propre(v)))
            : n === "row" &&
              ligne2.some(Boolean) &&
              (compte < MAX_LIGNES ? (compte++, b.push(["tr", ligne2.join("	").replace(/\t+$/, "")])) : perdues++);
      },
      texte(t) {
        lit && (v += t);
      },
    });
  }
  return { b, z: enTexte, ...nonLues(perdues) };
}
function lireXls(octets) {
  if (octets[0] === 80 && octets[1] === 75) return lireXlsx(octets);
  if (/<html|<table|<\?xml/i.test(cp1252(octets.subarray(0, 600)))) return lireHtml(texteSimple(octets));
  let flux = ouvrirConteneur(octets),
    source = flux.get("Workbook") || flux.get("Book");
  if (!source) throw new Illisible("erreur", "Classeur non reconnu");
  let w = source(),
    v = new DataView(w.buffer, w.byteOffset, w.byteLength),
    u162 = (p) => v.getUint16(p, !0),
    u32 = (p) => v.getUint32(p, !0),
    blocs = [];
  for (let p = 0; p + 4 <= w.length;) {
    let type = u162(p),
      l = u162(p + 2);
    if (p + 4 + l > w.length) break;
    (blocs.push([type, p + 4, l]), (p += 4 + l));
  }
  if (blocs.some((b3) => b3[0] === 47)) throw new Illisible("protege", "Protégé par un mot de passe");
  if (!blocs.length || u162(blocs[0][1]) !== 1536) throw new Illisible("ancien", "Version d’Excel trop ancienne");
  let partages = [],
    formats = {},
    xf = [],
    feuilles = [],
    chaineCourte = (p, n, large) => (large ? utf16(w.subarray(p, p + 2 * n)) : String.fromCharCode(...w.subarray(p, p + n)));
  blocs.forEach(([type, p, l], i2) => {
    if (type === 133)
      w[p + 4] === 0 && w[p + 5] === 0 && feuilles.push([u32(p), chaineCourte(p + 8, w[p + 6], w[p + 7] & 1), w[p + 4] !== 0]);
    else if (type === 1054) formats[u162(p)] = chaineCourte(p + 5, u162(p + 2), w[p + 4] & 1);
    else if (type === 224) xf.push(u162(p + 2));
    else if (type === 252) {
      let m = [[p, l]];
      for (let k = i2 + 1; blocs[k] && blocs[k][0] === 60; k++) m.push([blocs[k][1], blocs[k][2]]);
      let c = 0,
        o = p + 8,
        fin2 = p + l,
        total = u32(p + 4),
        suivant = () => (c++, m[c] ? ((o = m[c][0]), (fin2 = o + m[c][1]), !0) : !1);
      for (let n = 0; n < total && !(o >= fin2 && !suivant()); n++) {
        let reste = u162(o),
          drap = w[o + 2];
        o += 3;
        let large = drap & 1,
          riche = 0,
          ext = 0,
          t = "";
        for (drap & 8 && ((riche = u162(o)), (o += 2)), drap & 4 && ((ext = u32(o)), (o += 4)); reste > 0;) {
          let ici = Math.min(reste, Math.floor((fin2 - o) / (large ? 2 : 1)));
          if (((t += chaineCourte(o, ici, large)), (o += ici * (large ? 2 : 1)), (reste -= ici), reste > 0)) {
            if (!suivant()) break;
            ((large = w[o] & 1), o++);
          }
        }
        let passe = riche * 4 + ext;
        for (; passe > 0;) {
          let ici = Math.min(passe, fin2 - o);
          if (((o += ici), (passe -= ici), passe > 0 && !suivant())) break;
        }
        partages.push(t);
      }
    }
  });
  let estDate = (x2) => {
      let id = xf[x2];
      return (id >= 14 && id <= 17) || id === 22 || /[dj].*[my]|[my].*[dja]/i.test((formats[id] || "").replace(/"[^"]*"|\[[^\]]*\]/g, ""));
    },
    nombre = (n, x2) =>
      estDate(x2) && n > 59 && n < 8e4
        ? new Date(Math.round((n - 25569) * 864e5)).toLocaleDateString("fr-FR", { timeZone: "UTC" })
        : String(Math.round(n * 1e6) / 1e6).replace(".", ","),
    rk = (r) => {
      let n;
      if (r & 2) n = r >> 2;
      else {
        let t = new DataView(new ArrayBuffer(8));
        (t.setUint32(4, r & 4294967292, !0), (n = t.getFloat64(0, !0)));
      }
      return r & 1 ? n / 100 : n;
    },
    b = [],
    sortie = [];
  for (let [debut, nom] of feuilles) {
    let lignes2 = new Map(),
      poser = (r, c, t) => {
        r > 65535 || (lignes2.has(r) || lignes2.set(r, []), (lignes2.get(r)[c] = propre(t)));
      },
      formule = null;
    for (let k = blocs.findIndex((x2) => x2[1] - 4 === debut); k >= 0 && k < blocs.length && blocs[k][0] !== 10; k++) {
      let [type, p] = blocs[k],
        r = u162(p),
        c = u162(p + 2),
        x2 = u162(p + 4);
      if (type === 253) poser(r, c, partages[u32(p + 6)] || "");
      else if (type === 515) poser(r, c, nombre(v.getFloat64(p + 6, !0), x2));
      else if (type === 638) poser(r, c, nombre(rk(v.getInt32(p + 6, !0)), x2));
      else if (type === 189)
        for (let q = p + 4, j = c; q + 6 <= p + blocs[k][2] - 2; q += 6, j++) poser(r, j, nombre(rk(v.getInt32(q + 2, !0)), u162(q)));
      else
        type === 516
          ? poser(r, c, chaineCourte(p + 9, u162(p + 6), w[p + 8] & 1))
          : type === 6
            ? u162(p + 12) === 65535
              ? (formule = w[p + 6] === 0 ? [r, c] : null)
              : poser(r, c, nombre(v.getFloat64(p + 6, !0), x2))
            : type === 519 && formule && (poser(formule[0], formule[1], chaineCourte(p + 3, u162(p), w[p + 2] & 1)), (formule = null));
    }
    lignes2.size &&
      (feuilles.length > 1 && ajouter(b, "h", nom),
      [...lignes2.keys()]
        .sort((x2, y) => x2 - y)
        .forEach((r) => {
          let t = Array.from(lignes2.get(r), (c) => c || "");
          t.some(Boolean) && b.push(["tr", t.join("	").replace(/\t+$/, "")]);
        }));
  }
  return { b };
}
function lirePptx(octets) {
  let z = archive(octets, /^ppt\/slides\/slide\d+\.xml$/i),
    b = [];
  return (
    Object.keys(z)
      .sort((x2, y) => +/(\d+)\.xml/.exec(x2)[1] - +/(\d+)\.xml/.exec(y)[1])
      .forEach((n, i2) => {
        b.push(["pg", String(i2 + 1)]);
        let para = "",
          lit = !1,
          titre2 = !1;
        parcourir(utf8(z[n]), {
          ouvre: (e, a, v) => {
            e === "sp"
              ? (titre2 = !1)
              : e === "ph"
                ? (titre2 = /title/i.test(attribut(a, "type")))
                : e === "p" && !v
                  ? (para = "")
                  : e === "t"
                    ? (lit = !v)
                    : e === "br" && (para += " ");
          },
          ferme: (e) => {
            e === "t" ? (lit = !1) : e === "p" && (titre2 ? ajouter(b, "h", para) : ajouterLigne(b, para), (para = ""));
          },
          texte: (t) => {
            lit && (para += t);
          },
        });
      }),
    { b }
  );
}
function lireOdf(octets) {
  let z = archive(octets, /^content\.xml$/),
    b = [];
  if (!z["content.xml"]) throw new Illisible("erreur", "Document LibreOffice incomplet");
  let t = "",
    genre = "p",
    prof = 0,
    ligne2 = null,
    cellule2 = "",
    liste2 = 0;
  return (
    parcourir(utf8(z["content.xml"]), {
      ouvre(n, a, v) {
        n === "h" || n === "p"
          ? ((t = ""), (genre = n === "h" ? "h" : "p"))
          : n === "s" || n === "tab"
            ? (t += " ")
            : n === "line-break"
              ? (t += `
`)
              : n === "list" && !v
                ? liste2++
                : n === "table" && !v
                  ? prof++
                  : n === "table-row"
                    ? (ligne2 = [])
                    : n === "table-cell" && (cellule2 = "");
      },
      ferme(n) {
        n === "h" || n === "p"
          ? (prof
              ? (cellule2 += (cellule2 ? " / " : "") + t)
              : t
                  .split(
                    `
`,
                  )
                  .forEach((l) => (genre === "h" ? ajouter(b, "h", l) : liste2 ? ajouter(b, "li", l) : ajouterLigne(b, l))),
            (t = ""))
          : n === "list"
            ? liste2--
            : n === "table"
              ? prof--
              : n === "table-cell" && ligne2
                ? ligne2.push(propre(cellule2))
                : n === "table-row" &&
                  ligne2 &&
                  (ligne2.some(Boolean) && b.push(["tr", ligne2.join("	").replace(/\t+$/, "")]), (ligne2 = null));
      },
      texte(x2) {
        t += x2;
      },
    }),
    { b }
  );
}
function ouvrirConteneur(o) {
  let v = new DataView(o.buffer, o.byteOffset, o.byteLength),
    u32 = (p) => v.getUint32(p, !0),
    u162 = (p) => v.getUint16(p, !0);
  if (o.length < 512 || u32(0) !== 3759263696) throw new Illisible("erreur", "Format non reconnu");
  let taille = 1 << u162(30),
    mini = 1 << u162(32),
    seuil = u32(56),
    FIN2 = 4294967290,
    max2 = Math.ceil(o.length / taille) + 2,
    secteur = (n) => {
      let d = (n + 1) * taille;
      return o.subarray(d, d + taille);
    },
    difat = [];
  for (let i2 = 0; i2 < 109; i2++) difat.push(u32(76 + 4 * i2));
  let suite = u32(68),
    garde = 0;
  for (; suite < FIN2 && garde++ < max2;) {
    let d = (suite + 1) * taille;
    if (d + taille > o.length) break;
    for (let i2 = 0; i2 < taille / 4 - 1; i2++) difat.push(u32(d + 4 * i2));
    suite = u32(d + taille - 4);
  }
  let fat = [];
  for (let s of difat) {
    if (s >= FIN2) continue;
    let d = (s + 1) * taille;
    if (!(d + taille > o.length)) for (let i2 = 0; i2 < taille / 4; i2++) fat.push(u32(d + 4 * i2));
  }
  let chaine = (debut, table) => {
      let r = [],
        s = debut;
      for (; s < FIN2 && r.length < table.length + 1;) (r.push(s), (s = table[s] === void 0 ? 4294967295 : table[s]));
      return r;
    },
    coller = (morceaux, longueur) => {
      let n = 0;
      morceaux.forEach((m) => {
        n += m.length;
      });
      let r = new Uint8Array(n),
        p = 0;
      return (
        morceaux.forEach((m) => {
          (r.set(m, p), (p += m.length));
        }),
        longueur === void 0 ? r : r.subarray(0, longueur)
      );
    },
    lire = (debut, longueur) => coller(chaine(debut, fat).map(secteur), longueur),
    rep = lire(u32(48)),
    dv = new DataView(rep.buffer),
    entrees = [];
  for (let p = 0; p + 128 <= rep.length; p += 128) {
    let l = dv.getUint16(p + 64, !0);
    entrees.push({
      nom: l > 2 ? utf16(rep.subarray(p, p + Math.min(64, l) - 2)) : "",
      type: rep[p + 66],
      g: dv.getUint32(p + 68, !0),
      d: dv.getUint32(p + 72, !0),
      enfant: dv.getUint32(p + 76, !0),
      debut: dv.getUint32(p + 116, !0),
      taille: dv.getUint32(p + 120, !0),
    });
  }
  let mfatBrut = lire(u32(60)),
    mv = new DataView(mfatBrut.buffer, mfatBrut.byteOffset),
    mfat = [];
  for (let i2 = 0; i2 + 4 <= mfatBrut.length; i2 += 4) mfat.push(mv.getUint32(i2, !0));
  let petits = entrees[0] ? lire(entrees[0].debut) : new Uint8Array(0),
    contenu = (e) =>
      e.taille < seuil
        ? coller(
            chaine(e.debut, mfat).map((s) => petits.subarray(s * mini, (s + 1) * mini)),
            e.taille,
          )
        : lire(e.debut, e.taille),
    flux = new Map(),
    pas = 0;
  return (
    (function visiter(i2, chemin2) {
      if (i2 >= entrees.length || pas++ > 2e4) return;
      let e = entrees[i2];
      (visiter(e.g, chemin2),
        visiter(e.d, chemin2),
        e.type === 2 ? flux.set(chemin2 + e.nom, () => contenu(e)) : e.type === 1 && visiter(e.enfant, chemin2 + e.nom + "/"));
    })(entrees[0] ? entrees[0].enfant : 4294967295, ""),
    flux
  );
}
function lireDoc(octets) {
  if (utf8(octets.subarray(0, 5)) === "{\\rtf") return lireRtf(octets);
  if (octets[0] === 80 && octets[1] === 75) return lireDocx(octets);
  if (/<html|<!doctype/i.test(cp1252(octets.subarray(0, 600)))) return lireHtml(texteSimple(octets));
  let flux = ouvrirConteneur(octets),
    mot = flux.get("WordDocument");
  if (!mot) throw new Illisible("erreur", "Document Word non reconnu");
  let w = mot(),
    v = new DataView(w.buffer, w.byteOffset, w.byteLength);
  if (v.getUint16(0, !0) !== 42476) throw new Illisible("ancien", "Version de Word trop ancienne");
  let drap = v.getUint16(10, !0);
  if (drap & 256) throw new Illisible("protege", "Protégé par un mot de passe");
  let table = flux.get(drap & 512 ? "1Table" : "0Table");
  if (!table) throw new Illisible("erreur", "Document Word incomplet");
  let t = table(),
    tv = new DataView(t.buffer, t.byteOffset, t.byteLength),
    p = v.getUint32(418, !0),
    fin2 = p + v.getUint32(422, !0);
  for (; p < fin2 && t[p] === 1;) p += 3 + tv.getUint16(p + 1, !0);
  if (t[p] !== 2) throw new Illisible("ancien", "Structure de Word non reconnue");
  let lon = tv.getUint32(p + 1, !0),
    n = (lon - 4) / 12,
    cps = p + 5,
    pcd = cps + 4 * (n + 1),
    tout = "";
  for (let i2 = 0; i2 < n; i2++) {
    let c = tv.getUint32(cps + 4 * (i2 + 1), !0) - tv.getUint32(cps + 4 * i2, !0),
      fc = tv.getUint32(pcd + 8 * i2 + 2, !0);
    if (fc & 1073741824) {
      let d = (fc & 1073741823) / 2;
      tout += cp1252(w.subarray(d, d + c));
    } else tout += utf16(w.subarray(fc, fc + 2 * c));
  }
  let l = (k) => v.getUint32(k, !0),
    corps = l(76),
    notes = l(80),
    entete2 = l(84),
    comm = l(92),
    fins = l(96),
    cadres = l(100),
    a = corps + notes + entete2 + comm;
  return { b: blocsWord(tout.slice(0, corps + notes) + "\r" + tout.slice(a, a + fins + cadres)) };
}
function blocsWord(texte3) {
  let b = [],
    l = "",
    champ = 0,
    instruction = [],
    ligne2 = [];
  for (let c of texte3) {
    let k = c.charCodeAt(0);
    if (k === 19) (champ++, (instruction[champ] = !0));
    else if (k === 20) instruction[champ] = !1;
    else if (k === 21) champ && champ--;
    else {
      if (champ && instruction[champ]) continue;
      if (k === 7)
        l || !ligne2.length ? (ligne2.push(propre(l)), (l = "")) : (ligne2.some(Boolean) && b.push(["tr", ligne2.join("	")]), (ligne2 = []));
      else if (k === 13 || k === 11 || k === 12) {
        if (ligne2.some(Boolean)) {
          if (k !== 13 && l) {
            l += " ";
            continue;
          }
          b.push(["tr", ligne2.join("	")]);
        }
        ((ligne2 = []), ajouterLigne(b, l), (l = ""));
      } else k === 30 ? (l += "-") : (k >= 32 || k === 9) && (l += k === 9 ? " " : c);
    }
  }
  return (ligne2.some(Boolean) && b.push(["tr", ligne2.join("	")]), ajouterLigne(b, l), b);
}
function lireRtf(octets) {
  let s = cp1252(octets),
    pile = [],
    sortie = "",
    ignore = !1,
    uc = 1,
    saut = 0,
    re = /\\([a-z]{1,32})(-?\d{1,10})? ?|\\'([0-9a-f]{2})|\\([^a-z])|([{}])|[\r\n]+|([^\\{}\r\n]+)/gi,
    m;
  for (; (m = re.exec(s));)
    if (m[5] === "{") pile.push([ignore, uc]);
    else if (m[5] === "}") {
      let x2 = pile.pop();
      x2 && ([ignore, uc] = x2);
    } else if (m[4]) m[4] === "*" ? (ignore = !0) : m[4] === "~" ? (sortie += " ") : !ignore && /[\\{}]/.test(m[4]) && (sortie += m[4]);
    else if (m[1]) {
      let c = m[1];
      if (
        /^(fonttbl|colortbl|stylesheet|info|pict|header|footer|headerl|headerr|footerl|footerr|themedata|datastore|generator|listtable|listoverridetable)$/.test(
          c,
        )
      )
        ignore = !0;
      else {
        if (ignore) continue;
        c === "par" || c === "line" || c === "row"
          ? (sortie += `
`)
          : c === "tab" || c === "cell"
            ? (sortie += " ")
            : c === "uc"
              ? (uc = +m[2])
              : c === "u"
                ? ((sortie += String.fromCharCode((+m[2] + 65536) % 65536)), (saut = uc))
                : c === "emdash" || c === "endash"
                  ? (sortie += "–")
                  : c === "rquote" && (sortie += "’");
      }
    } else
      m[3]
        ? saut
          ? saut--
          : ignore || (sortie += cp1252(new Uint8Array([parseInt(m[3], 16)])))
        : m[6] && !ignore && ((sortie += saut ? m[6].slice(saut) : m[6]), (saut = 0));
  let b = [];
  return (
    sortie
      .split(
        `
`,
      )
      .forEach((l) => ajouterLigne(b, l)),
    { b }
  );
}
function lireTexte(octets) {
  let b = [];
  return (
    texteSimple(octets)
      .split(/\r?\n/)
      .forEach((l) => ajouterLigne(b, l)),
    { b }
  );
}
var MAX_LIGNES = 2e5,
  nonLues = (n) => (n > 0 ? { q: n } : {});
function retirer(html, balise) {
  let bas = html.toLowerCase(),
    s = "",
    i2 = 0;
  for (;;) {
    let d = bas.indexOf("<" + balise, i2);
    for (; d !== -1 && /[a-z0-9]/.test(bas[d + 1 + balise.length] || "");) d = bas.indexOf("<" + balise, d + 1);
    if (d === -1) return s + html.slice(i2);
    s += html.slice(i2, d) + " ";
    let f = bas.indexOf("</" + balise, d);
    if (f === -1) return s;
    let g = bas.indexOf(">", f);
    if (g === -1) return s;
    i2 = g + 1;
  }
}
function lireHtml(html) {
  let net2 = retirer(retirer(retirer(html.slice(0, 2e7), "script"), "style"), "head")
      .replace(
        /<br\b[^<>]*>/gi,
        `
`,
      )
      .replace(
        /<li\b[^<>]*>/gi,
        `
• `,
      )
      .replace(
        /<\/(p|div|tr|h\d|li|table)>/gi,
        `
`,
      )
      .replace(/<\/t[dh]>/gi, " ")
      .replace(/<[^<>]*>/g, ""),
    b = [];
  return (
    entites(net2)
      .split(
        `
`,
      )
      .forEach((l) => ajouterLigne(b, l)),
    { b }
  );
}
function lireUrl(octets) {
  let m = /^\s*URL\s*=\s*(.+)$/im.exec(texteSimple(octets)),
    adresse2 = m ? propre(m[1]) : "",
    u = /^https?:\/\//i.test(adresse2) ? adresse2 : "",
    ged = u ? lireGed(u) : null;
  return ged
    ? { b: [["p", "Dans la GED Alfresco : " + [ged.site, ...ged.chemin].filter(Boolean).join(" › ")]], u, a: ged }
    : { b: adresse2 ? [["p", "Lien vers une autre adresse : " + adresse2]] : [], u };
}
function decoderAdresse(t) {
  for (let i2 = 0; i2 < 4 && /%[0-9a-f]{2}/i.test(t); i2++)
    try {
      t = decodeURIComponent(t);
    } catch {
      t = t.replace(/%([0-9a-f]{2})/gi, (x2, h) => String.fromCharCode(parseInt(h, 16)));
    }
  return t;
}
function lireGed(u) {
  if (!/\/share\/(page|s)\//i.test(u)) return null;
  let site = (/\/site\/([^/?#]+)/i.exec(u) || [])[1] || "",
    f = /[#?&]filter=path(?:%7C|\|)([^&]*)/i.exec(u),
    chemin2 = f ? decoderAdresse(f[1]).split("|")[0].split("/").map(propre).filter(Boolean) : [];
  return { site: site ? "site " + decoderAdresse(site).replace(/-/g, " ") : "", chemin: chemin2 };
}
function blocsMail(texte3) {
  let b = [];
  return (masquerMail(texte3.split(/\r?\n/)).forEach((l) => ajouterLigne(b, l)), b);
}
var dateFr = (d) => (isNaN(d) ? "" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }));
function lireMsg(octets, lireAutre) {
  let flux = ouvrirConteneur(octets),
    chaine = (base, code) => {
      let u = flux.get(base + "__substg1.0_" + code + "001F"),
        a = flux.get(base + "__substg1.0_" + code + "001E");
      return u ? utf16(u()) : a ? cp1252(a()) : "";
    },
    net2 = (t) => t.replace(/\u0000+$/, ""),
    corps = net2(chaine("", "1000")),
    date = "";
  if (!propre(corps)) {
    let h = flux.get("__substg1.0_10130102");
    h &&
      (corps = lireHtml(texteSimple(h())).b.map((x2) => x2[1]).join(`
`));
  }
  let prop = flux.get("__properties_version1.0");
  if (prop) {
    let p = prop(),
      v = new DataView(p.buffer, p.byteOffset, p.byteLength);
    for (let i2 = 32; i2 + 16 <= p.length; i2 += 16) {
      let cle = v.getUint32(i2, !0);
      (cle === 3735616 || (cle === 235274304 && !date)) &&
        (date = dateFr(new Date(Number(v.getBigUint64(i2 + 8, !0) / 10000n) - 116444736e5)));
    }
  }
  let b = blocsMail(corps),
    jointes = [...new Set([...flux.keys()].map((k) => (/^(__attach_version1\.0_#[0-9A-F]+\/)/i.exec(k) || [])[1]).filter(Boolean))];
  for (let base of jointes) {
    let nom = propre(net2(chaine(base, "3707") || chaine(base, "3704") || chaine(base, "3001"))),
      donnees = flux.get(base + "__substg1.0_37010102");
    if (!(!nom || /^image\d+\.(png|jpe?g|gif)$/i.test(nom)) && (b.push(["h", "Pièce jointe : " + nom]), donnees && lireAutre))
      try {
        let r = lireAutre(nom, donnees());
        r && b.push(...r.b.map(([g, t]) => [g === "t" ? "h" : g, t]));
      } catch {
        b.push(["p", "Contenu de la pièce jointe non lu."]);
      }
  }
  return { b, o: propre(net2(chaine("", "0037"))), d: date };
}
var quoted = (t, jeu) => {
    let o = [];
    for (let i2 = 0; i2 < t.length; i2++)
      t[i2] === "=" && /^[0-9A-F]{2}/i.test(t.substr(i2 + 1, 2))
        ? (o.push(parseInt(t.substr(i2 + 1, 2), 16)), (i2 += 2))
        : t[i2] === "=" && /^\r?\n/.test(t.slice(i2 + 1, i2 + 3))
          ? (i2 += t[i2 + 1] === "\r" ? 2 : 1)
          : o.push(t.charCodeAt(i2) & 255);
    return decoder(new Uint8Array(o), jeu);
  },
  decoder = (o, jeu) => {
    try {
      return new TextDecoder(jeu || "utf-8").decode(o);
    } catch {
      return cp1252(o);
    }
  },
  base64 = (t) => {
    let s = atob(t.replace(/[^A-Za-z0-9+/=]/g, "")),
      o = new Uint8Array(s.length);
    for (let i2 = 0; i2 < s.length; i2++) o[i2] = s.charCodeAt(i2);
    return o;
  },
  enteteMime = (t) =>
    t
      .replace(/\?=\s+=\?/g, "?==?")
      .replace(/=\?([^?]+)\?([bq])\?([^?]*)\?=/gi, (x2, jeu, c, v) =>
        c.toLowerCase() === "b" ? decoder(base64(v), jeu) : quoted(v.replace(/_/g, " "), jeu),
      );
function lireEml(octets) {
  let brut = Array.from({ length: Math.ceil(octets.length / 8192) }, (_, i2) =>
      String.fromCharCode(...octets.subarray(i2 * 8192, (i2 + 1) * 8192)),
    ).join(""),
    objet = "",
    date = "",
    simple = "",
    page = "",
    jointes = [];
  (function partie2(t, racine2, prof) {
    let c = /\r?\n\r?\n/.exec(t),
      tete = (c ? t.slice(0, c.index) : t).replace(/\r?\n[ \t]+/g, " "),
      corps = c ? t.slice(c.index + c[0].length) : "",
      e = (n) => (new RegExp("^" + n + ":\\s*(.*)$", "im").exec(tete) || [])[1] || "";
    racine2 && ((objet = propre(enteteMime(e("Subject")))), (date = dateFr(new Date(e("Date")))));
    let type = e("Content-Type") || "text/plain",
      limite = (/boundary="?([^";]+)"?/i.exec(type) || [])[1],
      nom = (/name="?([^";]+)"?/i.exec(type + ";" + e("Content-Disposition")) || [])[1];
    if (limite && prof < 6) {
      corps
        .split("--" + limite)
        .slice(1, -1)
        .forEach((x2) => partie2(x2.replace(/^\r?\n/, ""), !1, prof + 1));
      return;
    }
    if (nom) {
      jointes.push(propre(enteteMime(nom)));
      return;
    }
    let jeu = (/charset="?([^";]+)"?/i.exec(type) || [])[1],
      code = e("Content-Transfer-Encoding").toLowerCase(),
      texte3 = code.includes("base64")
        ? decoder(base64(corps), jeu)
        : code.includes("quoted")
          ? quoted(corps, jeu)
          : decoder(
              Uint8Array.from(corps, (x2) => x2.charCodeAt(0) & 255),
              jeu,
            );
    /text\/html/i.test(type) ? (page = page || texte3) : /text\/plain/i.test(type) && (simple = simple || texte3);
  })(brut, !0, 0);
  let b = blocsMail(
    simple ||
      lireHtml(page).b.map((x2) => x2[1]).join(`
`),
  );
  return (jointes.forEach((n) => b.push(["p", "Pièce jointe : " + n])), { b, o: objet, d: date });
}
var LECTEURS = {
    docx: lireDocx,
    docm: lireDocx,
    dotx: lireDocx,
    doc: lireDoc,
    dot: lireDoc,
    rtf: lireRtf,
    odt: lireOdf,
    ods: lireOdf,
    odp: lireOdf,
    xls: lireXls,
    xlsx: lireXlsx,
    xlsm: lireXlsx,
    pptx: lirePptx,
    txt: lireTexte,
    csv: lireCsv,
    url: lireUrl,
    eml: lireEml,
  },
  ANCIENS = /^(ppt|pub|wpd|vsd|mdb|accdb)$/;
function lireDocument(nom, octets, profondeur = 0) {
  let e = extension(nom);
  if (e === "msg") return finir(lireMsg(octets, profondeur ? null : (n, o) => (extension(n) === "pdf" ? null : lireDocument(n, o, 1))));
  if (e === "htm" || e === "html") return finir(lireHtml(texteSimple(octets)));
  if (LECTEURS[e]) {
    if (
      /^(docx|xlsx|pptx|docm|xlsm|dotx)$/.test(e) &&
      octets.length > 8 &&
      new DataView(octets.buffer, octets.byteOffset).getUint32(0, !0) === 3759263696
    )
      throw new Illisible("protege", "Protégé par un mot de passe");
    return finir(LECTEURS[e](octets));
  }
  return { b: [], s: ANCIENS.test(e) ? "ancien" : "nom" };
}
