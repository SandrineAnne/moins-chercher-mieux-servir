/* ---- Un univers : ce que l'outil sait d'avance d'un métier. Ici, les collectivités territoriales.
   Le contenu est dans src/univers/collectivites.txt, relisible sans savoir programmer.
   Il ne s'active que si le dossier en parle vraiment, il se coupe d'un clic, et il ne donne jamais d'avis juridique. */
var UNIVERS_TEXTE = "{{UNIVERS}}",
  MARQUES_COLLECTIVITE =
    / (conseil (?:municipal|communautaire|departemental|regional|syndical)|communautes? de communes|communaute d agglomeration|deliberations?|collectivites? territoriales?|code general des collectivites|cgct|intercommunalites?|epci|ccas|hotel de ville|mairie|conseillers? (?:municipal|municipaux|departemental|departementaux|communautaires?)|syndicat (?:mixte|intercommunal)|m57|m14|controle de legalite|fonction publique territoriale|police municipale|listes? electorales?|budget primitif|cnfpt|rifseep|fctva|detr|dsil|clect)(?= )/g;
function lireUnivers(texte3) {
  let u = { missions: [], mots: [], pieces: [] },
    suites = [],
    ou = "";
  for (let l of texte3.split(/\r?\n/)) {
    l = l.trim();
    if (!l || l[0] === "#") continue;
    let m = /^\[(\p{L}+)\]$/u.exec(l);
    if (m) {
      ou = sansAccent2(m[1]);
      continue;
    }
    if (ou === "mots") {
      let g = l
        .split("=")
        .map((t) => t.trim())
        .filter(Boolean);
      g.length > 1 && ((g.metier = !0), u.mots.push(g));
      continue;
    }
    let [a, b, c] = l.split("|").map((t) => t.trim());
    if (ou === "suite") {
      b && suites.push([a, b.split(/\s*,\s*/)]);
      continue;
    }
    ou === "missions" && c && u.missions.push({ nom: a, qui: b, commune: /^chaque/i.test(b), mots: c.split(/\s*,\s*/) });
    ou === "pieces" && c && u.pieces.push({ sigle: a, nom: b, dit: c });
  }
  /* les compléments se rangent à la fin : peu importe l'ordre des fichiers */
  for (let [nom, mots] of suites) {
    let m = u.missions.find((x2) => x2.nom === nom);
    m && m.mots.push(...mots);
  }
  return u;
}
/* chaque mot d'une mission est rangé sous son premier mot : un texte se lit alors d'une traite */
var UNIVERS = null;
function univers() {
  if (UNIVERS) return UNIVERS;
  let u = lireUnivers(UNIVERS_TEXTE),
    table = new Map();
  u.missions.forEach((m, k) =>
    m.mots.forEach((mot) => {
      let force2 = mot[0] === "*" ? 2 : mot[0] === "~" ? 0.7 : 1,
        nu = mot.replace(/^[*~]/, ""),
        p = racineExpression(plierMot(nu)).split(" "),
        deja = (table.get(p[0]) || []).find((x2) => x2.k === k && x2.p.join(" ") === p.join(" "));
      /* « école » et « écoles » sont le même mot ; le plus fort des deux gagne */
      if (deja) return (deja.poids = Math.max(deja.poids, force2 * (p.length > 1 ? 2 : 1)));
      (table.has(p[0]) || table.set(p[0], []),
        table.get(p[0]).push({ k, p, mot: nu, poids: force2 * (p.length > 1 ? 2 : 1) }));
    }),
  );
  for (let l of table.values()) l.sort((a, b) => b.p.length - a.p.length);
  return (UNIVERS = { ...u, table });
}
function motsDeMission(texte3) {
  let { table } = univers(),
    t = racineExpression(plierMot(texte3)).split(" ").filter(Boolean),
    l = [];
  for (let i2 = 0; i2 < t.length; i2++) {
    let c = table.get(t[i2]);
    if (!c) continue;
    let longue = 0;
    for (let x2 of c) {
      if (x2.p.length < longue) break;
      if (x2.p.every((m, n) => t[i2 + n] === m)) (l.push(x2), (longue = x2.p.length));
    }
    longue > 1 && (i2 += longue - 1);
  }
  return l;
}
/* la mission d'un document : son titre compte plus que son dossier, et son dossier plus que son texte.
   « Tarif », « budget », « bail » existent dans toutes les missions : seuls dans un titre, ils pèsent moins que « cantine » */
