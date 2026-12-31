/* Le parcours complet, dans un vrai navigateur, avec l'exemple inventé.
   Lancer : node tests/parcours.cjs     (avec Chrome installé, ou CHROME=/chemin/vers/chrome) */
const { chromium } = require('playwright'),
  path = require('path'),
  fs = require('fs'),
  os = require('os'),
  zlib = require('zlib');
const page = 'file://' + path.join(__dirname, '../index.html').replace(/ /g, '%20');
let ok = 0,
  ko = 0;
const vrai = (nom, c, dit = '') => (c ? ok++ : (ko++, console.log('ÉCHEC', nom, dit)));
const attendre = (p, ms) => p.waitForTimeout(ms);

async function ouvrir(b, taille = { width: 1366, height: 768 }) {
  const p = await (await b.newContext({ viewport: taille, acceptDownloads: true })).newPage();
  p.erreurs = [];
  p.reseau = [];
  p.on('pageerror', e => p.erreurs.push(e.message));
  p.on('request', r => /^(file|data|blob):/.test(r.url()) || p.reseau.push(r.url()));
  await p.goto(page);
  await attendre(p, 300);
  return p;
}
/* un vrai dossier, fabriqué puis effacé, pour vérifier que rien n'y change */
function dossierInvente() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dossiers-au-clair-')),
    r = path.join(d, 'Service essai');
  for (const [c, t] of [
    ['Factures/2025/Facture eau.txt', 'eau'],
    ['Factures/2025 - Copie/Facture eau.txt', 'eau'],
    ['Conseil municipal/Délibération 12.txt', 'x'],
    ['Divers/notes.txt', 'y'],
    ['Suivi/Clubs.csv', 'SIRET;Commune\n1;A\n2;B\n3;C\n4;D\n5;E\n6;F\n'],
  ]) {
    fs.mkdirSync(path.join(r, path.dirname(c)), { recursive: true });
    fs.writeFileSync(path.join(r, c), t);
  }
  return [d, r];
}
const empreinte = r =>
  fs
    .readdirSync(r, { recursive: true })
    .sort()
    .map(c => {
      const s = fs.statSync(path.join(r, c));
      return c + ':' + (s.isFile() ? s.mtimeMs + ':' + fs.readFileSync(path.join(r, c)).toString('hex') : '');
    })
    .join('|');

(async () => {
  const chrome = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(f => fs.existsSync(f));
  const b = await chromium.launch(chrome ? { executablePath: chrome, args: ['--no-sandbox'] } : {});

  /* l'accueil, puis les quatre étapes */
  let p = await ouvrir(b);
  vrai('la promesse', /Moins chercher,\s*mieux servir\./.test(await p.locator('#droite').innerText()));
  await p.getByText('Essayer avec un dossier inventé').click();
  await p.waitForSelector('#vers-tresors');
  await attendre(p, 500);
  vrai('quatre étapes', (await p.locator('.etapes-constat>li').count()) === 4);

  await p.click('#vers-carte');
  await attendre(p, 300);
  await p.click('#demarrer');
  await attendre(p, 2200);
  vrai('chaque arrêt dit à quoi il sert', (await p.locator('.utilite').innerText()).includes('À quoi ça sert'));
  for (let i = 0; i < 20 && (await p.locator('#arret-fait').count()); i++) {
    await p.click('#arret-fait');
    await attendre(p, 80);
  }
  vrai('le bilan à l’arrivée', (await p.locator('.gains li').count()) > 1);
  await p.getByText('Revenir au constat').first().click();
  await attendre(p, 200);

  await p.locator('.etapes-constat [data-cle=plan]').click();
  await attendre(p, 300);
  vrai('rangement des communes au départ', (await p.locator('#mission').inputValue()) === '263');
  await p.click('#rangement-departement');
  await attendre(p, 300);
  vrai('rangement des départements', (await p.locator('#mission').inputValue()) === '143');
  const [w] = await Promise.all([p.waitForEvent('download'), p.click('#plan-word')]);
  vrai(
    'le plan sort en Word',
    /\.docx$/.test(w.suggestedFilename()) &&
      fs
        .readFileSync(await w.path())
        .subarray(0, 2)
        .toString() === 'PK',
  );

  await p.click('#vers-tresors');
  await attendre(p, 200);
  await p.locator('.idees .bouton').first().click();
  await attendre(p, 150);
  await p.locator('.a-qui label').first().click();
  vrai('un trésor choisi', (await p.locator('.tresor').count()) === 1);
  vrai('sans erreur ni réseau', !p.erreurs.length && !p.reseau.length, p.erreurs.concat(p.reseau).join(' ; '));

  /* le choix du rangement est retenu, et « Refaire l'outil » n'emporte qu'un plan */
  await p.reload();
  await attendre(p, 300);
  await p.locator('.autres summary').click();
  await p.click('#p-plan');
  await attendre(p, 300);
  vrai('le choix est retenu', (await p.locator('#rangement-departement').getAttribute('aria-pressed')) === 'true');
  const [a] = await Promise.all([p.waitForEvent('download'), p.click('#commun-agents')]),
    f = path.join(os.tmpdir(), 'ou-ranger-' + process.pid + '.html');
  await a.saveAs(f);
  const q = await (await b.newContext()).newPage();
  await q.goto('file://' + f);
  await attendre(q, 300);
  await q.fill('#ou-ranger', 'permission de voirie');
  await attendre(q, 300);
  vrai('la page des agents répond', (await q.locator('.reponse-rang').first().textContent()).includes('Autorisations et circulation'));
  fs.unlinkSync(f);

  /* réunir */
  p = await ouvrir(b);
  await p.locator('.autres summary').click();
  await p.click('#p-ensemble');
  await attendre(p, 200);
  await p.getByText('Voir un exemple').click();
  await attendre(p, 400);
  vrai('l’inventaire des trésors', (await p.locator('.tresors-reunis li').count()) === 4);

  /* un vrai dossier : lu, jamais modifié */
  const [d, r] = dossierInvente(),
    avant = empreinte(r);
  p = await ouvrir(b);
  await p.setInputFiles('#dossier', r);
  await p.waitForSelector('#constat-word', { timeout: 20000 });
  await attendre(p, 300);
  vrai('le dossier est lu', (await p.locator('#gauche').innerText()).includes('Service essai'));
  if (await p.locator('#tout-constat').count()) await p.click('#tout-constat');
  await attendre(p, 150);
  vrai('la copie est vue', (await p.locator('[data-cle=copies]').count()) > 0);
  vrai('pas un octet, pas une date n’a changé', empreinte(r) === avant);
  fs.rmSync(d, { recursive: true });
  vrai('sans erreur ni réseau, dossier réel', !p.erreurs.length && !p.reseau.length, p.erreurs.concat(p.reseau).join(' ; '));

  /* sur un petit écran */
  p = await ouvrir(b, { width: 390, height: 844 });
  vrai('rien ne déborde', (await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  vrai('la promesse reste visible', await p.locator('.pourquoi').isVisible());

  await b.close();
  console.log(ok, 'étapes réussies', ko, 'échecs');
  process.exit(ko ? 1 : 0);
})();
