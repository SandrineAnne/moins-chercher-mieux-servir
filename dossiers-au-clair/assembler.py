#!/usr/bin/env python3
"""Réunit les sources en un seul fichier, index.html, et refait le kit à télécharger.

    python3 assembler.py            index.html, et Dossiers-au-clair.zip
    python3 assembler.py --essai    aussi essai.html, qui montre le moteur aux essais (à ne pas partager)

Il faut Python 3.9 ou plus. Rien d'autre à installer.
"""
import base64, hashlib, json, pathlib, re, struct, sys, zipfile, zlib

ICI = pathlib.Path(__file__).parent
SRC = ICI / "src"
VERSION = (ICI / "VERSION").read_text().strip()


def lire(chemin):
    return (SRC / chemin).read_text(encoding="utf8")


def bloc(page, balise, identifiant, contenu):
    """Pose un contenu dans la balise qui porte cet identifiant."""
    motif = re.compile(r'(<%s id="%s"[^>]*>)(</%s>)' % (balise, identifiant, balise))
    page, n = motif.subn(lambda m: m.group(1) + contenu + m.group(2), page)
    assert n == 1, (identifiant, n)
    return page


def emballer(octets):
    """Un fichier gzip sans compression : la compression, elle, change d'un ordinateur à l'autre."""
    blocs = [octets[i:i + 65535] for i in range(0, len(octets), 65535)]
    corps = b"".join(struct.pack("<BHH", n == len(blocs) - 1, len(b), 65535 - len(b)) + b for n, b in enumerate(blocs))
    return b"\x1f\x8b\x08\x00" + b"\x00" * 4 + b"\x00\xff" + corps + struct.pack("<II", zlib.crc32(octets), len(octets))


def exemple(nom):
    """Les exemples inventés sont rangés en clair dans src/exemples, et emballés dans l'outil."""
    texte = json.dumps(json.loads(lire("exemples/" + nom + ".json")), ensure_ascii=False, separators=(",", ":"))
    return base64.b64encode(emballer(texte.encode())).decode()


def assembler(essai=False):
    outil, aide = lire("outil.js").strip(), lire("prise-en-main.js").strip()
    assert 'APP_VERSION = "%s"' % VERSION in outil, "VERSION et src/outil.js ne disent pas la même version"
    if essai:
        fin = "  demarrer();\n})();"
        assert outil.endswith(fin)
        expose = (ICI / "tests/expose.txt").read_text().strip()
        outil = outil[: -len(fin)] + "  window.__T = { %s };\n" % expose + fin
    # dans une page, « </script » arrêterait le code au milieu d'une phrase
    outil, aide = (re.sub(r"</(script)", r"<\\/\1", code, flags=re.I) for code in (outil, aide))
    style = re.sub(r"POLICE:([\w-]+\.woff2)", lambda m: "data:font/woff2;base64," + base64.b64encode((SRC / "polices" / m.group(1)).read_bytes()).decode(), lire("style.css"))
    page = lire("page.html")
    page = bloc(page, "style", "style-aide", lire("prise-en-main.css"))
    page = bloc(page, "style", "style-outil", style)
    page = bloc(page, "script", "plan-commun", lire("plans/commune.csv").strip() + "\n")
    page = bloc(page, "script", "plan-departement", lire("plans/departement.csv").strip() + "\n")
    page = bloc(page, "script", "donnees-exemple", exemple("directions"))
    page = bloc(page, "script", "donnees-exemple-dossier", exemple("dossier"))
    page = bloc(page, "script", "code-aide", aide)
    page = bloc(page, "script", "code-outil", outil)
    # le navigateur n'exécute que ces deux scripts, reconnus à leur empreinte, et refuse toute connexion
    empreintes = " ".join("'sha256-" + base64.b64encode(hashlib.sha256(c.encode()).digest()).decode() + "'" for c in (aide, outil))
    page = page.replace("'EMPREINTES'", empreintes).replace('content="VERSION"', 'content="%s"' % VERSION).replace("{{NUMERO}}", VERSION)
    # l'outil lit, il ne change rien : ces instructions ne doivent jamais y entrer
    interdits = re.findall(r"showDirectoryPicker|createWritable|removeEntry|XMLHttpRequest|\bfetch\(|sendBeacon|WebSocket", outil + aide)
    assert not interdits, interdits
    return page


def kit(page):
    """Le zip à garder sur un ordinateur. Dates fixes : le même contenu donne le même fichier."""
    with zipfile.ZipFile(ICI / "Dossiers-au-clair.zip", "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        def poser(nom, octets):
            info = zipfile.ZipInfo("Dossiers au clair/" + nom, (2027, 1, 1, 0, 0, 0))
            info.compress_type, info.external_attr = zipfile.ZIP_DEFLATED, 0o644 << 16
            z.writestr(info, octets)
        poser("Dossiers au clair.html", page.encode())
        poser("A lire d'abord.txt", (ICI / "kit/A lire d'abord.txt").read_bytes())
        poser("LICENCE.txt", (ICI / "LICENSE").read_bytes())
        poser("LICENCES des elements repris.txt", (ICI / "LICENCES-TIERS.md").read_bytes())
        for f in sorted((ICI / "dsi").iterdir()):
            poser("Pour la DSI/" + f.name, f.read_bytes())


if __name__ == "__main__":
    page = assembler()
    (ICI / "index.html").write_text(page, encoding="utf8", newline="")
    kit(page)
    if "--essai" in sys.argv:
        (ICI / "essai.html").write_text(assembler(True), encoding="utf8", newline="")
    print("version", VERSION, ":", len(page.encode()) // 1000, "Ko")