function missionDe(d) {
  let { missions } = univers(),
    notes = missions.map(() => 0),
    vus = new Map(),
    zones = [
      [titre(d) + " . " + d.n, 3],
      [d.c.split("/").slice(0, -1).join(" . "), 2.2],
      [
        (d.b || [])
          .filter((b) => b[0] !== "pg")
          .slice(0, 14)
          .map((b) => b[1].slice(0, 400))
          .join(" . ")
          .slice(0, 2500),
        1,
      ],
    ];
  for (let [t, poids3] of zones) {
    let ici = new Set();
    for (let x2 of motsDeMission(t)) {
      /* tout acte nomme son assemblée et ses élus : dans le corps du texte, cela ne dit rien du sujet */
      if (ici.has(x2) || (poids3 === 1 && !x2.k)) continue;
      (ici.add(x2), (notes[x2.k] +=
          poids3 * x2.poids * (x2.p.length > 1 || x2.poids > 1 ? 1 : (poids3 === 1 ? 0.6 : 1) * (missions[x2.k].commune && poids3 !== 2.2 ? 0.7 : 1))), vus.set(x2.mot, x2));
    }
  }
  let k = notes.reduce((a, n, i2) => (n > notes[a] ? i2 : a), 0);
  return notes[k] >= 2 ? { k, note: notes[k], mots: [...vus].filter((x2) => x2[1].k === k && x2[1].poids >= 2).map((x2) => x2[0]) } : null;
}
/* le dossier parle-t-il de collectivités ? Il faut plusieurs documents, et des mots qui ne trompent pas */
function parleDeCollectivites(docs) {
  let n = 0;
  for (let d of docs) {
    let t =
      " " +
      plierMot(
        d.c +
          " " +
          (d.b || [])
            .slice(0, 30)
            .map((b) => b[1].slice(0, 300))
            .join(" ")
            .slice(0, 4000),
      ) +
      " ";
    new Set([...t.matchAll(MARQUES_COLLECTIVITE)].map((m) => m[1])).size && n++;
  }
  return n >= 3 && n >= 0.12 * docs.length;
}
var universActif = () => !!(E.bazar && E.bazar.univers !== !1 && (E.bazar.univers || E.universVu)),
  motsDeLUnivers = () => {
    if (!universActif()) return [];
    let u = univers();
    return [
      ...u.mots,
      ...u.pieces.filter((p) => p.sigle.length > 2).map((p) => Object.assign([p.sigle, p.nom], { sigle: !0 })),
    ];
  };
