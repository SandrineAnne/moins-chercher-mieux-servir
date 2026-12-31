/* ---- Lire plus vite : plusieurs fichiers à la fois, et seulement les morceaux utiles */
var SANS_TEXTE =
    /^(jpe?g|png|gif|bmp|tiff?|heic|heif|webp|svg|ico|psd|raw|cr2|nef|mp4|m4v|avi|mov|wmv|mkv|mpe?g|webm|mp3|wav|m4a|wma|ogg|aac|flac|exe|dll|msi|iso|ttf|otf|woff2?)$/,
  ARCHIVES = /^(docx|docm|dotx|xlsx|xlsm|pptx|odt|ods|odp)$/,
  INUTILES = /\.(png|jpe?g|gif|emf|wmf|emz|wmz|tiff?|bmp|svg|wdp|jxr|webp|mp4|m4v|avi|mov|wmv|wav|mp3|m4a|bin|fntdata|odttf|ttf)$/i,
  morceau = async (f, a, b) => new Uint8Array(await f.slice(a, b).arrayBuffer());
/* Word, Excel et PowerPoint sont des archives : leur table des matières dit où sont les textes, les images restent sur place */
async function sansLesImages(f) {
  let n = f.size,
    base = Math.max(0, n - 66e3),
    [tete, fin2] = await Promise.all([morceau(f, 0, 4), morceau(f, base, n)]);
  if (tete[0] !== 80 || tete[1] !== 75 || tete[2] !== 3) return null;
  let v = new DataView(fin2.buffer),
    e = fin2.length - 22;
  for (; e >= 0 && v.getUint32(e, !0) !== 0x06054b50;) e--;
  if (e < 0) return null;
  let nb = v.getUint16(e + 10, !0),
    taille = v.getUint32(e + 12, !0),
    debut = v.getUint32(e + 16, !0);
  if (nb === 65535 || taille === 4294967295 || debut === 4294967295 || debut + taille > base + e) return null;
  let table = debut >= base ? fin2.slice(debut - base, debut - base + taille) : await morceau(f, debut, debut + taille),
    t = new DataView(table.buffer, table.byteOffset),
    l = [];
  for (let i2 = 0, p = 0; i2 < nb; i2++) {
    if (t.getUint32(p, !0) !== 0x02014b50) return null;
    let ln = t.getUint16(p + 28, !0),
      long = 46 + ln + t.getUint16(p + 30, !0) + t.getUint16(p + 32, !0),
      de = t.getUint32(p + 42, !0);
    if (de >= debut) return null;
    l.push({ p, long, de, garde: !INUTILES.test(latin(table.subarray(p + 46, p + 46 + ln))) });
    p += long;
  }
  l.sort((a, b) => a.de - b.de);
  l.forEach((x2, i2) => (x2.a = i2 + 1 < l.length ? l[i2 + 1].de : debut));
  let gardes = l.filter((x2) => x2.garde),
    poids2 = gardes.reduce((s, x2) => s + x2.a - x2.de, 0);
  if (!gardes.length || poids2 > 0.7 * n) return null;
  let plages = [];
  for (let x2 of gardes) {
    let d = plages[plages.length - 1];
    d && x2.de - d.a < 32768 ? (d.a = x2.a) : plages.push({ de: x2.de, a: x2.a });
  }
  let lus = await Promise.all(plages.map((x2) => morceau(f, x2.de, x2.a))),
    somme = 0;
  plages.forEach((x2, i2) => {
    x2.o = lus[i2];
    x2.la = somme;
    somme += lus[i2].length;
  });
  if (plages.some((x2) => x2.o.length !== x2.a - x2.de)) return null;
  let cd = gardes.reduce((s, x2) => s + x2.long, 0),
    o = new Uint8Array(somme + cd + 22),
    w = new DataView(o.buffer),
    q = somme;
  for (let x2 of plages) o.set(x2.o, x2.la);
  for (let x2 of gardes) {
    let pl = plages.find((y) => x2.de >= y.de && x2.a <= y.a);
    o.set(table.subarray(x2.p, x2.p + x2.long), q);
    w.setUint32(q + 42, pl.la + x2.de - pl.de, !0);
    q += x2.long;
  }
  w.setUint32(q, 0x06054b50, !0);
  w.setUint16(q + 8, gardes.length, !0);
  w.setUint16(q + 10, gardes.length, !0);
  w.setUint32(q + 12, cd, !0);
  w.setUint32(q + 16, somme, !0);
  return o;
}
async function apporter(f, e) {
  if (f.size > 4e5 && ARCHIVES.test(e))
    try {
      let o = await sansLesImages(f);
      if (o) return o.buffer;
    } catch {}
  return f.arrayBuffer();
}
/* ce que fait chaque lecteur, à l'écart de la page : il reçoit un fichier, il rend le texte */
function ouvrirLecteur() {
  let file = Promise.resolve();
  onmessage = ({ data: { k, d, f } }) => {
    let octets = f.size && f.size <= TAILLE_MAX && !SANS_TEXTE.test(d.e) ? apporter(f, d.e) : null;
    octets && octets.catch(() => {});
    file = file
      .then(async () => {
        postMessage({ k, commence: 1 });
        let etat = await lireUn(d, f, octets, () => !1);
        postMessage({ k, d, etat });
      })
      .catch((e) => postMessage({ k, echec: String((e && e.message) || e) }));
  };
}
var PATIENCE_LECTURE = 18e4,
  lecteursPossibles = () => typeof Worker < "u" && !lireTout.seul,
  combienDeLecteurs = () => Math.max(2, Math.min(5, (navigator.hardwareConcurrency || 2) - 1));
