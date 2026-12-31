/* Le démarrage. Ce fichier reste le dernier : il lance tout. */
function demarrer() {
  ($3("appli").replaceWith(document.importNode($3("page").content, !0)), (tas = creerTas($3("tas"))), tas.taille(), brancher());
  let d = $3("donnees-bazar").textContent.trim();
  if (d)
    try {
      let b = deballer(d);
      (charger(b, "partage"), (E.lie = b.racine), tas.remplir(feuillesDuTas()));
    } catch (e) {
      (console.warn(e), annoncer("Ce fichier est abîmé : en demander une nouvelle copie."), (E.bazar = null));
    }
  if ((entete(), E.bazar)) (accueil(), $3("q").focus({ preventScroll: !0 }));
  else if (/^#essai/.test(location.hash) && $3("donnees-exemple").textContent.trim()) {
    ouvrirExemple();
    let q = location.hash.split("=")[1];
    if (q)
      try {
        lancer(decodeURIComponent(q).slice(0, 120));
      } catch {
        accueil();
      }
  } else depart();
}

typeof document === "undefined" ? ouvrirLecteur() : demarrer();
