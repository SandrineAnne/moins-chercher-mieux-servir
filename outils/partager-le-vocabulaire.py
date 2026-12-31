#!/usr/bin/env python3
"""Donne à Bazar compris les mots des deux rangements de Dossiers au clair.

Les deux outils parlent ainsi la même langue : un mot ajouté dans un rangement sert aussi à la recherche.
    python3 outils/partager-le-vocabulaire.py
"""
import csv, pathlib, re

KIT = pathlib.Path(__file__).resolve().parent.parent
PLANS = KIT / "dossiers-au-clair/src/plans"
UNIVERS = KIT / "bazar-compris/src/univers"
A, P, F, C, U, B, V, T, E, D = ("Assemblée et élus", "Personnel", "Finances et fiscalité", "Commande publique", "Urbanisme", "Foncier et bâtiments",
                                "Voirie et routes", "Transports et mobilités", "Eau et assainissement", "Déchets")
N, K, S, J, I, O, G, H, L, Q = ("Environnement et biodiversité", "Énergie et éclairage", "Écoles, collèges et périscolaire", "Petite enfance et jeunesse",
                                "Protection de l’enfance", "Action sociale et insertion", "Âge et handicap", "Santé", "Logement et habitat", "Économie et emploi")
Y, R, X, M, Z, W, Y2, Q2, B2 = ("Tourisme", "Agriculture et alimentation", "Culture et patrimoine", "Sport et loisirs", "Associations et vie locale",
                                "Sécurité et secours", "État civil, élections et cimetière", "Numérique et données", "Coopération entre collectivités")
# La place d'un fichier dans un rangement, et la mission qui lui correspond. Sans mission claire, la place n'est pas reprise.
COMMUN = {"011": A, "012": A, "031": F, "032": F, "033": F, "034": F, "041": C, "042": C, "051": P, "052": P, "053": P, "054": P, "055": P, "056": P,
          "063": Q2, "071": B, "072": B, "073": B, "075": B, "081": Q2, "082": Q2, "083": Q2, "084": Q2}
COMMUNE = {"201": Y2, "202": Y2, "203": Y2, "204": Y2, "211": S, "212": S, "213": J, "214": J, "221": O, "222": G, "223": L, "224": H, "231": U, "232": U,
           "233": U, "241": V, "242": V, "243": N, "244": K, "245": T, "251": E, "252": D, "253": N, "254": K, "261": X, "262": X, "263": M, "264": Z, "265": Z,
           "266": X, "271": W, "272": W, "281": Q, "282": Q, "283": Y, "291": B2, "292": B2}
DEPARTEMENT = {"101": I, "102": I, "103": J, "104": I, "111": G, "112": G, "113": G, "114": G, "121": O, "122": O, "123": O, "124": L, "131": S, "132": S,
               "133": S, "134": J, "141": X, "142": X, "143": M, "144": X, "145": Z, "151": V, "152": V, "153": V, "154": T, "161": E, "162": N, "163": R,
               "164": K, "171": B2, "172": B2, "173": B2, "174": Q, "175": W}


def mots(case):
    return [m.strip() for m in re.split(r"[,;]", case or "") if len(m.strip()) > 2 and "|" not in m]


sorte = {}
for fichier, places in (("commune.csv", {**COMMUN, **COMMUNE}), ("departement.csv", {**COMMUN, **DEPARTEMENT})):
    for l in csv.DictReader((PLANS / fichier).open(encoding="utf-8-sig"), delimiter=";"):
        mission = places.get(l["Code"].strip())
        if not mission:
            continue
        ici = sorte.setdefault(mission, {})
        for m in mots(l["Mots qui y conduisent"]) + mots(l["Mots de tous les jours"]):
            ici[m] = m
        for m in mots(l["Mots moins sûrs"]):
            ici.setdefault(m, "~" + m)
# un mot qui conduit à trois missions ou plus ne dit rien
partout = {m for m in {m for l in sorte.values() for m in l} if sum(m in l for l in sorte.values()) > 2}
lignes = ["# Fabriqué par outils/partager-le-vocabulaire.py, d'après les rangements de Dossiers au clair. Ne pas corriger ici :",
          "# corriger dossiers-au-clair/src/plans/, puis relancer. Mission | mots (un tilde : le mot compte à moitié).", "", "[suite]"]
lignes += [f"{mission} | " + ", ".join(v for k, v in l.items() if k not in partout) for mission, l in sorte.items()]
(UNIVERS / "collectivites-rangements.txt").write_text("\n".join(lignes) + "\n", encoding="utf-8")
print(sum(len(l) for l in sorte.values()), "mots pour", len(sorte), "missions ; écartés car trop courants :", ", ".join(sorted(partout)) or "aucun")
