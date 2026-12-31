#!/usr/bin/env python3
"""Refait tout le kit : le vocabulaire commun, les deux outils, la page d'entrée et le zip à télécharger.

Rien à installer : python3 assembler.py
"""
import base64, hashlib, pathlib, re, subprocess, sys, zipfile

ICI = pathlib.Path(__file__).resolve().parent
ZIP = "Kit-moins-chercher-mieux-servir.zip"


def page(modele="page.html", **valeurs):
    def poser(m):
        return valeurs[m[1]] if m[1] in valeurs else base64.b64encode((ICI / "accueil" / m[1]).read_bytes()).decode()
    return re.sub(r"\{\{([\w.-]+)\}\}", poser, (ICI / "accueil" / modele).read_text(encoding="utf-8"))


def lancer(chemin):
    subprocess.run([sys.executable, str(ICI / chemin)], check=True)


lancer("outils/partager-le-vocabulaire.py")
lancer("bazar-compris/assembler.py")
lancer("dossiers-au-clair/assembler.py")

en_ligne = page(PARTAGE='<meta property="og:title" content="Moins chercher, mieux servir"><meta property="og:type" content="website"><meta property="og:image" content="https://sandrineanne.github.io/moins-chercher-mieux-servir/images/partage.jpg">', DECOUVRIR='\n<p>Découvrir en images : <a href="decouvrir.html#films">deux films</a>, <a href="decouvrir.html#debutants">débutants</a>, <a href="decouvrir.html#inities">initiés</a>, <a href="decouvrir.html#experts">experts</a></p>',
                BAZAR="bazar-compris/Bazar-compris.html", DOSSIERS="dossiers-au-clair/index.html",
                GARDER=f'<a href="{ZIP}"><b>Garder les deux outils sur un ordinateur</b></a> : un zip à décompresser, puis un double-clic. Rien à installer.')
(ICI / "index.html").write_bytes(en_ligne.encode())
(ICI / "decouvrir.html").write_bytes(page("decouvrir.html").encode())
sur_place = page(PARTAGE="", DECOUVRIR="", BAZAR="Bazar%20compris.html", DOSSIERS="Dossiers%20au%20clair.html",
                 GARDER="Ce dossier contient tout. Il peut être copié, prêté, et utilisé sans Internet.")

with zipfile.ZipFile(ICI / ZIP, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    def poser(nom, octets):
        # une date fixe : le même contenu donne le même contenu de zip
        info = zipfile.ZipInfo("Moins chercher, mieux servir/" + nom, (2027, 1, 1, 0, 0, 0))
        info.compress_type, info.external_attr = zipfile.ZIP_DEFLATED, 0o644 << 16
        z.writestr(info, octets)
    poser("Commencer ici.html", sur_place.encode())
    poser("Bazar compris.html", (ICI / "bazar-compris/Bazar-compris.html").read_bytes())
    poser("Dossiers au clair.html", (ICI / "dossiers-au-clair/index.html").read_bytes())
    poser("Avant un vrai dossier.txt", (ICI / "accueil/avant-un-vrai-dossier.txt").read_text(encoding="utf-8").replace("\n", "\r\n").encode("utf-8-sig"))
    poser("Licences/LICENCE EUPL.txt", (ICI / "LICENSE").read_bytes())
    for outil in ("bazar-compris", "dossiers-au-clair"):
        poser(f"Licences/Elements repris - {outil}.txt", (ICI / outil / "LICENCES-TIERS.md").read_bytes())
    for f in sorted((ICI / "bazar-compris/licences").iterdir()):
        poser("Licences/" + f.name, f.read_bytes())
    poser("Licences/police-bricolage-grotesque.txt", (ICI / "accueil/LICENCE-OFL.txt").read_bytes())
    poser("Decouvrir en images.pdf", (ICI / "docs/Decouvrir-en-images.pdf").read_bytes())
    poser("Pour la DSI/Securite.txt", (ICI / "SECURITE.md").read_text(encoding="utf-8").replace("\n", "\r\n").encode("utf-8-sig"))
    for f in sorted((ICI / "dossiers-au-clair/dsi").iterdir()):
        poser("Pour la DSI/" + f.name, f.read_bytes())
# les empreintes : pour vérifier qu'un fichier reçu est bien celui d'ici
faits = ("bazar-compris/Bazar-compris.html", "dossiers-au-clair/index.html", "dossiers-au-clair/Dossiers-au-clair.zip", ZIP)
(ICI / "EMPREINTES-SHA256.txt").write_text("".join(f"{hashlib.sha256((ICI / f).read_bytes()).hexdigest()}  {f}\n" for f in faits), encoding="utf-8")
print(ZIP, f"{(ICI / ZIP).stat().st_size / 1e6:.1f} Mo")
