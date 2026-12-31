/* ---- La donnée : compter, additionner et lister à partir d'un tableau, avec la règle affichée.
   Principe : si un mot de la question n'est pas compris, l'outil ne donne pas de chiffre. */
var NOMS_LIGNES =
    /^(dossiers?|lignes?|projets?|demandes?|operations?|subventions?|aides?|conventions?|contrats?|factures?|marches?|cas|enregistrements?|bons?|commandes?|equipements?|devis|cotisations?|interventions?|tickets?|livraisons?)$/,
  MOTS_QUESTION =
    /^(liste|lister|combien|quel|quels|quelle|quelles|total|totaux|somme|montants?|nombre|reste|restent|restant|afficher|donner?|donnez|encore|tous|toutes|toute|chaque|actuellement|aujourd|hui|detail|sont|etat|voir|trouver|trouve|cherche|chercher|connaitre|savoir|represente|representent|ca|cela|numero|numeros)$/,
  COL_PERSONNE =
    /(^| )(prenoms?|naissance|nir|securite sociale|matricule|courriel|e ?mail|mail|telephone|tel|portable|iban|rib|adresse perso\w*|contact|interlocuteur|president|representant)( |$)/,
  TABLE_PERSONNES =
    /(^| )(prenoms?|nom de naissance|date de naissance|date naissance|nir|numero de securite sociale|allocataires?|matricule)( |$)/,
  REGLES = [
    {
      cle: "paiement",
      nom: "En attente de paiement",
      re: /\b(?:(?:qui (?:sont|restent) )?en attente (?:de |d un |du )?(?:paiements?|versements?|mandatements?|reglements?|solde)|(?:qui |il )?rest(?:e|ent|ant|ants)(?: encore)? a (?:payer|verser|mandater|solder|regler|encaisser|recouvrer)|(?:pas encore|non|pas|jamais) (?:ete )?(?:entierement |totalement )?(?:payee?s?|versee?s?|soldee?s?|mandatee?s?|reglee?s?|encaissee?s?)|impayee?s?|a (?:payer|verser|mandater|solder|encaisser|recouvrer)|(?:paiements?|versements?) en attente|attente (?:de )?(?:paiements?|versements?))\b/,
    },
  ],
  CLOS =
    /(clotur|solde|termin|annul|abandon|refus|rejet|caduc|retir|projet|brouillon|instruction|instruire|ineligible|non eligible|desist|archiv|sans suite)/;
