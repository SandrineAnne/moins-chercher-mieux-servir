/* un CSV se lit avec son vrai séparateur (point-virgule, tabulation, virgule), ses guillemets et ses retours à la ligne dans les cases */
function lignesCsv(t, sep, max2) {
  let l = [],
    r = [],
    c = "",
    dans = !1,
    debut = !0,
    depuis = 0;
  for (let i2 = 0; i2 < t.length; i2++) {
    let x2 = t[i2];
    if (dans) {
      if (x2 === '"') {
        if (t[i2 + 1] === '"') {
          c += '"';
          i2++;
        } else dans = !1;
      } else {
        c += x2;
        if (i2 - depuis > 3e4) return null;
      }
      continue;
    }
    if (x2 === '"' && debut) {
      dans = !0;
      debut = !1;
      depuis = i2;
      continue;
    }
    if (x2 === sep) {
      r.push(c);
      c = "";
      debut = !0;
      continue;
    }
    if (x2 === "\n" || x2 === "\r") {
      x2 === "\r" && t[i2 + 1] === "\n" && i2++;
      r.push(c);
      c = "";
      debut = !0;
      l.push(r);
      r = [];
      if (l.length >= max2) return l;
      continue;
    }
    c += x2;
    debut = !1;
  }
  if (dans) return null;
  (c || r.length) && (r.push(c), l.push(r));
  return l;
}
function separateurCsv(t) {
  let tete = t.slice(0, 2e5),
    mieux = ";",
    note = 0;
  for (let s of [";", "\t", ",", "|"]) {
    let l =
      lignesCsv(tete, s, 40) ||
      tete
        .split(/\r?\n/)
        .slice(0, 40)
        .map((x2) => x2.split(s));
    l = l.filter((r) => r.some((c) => c.trim()));
    l.length > 2 && l.length < 40 && t.length > 2e5 && l.pop();
    let par = new Map();
    for (let r of l) r.length > 1 && par.set(r.length, (par.get(r.length) || 0) + 1);
    let [n, fois] = [...par].sort((a, b) => b[1] - a[1])[0] || [0, 0],
      part = fois / Math.max(1, l.length);
    if (s === "," && part < 0.8) continue;
    let v = (n - 1) * part;
    v > note * 1.0001 && ((mieux = s), (note = v));
  }
  return mieux;
}
function lireCsv(octets) {
  let t = texteSimple(octets).replace(/^\ufeff/, ""),
    sep = separateurCsv(t),
    l =
      (t.includes('"') && lignesCsv(t, sep, 1 / 0)) || t.split(/\r\n|\r|\n/).map((x2) => x2.split(sep).map((c) => c.replace(/^"|"$/g, ""))),
    b = [],
    plus = 0;
  for (let r of l) {
    let x2 = r
      .map(propre)
      .map((c) => c.replace(/\n/g, " "))
      .join("\t");
    if (!x2.trim()) continue;
    b.length < MAX_LIGNES ? b.push(["tr", x2.replace(/\t+$/, "")]) : plus++;
  }
  return { b, ...nonLues(plus) };
}