function codeLecteur() {
  return (
    codeLecteur.url ||
    (codeLecteur.url = URL.createObjectURL(
      new Blob([document.getElementById("lib-pdf").textContent, "\n;\n", document.getElementById("code").textContent], {
        type: "text/javascript",
      }),
    ))
  );
}
/* les textes arrivent dans le désordre mais sont rendus dans l'ordre : la recherche donne les mêmes résultats qu'avant */
async function lireTout(liste2, docs, jeton, surUn) {
  let aLire = docs.reduce((n, d) => n + (d.repris ? 0 : 1), 0);
  if (aLire < 8 || !lecteursPossibles()) return lireUnParUn(liste2, docs, jeton, surUn);
  let prets = new Map(),
    rendu = 0,
    suivant = 0,
    equipe = [],
    finir3,
    fini = new Promise((r) => (finir3 = r)),
    panne = !1,
    seuls = new Set(),
    PAR = 4,
    souffle = performance.now(),
    rend = !1;
  let rendre = async () => {
    if (rend) return;
    rend = !0;
    for (; rendu < docs.length && !jeton.stop && !panne;) {
      if (docs[rendu].repris) {
        delete docs[rendu].repris;
        docs[rendu].A || poserActe(docs[rendu]);
        surUn(rendu, docs[rendu].s);
        rendu++;
        continue;
      }
      if (seuls.has(rendu)) {
        let e = await lireUn(docs[rendu], liste2[rendu][1], null, () => jeton.stop);
        if (e === "annule") {
          docs[rendu].s = "attente";
          docs[rendu].b = [];
          break;
        }
        surUn(rendu, e);
        rendu++;
        continue;
      }
      let r = prets.get(rendu);
      if (!r) break;
      prets.delete(rendu);
      Object.assign(docs[rendu], r.d);
      surUn(rendu, r.etat);
      rendu++;
      if (performance.now() - souffle > 40) {
        await new Promise((r2) => setTimeout(r2, 0));
        souffle = performance.now();
      }
    }
    rend = !1;
    if (rendu >= docs.length || jeton.stop || panne) finir3();
    else if (prets.has(rendu) || seuls.has(rendu) || docs[rendu].repris) rendre();
  };
  let donner = (w) => {
    for (; w.cours.size < PAR && (!w.cours.size || w.poids < 4e7) && suivant < docs.length && suivant < rendu + 600;) {
      let k = suivant++;
      if (docs[k].repris) continue;
      let f = liste2[k][1];
      w.cours.set(k, f.size);
      w.poids += f.size;
      try {
        w.o.postMessage({ k, d: docs[k], f });
      } catch {
        w.cours.delete(k);
        w.poids -= f.size;
        seuls.add(k);
      }
    }
    w.cours.size || (clearTimeout(w.garde), (w.garde = 0));
  };
  let perdu = (w) => {
    /* un lecteur s'arrête : le fichier en cours est signalé, les autres sont relus */
    clearTimeout(w.garde);
    w.o.terminate();
    if (w.mort) return;
    w.mort = !0;
    let l = [...w.cours.keys()];
    if (!w.lus && l.length) {
      for (let k of l) seuls.add(k);
    } else {
      for (let k of l)
        if (k === w.actuel) {
          let d = docs[k];
          prets.set(k, { d: { ...d, s: "erreur", b: [] }, etat: "erreur" });
        } else seuls.add(k);
    }
    w.cours.clear();
    equipe = equipe.filter((x2) => x2 !== w);
    if (!equipe.length) {
      if (w.lus) embaucher2();
      else for (; suivant < docs.length; suivant++) docs[suivant].repris || seuls.add(suivant);
    }
    rendre();
  };
  let embaucher2 = () => {
    let w = { o: new Worker(codeLecteur()), cours: new Map(), poids: 0, lus: 0, actuel: -1, garde: 0, mort: !1 };
    w.o.onerror = (e) => {
      e.preventDefault && e.preventDefault();
      perdu(w);
    };
    w.o.onmessage = ({ data: m }) => {
      if (!m || m.k === void 0 || w.mort) return;
      if (m.commence) {
        w.actuel = m.k;
        clearTimeout(w.garde);
        w.garde = setTimeout(() => {
          w.lus = w.lus || 1;
          perdu(w);
        }, PATIENCE_LECTURE);
        return;
      }
      w.poids -= w.cours.get(m.k) || 0;
      w.cours.delete(m.k);
      w.lus++;
      m.echec ? seuls.add(m.k) : prets.set(m.k, m);
      jeton.stop || donner(w);
      rendre();
      equipe.forEach((x2) => x2 !== w && x2.cours.size < PAR && !jeton.stop && donner(x2));
    };
    equipe.push(w);
    donner(w);
  };
  try {
    for (let i2 = 0; i2 < Math.min(combienDeLecteurs(), aLire); i2++) embaucher2();
  } catch {
    panne = !equipe.length;
  }
  if (panne) return lireUnParUn(liste2, docs, jeton, surUn);
  let veille2 = setInterval(() => {
    jeton.stop && finir3();
  }, 150);
  rendre();
  await fini;
  clearInterval(veille2);
  equipe.forEach((w) => {
    w.mort = !0;
    clearTimeout(w.garde);
    w.o.terminate();
  });
}
