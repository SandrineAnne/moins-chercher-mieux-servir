/* Les règles de l'outil, essayées une par une, sans navigateur. Tous les noms de fichiers sont inventés.
   Lancer : node tests/regles.cjs */
const assert = require('assert'),
  fs = require('fs'),
  path = require('path');
const moteur = require('./moteur.cjs');
let T = moteur('departement'),
  document = T.document,
  ok = 0,
  ko = 0;
const t = (n, f) => {
  try {
    f();
    ok++;
  } catch (e) {
    ko++;
    console.log('ÉCHEC', n, String(e.message).slice(0, 400));
  }
};
const F = (l, an = 2026) => T.analyser(l.map((c, i) => (typeof c === 'string' ? { c, o: 1000 + i, m: Date.UTC(an, 5, 1), p: 0, h: '' } : c)));
const place = (chemins, opt = {}, an) => {
  const l = F(chemins, an),
    P = T.ranger(l, opt);
  return Object.fromEntries(l.map(f => [f.c, P.cibles[f.i]]));
};

/* ---------- reconnaître un document à son nom ---------- */
const typ = (c, an = 2012) => {
  const f = F([c], an)[0];
  return (f.type ? f.type.nom : '-') + ' / ' + f.quoi;
};
t('CAP cuisine', () => assert(!/Instances/.test(typ('Formation/CAP cuisine apprentis 2016.docx'))));
t('CAP attachés', () => assert(/Instances/.test(typ('RH/CAP attachés 2012.docx'))));
t('BAT bâtiment', () => assert(!/visa/.test(typ('Bâtiments/BAT 3 plan masse 2016.pdf'))));
t('BAT magazine', () => assert(/Maquettes/.test(typ('Communication/BAT magazine 2016.pdf'))));
t('signalement voirie', () => assert(!/personnes suivies/.test(typ('Voirie/Signalements 2018.xlsx'))));
t('signalement enfance', () => assert(/personnes suivies/.test(typ('Enfance/Signalements 2018.xlsx'))));
t('adoption budget', () => assert(!/personnes suivies/.test(typ('Finances/Adoption du budget 2019.docx'))));
t('adoption', () => assert(/personnes suivies/.test(typ('Adoption/Dossier 2019.docx'))));
t('marche à suivre', () => assert(!/marché/.test(typ('Accueil/Marche à suivre standard 2016.docx'))));
t('marché', () => assert(/marché/.test(typ('Marchés/Marché toiture 2009.pdf'))));
t('placements financiers', () => assert(!/personnes suivies/.test(typ('Trésorerie/Placements financiers 2014.pdf'))));
t('chauffage', () => assert(!/Instances/.test(typ('Bâtiments/CHS chauffage 2012.pdf'))));
t('recours aux', () => assert(!/Contentieux/.test(typ('Eau/Recours aux forages 2013.docx'))));
/* ---------- laisser les logiciels de côté ---------- */
// logiciels
const soft = [...Array(60)]
  .map((_, i) => 'appli/venv/lib/python3.11/site-packages/x/m' + i + '.py')
  .concat(['appli/venv/pyvenv.cfg', 'appli/README.docx', 'appli/venv/x/copie.txt', 'Notes/a.docx']);
t('venv de côté', () => {
  const l = F(soft);
  assert.equal(l.filter(f => f.genre === 'logiciel').length, 62);
  assert(l.filter(f => f.genre === 'logiciel').every(f => f.quoi === 'garder'));
});
t('copies de logiciels jamais proposées', () => {
  const l = T.analyser(
    [...Array(50)].map((_, i) => ({ c: (i < 25 ? 'a/' : 'b/') + 'node_modules/p/f' + (i % 25) + '.js', o: 10, m: 1e12, p: 0, h: 'x' + (i % 25) })),
  );
  assert.equal(l.filter(f => f.quoi === 'libre').length, 0);
});
t('dossier de code sans nom convenu', () => {
  const l = F([...Array(50)].map((_, i) => 'Outil/src/f' + i + '.py').concat('Outil/src/lisez.docx', 'Compta/f.xlsx'));
  assert.equal(l.filter(f => f.genre === 'logiciel').length, 51);
});
t('peu de code reste un document', () => {
  const l = F([...Array(30)].map((_, i) => 'Stat/s' + i + '.py'));
  assert.equal(l.filter(f => f.genre === 'logiciel').length, 0);
});
/* ---------- ranger ---------- */
// rangement
const q = (c, o, an) => place([c], o, an)[c];
const va = (c, code, o, an) =>
  t(c + ' → ' + code, () => {
    const x = q(c, o, an);
    assert(x && x.split('/')[1] === T.nomDossier(code), 'obtenu ' + x);
  });
