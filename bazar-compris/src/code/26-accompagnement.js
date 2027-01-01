/* ---- Accompagnement : des exemples tirés du dossier lui-même, des messages qui disent quoi faire */
function exemplesDuDossier() {
  if (!E.fil || !E.index || !E.fam) return [];
  let pris = null;
  if (E.essais && E.essais.fam === E.fam && E.essais.index === E.index) return E.essais.l;
  let l = [],
    docs = E.bazar.docs,
    mot = (d) => {
      let bons = noyau(d.n).l.filter(
        (m) => m.length > 3 && !/\d/.test(m) && !/^(suivi|export|extraction|tableau|liste|fichier|copie|donnee)/.test(m),
      );
      return bons[0] || "";
    },
    essayer = (q, d) => {
      let r = chercher(E.prepares, q, E.equiv, E.index);
      plusRecentDevant(r);
      return r.resultats.length && r.resultats[0].p.doc === d;
    };
  for (let d of docs
    .filter((d) => famille(d) === "excel" && !plusRecent(d) && !(E.liens.get(d.i) || {}).vers)
    .sort((a, b) => donneesDu(b) - donneesDu(a))
    .slice(0, 25)) {
    let t = tableauxDe(d)[0];
    if (!t || estNominatif(t) || !regleDe(t)) continue;
    let m = mot(d),
      q = (m ? m + " : " : "") + "dossiers en attente de paiement",
      r = chercher(E.prepares, q, E.equiv, E.index),
      x2 = interroger(d, lireQuestion(q), r.idees);
    if (x2 && x2.n) {
      l.push(q);
      pris = E.fam.get(d.i);
      break;
    }
  }
  let familles = [...new Set(E.fam.values())]
    .filter((f) => f.membres.some((k) => k !== f.bon && (E.liens.get(k) || {}).genre !== "copie"))
    .sort((a, b) => b.membres.length - a.membres.length || donneesDu(docs[b.bon]) - donneesDu(docs[a.bon]));
  for (let f of familles.slice(0, 8)) {
    if (l.length >= 4) break;
    if (f === pris) continue;
    let d = docs[f.bon],
      n = noyau(d.n),
      q = d.n
        .split(/[\s_\-]+/)
        .filter((m) => n.l.includes(racine(plierMot(m))))
        .slice(0, 4)
        .join(" ");
    q && q.length > 5 && !l.some((x2) => x2.includes(q)) && essayer(q, d) && l.push(q);
  }
  E.essais = { fam: E.fam, index: E.index, l };
  return l;
}
function idees() {
  if (E.mode === "exemple") return QUESTIONS;
  if (E.lecture) return [];
  let l = [
    ...exemplesDuDossier(),
    ...E.bazar.docs
      .filter((d) => d.f)
      .map((d) => d.f.titre)
      .slice(0, 3),
  ].slice(0, 5);
  for (let g of E.equiv.groupes) {
    if (l.length >= 3) break;
    /* proposer seulement une recherche à laquelle le dossier répond vraiment */
    let r = g[0].length > 4 && chercher(E.prepares, g[0], E.equiv, E.index);
    r && r.resultats.length > 1 && !r.partiel && l.push(g[0]);
  }
  return l;
}
function aDepartager() {
  if (!E.fam) return null;
  let l = [...new Set(E.fam.values())].filter((f) => f.doute !== null && !f.foi).map((f) => E.bazar.docs[f.bon]),
    vieux = E.bazar.docs.filter((d) => plusRecent(d) && !enDoute(d));
  if ((!l.length && !vieux.length) || (E.mode === "exemple" && !l.length)) return null;
  return rubrique(
    "Les versions",
    vieux.length > 0 &&
      el(
        "p",
        {},
        bouton("lien", pluriel(vieux.length, "fichier dépassé reconnu", "fichiers dépassés reconnus"), () =>
          montrerGroupe("Fichiers dépassés", vieux),
        ),
        el("small", { classe: "note", texte: " Une version plus récente existe dans le dossier." }),
      ),
    l.length > 0 &&
      el(
        "p",
        {},
        bouton("lien", pluriel(l.length, "cas à départager", "cas à départager"), () => montrerGroupe("À départager", l)),
        el("small", { classe: "note", texte: " Le nom et la date ne suffisent pas : une personne du métier tranche." }),
      ),
  );
}
function enClair(d) {
  return d.ocr < 0
    ? "Image sans texte reconnaissable : seul le nom est cherché."
    : {
        attente: "Texte pas encore lu : pour le moment, seul le nom est cherché.",
        scan: "Ce document est un scan pas encore lu : seul son nom est cherché. Le bouton « Lire les scans », en bas de l’écran, s’en charge.",
        protege: "Protégé par un mot de passe : seul le nom est connu. Ouvrir une copie et saisir le mot de passe pour le lire.",
        ancien: "Format ancien, non lu : seul le nom est connu. L’ouvrir puis l’enregistrer au format actuel le rend lisible ici.",
        nom: "Seul le nom de ce fichier est connu.",
        vide: "Ce document est vide.",
        gros: "Trop volumineux pour être lu ici : seul le nom est cherché. L’ouvrir directement.",
        coupe:
          "Le fichier était inaccessible pendant la lecture. Vérifier la connexion au réseau, puis relire le dossier avec « Changer de dossier ».",
      }[d.s] ||
        (d.s === "ok"
          ? "Aucun texte dans ce document : seul le nom est cherché."
          : "Ce document n’a pas pu être lu : il est peut-être abîmé. S’il s’ouvre normalement, l’enregistrer à nouveau, puis relire le dossier.");
}
function copieDuFichier(d) {
  let f = E.fichiers.get(d.c);
  if (!f) return;
  let u = URL.createObjectURL(new Blob([f], { type: "application/octet-stream" })),
    a = el("a", { href: u, download: nomComplet(d) });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 6e4);
  annoncer("Une copie est dans les téléchargements. L’original n’a pas bougé.");
}
var direBlocage = () => {
  let x2 = E.sansReponse;
  return x2
    ? el(
        "p",
        { classe: "legende blocage" },
        el("b", { texte: "Pas de calcul. " }),
        x2.plusieurs
          ? x2.plusieurs.toLocaleString("fr-FR") +
              " tableaux peuvent répondre. Ajouter un mot du sujet : un programme, un service, une année."
          : x2.mot
            ? "« " + x2.mot + " » ne correspond à rien dans « " + titre(x2.d) + " ». Essayer sans ce mot."
            : "Aucun tableau de ce dossier n’a les deux montants nécessaires : ce qui est accordé et ce qui est versé.",
      )
    : null;
};
