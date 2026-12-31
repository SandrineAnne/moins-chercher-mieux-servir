/* ---- Mieux comprendre la question : lettre isolée (atelier B), abréviation collée (SuiFac pour « suivi des factures ») */
var lettresVoulues = (q) => {
  let l = lettresDe(q.replace(/^\s*[A-Z](?=\s)/, " "));
  return /\p{Ll}/u.test(q) ? l : [];
};
function abreviations(q, index, prepares) {
  if (!index) return [];
  let mots = plierMot(q)
      .split(" ")
      .filter((m) => m && !VIDES.has(m)),
    l = [];
  for (let k = 0; k + 1 < mots.length; k++) {
    let [a, b] = [mots[k], mots[k + 1]];
    if (a.length < 5 || b.length < 5 || !/^[a-z]+$/.test(a + b)) continue;
    let n = 0;
    for (let m of index.commencent(a.slice(0, 3))) {
      if (++n > 4e3) break;
      if (m.length > 5 && m.length < 13 && !a.startsWith(m))
        for (let c = 3; c <= m.length - 3 && a.startsWith(m.slice(0, c)); c++)
          if (b.startsWith(m.slice(c)) && m.length < a.length + b.length - 3) {
            l.push([a, b, m]);
            break;
          }
    }
    for (let c of [3, 4])
      for (let e of [3, 4]) {
        let x2 = a.slice(0, c),
          y = b.slice(0, e);
        x2.length < a.length &&
          y.length < b.length &&
          index.a(x2) &&
          index.a(y) &&
          prepares.some((p) => p.titre.includes(" " + x2 + " " + y + " ")) &&
          l.push([a, b, x2 + " " + y]);
      }
  }
  return l;
}
var inaccessibles = (b) => b.docs.filter((d) => d.s === "coupe"),
  direInaccessibles = (b) => {
    let n = inaccessibles(b).length;
    return pluriel(
      n,
      "fichier était inaccessible pendant la lecture : son texte n’est pas cherché.",
      "fichiers étaient inaccessibles pendant la lecture : leur texte n’est pas cherché.",
    );
  };
/* un fichier devenu inaccessible annonce une taille nulle et l'heure du moment, qui change à chaque lecture : ce n'est pas une date */
function dateWindows(f) {
  let a = f.lastModified || 0;
  if (Math.abs(Date.now() - a) > 5e3) return a;
  if (!f.size) return 0;
  let t = performance.now();
  for (; performance.now() - t < 3;);
  return f.lastModified === a ? a : 0;
}
