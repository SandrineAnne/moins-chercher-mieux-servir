// Refait les images de la page d'accueil, sur les dossiers inventés de l'outil. Usage : node docs/captures.mjs   (Playwright requis)
import path from 'path'; import {fileURLToPath} from 'url';
const pw=(await import(process.env.PLAYWRIGHT||'playwright')).default, R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const b=await pw.chromium.launch(), p=await b.newPage({viewport:{width:1360,height:850}}), url='file://'+path.join(R,'Bazar-compris.html');
const image=n=>p.screenshot({path:path.join(R,'docs/captures',n+'.jpg'),type:'jpeg',quality:86}), pause=t=>p.waitForTimeout(t);
const ouvrir=async o=>{await p.goto(url);await pause(400);await p.locator('.exemples button',{hasText:o}).first().click();await pause(1600)}, chercher=async q=>{await p.fill('#q',q);await p.keyboard.press('Enter');await pause(900)};
await p.goto(url);await pause(1500);await image('depart');
await ouvrir('une mairie');await chercher('caution salle des fêtes');await image('bon-fichier');
await ouvrir('une entreprise');await chercher('factures impayées');await image('chiffre');
await ouvrir('une entreprise');await p.locator('#gauche .affaire, #gauche ol button, #gauche li button').first().click();await pause(900);await image('affaire');
await ouvrir('une association');await chercher('montant de la cotisation');await image('decision');
await ouvrir('une mairie');await p.locator('.pouls').scrollIntoViewIfNeeded();await p.evaluate(()=>{const g=document.getElementById('gauche');g.scrollTop=document.querySelector('.pouls').parentNode.offsetTop-g.offsetTop-20});await pause(500);await image('pouls');
await ouvrir('un établissement de soins');await p.getByRole('button',{name:/Préparer le fichier/}).click();await pause(900);await image('equipe');
await b.close();