var estNominatif = (t) => t.plats.some((p) => TABLE_PERSONNES.test(p));
function sorteDeColonne(t, k) {
  let s = (t.sortes || (t.sortes = []))[k];
  if (s) return s;
  let e = echantillon(t, k).filter((c) => c.trim()),
    n = e.length,
    vus = new Set(e),
    nb = 0,
    jours = 0;
  for (let c of e) {
    Number.isNaN(nombreDe(c)) || nb++;
    jourDeCase(c) && jours++;
  }
  s = {
    n,
    distinct: vus.size,
    nombre: n > 0 && nb >= 0.8 * n,
    date: n > 0 && jours >= 0.8 * n,
    long: n ? e.reduce((a, c) => a + c.length, 0) / n : 0,
  };
  return (t.sortes[k] = s);
}
/* repère les colonnes voté / versé / reste / statut par leur titre */
function reglePaiement(t) {
  if (t.paiement !== void 0) return t.paiement;
  let g = { vote: [], verse: [], reste: [], statut: [] };
  t.plats.forEach((p, k) => {
    if (!p) return;
    let x2 = " " + p + " ",
      s = sorteDeColonne(t, k);
    if (/ (statuts?|etats?|situation|avancement|phase) /.test(x2) && !s.nombre && s.distinct > 1 && s.distinct < 16) {
      g.statut.push(k);
      return;
    }
    if (!s.nombre || / (date|nb|nombre|taux|pourcentage|annee|code|n|numero|population) /.test(x2)) return;
    if (/ (reste|restant|solde) /.test(x2) && !/ (solde verse|solde paye) /.test(x2)) {
      g.reste.push(k);
      return;
    }
    if (
      / (mandatee?s?|versee?s?|payee?s?|reglee?s?|encaissee?s?|percus?|percues?|liquidee?s?|paiements?|versements?|acomptes?|mandatements?) /.test(
        x2,
      )
    ) {
      g.verse.push(k);
      return;
    }
    if (/ (projets?|operations?|travaux|demandee?s?|sollicitee?s?|affectee?s?|prevus?|previsionnels?|ht) /.test(x2)) return;
    if (
      / (subv|subventions?|votee?s?|accordee?s?|attribuee?s?|allouee?s?|octroyee?s?|notifiee?s?|engagee?s?|aides?|retenue?s?) /.test(x2) ||
      (/ (montant|total) /.test(x2) && / (ttc|factures?|marches?|commandes?) /.test(x2))
    )
      g.vote.push(k);
  });
  let un = (l, mot) =>
      l.length < 2
        ? l[0]
        : (l.find((k) => / (total|montant total|cumul) /.test(" " + t.plats[k] + " ")) ??
          l.find((k) => / montant /.test(" " + t.plats[k] + " ")) ??
          l[0]),
    def = null;
  if (g.reste.length || (g.vote.length && g.verse.length)) {
    def = {
      vote: g.vote.length ? un(g.vote) : -1,
      verse: g.verse.length ? un(g.verse) : -1,
      reste: g.vote.length && g.verse.length ? -1 : un(g.reste),
      statut: g.statut.length ? g.statut[0] : -1,
      plusieurs: g.vote.length > 1 || g.verse.length > 1,
    };
    def.ecartes =
      def.statut < 0
        ? []
        : [
            ...new Set(
              colonneDe(t, def.statut)
                .map((c) => c.trim())
                .filter(Boolean),
            ),
          ].filter((v) => CLOS.test(plierMot(v)));
  }
  return (t.paiement = def);
}
var cleTableau = (t) => {
  if (!t.cle) {
    let h = 5381;
    for (let i2 = 0; i2 < t.sig.length; i2++) h = ((h * 33) ^ t.sig.charCodeAt(i2)) >>> 0;
    t.cle = h.toString(36) + "-" + t.sig.length;
  }
  return t.cle;
};
/* la règle gardée par le métier, si elle existe pour ce modèle de tableau, passe avant la règle de départ */
function regleDe(t) {
  let depart = reglePaiement(t),
    m = E.bazar.regles && E.bazar.regles[cleTableau(t)];
  if (!m) return depart;
  let ou = (p) => (p ? t.plats.indexOf(p) : -1),
    def = { vote: ou(m.vote), verse: ou(m.verse), reste: ou(m.reste), statut: ou(m.statut), ecartes: m.ecartes || [], metier: m.le || 1 };
  return def.reste < 0 && (def.vote < 0 || def.verse < 0) ? depart : def;
}
var sujetDuTableau = (d) => {
  let f = familleDe(d),
    l = f ? f.membres : [d.i],
    t = l
      .map((k) => E.prepares[k])
      .filter(Boolean)
      .map((p) => p.titre + p.dossier)
      .join(" ");
  return (
    " " +
    t +
    " " +
    plierMot(
      tableauxDe(d)
        .map((x2) => x2.feuille)
        .join(" "),
    ) +
    " "
  );
};
function lireQuestion(q) {
  let dem = lireDemande(q),
    plat = " " + plierMot(dem.mots) + " ",
    regle = null;
  for (let R of REGLES) {
    let m = R.re.exec(plat);
    if (m) {
      regle = R;
      plat = plat.replace(m[0], " ");
      break;
    }
  }
  /* « en cours » veut dire « récent » pour un document, mais c'est un statut dans un tableau */
  !regle && /(?<!\p{L})en cours(?!\p{L})/iu.test(q) && !/ cours /.test(plat) && (plat += "cours ");
  let mots = plat.split(" ").filter((m) => m && (/^\d+$/.test(m) || !VIDES.has(m))),
    combien = / (combien|nombre|total|somme|montants?) /.test(" " + plierMot(dem.mots) + " "),
    liste2 = / (quels?|quelles?|liste|lister) /.test(" " + plierMot(q) + " "),
    nom = mots.find((m) => NOMS_LIGNES.test(m)),
    reste = mots.filter((m) => !NOMS_LIGNES.test(m) && !MOTS_QUESTION.test(m));
  let apres = /(?:combien (?:de |d )|nombre (?:de |d )|quels |quelles |liste (?:des |de ))([a-z]+)/.exec(plierMot(q));
  return {
    dem,
    regle,
    combien,
    liste: liste2,
    compte: apres ? apres[1] : "",
    nom: nom ? (/s$/.test(nom) ? nom : nom + "s") : "lignes",
    mots: reste,
  };
}
/* clôturé, clôturée, clôturés : la même forme */
var forme = (m) => (m.length > 4 && /[a-z]$/.test(m) ? m.replace(/(?:ees|ee|es|e|s|x)$/, "") : m),
  formes = (t) => t.split(" ").map(forme).join(" ");
