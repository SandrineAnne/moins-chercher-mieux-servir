#!/usr/bin/env python3
"""Fabrique « Bazar-compris.html », un seul fichier autonome, à partir de src/.

Rien à installer : python3 assembler.py
"""
import base64, collections, hashlib, json, pathlib, re, struct, zlib

ICI = pathlib.Path(__file__).resolve().parent
SRC = ICI / "src"
SORTIE = ICI / "Bazar-compris.html"
VERSION = (ICI / "VERSION").read_text(encoding="utf-8").strip()
AUTRES_EXEMPLES = {"entreprise": "une entreprise", "association": "une association", "soins": "un établissement de soins"}


def lire(chemin):
    return chemin.read_bytes().decode("utf-8")


def base64_de(octets):
    return base64.b64encode(octets).decode()


def empreinte(texte):
    """L'empreinte autorise ce code, et aucun autre, à s'exécuter dans la page."""
    return "sha256-" + base64_de(hashlib.sha256(texte.encode()).digest())


def code():
    fichiers = sorted((SRC / "code").glob("*.js"))
    texte = "\n".join(lire(f) for f in fichiers)
    # deux fonctions du même nom : la seconde remplacerait la première sans rien dire
    noms = [a or b for a, b in re.findall(r"^(?:async )?function\s?\*?\s?([\w$]+)|^var ([\w$]+)", texte, re.M)]
    double = [n for n, k in collections.Counter(noms).items() if k > 1 and n != "i"]  # « i » : compteur de fflate, voulu
    assert not double, f"deux fois le même nom : {double}"
    assert "</script" not in texte.lower(), "la suite « </script » couperait la page"
    return "(()=>{\n" + texte.replace("{{VERSION}}", VERSION).replace('"{{UNIVERS}}"', univers()) + "})();"


def univers():
    """Le vocabulaire d'un métier : un simple texte, sans ses commentaires."""
    lignes = [l.strip() for f in sorted((SRC / "univers").glob("*.txt")) for l in lire(f).splitlines()]
    return json.dumps("\n".join(l for l in lignes if l and not l.startswith("#")), ensure_ascii=False)


def style():
    texte = lire(SRC / "style.css")
    return re.sub(r"\{\{POLICE ([\w.-]+)\}\}", lambda m: base64_de((SRC / "embarque/polices" / m[1]).read_bytes()), texte)


def emballer(octets):
    """Un fichier gzip sans compression : le résultat est le même sur tous les ordinateurs."""
    blocs = [octets[i:i + 65535] for i in range(0, len(octets), 65535)]
    corps = b"".join(struct.pack("<BHH", n == len(blocs) - 1, len(b), 65535 - len(b)) + b for n, b in enumerate(blocs))
    return b"\x1f\x8b\x08\x00" + b"\x00" * 4 + b"\x00\xff" + corps + struct.pack("<II", zlib.crc32(octets), len(octets))


def exemples():
    lot = {"mairie": json.loads(lire(SRC / "exemples/mairie.json")),
           "autres": [{"nom": nom, "bazar": json.loads(lire(SRC / f"exemples/{f}.json"))} for f, nom in AUTRES_EXEMPLES.items()]}
    return base64_de(emballer(json.dumps(lot, ensure_ascii=False, separators=(",", ":")).encode()))


def embarque(nom):
    chemin = SRC / "embarque" / nom
    return base64_de(chemin.read_bytes()) if nom.endswith(".gz") else lire(chemin)


def fabriquer():
    c, s = code(), style()
    valeurs = {"CODE": c, "STYLE": s, "EMPREINTE_CODE": empreinte(c), "EMPREINTE_STYLE": empreinte(s), "VERSION": VERSION, "EXEMPLES": exemples()}
    page = re.sub(r"\{\{([^{}]+)\}\}", lambda m: valeurs[m[1]] if m[1] in valeurs else embarque(m[1]), lire(SRC / "page.html"))
    SORTIE.write_bytes(page.encode())
    print(f"{SORTIE.name} {VERSION} : {len(page.encode()) / 1e6:.1f} Mo, sha256 {hashlib.sha256(page.encode()).hexdigest()}")


if __name__ == "__main__":
    fabriquer()