function poserUnivers() {
  E.missions = null;
  if (!universActif() || E.lecture) return;
  let m = new Map();
  E.bazar.docs.forEach((d) => {
    if ((E.liens.get(d.i) || {}).genre === "copie") return;
    let x2 = missionDe(d);
    x2 && m.set(d.i, x2);
  });
  E.missions = m;
}
function reglerUnivers(oui) {
  ((E.bazar.univers = oui), memoire.ecrire("univers", oui), charger(E.bazar, E.mode), entete(), accueil(!1));
  annoncer(oui ? "Le vocabulaire des collectivités est utilisé." : "Le vocabulaire des collectivités n’est plus utilisé pour ce dossier.");
}
/* le pouls : les sujets du dossier, et ceux dont on parle plus depuis un an */
function pouls() {
  let docs = E.bazar.docs,
    { missions } = univers(),
    fin3 = Math.max(...[...E.missions.keys()].map((i2) => docs[i2].l || donneesDu(docs[i2]) || 0).filter((t) => t <= maintenant() + 864e5)),
    an2 = 365 * 864e5,
    quand = (i2) => docs[i2].l || donneesDu(docs[i2]) || 0,
    par = missions.map((m, k) => ({ k, nom: m.nom, ids: [], neufs: 0, avant: 0 })),
    termes = new Map(),
    neufs = 0,
    avant = 0;
  for (let [i2, x2] of E.missions) {
    let t = quand(i2),
      an3 = t > fin3 - an2 ? 1 : t > fin3 - 2 * an2 ? 2 : 0,
      p = par[x2.k];
    p.ids.push(i2);
    an3 === 1 && (p.neufs++, neufs++);
    an3 === 2 && (p.avant++, avant++);
    if (an3)
      for (let mot of x2.mots) {
        termes.has(mot) || termes.set(mot, { mot, neufs: [], avant: 0 });
        let y = termes.get(mot);
        an3 === 1 ? y.neufs.push(i2) : y.avant++;
      }
  }
  /* comparer deux années n'a de sens que si chacune a assez de documents */
  let juste = neufs >= 15 && avant >= 15,
    ratio = avant ? neufs / avant : 1,
    monte = juste
      ? [...termes.values()]
          .filter((y) => y.neufs.length >= 4 && y.neufs.length >= 1.8 * ratio * (y.avant + 1))
          .sort((a, b) => b.neufs.length - b.avant * ratio - (a.neufs.length - a.avant * ratio))
          .slice(0, 5)
      : [];
  return { par: par.filter((p) => p.ids.length).sort((a, b) => b.ids.length - a.ids.length), monte, juste, sans: docs.length - E.missions.size };
}
function lePouls() {
  if (!E.missions || E.missions.size < 8 || E.lecture) return null;
  let docs = E.bazar.docs,
    p = pouls(),
    haut = p.par[0].ids.length,
    recents = (ids) => ids.map((i2) => docs[i2]).sort((a, b) => (b.l || donneesDu(b)) - (a.l || donneesDu(a))),
    themes = E.actes && E.actes.politiques.size > 1,
    ligne3 = (x2) =>
      el(
        "li",
        {},
        bouton("lien", x2.nom, () => montrerGroupe(x2.nom, recents(x2.ids))),
        el("span", { classe: "jauge", "aria-hidden": "true" }, el("i", { style: { width: Math.max(3, Math.round((100 * x2.ids.length) / haut)) + "%" } })),
        el("b", { texte: x2.ids.length.toLocaleString("fr-FR") }),
      ),
    liste3 = el("ul", { classe: "pouls" }, p.par.slice(0, 8).map(ligne3));
  p.par.length > 8 &&
    liste3.append(
      el(
        "li",
        {},
        bouton("lien", "Voir les " + p.par.length + " missions", (e) => {
          (e.currentTarget.parentNode.remove(), liste3.append(...p.par.slice(8).map(ligne3)));
        }),
      ),
    );
  return rubrique(
    "Le pouls du dossier",
    /* les décisions portent déjà leur thème officiel : inutile d'en proposer un second */
    !themes && liste3,
    p.monte.length > 0 &&
      el(
        "p",
        {},
        el("b", { texte: "Plus présents depuis un an : " }),
        p.monte.map((y, n) => [n ? ", " : "", bouton("lien", y.mot, () => montrerGroupe(majuscule(y.mot) + ", depuis un an", recents(y.neufs))), " (" + y.neufs.length + ", contre " + y.avant + ")"]),
        ".",
      ),
    el(
      "p",
      { classe: "note" },
      "Vocabulaire des collectivités reconnu dans ce dossier. Le rangement se fait d’après les mots : il aide à s’y retrouver, il peut se tromper. ",
      bouton("lien", "Ne pas l’utiliser", () => reglerUnivers(!1)),
    ),
  );
}
var remettreUnivers = () =>
  E.bazar && E.bazar.univers === !1 && !E.lecture
    ? el("p", { classe: "note" }, "Le vocabulaire des collectivités est coupé. ", bouton("lien", "L’utiliser", () => reglerUnivers(!0)))
    : null;