/* retrouve dans les cases du tableau les mots de la question : une commune, un volet, un statut */
function filtreDans(t, mots, indice) {
  let dit = mots.join(" "),
    mieux = null,
    egaux = [];
  t.plats.forEach((p, k) => {
    if (!p || COL_PERSONNE.test(p)) return;
    let s = sorteDeColonne(t, k);
    if (!s.n || s.date || s.long > 70) return;
    if (s.nombre && !COL_AN.test(p) && !/ (code|numero|n) /.test(" " + p + " ")) return;
    let v = t.valeurs || (t.valeurs = new Map()),
      l = v.get(k);
    if (!l) {
      l = new Map();
      for (let c of colonneDe(t, k)) {
        let x2 = plierMot(c);
        x2 && !l.has(x2) && l.set(x2, c.trim());
        if (l.size > 4e3) break;
      }
      v.set(k, l);
    }
    if (l.size > 4e3) return;
    let accord = l.has(dit)
        ? dit
        : l.size <= 60 || (mots.length === 1 && l.size <= 400)
          ? [...l.keys()].find((x2) => formes(x2) === formes(dit))
          : void 0,
      egal = accord !== void 0,
      dans = egal
        ? [l.get(accord)]
        : dit.length > 3 && (l.size <= 60 || (mots.length > 1 && l.size <= 400))
          ? [...l].filter(([x2]) => (" " + x2 + " ").includes(" " + dit + " ")).map((x2) => x2[1])
          : [];
    if (!dans.length || (dans.length === l.size && l.size > 1 && !egal)) return;
    let note =
      (egal ? 4 : 2) +
      (indice.has(k) ? 5 : 0) -
      Math.log10(1 + l.size) / 2 -
      (s.long > 40 ? 1 : 0) +
      (/(^| )(commune|ville)( |$)/.test(p) ? 2 : /(^| )(canton|epci|arrondissement|secteur)( |$)/.test(p) ? -0.5 : 0);
    (!mieux || note > mieux.note) &&
      (mieux = {
        k,
        note,
        mode: egal ? "egal" : "parmi",
        valeurs: new Set(dans.map(plierMot)),
        dit: egal ? l.get(accord) : mots.join(" "),
        cas: dans.length,
      });
    egal && egaux.push({ k, mode: "egal", valeurs: new Set([accord]), dit: l.get(accord) });
  });
  mieux && mieux.mode === "egal" && !indice.has(mieux.k) && (mieux.aussi = egaux.filter((x2) => x2.k !== mieux.k));
  return mieux;
}
function interroger(d, Q, ids) {
  for (let t of tableauxDe(d).slice(0, 4)) {
    let r = interrogerTableau(d, t, Q, ids);
    if (r) return r;
  }
  return null;
}
function interrogerTableau(d, t, Q, ids) {
  if (estNominatif(t)) return null;
  let def = null;
  if (Q.regle && !(def = regleDe(t))) return null;
  let sujet = sujetDuTableau(d),
    mots = [...Q.mots],
    filtres = [],
    indice = new Set(),
    sujets = 0,
    compte = -1,
    dansSujet = (m) => {
      let s = souche(m),
        i2 = ids.find((x2) => x2.exact === s || x2.exact === m || x2.exact.split(" ").includes(s)),
        l = [m, s, ...(i2 ? i2.autres : [])];
      return l.some((x2) => x2[0] !== "#" && force(sujet, x2, { strict: !0 }));
    },
    titreDe = (m) => {
      let s = souche(m);
      return m.length < 4
        ? -1
        : t.plats.findIndex((p, k) => !COL_PERSONNE.test(p) && p.split(" ").some((x2) => souche(x2) === s) && !sorteDeColonne(t, k).nombre);
    };
  mots = mots.filter((m, n) => {
    let k = titreDe(m);
    if (k < 0 || (filtreDans(t, [m], indice) || {}).mode === "egal") return !0;
    for (let x2 = 0; x2 < t.plats.length; x2++) t.plats[x2].split(" ").some((y) => souche(y) === souche(m)) && indice.add(x2);
    n === 0 && Q.compte === m && (compte = k);
    return !1;
  });
  if (Q.dem.a) {
    let k = t.plats.findIndex((p) => COL_AN.test(p));
    if (k < 0) return null;
    filtres.push({
      k,
      mode: "annee",
      de: Q.dem.de,
      a: Q.dem.a,
      dit:
        Q.dem.de === Q.dem.a
          ? String(Q.dem.a)
          : Q.dem.de
            ? Q.dem.a < 9999
              ? Q.dem.de + " à " + Q.dem.a
              : "depuis " + Q.dem.de
            : "jusqu’en " + Q.dem.a,
    });
  }
  for (let i2 = 0; i2 < mots.length;) {
    let pris = 0;
    for (let n = Math.min(5, mots.length - i2); n > 0; n--) {
      let l = mots.slice(i2, i2 + n),
        f = /^\d{1,2}$/.test(l.join("")) ? null : filtreDans(t, l, indice);
      if (f && (n > 1 || !dansSujet(l[0]) || f.mode === "egal")) {
        filtres.push(f);
        pris = n;
        break;
      }
    }
    if (!pris) {
      if (!dansSujet(mots[i2])) {
        let k = t.plats.findIndex(
            (p, x2) => /(^| )(libelle|intitule|objet|designation|description|operation)( |$)/.test(p) && !sorteDeColonne(t, x2).nombre,
          ),
          s = souche(mots[i2]);
        if (k < 0 || s.length < 4 || !colonneDe(t, k).some((c) => (" " + plierMot(c)).includes(" " + s))) {
          (sujets || filtres.length || !mots.some(dansSujet)) &&
            (!Q.bloque || sujets > Q.bloque.sujets) &&
            (Q.bloque = { mot: mots[i2], d, sujets });
          return null;
        }
        filtres.push({ k, mode: "contient", dit: mots[i2], racine: s });
      } else sujets++;
      pris = 1;
    }
    i2 += pris;
  }
  if (!Q.regle && !(((Q.combien || Q.liste) && filtres.length) || (Q.combien && sujets))) return null;
  return calculer({ d, t, def, Q, filtres, sujets, compte });
}
function passe(f, r) {
  let c = r[f.k] === void 0 ? "" : r[f.k];
  if (f.mode === "annee") {
    let a = +((/(?:19|20)\d\d/.exec(c) || [])[0] || 0);
    return a >= f.de && a <= f.a && a > 0;
  }
  if (f.mode === "contient") return (" " + plierMot(c)).includes(" " + f.racine);
  return f.valeurs.has(plierMot(c));
}
function calculer(x2) {
  let { d, t, def, filtres } = x2,
    l = [],
    illisibles = 0,
    negatifs = 0,
    reste = 0,
    vote = 0,
    verse = 0,
    lit = (r, k) => (k < 0 ? null : nombreDe(r[k]));
  for (let i2 of t.lignes) {
    let r = d.b[i2][1].split("\t");
    if (!filtres.every((f) => passe(f, r))) continue;
    if (!def) {
      l.push({ i: i2, r, reste: 0 });
      continue;
    }
    if (def.statut >= 0 && def.ecartes.includes((r[def.statut] || "").trim())) continue;
    let a = lit(r, def.vote),
      b = lit(r, def.verse),
      c = lit(r, def.reste);
    if (Number.isNaN(a) || Number.isNaN(b) || Number.isNaN(c)) {
      illisibles++;
      continue;
    }
    let q = def.reste >= 0 ? c || 0 : (a || 0) - (b || 0);
    if (q < -0.5) {
      negatifs++;
      continue;
    }
    if (q <= 0.5) continue;
    reste += q;
    vote += a || 0;
    verse += b || 0;
    l.push({ i: i2, r, reste: q, partiel: (b || 0) > 0 });
  }
  def && l.sort((a, b) => b.reste - a.reste);
  let sommes = [];
  if (!def)
    t.plats.forEach((p, k) => {
      if (
        sommes.length > 3 ||
        !/ (montants?|subv|subventions?|total|cout|depenses?|recettes?|credits?|mandate|verse) /.test(" " + p + " ") ||
        !sorteDeColonne(t, k).nombre
      )
        return;
      let s = 0,
        ko = 0;
      for (let o of l) {
        let v = nombreDe(o.r[k]);
        Number.isNaN(v) ? ko++ : (s += v || 0);
      }
      sommes.push({ k, s, ko });
    });
  let utiles2 = def ? [def.vote, def.verse, def.reste].filter((k) => k >= 0) : sommes.map((s) => s.k),
    enTexte = utiles2.reduce((n, k) => n + ((d.z && d.z[t.rang] && d.z[t.rang][k]) || 0), 0);
  let distinct = x2.compte >= 0 ? new Set(l.map((o) => plierMot(o.r[x2.compte] || "")).filter(Boolean)).size : 0;
  let autres2 = [];
  for (let f of filtres)
    for (let o of f.aussi || []) {
      let n = 0;
      for (let i2 of t.lignes) {
        let r = d.b[i2][1].split("\t");
        passe(o, r) && !passe(f, r) && n++;
      }
      n && !autres2.some((y) => plierMot(y.dit) === plierMot(o.dit) && y.n === n) && autres2.push({ ...o, n });
    }
  return {
    ...x2,
    lignes: l,
    n: l.length,
    autres: autres2,
    distinct,
    reste,
    vote,
    verse,
    illisibles,
    negatifs,
    enTexte,
    sommes,
    entames: l.filter((o) => o.partiel).length,
    groupes: grouper(t, l, def, filtres),
  };
}
/* une répartition lisible : une colonne à peu de valeurs, ou le « volet 2 » commun à des libellés plus longs */
function grouper(t, l, def, filtres) {
  if (l.length < 2) return null;
  let mieux = null;
  t.plats.forEach((p, k) => {
    if (!p || COL_PERSONNE.test(p) || (def && def.statut === k) || filtres.some((f) => f.k === k && f.mode === "egal")) return;
    let s = sorteDeColonne(t, k);
    if (s.date || (s.nombre && !COL_AN.test(p)) || s.long > 70) return;
    let m = new Map();
    for (let o of l) {
      let c = (o.r[k] || "").trim() || "Non renseigné";
      m.set(c, (m.get(c) || 0) + 1);
      if (m.size > 30) return;
    }
    let cles = null,
      motifs = new Map();
    for (let [c, n] of m)
      for (let x2 of plierMot(c).matchAll(/\b([a-z]{4,}) (\d{1,2})\b/g)) {
        let g = motifs.get(x2[1]) || { n: 0, v: new Set() };
        g.n += n;
        g.v.add(x2[2]);
        motifs.set(x2[1], g);
      }
    for (let [mot, g] of motifs)
      g.n >= 0.8 * l.length &&
        g.v.size > 1 &&
        (cles = (c) => {
          let x2 = new RegExp("\\b" + mot + " (\\d{1,2})\\b").exec(plierMot(c));
          return x2 ? majuscule(mot) + " " + x2[1] : "Non renseigné";
        });
    if (!cles && (m.size < 2 || m.size > 12)) return;
    let note = /(dispositif|volet|programme|politique)/.test(p)
      ? 6
      : /(type|categorie|nature|famille)/.test(p)
        ? 4
        : COL_AN.test(p)
          ? 3
          : /(statut|etat)/.test(p)
            ? 3
            : /(canton|commune|territoire|secteur)/.test(p)
              ? 2
              : 1;
    cles && (note += 2);
    (!mieux || note > mieux.note) && (mieux = { k, note, cles: cles || ((c) => c || "Non renseigné") });
  });
  if (!mieux || mieux.note < 2) return null;
  let g = new Map();
  for (let o of l) {
    let c = mieux.cles((o.r[mieux.k] || "").trim()),
      x2 = g.get(c) || { nom: c, n: 0, reste: 0 };
    x2.n++;
    x2.reste += o.reste;
    g.set(c, x2);
  }
  if (g.size < 2) return null;
  return { k: mieux.k, l: [...g.values()].sort((a, b) => a.nom.localeCompare(b.nom, "fr", { numeric: !0 })) };
}
/* le meilleur tableau pour la question : le plus proche du sujet, puis le plus à jour */
function repondre(q, res) {
  E.reponse = E.sansReponse = null;
  if (!E.fil || E.lecture || !res) return;
  let Q = lireQuestion(q);
  if (!Q.regle && !Q.combien && !Q.liste) return;
  let rang = new Map(res.resultats.map((r, n) => [r.p.doc.i, n])),
    l = [],
    t0 = performance.now(),
    docs = E.bazar.docs
      .filter((d) => famille(d) === "excel" && !plusRecent(d) && (E.liens.get(d.i) || {}).genre !== "copie")
      .sort((a, b) => (rang.get(a.i) ?? 1e6) - (rang.get(b.i) ?? 1e6) || donneesDu(b) - donneesDu(a));
  for (let d of docs) {
    if (performance.now() - t0 > 700) break;
    let r = interroger(d, Q, res.idees);
    r && l.push(r);
  }
  if (!l.length) {
    (Q.regle || (Q.combien && Q.bloque && Q.bloque.sujets)) && (E.sansReponse = Q.bloque || {});
    return;
  }
  l.sort(
    (a, b) =>
      b.sujets - a.sujets ||
      b.filtres.length - a.filtres.length ||
      (b.n > 0) - (a.n > 0) ||
      donneesDu(b.d) - donneesDu(a.d) ||
      b.t.lignes.length - a.t.lignes.length,
  );
  let autant = l.filter((x2) => x2.sujets === l[0].sujets && x2.filtres.length === l[0].filtres.length && x2.n > 0).length;
  if (!l[0].sujets && autant > 5) {
    E.sansReponse = { plusieurs: autant };
    return;
  }
  let r = l[0],
    fort = !!Q.regle || Q.combien;
  if (!fort && (!res.resultats.length || res.resultats[0].p.doc !== r.d)) return;
  r.ailleurs = l
    .slice(1)
    .filter((x2) => x2.sujets === r.sujets && x2.n > 0)
    .map((x2) => x2.d)
    .slice(0, 3);
  E.reponse = r;
  let deja = res.resultats.find((x2) => x2.p.doc === r.d),
    haut = res.resultats.length ? res.resultats[0].total : 1;
  deja || ((deja = { p: E.prepares[r.d.i], trouvees: 0, couvert: 1, pres: 0, enTitre: 0 }), res.resultats.push(deja));
  deja.total = haut * 1.01 + 0.01;
  deja.manque = [];
  res.resultats.sort((a, b) => b.total - a.total);
  if (res.partiel) {
    res.partiel = !1;
    res.coupure = 1;
  } else {
    let k = res.resultats.findIndex((x2, i2) => i2 > 1 && x2.total < 0.3 * res.resultats[0].total);
    res.coupure = k < 0 ? res.resultats.length : k;
  }
}
var euros = (n) => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" }),
  enGros = (n) =>
    Math.abs(n) >= 1e6
      ? (n / 1e6).toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " M€"
      : Math.round(n).toLocaleString("fr-FR") + " €",
  /* les mots de la réponse suivent ceux du tableau : on verse une aide, on paie une facture, on encaisse une vente */
  unSeul = (n) => (/^(cas|devis)$/.test(n) ? n : n.replace(/s$/, "")),
  FEMININ = /^(ligne|demande|operation|subvention|aide|convention|facture|commande|cotisation|intervention|livraison)/,
  ACCENTS = { operation: "opération", marche: "marché", equipement: "équipement" },
  avecAccents = (t) => t.replace(/(?<!\p{L})(operation|marche|equipement)(?=s?(?!\p{L}))/gu, (m) => ACCENTS[m]),
  aFaire = (r) => {
    let p = (k) => (k >= 0 ? " " + r.t.plats[k] + " " : " "),
      v = p(r.def.verse),
      x2 = p(r.def.reste);
    return / (encaiss\w*|recouvr\w*|percue?s?) /.test(v + x2)
      ? "encaisser"
      : / (vers\w*|mandat\w*) /.test(v + x2) || / (subv\w*|aides?|vot\w*|accord\w*|attribu\w*|allou\w*|octroy\w*) /.test(p(r.def.vote))
        ? "verser"
        : "payer";
  };
