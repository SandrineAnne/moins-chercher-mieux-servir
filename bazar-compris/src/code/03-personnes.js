/* Le filet : repérer ce qui ressemble à une donnée de personne avant de partager un fichier. */
var RE_ADRESSE = new RegExp("(?<![\\w.+-])[\\w.+-]{1,64}@[\\w-]{1,63}(?:\\.[\\w-]{1,63}){1,6}", "g"),
  RE_TEL = new RegExp("(?<![\\d/])(?:\\+33\\s?\\(?0?\\)?\\s?|0033\\s?|0)[1-9](?:[\\s.\\-]?\\d{2}){4}(?!\\d)", "g"),
  RE_ENTETE = /^\s*(?:de|à|a|cc|cci|from|to|bcc|expéditeur|destinataires?)\s*:/i;
function masquerMail(lignes2) {
  return lignes2
    .filter((l) => !RE_ENTETE.test(l))
    .map((l) => l.replace(RE_ADRESSE, "[adresse masquée]").replace(RE_TEL, "[numéro masqué]"));
}
function nirValide(brut) {
  let n = brut.replace(/[\s.\-]/g, "").toUpperCase();
  if (!/^[1278]\d{4}(?:\d{2}|2A|2B)\d{6}\d{2}$/.test(n)) return !1;
  if (/[.,]/.test(brut) && !/^\d\.\d\d\.\d\d\./.test(brut)) return !1;
  let mois = +n.slice(3, 5);
  if (!((mois > 0 && mois < 13) || (mois > 19 && mois < 43) || mois > 49)) return !1;
  let corps = n.slice(0, 13).replace("2A", "19").replace("2B", "18");
  return 97 - Number(BigInt(corps) % 97n) === Number(n.slice(13));
}
var RE_NIR = new RegExp(
    "(?<!\\d|\\d[.,])[1278][ \\u00a0\\u202f.\\-]?\\d{2}[ \\u00a0\\u202f.\\-]?\\d{2}[ \\u00a0\\u202f.\\-]?(?:\\d{2}|2[AB])[ \\u00a0\\u202f.\\-]?\\d{3}[ \\u00a0\\u202f.\\-]?\\d{3}[ \\u00a0\\u202f.\\-]?\\d{2}(?!\\d|[.,]\\d)",
    "gi",
  ),
  RE_NAISSANCE =
    /\b(?:n[ée]+(?:\(e\)|e|\.e)?\s+le|date\s+de\s+naissance\s*:?)\s*(?:\d{1,2}[\/.\-]\d{1,2}[\/.\-](?:19|20)?\d{2}|\d{1,2}(?:er)?\s+(?:janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[uû]t|septembre|octobre|novembre|d[ée]cembre)\s+(?:19|20)\d{2})/i;