/* les sigles du métier, expliqués à qui vient d'arriver */
function piecesCitees(t) {
  let plat = " " + plierMot(t) + " ";
  return univers().pieces.filter(
    (p) => (p.sigle.length > 2 && new RegExp("(?<![\\p{L}\\d])" + p.sigle + "(?![\\p{L}\\d])", "u").test(t.replace(/_/g, " "))) || plat.includes(" " + plierMot(p.nom) + " "),
  );
}
function carteUnivers(d) {
  if (!universActif()) return null;
  let m = E.missions && E.missions.get(d.i),
    l = piecesCitees(titre(d) + " " + d.n).slice(0, 2);
  if (!m && !l.length) return null;
  let u = univers(),
    x2 = m && u.missions[m.k];
  return el(
    "div",
    { classe: "mission" },
    l.map((p) => el("p", {}, el("b", { texte: p.sigle }), " : " + p.nom + ". " + p.dit + ".")),
    x2 &&
      el(
        "p",
        {},
        bouton("lien", x2.nom, () =>
          montrerGroupe(
            x2.nom,
            [...E.missions].filter((y) => y[1].k === m.k).map((y) => E.bazar.docs[y[0]]),
            d,
          ),
        ),
        !/^chaque collectivité/i.test(x2.qui) &&
          el("small", { texte: " Compétence, en principe : " + x2.qui.charAt(0).toLowerCase() + x2.qui.slice(1) + "." }),
      ),
  );
}
/* un sigle écrit en capitales dans la question est expliqué au-dessus des résultats */
function sigleDemande(q) {
  if (!universActif() || (q.length > 8 && q === q.toUpperCase())) return null;
  let l = univers()
    .pieces.filter((p) => p.sigle.length > 2 && new RegExp("(?<![\\p{L}\\d])" + p.sigle + "(?![\\p{L}\\d])", "u").test(q))
    .slice(0, 2);
  return l.length
    ? el(
        "p",
        { classe: "legende" },
        l.map((p, n) => [n ? " " : "", el("b", { texte: p.sigle }), " : " + p.nom + ". " + p.dit + "."]),
      )
    : null;
}
/* une expression du métier ne sert que si le dossier l'emploie, elle ou l'un de ses synonymes */
var CONNUS_ICI = new WeakMap();
function motsConnusIci(equiv, demande, prepares, index) {
  if (!index || !equiv.groupes.some((g) => g.metier)) return equiv;
  let q = " " + racineExpression(plierMot(demande)) + " ",
    vus = CONNUS_ICI.get(index) || new Map(),
    hors = new Set();
  CONNUS_ICI.set(index, vus);
  for (let t of equiv.termes) {
    let g = equiv.groupes[t.groupe];
    if (!g.metier || !q.includes(" " + t.terme + " ")) continue;
    let cle = g.join("=");
    vus.has(cle) ||
      vus.set(
        cle,
        equiv.termes
          .filter((x2) => x2.groupe === t.groupe)
          .some((x2) => [...index.documents(x2.terme)].some((n) => prepares[n] && (contient(prepares[n].titre, x2.terme) || positions(prepares[n].plie, x2.terme, 1).length))),
      );
    vus.get(cle) || hors.add(t.groupe);
  }
  return hors.size ? { groupes: equiv.groupes, termes: equiv.termes.filter((t) => !hors.has(t.groupe)) } : equiv;
}
/* la question et le document parlent de la même mission : un coup de pouce, jamais plus */
var COUP_DE_POUCE = 1.25;
function missionDevant(res) {
  if (!universActif() || !E.missions || res.resultats.length < 2 || !res.voulu) return;
  let notes = new Map();
  for (let x2 of motsDeMission(res.voulu.mots)) notes.set(x2.k, (notes.get(x2.k) || 0) + x2.poids);
  /* le mot tapé peut être celui de tous les jours : ses équivalents officiels disent aussi la mission */
  for (let i2 of res.idees)
    if (i2.metier) for (let t of E.equiv.groupes[i2.groupe]) for (let x2 of motsDeMission(t)) notes.set(x2.k, (notes.get(x2.k) || 0) + 0.5 * x2.poids);
  let l = [...notes].sort((a, b) => b[1] - a[1]);
  if (!l.length || l[0][1] < 2 || (l[1] && l[1][1] > 0.7 * l[0][1])) return;
  let change = !1;
  for (let r of res.resultats) {
    let m = E.missions.get(r.p.doc.i);
    m && m.k === l[0][0] && ((r.total *= COUP_DE_POUCE), (change = !0));
  }
  if (!change) return;
  res.resultats.sort((a, b) => b.total - a.total);
  let c = res.resultats.findIndex((r, i2) => i2 > 1 && r.total < 0.3 * res.resultats[0].total);
  res.coupure = c < 0 ? res.resultats.length : c;
}