va('Paie/Bulletin de paie Untel 2025.pdf', '052');
va('Marchés/2025 Toiture collège/CCAP.pdf', '042');
va('Arrêtés/Arrêté de circulation RD 2020.pdf', '153');
va('Direction Enfance Famille/ASE/Projet pour l’enfant.docx', '101');
va('Routes/Ponts/Inspection détaillée pont de Sully.pdf', '151');
va('Espaces naturels/Parc/Plan de gestion.docx', '162');
va('Archives départementales/Salle de lecture/Horaires.docx', '144');
va('Communication/Presse/Communiqué canal.docx', '092');
va('Informatique/Serveurs/Architecture technique.docx', '082');
va('Médiathèques/Catalogue animations.docx', '142');
va('Commission permanente/Rapport au président mars.docx', '011');
t('subvention suit la mission', () => assert.match(q('Subventions/Demande club.pdf', { racine: 'Service des sports' }), /\/Sport\//));
t('subvention aux finances', () => assert.match(q('Subventions/Demande.pdf', { racine: 'Direction des finances' }), /\/Subventions\//));
t('rien à la racine', () => assert.equal(q('Document1.docx', { racine: 'Service des sports' }), null));
t('vrac non deviné', () => assert.equal(q('Divers/scan004.pdf', { racine: 'Service des sports' }), null));
t('vrac reconnu par le nom', () => assert.match(q('Divers/Facture EDF.pdf'), /Factures et recettes/));
t('organigramme retiré', () => assert(!/Direction|Service/.test(q('Direction des sports/Service des clubs/Factures/F1.pdf').split('/').slice(2).join('/'))));
t('dossier gardé entier', () => {
  const x = place(['Projets/Fête du sport/Affiche.pdf', 'Projets/Fête du sport/Facture tente.pdf', 'Projets/Fête du sport/Budget.xlsx'], {
    racine: 'Service des sports',
  });
  assert.equal(new Set(Object.values(x).map(c => c.split('/').slice(0, 4).join('/'))).size, 1, JSON.stringify(x));
});
t('références', () => assert.match(q('Procédures/Procédure accueil.docx'), /1 Règles et modèles/));
t('clos', () => assert.match(q('Factures/2015/F.pdf', {}, 2015), /4 Terminé\/2015/));
t('sans collision', () => {
  const x = Object.values(place(['Divers/Facture EDF.pdf', 'A trier/Facture EDF.pdf', 'Vrac/Facture EDF.pdf', 'Facture EDF.pdf']));
  assert.equal(new Set(x).size, 4, JSON.stringify(x));
});
t('choix à la main', () => {
  const l = F(['Projets/Zorg/a.docx', 'Projets/Zorg/b.docx']),
    P = T.ranger(l, { choix: { 'Projets/Zorg': '174' } });
  assert(P.cibles.every(c => /tourisme/i.test(c)));
});
t('choix groupé des années', () => {
  const l = F(['Factures/2024/a.pdf', 'Factures/2025/b.pdf']),
    P = T.ranger(l, {}),
    k = P.rubriques[0].lignes[0];
  assert.equal(P.rubriques[0].lignes.length, 1);
  const P2 = T.ranger(l, { choix: { [k.cle]: '143' } });
  assert(
    P2.cibles.every(c => /Sport/.test(c)),
    P2.cibles.join(),
  );
});
t('choix inconnu ignoré', () => {
  const l = F(['Factures/a.pdf']);
  assert.match(T.ranger(l, { choix: { 'Factures|032': '999' } }).cibles[0], /Factures et recettes/);
});
t('mission imposée', () => assert.match(place(['Projets/Zorg/a.docx'], { mission: '141' })['Projets/Zorg/a.docx'], /Culture et spectacles/));
/* ---------- relire un plan modifié dans Excel ---------- */
const lignes = () => T.decouperCsv(T.planCsv()).lignes;
t('aller-retour', () => {
  const p = T.lirePlan(lignes());
  assert.equal(p.empreinte, T.lePlan().empreinte);
  assert.equal(p.par.size, T.lePlan().par.size);
});
t('Excel sans zéros', () => {
  const p = T.lirePlan(lignes().map((l, i) => (i ? [String(Number(l[0])), ...l.slice(1)] : l)));
  assert.equal(p.empreinte, T.lePlan().empreinte);
});
t('Excel en nombres', () => {
  const p = T.lirePlan(lignes().map((l, i) => (i ? [Number(l[0]), ...l.slice(1)] : l)));
  assert.equal(p.empreinte, T.lePlan().empreinte);
});
const refuse = (n, f) =>
  t('refuse ' + n, () => {
    const l = lignes();
    f(l);
    assert.throws(() => T.lirePlan(l));
  });
refuse('doublon', l => l.push([...l[5]]));
refuse('orphelin', l => l.push(['991', 'X', '', '', '', '', '', '']));
refuse('nom interdit', l => {
  l[3][1] = 'A/B';
});
refuse('sans titres', l => l.shift());
refuse('code', l => {
  l[4][0] = 'abc';
});
refuse('trop court', l => l.splice(4));
t('noms Windows', () => {
  for (const [c, n] of T.lePlan().brut) assert(!/[\\/:*?"<>|]/.test(n) && n.length <= 60);
});
t('60 000 fichiers', () => {
  const l = F(
      [...Array(60000)].map((_, i) => ['Factures', 'Marchés/M' + (i % 900), 'RH/Congés', 'Divers', 'Projets/P' + (i % 300)][i % 5] + '/doc ' + i + '.pdf'),
    ),
    t0 = Date.now(),
    P = T.ranger(l, { racine: 'x' });
  console.log('   60 000 fichiers rangés en', Date.now() - t0, 'ms');
  assert.equal(P.places.n + P.adecider.n + P.horsplan.n, 60000);
  const c = P.cibles.filter(Boolean);
  assert.equal(new Set(c.map(x => x.toLowerCase())).size, c.length);
});
t('couche entière', () => {
  const l = T.analyser(
      [
        ['Routes/rd.shp', 2026],
        ['Routes/rd.dbf', 2026],
        ['Routes/rd.prj', 2012],
        ['Routes/rd.shx', 2026],
      ].map(([c, a], i) => ({ c, o: 10 + i, m: Date.UTC(a, 3, 3), p: 0, h: '' })),
    ),
    P = T.ranger(l, { mission: '151' });
  assert.equal(new Set(P.cibles.map(c => c.split('/').slice(0, -1).join('/'))).size, 1, P.cibles.join(' | '));
  assert.match(P.cibles[0], /3 Tableaux/);
});
t('piste de domaine', () => {
  const l = F(['Routes/note.docx']),
    P = T.ranger(l, {});
  assert.equal(P.decider[0].piste, '15');
});
t('distribution complète mise de côté', () => {
  const l = F(
    [...Array(130)]
      .map((_, i) => 'Python/Lib/m' + i + '.py')
      .concat(
        [...Array(150)].map((_, i) => 'Python/Doc/p' + i + '.html'),
        [...Array(8)].map((_, i) => 'Python/DLLs/x' + i + '.pyd'),
        ['Notes/a.docx'],
      ),
  );
  assert.equal(l.filter(f => f.genre === 'logiciel').length, 288);
});
t('projet avec un programme reste visible', () => {
  const l = F([...Array(20)].map((_, i) => 'Projet/doc' + i + '.docx').concat(['Projet/outil.exe', 'Projet/a.py']));
  assert.equal(l.filter(f => f.genre === 'logiciel').length, 0);
});
const zipDe = x =>
  T.zipSync({
    'word/document.xml': T.strToU8('<w:document><w:body>' + x.map(p => '<w:p><w:r><w:t>' + p + '</w:t></w:r></w:p>').join('') + '</w:body></w:document>'),
  });
t('texte lu quand le nom ne dit rien', () => {
  const m = T.motsDuTexte(
    'docx',
    zipDe(['Règlement intérieur', 'Le télétravail et le temps de travail des agents', 'Demande de congés et compte épargne temps']),
  );
  assert.equal(m.code, '053', JSON.stringify(m));
  const l = T.analyser([{ c: 'Divers/doc1.docx', o: 9, m: Date.UTC(2026, 1, 1), p: 0, h: '', mots: m }]),
    P = T.ranger(l, {});
  assert.match(P.cibles[0], /Congés et temps/);
  assert.equal(P.rubriques[0].lignes[0].sur, 1);
});
t('texte ambigu : silence', () => assert.equal(T.motsDuTexte('docx', zipDe(['Le budget, la formation, le marché et la voirie'])), null));
t('document abîmé : silence', () => assert.equal(T.motsDuTexte('docx', new Uint8Array([1, 2, 3])), null));
t('fourre-tout rangé pièce par pièce', () => {
  const l = F(['Zut/Facture EDF.pdf', 'Zut/Délibération sport.docx', 'Zut/Demande de congés.docx', 'Zut/Affiche salon.pdf', 'Zut/note.docx']),
    P = T.ranger(l, {});
  assert(new Set(P.cibles.filter(Boolean).map(c => c.split('/')[1])).size >= 3, P.cibles.join(' | '));
});
t('affaire muette gardée entière', () => {
  const l = F(['Zut/a.docx', 'Zut/b.docx', 'Zut/Facture.pdf']),
    P = T.ranger(l, {});
  assert.equal(P.places.n, 0);
});
/* ---------- chercher où ranger ---------- */
for (const [d, c] of T.DOCUMENTS.filter(x => T.lePlan().par.has(x[1]))) {
  t('recherche « ' + d + ' »', () => {
    const l = T.chercherPlace(d);
    assert(l.length && l[0].code === c, 'trouvé ' + l.map(x => T.nomComplet(x.code) + ' ' + x.p.toFixed(1)).join(' | '));
  });
}
t('mot inconnu', () => assert.equal(T.chercherPlace('zorglub').length, 0));
t('vide', () => assert.equal(T.chercherPlace('  le la ').length, 0));
t('limité au service', () => assert(T.chercherPlace('facture', ['17']).every(x => x.code.startsWith('17'))));
t('chantier utile', () => {
  const l = F(['Factures/2015/a.pdf', 'Factures/2015/b.pdf'], 2015).concat(),
    P = T.ranger(l, {});
  assert.equal(P.maintenant.gestes, 0);
  assert.equal(P.finis.n, 2);
  const P2 = T.ranger(F(['Factures/a.pdf']), {});
  assert.equal(P2.maintenant.gestes, 1);
});
/* ---------- la carte du nettoyage ---------- */
{
  let g = 7;
  const rnd = () => (g = (g * 16807) % 2147483647) / 2147483647,
    L = [],
    add = (d, n) => {
      for (let i = 0; i < n; i++) L.push({ c: d + '/zorg ' + i + '.docx', o: 1000 + L.length * 13, m: Date.UTC(2020 + (i % 6), 3, 1), p: 0, h: '' });
    };
  for (let a = 0; a < 9; a++)
    for (let b = 0; b < 1 + (a % 5) * 3; b++) for (let c = 0; c < rnd() * 6; c++) add('Dossier ' + a + '/Sous ' + b + '/Lot ' + c, 1 + Math.floor(rnd() * 30));
  add('INFORMATIONS PREOCCUPANTES', 5);
  for (let i = 0; i < 20; i++)
    L.push(
      { c: 'Dossier 1/Copie/f' + i + '.pdf', o: 5000 + i, m: 1, p: 0, h: 'h' + i },
      { c: 'Dossier 2/Orig/f' + i + '.pdf', o: 5000 + i, m: 1, p: 0, h: 'h' + i },
    );
  L.push({ c: 'Dossier 3/~$x.docx', o: 0, m: 1, p: 0, h: '' }, { c: 'racine.docx', o: 10, m: 1, p: 0, h: '' });
  const l = T.analyser(L),
    C = T.constats({ A: T.auditer(l), l }),
    M = T.preparerCarte(l, C, 'Partage'),
    tous = T.ORDRE_CALQUES;
  T.disposerCarte(M.r, 0, 0, 1200, 800);
  T.disposerCarte(M.r, 0, 0, 1200, 700);
  t('carte : tout tient, rien ne se chevauche, même redessinée', () => {
    const v = n => {
      for (const i of n.items) {
        assert(i.w > 0 && i.h > 0 && i.x >= n.x - 1e-6 && i.y >= n.y - 1e-6 && i.x + i.w <= n.x + n.w + 1e-6 && i.y + i.h <= n.y + n.h + 1e-6, n.chemin);
        i.de || v(i);
      }
      for (let a = 0; a < n.items.length; a++)
        for (let b = a + 1; b < n.items.length; b++) {
          const p = n.items[a],
            q = n.items[b];
          assert(!(p.x + 1e-6 < q.x + q.w && q.x + 1e-6 < p.x + p.w && p.y + 1e-6 < q.y + q.h && q.y + 1e-6 < p.y + p.h), 'chevauche ' + n.chemin);
        }
    };
    v(M.r);
  });
  t('carte : chaque fichier est quelque part, une seule fois', () => {
    const v = n => [...n.propres, ...[...n.enfants.values()].flatMap(v)],
      x = v(M.r);
    assert.equal(x.length, l.length);
    assert.equal(new Set(x).size, l.length);
  });
  const S = T.arretsCarte(M, new Set(tous));
  t('carte : chaque fichier à traiter a un arrêt, et un seul', () => {
    const x = S.flatMap(a => a.fichiers);
    assert.equal(new Set(x).size, x.length);
    assert.equal(x.length, M.quoi.filter(Boolean).length);
  });
  t('carte : le trajet suit les rues et finit à la bonne porte', () => {
    let av = null;
    for (const a of T.ordonnerArrets(S, 'urgent').slice(0, 40)) {
      const n = T.cibleDe(a),
        c = T.cheminCarte(M, av, n);
      for (let i = 1; i < c.length; i++) assert(Math.abs(c[i].x - c[i - 1].x) < 0.01 || Math.abs(c[i].y - c[i - 1].y) < 0.01, 'biais ' + a.nom);
      const e = c[c.length - 1];
      assert(Math.abs(e.x - (n.s.x + n.s.w / 2)) < 0.01 && Math.abs(e.y - n.s.y - n.s.h) < 0.01, 'arrivée ' + a.nom);
      av = n;
    }
  });
  t('carte : le dossier à protéger passe en premier', () => assert.equal(T.ordonnerArrets(S, 'urgent')[0].nom, 'INFORMATIONS PREOCCUPANTES'));
  t('carte : le plus de place d’abord', () => {
    const o = T.ordonnerArrets(S, 'place');
    assert.equal(o[0].nom, 'Copie');
    assert.equal(o[0].entier, true);
    assert.equal(T.consigneArret(o[0]), 'Supprimer le dossier entier : tout y est en double');
  });
  t('entre deux copies exactes, celle du dossier « Copie » part', () =>
    assert(l.filter(f => f.genre === 'copie').every(f => f.c.startsWith('Dossier 1/Copie/'))),
  );
  t('carte : un calque masqué retire ses arrêts', () => assert(T.arretsCarte(M, new Set(['proteger'])).every(a => a.calque === 'proteger')));
  {
    const f = T.analyser(
        [...Array(8)]
          .flatMap((_, k) =>
            [...Array(5)].map((_, z) => ({
              c: 'Finances/Factures/' + (2008 + k) + '/Facture ' + z + '.pdf',
              o: 900 + k * 50 + z,
              m: Date.UTC(2008 + k, 3, 1),
              p: 0,
              h: '',
            })),
          )
          .concat([...Array(5)].map((_, z) => ({ c: 'Finances/Zorg/zzq ' + z + '.docx', o: 90 + z, m: Date.now(), p: 0, h: '' }))),
      ),
      K = T.preparerCarte(f, T.constats({ A: T.auditer(f), l: f }), 'Z');
    T.disposerCarte(K.r, 0, 0, 900, 600);
    t('carte : un seul bordereau pour huit années de factures', () => {
      const s = T.arretsCarte(K, new Set(['archives']));
      assert.equal(s.length, 1);
      assert.equal(s[0].fichiers.length, 40);
      assert.equal(s[0].epars, 8);
    });
  }
  {
    const h = (c, k) => ({ c, o: 900 + k, m: Date.now(), p: 0, h: 'h' + k }),
      L = [...Array(6)]
        .flatMap((_, k) => [h('Zorg/zzq ' + k + '.docx', k), h('Outil/Copie/zzq ' + k + '.docx', k)])
        .concat([...Array(60)].map((_, k) => h('Outil/Copie/node_modules/m/f' + k + '.js', 100 + k))),
      f = T.analyser(L),
      K = T.preparerCarte(f, T.constats({ A: T.auditer(f), l: f }), 'Z'),
      s = T.arretsCarte(K, new Set(tous));
    t('un dossier qui contient un logiciel n’est jamais « à supprimer en entier »', () => {
      assert(s.length > 0);
      assert(f.some(x => x.genre === 'logiciel'));
      assert(
        s.every(a => !a.entier),
        JSON.stringify(s.map(a => [a.nom, a.entier])),
      );
    });
    const g = T.analyser(L.filter(x => !/node_modules/.test(x.c))),
      K2 = T.preparerCarte(g, T.constats({ A: T.auditer(g), l: g }), 'Z');
    t('et sans le logiciel, il l’est', () => assert(T.arretsCarte(K2, new Set(tous)).some(a => a.entier)));
  }
  for (const [d1, d2] of [
    ['Dossier A', 'Dossier A - Copie'],
    ['Dossier A', 'Dossier A - Copie (2)'],
    ['Dossier A', 'Copie de Dossier A'],
    ['Zorg', 'Doublons'],
  ])
    t('l’original est gardé, pas « ' + d2 + ' »', () => {
      const f = T.analyser([d2, d1].flatMap(d => [1, 2, 3].map(k => ({ c: d + '/zzq ' + k + '.docx', o: 900 + k, m: Date.now(), p: 0, h: 'h' + k }))));
      assert(f.filter(x => x.genre === 'copie').length === 3 && f.every(x => (x.genre === 'copie') === x.c.startsWith(d2 + '/')));
    });
  t('carte : l’avancement ne garde aucun nom', () => assert(S.every(a => /^[0-9a-z]{4,16}$/.test(a.cle)) && new Set(S.map(a => a.cle)).size === S.length));
  t('carte : l’empreinte change quand le dossier a été nettoyé', () => {
    const l2 = T.analyser(L.filter(f => !f.c.includes('Copie/f1.pdf'))),
      M2 = T.preparerCarte(l2, T.constats({ A: T.auditer(l2), l: l2 }), 'Partage'),
      k = S.find(a => a.nom === 'Copie').cle;
    assert(!T.arretsCarte(M2, new Set(tous)).some(a => a.cle === k));
  });
  {
    const f = T.analyser(
        ['Zorg/Copie/a.docx', 'Zorg/Copie/INFORMATIONS PREOCCUPANTES/b.docx', 'Zorg/a.docx', 'Zorg/b.docx'].map((c, i) => ({
          c,
          o: 900,
          m: Date.now(),
          p: 0,
          h: 'h' + c.slice(-6),
        })),
      ),
      K = T.preparerCarte(f, T.constats({ A: T.auditer(f), l: f }), 'Z');
    T.disposerCarte(K.r, 0, 0, 900, 600);
    t('un dossier à protéger ne disparaît jamais dans « supprimer le dossier entier »', () =>
      assert(T.arretsCarte(K, new Set(tous)).some(a => a.garde && /INFORMATIONS PREOCCUPANTES/.test(a.noeud.chemin))),
    );
  }
}
/* ---------- les trésors ---------- */
{
  const AN = 31557600000,
    M = Date.now(),
    tab = (o = {}) => ({
      nom: 'Clubs 2026.xlsx',
      chemin: 'Suivi/Clubs 2026.xlsx',
      objet: 'Associations',
      lignes: 120,
      colonnes: 4,
      cols: [
        { titre: 'SIRET', nature: 'siret' },
        { titre: 'Commune', nature: '' },
      ],
      perso: [],
      criteres: {},
      graves: 0,
      date: M - AN / 4,
      cat: { responsable: 'Chef du service', acces: 'administration' },
      ...o,
    }),
    fiche = (ts, xs) => ({ direction: 'D', dossiers: [{ racine: 'R' }], tableaux: ts, geo: [], tresors: xs }),
    x = {
      racine: 'R',
      chemin: 'Suivi/Clubs 2026.xlsx',
      nom: 'Clubs 2026.xlsx',
      pour: ['usagers'],
      usage: 'Trouver un club',
      responsable: '',
      contredit: false,
    };
  t('chaque geste de la carte dit à quoi il sert', () => {
    for (const k of Object.keys(T.TACHES)) assert(T.UTILITE[k] && T.UTILITE[k].length < 115, k);
    assert.deepEqual(Object.keys(T.UTILITE).sort(), Object.keys(T.TACHES).sort());
  });
  t('chaque geste compte dans le bilan, une seule fois', () => assert.deepEqual(T.GAINS.flatMap(g => g[0]).sort(), Object.keys(T.TACHES).sort()));
  t('trésor : prêt à servir quand tout y est', () => {
    const e = T.etatTresor(fiche([tab()], [x]), x);
    assert.equal(e.manque.length, 0, e.manque.join());
    assert.equal(e.l.length, 5);
  });
  t('trésor : ce qui manque est dit', () => {
    const e = T.etatTresor(fiche([tab({ graves: 3, date: M - 2 * AN, cat: {} })], [x]), { ...x, contredit: true });
    assert.equal(e.ok, 0);
    assert.equal(e.manque.length, 5);
    assert(T.etatTresor(fiche([tab({ date: 0 })], [x]), x).manque.includes('Date de mise à jour inconnue'));
    assert(e.manque[0].startsWith('3 défauts faussent'));
  });
  t('trésor sensible : jamais proposé, et une alerte s’il est choisi', () => {
    const s = tab({ perso: ['sensible'] });
    assert.equal(T.ideesTresors([s]).length, 0);
    assert(/habilitées/.test(T.etatTresor(fiche([s], [x]), x).garde));
  });
  t('trésor avec des données de personnes : à retirer avant de partager', () =>
    assert(/retirer avant/.test(T.etatTresor(fiche([tab({ perso: ['identite'] })], [x]), x).garde)),
  );
  t('trésor : ni copie, ni liste minuscule, ni déjà choisi', () => {
    assert.equal(T.ideesTresors([tab()], { enTrop: new Set([x.chemin]) }).length, 0);
    assert.equal(T.ideesTresors([tab({ lignes: 4 })]).length, 0);
    assert.equal(T.ideesTresors([tab()], { pris: [x.chemin] }).length, 0);
    assert.equal(T.ideesTresors([tab()]).length, 1);
  });
  t('trésor : un dossier de photos compte aussi', () => {
    const y = { ...x, chemin: '', nom: 'Photos des ponts' };
    const e = T.etatTresor(fiche([], [y]), y);
    assert.deepEqual(e.manque, ['Personne n’en répond encore']);
    assert.equal(T.etatTresor(fiche([], []), { ...y, responsable: 'Atlas' }).manque.length, 0);
  });
  t('trésors relus : bornés et nettoyés', () => {
    const l = T.relireTresors([{ nom: 'a'.repeat(999), pour: ['usagers', 'pirate', 7], usage: 5, chemin: {} }, null, 'x', ...Array(20).fill({ nom: 'b' })]);
    assert(l.length <= 5);
    assert(l[0].nom.length <= 160);
    assert.deepEqual(l[0].pour, ['usagers']);
    assert(l.every(y => typeof y.usage === 'string' && typeof y.chemin === 'string'));
    assert.deepEqual(T.relireTresors(undefined), []);
    assert.deepEqual(T.relireTresors('x'), []);
  });
  t('inventaire : une ligne par trésor, sans formule cachée', () => {
    const c = T.tresorsCsv([fiche([tab()], [{ ...x, usage: '=CMD()' }])]);
    assert(!/(^|;|")=CMD/m.test(c), c);
    assert.equal(c.trim().split('\n').length, 2);
  });
}
/* ---------- le catalogue et le volet pilotage ---------- */
t('aucune raison donnée à l’agent ne prend l’IA à témoin', () => {
  for (const [k, x] of Object.entries(T.UTILITE)) assert(!/\bIA\b/.test(x), k);
});
t('une fiche de catalogue est complète avec quatre réponses', () => {
  const c = { resume: 'a', responsable: 'b', maj: 'annuel', acces: 'service', ia: '' };
  assert(T.estComplete({ cat: c }));
  assert(!T.estComplete({ cat: { ...c, acces: '' } }));
  assert.equal(T.manques(null).length, 4);
});
t('volet fermé : ni ligne ni colonne sur l’IA dans le catalogue', () => {
  const tb = {
    nom: 'a.xlsx',
    chemin: 'a.xlsx',
    objet: '',
    lignes: 3,
    colonnes: 1,
    cols: [],
    perso: [],
    criteres: {},
    graves: 0,
    date: 0,
    cat: { id: 'x', resume: '', responsable: '', maj: '', acces: '', ia: 'lire' },
  };
  assert(!T.elementsCat(tb, {}).some(e => /IA/.test(e[0])));
  document.documentElement.dataset.pilotage = 'ouvert';
  assert(T.voletIA() && T.elementsCat(tb, {}).some(e => /IA/.test(e[0])));
  document.documentElement.dataset.pilotage = 'ferme';
});
t('les tiroirs restent les mêmes, avec leur durée', () => assert(T.TIROIRS.every(x => x.garde && x.ia)));

/* ---------- les deux rangements ---------- */
const lignesDe = f =>
  fs
    .readFileSync(path.join(__dirname, f), 'utf8')
    .split('\n')
    .filter(x => x && x[0] !== '#')
    .map(x => x.split(' = '));
T = moteur('commune');
t('les deux rangements ont les mêmes dossiers communs', () => {
  const D = moteur('departement');
  for (const c of T.lePlan().par.keys()) if (c < '10') assert(D.lePlan().par.has(c), c);
});
t('aucun numéro de mission en commun : une fiche ne se trompe pas de rangement', () => {
  const D = moteur('departement').lePlan().par;
  for (const c of T.lePlan().par.keys()) if (c >= '10' && c < '90') assert(!D.has(c), c);
});
for (const [d, c] of T.DOCUMENTS.filter(x => T.lePlan().par.has(x[1])))
  t('commune, recherche « ' + d + ' »', () => {
    const l = T.chercherPlace(d);
    assert(l.length && l[0].code === c, 'trouvé ' + l.map(x => x.code).join(' '));
  });
/* combien de noms de mairie sont bien rangés du premier coup : le chiffre du README vient de la liste 3 */
for (const [f, mini] of [
  ['noms-communes.txt', 70],
  ['noms-communes-2.txt', 68],
  ['noms-communes-3.txt', 62],
  ['noms-communes-4.txt', 104],
  ['noms-communes-5.txt', 96],
])
  t(f, () => {
    const l = lignesDe(f),
      fichiers = T.analyser(l.map(([c]) => ({ c, o: 5e4 + c.length * 977, m: Date.UTC(2026, 10, 1), p: 0, h: '' }))),
      P = T.ranger(fichiers, { racine: 'Mairie' }),
      ou = new Map();
    for (const r of P.rubriques) for (const g of r.lignes) for (const i of g.fichiers) ou.set(fichiers[i].c, r.code);
    const juste = l.filter(([c, k]) => k.split('|').includes(ou.get(c))).length,
      muet = l.filter(([c]) => !ou.has(c)).length;
    console.log(f, ':', juste, 'justes,', muet, 'laissés à décider,', l.length - juste - muet, 'mal placés, sur', l.length);
    assert(juste >= mini);
  });

/* ---------- ce que l'outil s'interdit ---------- */
const page = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
t('aucune instruction pour écrire sur le disque ou se connecter', () =>
  assert(!/showDirectoryPicker|createWritable|removeEntry|XMLHttpRequest|\bfetch\(|sendBeacon|WebSocket/.test(page)),
);
t('le navigateur refuse toute connexion', () => assert(/connect-src 'none'/.test(page) && /default-src 'none'/.test(page)));
/* ---------- l'univers collectivités ---------- */
T = moteur('commune');
const noms = l => T.analyser(l.map((c, i) => ({ c, o: 1000 + i, m: Date.UTC(2026, 5, 1), p: 0, h: '' })));
const serie = (n, f) => [...Array(n)].map((_, i) => f(i));
for (const [racine, l, allume, type] of [
  ['Mairie', ['Conseil/Délibération 12.doc', 'Urbanisme/PLU zonage.pdf', 'Cimetière/plan.pdf', 'Ecole/menus.xls', 'RH/RIFSEEP.doc'], true, 'commune'],
  ['CC des Quatre Rivières', ['Conseil communautaire/CR.doc', 'CLECT/rapport.pdf', 'PLUi/règlement.pdf', 'SPANC/contrôles.xls'], true, 'interco'],
  ['Direction autonomie', ['APA/dossier.pdf', 'MDPH/liste.xls', 'Commission permanente/rapport.doc'], true, 'departement'],
  ['Service voirie', ['Trottoirs/devis.pdf', 'Panneaux/commande.pdf', 'Déneigement/astreintes.xls'], true, ''],
  ['Travaux publics Durand', ['Chantiers/Mairie de Bray/devis.pdf', 'Chantiers/PLU/avis.pdf', 'Commercial/délibération reçue.pdf', ...serie(300, i => 'Factures/facture ' + i + '.pdf')], false],
  ['Association Les Amis du Parc', ['AG/procès-verbal AG 2025.doc', 'Adhérents/liste.xls', 'Mairie/demande de subvention.doc', 'Banque/relevé.pdf'], false],
  ['Téléchargements', ['photo.jpg', 'facture edf.pdf', 'billet train.pdf', 'CV.pdf', 'impots 2025.pdf'], false],
])
  t('univers, ' + racine, () => {
    const u = T.reconnaitre(noms(l), racine);
    assert.equal(u.allume, allume, JSON.stringify(u));
    type === undefined || assert.equal(u.type, type);
  });
t('sigles : tous ont un sens et une place', () => {
  for (const [court, long, dit, code] of T.SIGLES) {
    assert(long && dit, court);
    assert(T.lePlan().par.has(code), court + ' ' + code);
    assert.equal(T.savoirDe(court).sigle.long, long);
  }
});
t('missions : chacune a un article, et des dossiers qui existent', () => {
  for (const m of T.MISSIONS) {
    assert(/L\d/.test(m[5]), m[0]);
    for (const c of m[2].split(',').filter(Boolean)) assert(T.lePlan().par.has(c), m[0] + ' ' + c);
  }
});
t('les mots des gens mènent au mot officiel', () => {
  assert.equal(T.savoirDe('cantine').mission.nom, 'Restauration scolaire');
  assert.equal(T.savoirDe('Ordures').mission.nom, 'Collecte et traitement des déchets ménagers');
  assert.equal(T.savoirDe('trucmuche'), null);
});
t('le pouls : ce qui monte, sans se tromper de cause', () => {
  const an = (n, a, f) => serie(n, i => ({ c: f + '/pièce ' + a + ' ' + i + '.pdf', o: 5000 + i, m: Date.UTC(a, 5, 1 + i), p: 0, h: '' }));
  const pouls = l => {
    const F = T.analyser(l);
    return T.prendrePouls(F, T.ranger(F, { racine: 'Mairie' }));
  };
  let p = pouls([...an(20, 2026, 'Cantine'), ...an(5, 2025, 'Cantine'), ...an(15, 2026, 'Cimetière'), ...an(15, 2025, 'Cimetière')]);
  assert.deepEqual(p.montent.map(x => x.code), ['212']);
  /* tout le dossier grossit pareil : aucun sujet ne monte */
  p = pouls([...an(20, 2026, 'Cantine'), ...an(8, 2025, 'Cantine'), ...an(20, 2026, 'Cimetière'), ...an(8, 2025, 'Cimetière')]);
  assert.equal(p.montent.length, 0);
  /* rien l'année d'avant : l'outil ne dit rien */
  p = pouls(an(20, 2026, 'Cantine'));
  assert.equal(p.fiable, false);
  assert.equal(p.montent.length, 0);
});
t('un domaine n’est pas une affaire', () => {
  const p = place(['Eco/foire de printemps.doc', 'Eco/gîte communal.xls', 'Eco/taxe de séjour.xls', 'Eco/pépinière d’entreprises.pdf'], { racine: 'Mairie' });
  assert(/Tourisme/.test(p['Eco/gîte communal.xls']), JSON.stringify(p));
  assert(/Marchés et foires/.test(p['Eco/foire de printemps.doc']));
  const q = Object.values(place(['Aménagement rue de la Gare/trottoirs.pdf', 'Aménagement rue de la Gare/lampadaires.pdf', 'Aménagement rue de la Gare/devis.pdf'], { racine: 'Mairie' })).map(x => x.split('/').slice(0, 2).join('/'));
  assert.equal(new Set(q).size, 1, q.join(' | '));
});

console.log(ok, 'essais réussis', ko, 'échecs');
process.exit(ko ? 1 : 0);
