/* Le tas de papiers dessiné à l’écran. */
var ENCRE = "42, 18, 88",
  AGES = [
    [0, [255, 255, 255]],
    [2, [255, 251, 235]],
    [5, [252, 239, 198]],
    [10, [242, 219, 158]],
    [18, [218, 183, 118]],
  ];
function papier(date, maintenant2 = Date.now()) {
  if (!date) return "rgb(240, 238, 245)";
  let age = Math.max(0, Math.min(18, (maintenant2 - date) / 315576e5)),
    k = Math.max(
      1,
      AGES.findIndex((a) => a[0] >= age),
    ),
    [a0, c0] = AGES[k - 1],
    [a1, c1] = AGES[k],
    f = (age - a0) / (a1 - a0);
  return "rgb(" + c0.map((v, i2) => Math.round(v + (c1[i2] - v) * f)).join(", ") + ")";
}
var ONGLETS = {
  fiche: "#C0114F",
  word: "#3B45D6",
  excel: "#0E7C57",
  pdf: "#E0452B",
  diapo: "#E58A00",
  mail: "#8A3FC7",
  lien: "#8A3FC7",
  image: "#7C748F",
  texte: "#7C748F",
  autre: "#7C748F",
};
function hasard(graine) {
  let a = graine >>> 0;
  return () => {
    a = (a + 1831565813) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    return ((t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t), ((t ^ (t >>> 14)) >>> 0) / 4294967296);
  };
}
var cloche = (r) => (r() + r() + r() - 1.5) / 1.5,
  doux = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function creerTas(toile, { max: max2 = 900 } = {}) {
  let calme = matchMedia("(prefers-reduced-motion: reduce)"),
    ctx = toile.getContext("2d"),
    calque = () => document.createElement("canvas").getContext("2d"),
    papiers = calque(),
    trouves = calque(),
    feuilles = [],
    image = 0,
    retard = 0,
    debut = 0,
    duree2 = 0,
    dessous = null,
    ouverte2 = null,
    fil = [],
    filP = 1,
    change = !0,
    L = 0,
    H = 0;
  function remplir(docs, maintenant2 = Date.now()) {
    let pas = Math.max(1, Math.ceil(docs.length / max2)),
      l = pas > 1 ? [...docs].sort((a, b) => a.date - b.date) : docs,
      r = hasard(docs.length * 7919 + 17);
    ((feuilles = []), (fil = []));
    for (let k = 0; k < l.length; k += pas) {
      let d = l[k];
      feuilles.push({
        docs: l.slice(k, k + pas).map((x2) => x2.i),
        date: d.date,
        genre: d.genre,
        lu: d.lu !== !1,
        fond: papier(d.date, maintenant2),
        h1: r(),
        h2: r(),
        h3: r(),
        a: cloche(r),
        b: r(),
        x: L * r(),
        y: -120 - r() * 300,
        r: cloche(r),
        s: 1,
        o: 1,
        m: 0,
        n: 0,
      });
    }
    return pas;
  }
  function lire(i2, date, genre, maintenant2) {
    let f = feuilles.find((x2) => x2.docs.includes(i2));
    f &&
      (Object.assign(f, { lu: !0, date, genre, fond: papier(date, maintenant2) }),
      retard || (retard = setTimeout(() => ((retard = 0), demander()), 180)));
  }
  function taille() {
    let dpr = Math.min(2, window.devicePixelRatio || 1),
      b = toile.getBoundingClientRect();
    if (!(Math.abs(b.width - L) < 1 && Math.abs(b.height - H) < 1 && toile.width)) {
      ((L = b.width), (H = b.height), (toile.width = Math.round(L * dpr)), (toile.height = Math.round(H * dpr)));
      for (let c of [ctx, papiers, trouves])
        ((c.canvas.width = toile.width), (c.canvas.height = toile.height), c.setTransform(dpr, 0, 0, dpr, 0, 0));
      change = !0;
    }
  }
  let format = (zone) => {
    let n = Math.max(1, feuilles.length),
      l = Math.max(20, Math.min(78, Math.sqrt((zone.l * zone.h * 2.6) / n)));
    return [l, l * 1.38];
  };
  function vrac(zone, penche = 0) {
    let [l, h] = format(zone),
      n = feuilles.length,
      sommet = penche ? 0.5 : 0;
    (feuilles.forEach((f, k) => {
      let u = penche ? Math.max(-1.02, Math.min(1.04, sommet + f.a * (f.a < 0 ? 1.7 : 0.62))) : Math.max(-1, Math.min(1, f.a * 1.15)),
        loin = penche ? (u < sommet ? (sommet - u) / 1.5 : (u - sommet) / 0.9) : Math.abs(u),
        haut = Math.max(0.1, penche ? (1 - loin) ** (u < sommet ? 2.3 : 1.4) + 0.1 : 1 - loin ** 1.6 * 0.82);
      viser(
        f,
        {
          x: zone.x + zone.l / 2 + u * zone.l * 0.5,
          y: zone.y + zone.h - h * 0.12 - f.b * (zone.h - h * 0.5) * Math.min(1, haut),
          r: f.h3 * 1.5 - 0.75,
          l,
          h,
          o: 1,
        },
        (k / n) * 0.35,
      );
    }),
      ordonner((a, b) => a.v.y - b.v.y));
  }
  function colonnes(zone, groupes) {
    let ou = new Map();
    groupes.forEach((g, c) => g.forEach((i2) => ou.set(i2, c)));
    let piles = groupes.map(() => []);
    feuilles.forEach((f) => {
      let c = ou.get(f.docs[0]);
      c === void 0 ? viser(f, { x: f.x, y: H + 200, r: 0, l: f.l || 40, h: f.h || 55, o: 0 }, 0) : piles[c].push(f);
    });
    let large = zone.l / Math.max(1, groupes.length),
      l = Math.max(16, Math.min(large * 0.72, zone.h * 0.42, 74)),
      h = l * 1.38,
      haut = Math.max(1, ...piles.map((p) => p.length)),
      pas = Math.min(h * 0.24, (zone.h - h) / Math.max(1, haut - 1));
    piles.forEach((p, c) =>
      p
        .sort((a, b) => a.date - b.date)
        .forEach((f, k) =>
          viser(
            f,
            {
              x: zone.x + large * (c + 0.5) + (f.h1 - 0.5) * l * 0.12,
              y: zone.y + zone.h - h / 2 - k * pas,
              r: (f.h2 - 0.5) * 0.09,
              l,
              h,
              o: 1,
            },
            (c / groupes.length) * 0.25 + (k / haut) * 0.1,
          ),
        ),
    );
    let rang = new Map();
    return (
      piles.forEach((p, c) => p.forEach((f, k) => rang.set(f, c * 1e3 + k))),
      ordonner((a, b) => (rang.get(a) || 0) - (rang.get(b) || 0)),
      groupes.map((g, c) => ({ x: zone.x + large * c, l: large, n: g.length }))
    );
  }
  function plier3(zone) {
    let l = Math.min(zone.l * 0.5, zone.h * 0.6, 210),
      h = l * 1.38;
    feuilles.forEach((f, k) =>
      viser(
        f,
        { x: zone.x + zone.l / 2 + (f.h1 - 0.5) * 5, y: zone.y + zone.h / 2 + (f.h2 - 0.5) * 5, r: (f.h3 - 0.5) * 0.05, l, h, o: 1 },
        (k / feuilles.length) * 0.3,
      ),
    );
  }
  function viser(f, v, retard2) {
    ((f.d = { x: f.x, y: f.y, r: f.r, l: f.l || v.l, h: f.h || v.h, o: f.o }), (f.v = v), (f.retard = retard2));
  }
  function ordonner(compare) {
    feuilles.sort((a, b) => compare(a, b));
  }
  function partir(ms = 900) {
    ((duree2 = calme.matches ? 0 : ms), (debut = performance.now()), demander());
  }
  function marquer(trouvees) {
    (feuilles.forEach((f) => {
      f.but = trouvees ? (f.docs.some((i2) => trouvees.has(i2)) ? 1 : -1) : 0;
    }),
      demander());
  }
  function designer(i2) {
    ((ouverte2 = i2 === null ? null : feuilles.find((f) => f.docs.includes(i2)) || null), (lampe.geste = -1e9), demander());
  }
  function relier3(ids) {
    let l = [];
    for (let i2 of ids) {
      let f = feuilles.find((x2) => x2.docs.includes(i2));
      f && !l.includes(f) && l.push(f);
    }
    (l.length === fil.length && l.every((f, k) => f === fil[k])) ||
      ((fil = l.length > 1 ? l : []), (filP = calme.matches ? 1 : 0), demander());
  }
  function dessinerFil() {
    let pts = [],
      noeuds = [];
    for (let f of fil) {
      let q = [f.x, f.y - Math.max(0, f.m) * f.h * 0.1 - f.n * f.h * 0.16 - f.h * 0.12],
        k = pts.findIndex((a) => Math.abs(a[0] - q[0]) < f.l * 0.4);
      k < 0 ? (pts.push(q), noeuds.push(f)) : f === ouverte2 && ((pts[k] = q), (noeuds[k] = f));
    }
    if (pts.length < 2) return;
    let trait = () => {
      (ctx.beginPath(), ctx.moveTo(pts[0][0], pts[0][1]));
      for (let k = 1; k < pts.length; k++) {
        let [a, b] = pts[k - 1],
          [c, d] = pts[k],
          creux = Math.min(30, 10 + Math.abs(c - a) * 0.14) * (k % 2 ? -1 : 1);
        ctx.bezierCurveTo(a + (c - a) * 0.3, b + creux, c - (c - a) * 0.3, d + creux, c, d);
      }
    };
    (ctx.save(),
      (ctx.lineCap = ctx.lineJoin = "round"),
      ctx.setLineDash([4e3 * filP, 4e3]),
      trait(),
      (ctx.strokeStyle = "rgba(255, 255, 255, .85)"),
      (ctx.lineWidth = 6),
      ctx.stroke(),
      trait(),
      (ctx.strokeStyle = "#a30d3c"),
      (ctx.lineWidth = 3),
      ctx.stroke(),
      ctx.setLineDash([]),
      pts.forEach(([x2, y], k) => {
        k / pts.length > filP * 4 ||
          (ctx.beginPath(),
          ctx.arc(x2, y, noeuds[k] === ouverte2 ? 6 : 4, 0, 7),
          (ctx.fillStyle = noeuds[k] === ouverte2 ? "#ffe94a" : "#fff"),
          ctx.fill(),
          (ctx.lineWidth = 2),
          ctx.stroke());
      }),
      ctx.restore());
  }
  function sous2(x2, y) {
    for (let k = feuilles.length - 1; k >= 0; k--) {
      let f = feuilles[k];
      if (f.o < 0.2 || !f.l) continue;
      let c = Math.cos(-f.r),
        s = Math.sin(-f.r),
        dx = x2 - f.x,
        dy = y - f.y;
      if (Math.abs(dx * c - dy * s) < f.l / 2 && Math.abs(dx * s + dy * c) < f.h / 2) return f;
    }
    return null;
  }
  function survoler(x2, y) {
    let f = x2 === null ? null : sous2(x2, y);
    return (f !== dessous && ((dessous = f), demander()), f ? f.docs[0] : null);
  }
  function demander() {
    ((change = !0), luire());
  }
  function luire() {
    image || (image = requestAnimationFrame(peindre));
  }
  function peindre(t) {
    image = 0;
    let p = duree2 ? (t - debut) / duree2 : 9,
      encore = !1;
    for (let f of feuilles) {
      if (f.v) {
        let q = doux(Math.max(0, Math.min(1, (p - f.retard) / 0.62)));
        for (let c of ["x", "y", "r", "l", "h", "o"]) f[c] = f.d[c] + (f.v[c] - f.d[c]) * q;
        p - f.retard < 0.62 && (encore = !0);
      }
      let but = f.but || 0,
        leve = f === dessous || f === ouverte2 ? 1 : 0;
      ((f.m += (but - f.m) * (calme.matches ? 1 : 0.22)),
        (f.n += (leve - f.n) * (calme.matches ? 1 : 0.3)),
        (Math.abs(but - f.m) > 0.01 || Math.abs(leve - f.n) > 0.01) && (encore = !0));
    }
    let nuit = eclairer(t);
    if (change || encore) {
      change = !1;
      let devant = [];
      (papiers.clearRect(0, 0, L, H), trouves.clearRect(0, 0, L, H));
      for (let f of feuilles)
        f.n > 0.02
          ? devant.push(f)
          : (dessinerFeuille(papiers, f), nuit > 0.01 && (f.m > 0.02 || fil.includes(f)) && dessinerFeuille(trouves, f));
      devant.sort((a, b) => a.n - b.n).forEach((f) => dessinerFeuille(nuit > 0.01 && f === ouverte2 ? trouves : papiers, f));
    }
    (ctx.clearRect(0, 0, L, H),
      ctx.drawImage(papiers.canvas, 0, 0, L, H),
      nuit > 0.01 && dessinerNuit(nuit, t),
      fil.length > 1 && (dessinerFil(), filP < 1 && ((filP = Math.min(1, filP + 0.02 + filP * 0.06)), luire())),
      encore && demander());
  }
  let lampe = { nuit: 0, but: 0, x: 0, y: 0, bx: 0, by: 0, r: 200, br: 200, depart: null, bas: 0, repos: null, allumee: 0, geste: -1e9 };
  function eclairage({ nuit, depart: depart2 = null, rayon = 200, repos = null, haut = 0, bas = 0 }) {
    (nuit &&
      !lampe.but &&
      lampe.nuit < 0.02 &&
      ((lampe.allumee = performance.now() + (calme.matches ? -1e4 : 260)), repos && Object.assign(lampe, { x: repos.x, y: repos.y })),
      Object.assign(lampe, { but: nuit, depart: depart2, br: rayon, repos, haut, bas, geste: -1e9 }),
      repos && Object.assign(lampe, { bx: repos.x, by: repos.y }),
      calme.matches && Object.assign(lampe, { nuit, r: rayon }),
      demander());
  }
  function braquer(x2, y) {
    lampe.but && (Object.assign(lampe, { bx: x2, by: y, geste: performance.now() }), luire());
  }
  function eclairer(t) {
    let l = lampe,
      tient = t - l.geste < 4500;
    if (!l.but && l.nuit < 0.01) return (l.nuit = 0);
    if ((ouverte2 && ouverte2.l && !tient && Object.assign(l, { bx: ouverte2.x, by: ouverte2.y - ouverte2.h * 0.1 }), calme.matches))
      return (Object.assign(l, { x: l.bx, y: l.by, r: l.br, nuit: l.but }), l.nuit);
    let k = tient ? 0.15 : 0.07;
    return (
      (l.x += (l.bx - l.x) * k),
      (l.y += (l.by - l.y) * k),
      (l.r += (l.br - l.r) * 0.12),
      (l.nuit += (l.but - l.nuit) * 0.09),
      (Math.abs(l.bx - l.x) + Math.abs(l.by - l.y) > 0.4 || Math.abs(l.but - l.nuit) > 0.004 || t - l.allumee < 1e3) &&
        (document.hidden || luire()),
      l.nuit
    );
  }
  let ampoule = (t) => doux(Math.max(0, Math.min(1, (t - lampe.allumee) / 900)));
  function dessinerNuit(nuit, t) {
    let a = ampoule(t),
      { x: x2, y } = lampe,
      r = lampe.r,
      rond = (r0, r1, ...arrets) => {
        let g = ctx.createRadialGradient(x2, y, r0, x2, y, r1);
        return (arrets.forEach(([p, c]) => g.addColorStop(p, c)), g);
      },
      noir = (o) => "rgba(24, 9, 58, " + o * nuit + ")",
      jaune = (o) => "rgba(255, 224, 120, " + o * nuit * a + ")";
    (ctx.save(),
      lampe.bas && (ctx.beginPath(), ctx.rect(0, lampe.haut, L, lampe.bas - lampe.haut), ctx.clip()),
      (ctx.globalCompositeOperation = "source-atop"),
      (ctx.fillStyle = rond(
        r * 0.5,
        r * 1.5,
        [0, noir(0.8 * (1 - a))],
        [0.4, noir(0.8 * (1 - a) + 0.18 * a)],
        [0.76, noir(0.66)],
        [1, noir(0.8)],
      )),
      ctx.fillRect(0, 0, L, H),
      (ctx.fillStyle = rond(0, r * 1.05, [0, jaune(0.13)], [0.6, jaune(0.07)], [1, jaune(0)])),
      ctx.fillRect(0, 0, L, H),
      (ctx.globalCompositeOperation = "source-over"),
      ctx.drawImage(trouves.canvas, 0, 0, L, H),
      (ctx.globalCompositeOperation = "destination-over"),
      (ctx.fillStyle = rond(0, r * 1.25, [0, jaune(0.1)], [0.6, jaune(0.06)], [1, jaune(0)])),
      ctx.fillRect(0, 0, L, H),
      (ctx.globalCompositeOperation = "source-over"));
    let d = lampe.depart;
    if (d) {
      let dx = x2 - d.x,
        dy = y - d.y,
        n = Math.hypot(dx, dy);
      if (n > r * 0.7) {
        let ux = dx / n,
          uy = dy / n,
          e = d.h / 2,
          b = r * 0.86,
          g = ctx.createLinearGradient(d.x, d.y, x2, y);
        (g.addColorStop(0, jaune(0.2)),
          g.addColorStop(0.45, jaune(0.08)),
          g.addColorStop(1, jaune(0.01)),
          (ctx.fillStyle = g),
          ctx.beginPath(),
          ctx.moveTo(d.x - uy * e, d.y + ux * e),
          ctx.lineTo(x2 - uy * b, y + ux * b),
          ctx.arc(x2, y, b, Math.atan2(ux, -uy), Math.atan2(-ux, uy), !1),
          ctx.lineTo(d.x + uy * e, d.y - ux * e),
          ctx.closePath(),
          ctx.fill());
      }
    }
    ctx.restore();
  }
  function dessinerFeuille(ctx2, f) {
    if (f.o < 0.02 || !f.l) return;
    let { l, h } = f,
      trouve = Math.max(0, f.m),
      efface = fil.includes(f) ? 0 : Math.max(0, -f.m),
      g = 1 + f.n * 0.22;
    if (
      (ctx2.save(),
      (ctx2.globalAlpha = f.o * (1 - efface * 0.72)),
      ctx2.translate(f.x, f.y - trouve * h * 0.1 - f.n * h * 0.16),
      ctx2.rotate(f.r * (1 - f.n * 0.7)),
      ctx2.scale(g, g),
      (ctx2.fillStyle = "rgba(" + ENCRE + ", .16)"),
      ctx2.fillRect(-l / 2 + 1.5, -h / 2 + 2, l, h),
      (ctx2.fillStyle = f.fond),
      ctx2.fillRect(-l / 2, -h / 2, l, h),
      f.lu)
    ) {
      let m = l * 0.14,
        pas = h * 0.105,
        large = l - 2 * m,
        y = -h / 2 + h * 0.17;
      ((ctx2.fillStyle = "rgba(" + ENCRE + ", .62)"),
        ctx2.fillRect(-l / 2 + m, y, large * (0.45 + f.h1 * 0.4), Math.max(1.4, h * 0.035)),
        (y += pas * 1.35));
      let vif = Math.floor(f.h2 * 4),
        n = l < 26 ? 3 : 5;
      for (let k = 0; k < n; k++, y += pas) {
        let w = large * (k === n - 1 ? 0.4 + f.h3 * 0.3 : 0.82 + ((f.h1 * 37 + k * 0.31) % 1) * 0.18);
        (trouve > 0.05 &&
          k === vif % n &&
          ((ctx2.fillStyle = "rgba(255, 226, 0, " + trouve + ")"), ctx2.fillRect(-l / 2 + m * 0.7, y - h * 0.028, w + m * 0.4, h * 0.078)),
          (ctx2.fillStyle = "rgba(" + ENCRE + ", .3)"),
          ctx2.fillRect(-l / 2 + m, y, w, Math.max(1, h * 0.018)));
      }
      ((ctx2.fillStyle = ONGLETS[f.genre] || ONGLETS.autre), ctx2.fillRect(l / 2 - l * 0.2, -h / 2, l * 0.2, h * 0.09));
    }
    ((ctx2.lineWidth = f.n > 0.02 || trouve > 0.3 ? 1.6 : 0.8),
      (ctx2.strokeStyle = "rgba(" + ENCRE + ", " + (0.34 + 0.6 * Math.max(f.n, trouve)) + ")"),
      ctx2.strokeRect(-l / 2, -h / 2, l, h),
      ctx2.restore());
  }
  return {
    remplir,
    lire,
    taille,
    vrac,
    colonnes,
    plier: plier3,
    partir,
    marquer,
    designer,
    relier: relier3,
    survoler,
    eclairage,
    braquer,
    demander,
    combien: () => feuilles.length,
  };
}
