/* Fait tourner le moteur sans navigateur : aucun écran, aucun fichier touché. */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const R = path.join(__dirname, '..'),
  lire = f => fs.readFileSync(path.join(R, f), 'utf8');
module.exports = (rangement = 'commune') => {
  const blocs = {
    profil: /<script id="profil"[^>]*>(.*?)<\/script>/s.exec(lire('src/page.html'))[1],
    'plan-commun': lire('src/plans/commune.csv'),
    'plan-departement': lire('src/plans/departement.csv'),
  };
  const document = {
    getElementById: id => ({ textContent: blocs[id] || '', dataset: {}, value: '' }),
    documentElement: { dataset: {} },
    addEventListener() {},
    body: { classList: { toggle() {}, add() {}, remove() {} } },
  };
  const memoire = { 'dossiers-au-clair.rangement': JSON.stringify(rangement) };
  const monde = {
    document,
    console,
    setTimeout,
    clearTimeout,
    TextDecoder,
    TextEncoder,
    Uint8Array,
    Blob,
    URL,
    atob,
    btoa,
    performance,
    localStorage: {
      getItem: k => memoire[k] ?? null,
      setItem: (k, v) => {
        memoire[k] = v;
      },
    },
  };
  monde.window = monde.globalThis = monde;
  vm.createContext(monde);
  const code = lire('src/outil.js').trim(),
    fin = '  demarrer();\n})();';
  if (!code.endsWith(fin)) throw new Error('fin du code inattendue');
  vm.runInContext(code.slice(0, -fin.length) + '  globalThis.__T = { ' + lire('tests/expose.txt').trim() + ' };\n})();', monde);
  return Object.assign(monde.__T, { document });
};