function donneesDePersonne(texte3) {
  let alertes = [];
  return (
    (texte3.match(RE_NIR) || []).some(nirValide) && alertes.push("un numéro de sécurité sociale"),
    RE_NAISSANCE.test(texte3) && alertes.push("une date de naissance"),
    alertes
  );
}
function ibanValide(brut) {
  let t = brut.replace(/\s/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(t)) return !1;
  let r = 0;
  for (let c of t.slice(4) + t.slice(0, 4)) r = Number(String(r) + (c >= "A" ? String(c.charCodeAt(0) - 55) : c)) % 97;
  return r === 1;
}
var RE_IBAN = /\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){3,7}(?:\s?[A-Z0-9]{1,3})?\b/g,
  RE_PORTABLE = new RegExp("(?<![\\d/])(?:\\+33\\s?|0)[67](?:[\\s.\\-]?\\d{2}){4}(?!\\d)"),
  ETIQUETTE =
    /^(?:nom(?: (?:et )?prénoms?| de naissance| d['’]usage| de famille| de l['’](?:enfant|agent|usager))?|prénoms?|né(?:\(e\)|e)? le|date de naissance|adresse(?: personnelle)?|n° (?:allocataire|de dossier|de sécurité sociale)|téléphone(?: personnel)?|enfant|usager|bénéficiaire|agent)\s*$/i,
  VIDE = /^(?:[.\s…_\-–\[\]()<>*x\/|]*|\[.*|.*(?:\.{4}|…{2}|_{3}).*|.*\b(?:à compléter|à préciser|à remplir|insérer|exemple)\b.*)$/i,
  FONCTION =
    /^(?:le|la|les|l['’]|un|une|service|direction|département|président|maire|directeur|directrice|juge|préfet|docteur|professeur|chef|responsable|équipe|madame|monsieur)\b/i,
  RE_CIVILITE = new RegExp(
    "(?<![\\p{L}\\d])(?:M\\.|Mme|Mlle|Monsieur|Madame)\\s+((?:\\p{Lu}[\\p{Ll}\\-]+\\s+)?\\p{Lu}[\\p{L}'’\\-]{2,})",
    "gu",
  ),
  RE_COURRIEL_NOM = new RegExp("(?<![\\w.+-])([a-z]{2,20})[.\\-]([a-z]{2,25})@[\\w-]{1,40}\\.[a-z.]{2,12}", "i"),
  FONCTIONS =
    /^(?:Président|Présidente|Maire|Directeur|Directrice|Juge|Préfet|Préfète|Docteur|Procureur|Inspecteur|Responsable|Chef|Conseiller|Monsieur|Madame|Le|La|Les)/,
  cache = (v) => v.trim().charAt(0) + "•••";
function titresDeColonnes(l, i2) {
  let [g, t] = l[i2],
    n = t.split("\t").length;
  return (
    g === "tr" &&
    n > 3 &&
    !/\d{3}/.test(t) &&
    !!l[i2 + 1] &&
    l[i2 + 1][0] === "tr" &&
    (!l[i2 - 1] || l[i2 - 1][0] !== "tr" || l[i2 - 1][1].split("\t").filter(Boolean).length < n / 2)
  );
}
function reperer(doc) {
  let l = [],
    vus = new Set(),
    ajouter3 = (niveau, quoi, extrait2 = "") => {
      let k = niveau + quoi;
      vus.has(k) || (vus.add(k), l.push({ niveau, quoi, extrait: extrait2 }));
    },
    blocs = (doc.b || []).filter((b) => b[0] !== "pg"),
    tout = blocs.map((b) => b[1]).join(`
`);
  (donneesDePersonne(tout).forEach((q) => ajouter3(1, q)), (tout.match(RE_IBAN) || []).some(ibanValide) && ajouter3(1, "un IBAN"));
  for (let [i3, [, t]] of blocs.entries()) {
    if (t.length > 4e3) continue;
    let bouts = titresDeColonnes(blocs, i3) ? [] : t.split(/\t|\s*:\s*/);
    for (let i2 = 0; i2 + 1 < bouts.length; i2++) {
      let e = bouts[i2].trim().slice(-45),
        v = bouts[i2 + 1].trim(),
        m = ETIQUETTE.exec(e.replace(/^.*[.;,!?]\s+/, ""));
      m &&
        v &&
        v.length < 120 &&
        !VIDE.test(v) &&
        !FONCTION.test(v) &&
        !ETIQUETTE.test(v.split(/\s{2,}/)[0]) &&
        /^[\p{Lu}\d]/u.test(v) &&
        !new RegExp("^\\p{Lu}\\p{Ll}+ :?$", "u").test(v) &&
        ajouter3(1, "un champ rempli", m[0].trim() + " : " + cache(v));
    }
    let c;
    for (let propre4 = sansLesElus(doc, t), y = (RE_CIVILITE.lastIndex = 0); (c = RE_CIVILITE.exec(propre4));)
      if (!FONCTIONS.test(c[1]) && !/inventé|exemple/i.test(c[1])) {
        ajouter3(2, "un nom après M. ou Mme", cache(c[1]));
        break;
      }
    (RE_PORTABLE.test(t) && ajouter3(2, "un numéro de portable"), RE_COURRIEL_NOM.test(t) && ajouter3(3, "une adresse mail nominative"));
  }
  return ((doc.r || []).forEach((r) => ajouter3(2, "des " + r + " Word oubliés")), l);
}
var POLITESSE =
    /(d['’]agr[ée]er|veuillez (?:agr[ée]er|croire|recevoir)|prie de (?:croire|recevoir)|consid[ée]ration distingu[ée]e|salutations (?:distingu|les meilleures|respectueuses))/i,
  estLettre = (doc) => (doc.b || []).some((b) => b[1].length < 900 && POLITESSE.test(b[1]));
