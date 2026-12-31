/* ---- Les dossiers inventés pour essayer : une mairie, une entreprise, une association, un établissement de soins */
var ESSAIS = [
  ["une mairie", ["toiture du gymnase", "caution salle des fêtes", "un chien perdu"]],
  ["une entreprise", ["escalier du Tilleul", "conditions générales de vente", "factures impayées"]],
  ["une association", ["montant de la cotisation", "pont de bois", "reste à verser"]],
  ["un établissement de soins", ["ascenseur en panne", "hygiène des mains", "commandes en attente de paiement"]],
];
function exempleVoulu(quoi) {
  let x2 = deballer($3("donnees-exemple").textContent),
    k = Math.max(
      0,
      ESSAIS.findIndex((e) => e[0] === quoi),
    );
  E.essai = ESSAIS[k][0];
  return { bazar: k ? x2.autres.find((e) => e.nom === quoi).bazar : x2.mairie, questions: ESSAIS[k][1] };
}
var choixExemple = (texte3, sauf) =>
    el(
      "p",
      { classe: "exemples" },
      texte3,
      ESSAIS.filter((e) => e[0] !== sauf).map((e, n) => [n ? ", " : "", bouton("lien", e[0], () => ouvrirExemple(e[0]))]),
      ".",
    ),
  autresExemples = () => (E.mode === "exemple" ? choixExemple("D’autres dossiers inventés : ", E.essai) : null);
/* le texte déjà lu se reprend d'une version à l'autre tant que la façon de lire n'a pas changé */
var memeLecture = (v) =>
  String(v || "")
    .split(".")
    .slice(0, 2)
    .join(".") === VERSION.split(".").slice(0, 2).join(".");
/* les licences demandent d'être citées partout où l'outil va : elles voyagent donc avec lui */
function licences() {
  return el(
    "details",
    {},
    el("summary", { texte: "Qui a écrit ce que l’outil réutilise ?" }),
    el(
      "ul",
      {},
      [
        "pdf.js 6.5.438, Mozilla et contributeurs, licence Apache 2.0 : lire les PDF",
        "Tesseract 5 et tesseract.js-core, licence Apache 2.0, avec Leptonica (BSD) : lire les scans",
        "Les lettres du français pour Tesseract, licence Apache 2.0",
        "PDFium JBIG2, The PDFium Authors (BSD), et OpenJPEG (BSD) : ouvrir certaines images de PDF",
        "fflate, Arjun Barrett, licence MIT : ouvrir les fichiers compressés",
        "Polices Bowlby One (Vernon Adams), Atkinson Hyperlegible Next et Hanken Grotesk (pour les chiffres), licence SIL OFL 1.1",
      ].map((t) => el("li", { texte: t })),
    ),
    el("p", { texte: "Les textes complets sont dans le dossier « licences » du dépôt." }),
  );
}