function direReponse(r) {
  let quoi = r.distinct
    ? pluriel(r.distinct, unSeul(r.Q.compte), unSeul(r.Q.compte) + "s") + " (" + pluriel(r.n, unSeul(r.Q.nom), r.Q.nom) + ")"
    : pluriel(r.n, r.Q.nom === "cas" ? "cas" : unSeul(r.Q.nom), r.Q.nom);
  let aucun = "Aucun" + (FEMININ.test(r.Q.nom) ? "e " : " ") + unSeul(r.Q.nom);
  return avecAccents(
    r.def
      ? r.n
        ? quoi + ", " + enGros(r.reste) + " à " + aFaire(r)
        : aucun + " en attente de paiement"
      : r.n
        ? quoi
        : aucun + " avec ces critères",
  );
}
var titreCol = (t, k) => "« " + t.titres[k] + " »";
function direRegle(r) {
  let { t, def, filtres } = r,
    l = [];
  for (let f of filtres)
    l.push(titreCol(t, f.k) + (f.mode === "egal" ? " : " + f.dit : f.mode === "annee" ? " : " + f.dit : " contient « " + f.dit + " »"));
  if (def) {
    if (def.statut >= 0) {
      let g = [
        ...new Set(
          colonneDe(t, def.statut)
            .map((c) => c.trim())
            .filter(Boolean),
        ),
      ].filter((v) => !def.ecartes.includes(v));
      l.push(titreCol(t, def.statut) + " : " + (g.length > 4 ? g.slice(0, 4).join(", ") + "…" : g.join(", ") || "aucun statut retenu"));
    }
    l.push(
      def.reste >= 0 ? titreCol(t, def.reste) + " supérieur à zéro" : titreCol(t, def.verse) + " inférieur à " + titreCol(t, def.vote),
    );
  }
  return l;
}
function colonnesAMontrer(r) {
  let { t, def } = r,
    l = [],
    prendre = (re) => {
      let k = t.plats.findIndex((p, x2) => re.test(p) && !COL_PERSONNE.test(p) && !l.includes(x2) && !sorteDeColonne(t, x2).nombre);
      k >= 0 && l.push(k);
    },
    no = colonneNumero(t);
  no >= 0 && l.push(no);
  prendre(/(^| )(libelle|intitule|objet|designation|nom du projet|description)( |$)/);
  prendre(/(^| )(tiers|client|beneficiaire|association|commune|collectivite|entreprise|fournisseur|titulaire|structure)( |$)/);
  for (let f of r.filtres) l.includes(f.k) || l.push(f.k);
  r.groupes && !l.includes(r.groupes.k) && l.push(r.groupes.k);
  if (def) for (let k of [def.vote, def.verse, def.reste]) k >= 0 && !l.includes(k) && l.push(k);
  else for (let s of r.sommes.slice(0, 2)) l.includes(s.k) || l.push(s.k);
  return l.length
    ? l
    : t.plats
        .map((_, k) => k)
        .filter((k) => !COL_PERSONNE.test(t.plats[k]))
        .slice(0, 6);
}
function panneauReponse(r, refaire) {
  let { d, t, def } = r,
    cols = colonnesAMontrer(r),
    montants = new Set(def ? [def.vote, def.verse, def.reste] : r.sommes.map((s) => s.k)),
    zone = el("tbody"),
    vus = 0,
    no = colonneNumero(t),
    decide = (o) => o.dec || (o.dec = no >= 0 && E.actes ? decisionsDuDossier((o.r[no] || "").trim()) : []),
    caseDe = (o, k) => {
      let v = montants.has(k) ? nombreDe(o.r[k]) : null;
      return el(
        "td",
        { classe: montants.has(k) ? "nb" : "" },
        montants.has(k) ? (v === null ? "" : Number.isNaN(v) ? o.r[k] : euros(v)) : (o.r[k] || "").slice(0, 160),
        k === no &&
          decide(o)
            .slice(0, 2)
            .map((x2) =>
              el(
                "small",
                { classe: "decide" },
                x2.mot + " : ",
                bouton("lien", x2.d.A.n + " du " + jourFr(x2.d.l), () => montrerSeul(x2.d), { title: x2.phrase }),
              ),
            ),
      );
    },
    suite = el("p", {}),
    plus = () => {
      let n = vus + (vus ? 200 : 40);
      zone.append(
        ...r.lignes.slice(vus, n).map((o) =>
          el(
            "tr",
            {},
            cols.filter((k) => !montants.has(k)).map((k) => caseDe(o, k)),
            def && def.reste < 0 && el("td", { classe: "nb" }, el("b", { texte: euros(o.reste) })),
            cols.filter((k) => montants.has(k)).map((k) => caseDe(o, k)),
          ),
        ),
      );
      vus = Math.min(n, r.n);
      suite.replaceChildren(vus < r.n ? bouton("lien", "Montrer la suite (" + (r.n - vus).toLocaleString("fr-FR") + ")", plus) : "");
    },
    detail = el(
      "details",
      { classe: "lignes-trouvees" },
      el("summary", { texte: r.n > 1 ? "Voir les " + pluriel(r.n, "", r.Q.nom).trim() : "Voir la ligne" }),
      el(
        "div",
        { classe: "defile", tabindex: "0", role: "region", "aria-label": "Lignes trouvées" },
        el(
          "table",
          {},
          el(
            "thead",
            {},
            el(
              "tr",
              {},
              cols.filter((k) => !montants.has(k)).map((k) => el("th", { scope: "col", texte: t.titres[k] })),
              def && def.reste < 0 && el("th", { scope: "col", classe: "nb", texte: "Reste à " + aFaire(r) }),
              cols.filter((k) => montants.has(k)).map((k) => el("th", { scope: "col", classe: "nb", texte: t.titres[k] })),
            ),
          ),
          zone,
        ),
      ),
      suite,
    ),
    exporter = () => {
      let cite = r.lignes.some((o) => decide(o).length);
      telecharger(
        "Lignes trouvées " + jourFichier() + ".csv",
        csv([
          ["Source : " + d.c + ", " + dateDuContenu(d).toLowerCase()],
          ["Règle : " + direRegle(r).join(" ; ")],
          t.titres.concat(def ? ["Reste à " + aFaire(r)] : [], cite ? ["Décisions"] : []),
          ...r.lignes.map((o) =>
            t.titres
              .map((_, k) => o.r[k] || "")
              .concat(
                def ? [String(Math.round(o.reste * 100) / 100).replace(".", ",")] : [],
                cite
                  ? [
                      decide(o)
                        .map((x2) => x2.mot + " : " + x2.d.A.n + " du " + jourFr(x2.d.l))
                        .join(" ; "),
                    ]
                  : [],
              ),
          ),
        ]),
        "text/csv;charset=utf-8",
      );
      annoncer("Les lignes sont dans les téléchargements, avec leur source.");
    },
    age = Math.floor((maintenant() - donneesDu(d)) / (30.4 * 864e5)),
    alertes = [
      ...r.autres.map(
        (o) =>
          "« " +
          o.dit +
          " » existe aussi dans « " +
          t.titres[o.k] +
          " » : " +
          pluriel(o.n, "autre ligne n’est pas comptée", "autres lignes ne sont pas comptées") +
          " ici.",
      ),
      r.enTexte > 0 &&
        pluriel(r.enTexte, "montant est enregistré", "montants sont enregistrés") +
          " comme du texte dans ce fichier. Ils sont bien comptés ici, mais une somme faite dans Excel les oublierait.",
      r.illisibles > 0 &&
        pluriel(
          r.illisibles,
          "ligne a un montant illisible et n’est pas comptée",
          "lignes ont un montant illisible et ne sont pas comptées",
        ) + ".",
      r.negatifs > 0 &&
        pluriel(r.negatifs, "ligne est payée au-delà du montant prévu", "lignes sont payées au-delà du montant prévu") + " : à vérifier.",
      def && def.plusieurs && !def.metier && "Plusieurs colonnes de montants se ressemblent : vérifier la règle ci-dessous.",
      d.q > 0 && "Tableau lu en partie : le résultat est incomplet.",
      age >= 3 && "Ces données ont " + age + " mois : une extraction plus récente existe peut-être.",
    ].filter(Boolean);
  detail.addEventListener("toggle", () => {
    detail.open && !vus && plus();
  });
  return el(
    "div",
    { classe: "reponse" },
    el("p", { classe: "gros", texte: direReponse(r) }),
    r.ailleurs &&
      r.ailleurs.length > 0 &&
      el(
        "p",
        { classe: "note" },
        "D’autres tableaux répondent aussi : ",
        r.ailleurs.map((x2, n) => [n ? ", " : "", bouton("lien", titre(x2), () => montrerSeul(x2))]),
        ". Ajouter un mot du sujet pour choisir.",
      ),
    def &&
      r.n > 0 &&
      el("p", {
        classe: "note",
        texte:
          "Exactement " +
          euros(r.reste) +
          ". " +
          (def.verse >= 0
            ? (r.n - r.entames).toLocaleString("fr-FR") +
              " sans aucun paiement, " +
              r.entames.toLocaleString("fr-FR") +
              " avec un paiement partiel."
            : ""),
      }),
    r.groupes &&
      r.n > 0 &&
      el(
        "table",
        { classe: "parts" },
        el(
          "thead",
          {},
          el(
            "tr",
            {},
            el("th", { scope: "col", texte: t.titres[r.groupes.k] }),
            el("th", { scope: "col", classe: "nb", texte: avecAccents(majuscule(r.Q.nom)) }),
            def && el("th", { scope: "col", classe: "nb", texte: "Reste à " + aFaire(r) }),
          ),
        ),
        el(
          "tbody",
          {},
          r.groupes.l.map((g) =>
            el(
              "tr",
              {},
              el("th", { scope: "row", texte: g.nom }),
              el("td", { classe: "nb", texte: g.n.toLocaleString("fr-FR") }),
              def && el("td", { classe: "nb", texte: enGros(g.reste) }),
            ),
          ),
        ),
      ),
    !def &&
      r.sommes.length > 0 &&
      r.n > 0 &&
      el(
        "table",
        { classe: "parts" },
        el(
          "tbody",
          {},
          r.sommes.map((s) =>
            el("tr", {}, el("th", { scope: "row", texte: "Total " + t.titres[s.k] }), el("td", { classe: "nb", texte: euros(s.s) })),
          ),
        ),
      ),
    el(
      "section",
      { classe: "regle" },
      el("h3", { texte: "La règle appliquée" }),
      el(
        "ul",
        {},
        direRegle(r).map((x2) => el("li", { texte: x2 })),
      ),
      def &&
        el("p", {
          classe: "note",
          texte: def.metier ? "Règle fixée par le métier pour ce modèle de tableau." : "Règle de départ, à faire valider par le métier.",
        }),
      def && changerRegle(r, refaire),
    ),
    alertes.length > 0 &&
      el(
        "section",
        { classe: "avis" },
        el("b", { texte: "À savoir" }),
        el(
          "ul",
          {},
          alertes.map((x2) => el("li", { texte: x2 })),
        ),
      ),
    decides(r, decide),
    r.n > 0 && detail,
    r.n > 0 && el("div", { classe: "gestes" }, bouton("grand", "Exporter ces lignes", exporter)),
    el("p", {
      classe: "note",
      texte:
        "Source : " +
        nomComplet(d) +
        (t.feuille ? ", feuille « " + t.feuille + " »" : "") +
        ". " +
        dateDuContenu(d) +
        ". " +
        pluriel(t.lignes.length, "ligne lue", "lignes lues") +
        (t.totaux ? ", " + pluriel(t.totaux, "ligne de total écartée", "lignes de total écartées") : "") +
        ".",
    }),
  );
}
/* les dossiers dont une décision du dossier parle : un délai prolongé ne se voit pas dans le tableau */
function decides(r, decide) {
  if (!E.actes || r.n > 5e3) return null;
  let l = r.lignes.filter((o) => decide(o).length),
    no = colonneNumero(r.t),
    nom = r.t.plats.findIndex(
      (p, k) =>
        /(^| )(tiers|beneficiaire|commune|collectivite|association|structure)( |$)/.test(p) &&
        !COL_PERSONNE.test(p) &&
        !sorteDeColonne(r.t, k).nombre,
    );
  if (!l.length) return null;
  let neuves = l.filter((o) => o.dec.some((x2) => x2.d.l > donneesDu(r.d))).length;
  return el(
    "details",
    { classe: "decides", open: l.length < 4 },
    el("summary", { texte: pluriel(l.length, "dossier est cité", "dossiers sont cités") + " dans une délibération" }),
    neuves > 0 &&
      el("p", {
        classe: "note",
        texte:
          pluriel(neuves, "dossier a une décision prise après l’extraction", "dossiers ont une décision prise après l’extraction") +
          " : le tableau n’en tient pas compte.",
      }),
    el(
      "ul",
      {},
      l.slice(0, 60).map((o) =>
        el(
          "li",
          {},
          el("b", { texte: o.r[no].trim() }),
          nom >= 0 && o.r[nom] ? " " + o.r[nom].trim() : "",
          o.dec.map((x2) =>
            el(
              "p",
              {},
              x2.mot + " : ",
              bouton("lien", "délibération " + x2.d.A.n + " du " + jourActe(x2.d), () => montrerSeul(x2.d)),
              el("small", { texte: x2.phrase }),
            ),
          ),
        ),
      ),
      l.length > 60 && el("li", { texte: "Et " + (l.length - 60) + " autres. L’export les donne tous." }),
    ),
  );
}
/* la règle se change à l'écran ; elle est gardée pour tous les tableaux qui ont les mêmes colonnes */
function changerRegle(r, refaire) {
  let { t, def } = r,
    b = E.bazar,
    nombres = t.plats.map((p, k) => k).filter((k) => t.plats[k] && sorteDeColonne(t, k).nombre),
    textes = t.plats
      .map((p, k) => k)
      .filter((k) => t.plats[k] && !sorteDeColonne(t, k).nombre && sorteDeColonne(t, k).distinct > 1 && sorteDeColonne(t, k).distinct < 16),
    choix = (id, nom, l, val, vide) => {
      let s = el(
        "select",
        { id },
        vide && el("option", { value: "-1", texte: vide }),
        l.map((k) => el("option", { value: String(k), texte: t.titres[k] })),
      );
      s.value = String(val);
      return [s, el("p", {}, el("label", { for: id, texte: nom }), s)];
    },
    vote = choix("r-vote", "Montant prévu", nombres, def.vote, def.vote < 0 ? "(aucune)" : null),
    verse = choix("r-verse", "Montant déjà versé", nombres, def.verse, def.verse < 0 ? "(aucune)" : null),
    statut = choix("r-statut", "Colonne du statut", textes, def.statut, "Aucune"),
    cases = el("div", { classe: "statuts" }),
    dessiner = () => {
      let k = +statut[0].value;
      cases.replaceChildren();
      if (k < 0) return;
      let n = new Map();
      for (let c of colonneDe(t, k)) {
        let v = c.trim();
        v && n.set(v, (n.get(v) || 0) + 1);
      }
      cases.append(
        el("p", { texte: "Statuts à compter" }),
        ...[...n].map(([v, x2], j) => {
          let q = el("input", { type: "checkbox", id: "r-s" + j, "data-v": v });
          q.checked = k === def.statut ? !def.ecartes.includes(v) : !CLOS.test(plierMot(v));
          return el("label", { for: "r-s" + j }, q, el("span", { texte: v + " (" + x2.toLocaleString("fr-FR") + ")" }));
        }),
      );
    },
    garder = () => {
      let p = (x2) => (+x2.value >= 0 ? t.plats[+x2.value] : "");
      b.regles = {
        ...(b.regles || {}),
        [cleTableau(t)]: {
          vote: p(vote[0]),
          verse: p(verse[0]),
          reste: +vote[0].value >= 0 && +verse[0].value >= 0 ? "" : def.reste >= 0 ? t.plats[def.reste] : "",
          statut: p(statut[0]),
          ecartes: [...cases.querySelectorAll("input")].filter((x2) => !x2.checked).map((x2) => x2.dataset.v),
          le: Date.now(),
        },
      };
      E.mode === "session" && memoire.ecrire("regles", b.regles);
      annoncer("Règle gardée." + (E.mode === "session" ? " Le fichier de l’équipe la contiendra." : ""));
      refaire();
    };
  statut[0].addEventListener("change", dessiner);
  dessiner();
  return el(
    "details",
    { classe: "changer-regle" },
    el("summary", { texte: "Changer la règle" }),
    vote[1],
    verse[1],
    statut[1],
    cases,
    el(
      "div",
      { classe: "gestes" },
      bouton("plein", "Appliquer et garder", garder),
      def.metier &&
        bouton("lien", "Revenir à la règle de départ", () => {
          let x2 = { ...b.regles };
          delete x2[cleTableau(t)];
          b.regles = x2;
          E.mode === "session" && memoire.ecrire("regles", x2);
          refaire();
        }),
    ),
  );
}
function reglesSaines(f) {
  let s = {},
    T2 = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  if (!f || typeof f !== "object") return s;
  for (let [c, v] of Object.entries(f).slice(0, 500))
    /^[a-z0-9]{1,8}-\d{1,6}$/.test(c) &&
      v &&
      typeof v === "object" &&
      (s[c] = {
        vote: T2(v.vote, 200),
        verse: T2(v.verse, 200),
        reste: T2(v.reste, 200),
        statut: T2(v.statut, 200),
        ecartes: (Array.isArray(v.ecartes) ? v.ecartes : [])
          .filter((x2) => typeof x2 === "string")
          .slice(0, 40)
          .map((x2) => x2.slice(0, 200)),
        le: Number(v.le) || 1,
      });
  return s;
}
function reglesPartagees(b) {
  let ici = new Set(b.docs.flatMap((d) => tableauxDe(d).map(cleTableau))),
    s = {};
  for (let [c, v] of Object.entries(reglesSaines(b.regles))) ici.has(c) && (s[c] = v);
  return Object.keys(s).length ? s : void 0;
}
