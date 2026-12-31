# Licences des éléments repris

Les textes complets sont dans [`licences/`](licences).

| Élément | À quoi il sert | Où | Licence |
|---|---|---|---|
| [pdf.js](https://github.com/mozilla/pdf.js) 6.5.438, Mozilla et contributeurs | Lire les PDF | `src/embarque/pdf.js` | Apache 2.0 |
| [PDFium JBIG2](https://pdfium.googlesource.com/pdfium/), The PDFium Authors, assemblé par pdf.js | Certaines images de PDF scannés | `src/embarque/jbig2.wasm.gz` | BSD à 3 clauses et Apache 2.0 |
| [OpenJPEG](https://github.com/uclouvain/openjpeg), assemblé par pdf.js | Images JPEG 2000 dans les PDF | `src/embarque/openjpeg.wasm.gz` | BSD à 2 clauses |
| [tesseract.js-core](https://github.com/naptha/tesseract.js-core) 6.1.1, avec [Tesseract](https://github.com/tesseract-ocr/tesseract) | Lire les scans | `src/embarque/tesseract-core.*` | Apache 2.0 |
| Bibliothèques d'images contenues dans Tesseract : Leptonica, libpng, libjpeg, libtiff, zlib | Ouvrir les images | dans le précédent | BSD à 2 clauses, licences libpng, IJG, libtiff et zlib |
| [Lettres du français](https://github.com/tesseract-ocr/tessdata_best) (paquet `@tesseract.js-data/fra`) | Reconnaître les lettres | `src/embarque/fra.traineddata.gz` | Apache 2.0 |
| [fflate](https://github.com/101arrowz/fflate), Arjun Barrett | Ouvrir les fichiers compressés | `src/code/04-decompression.js` | MIT |
| [Bowlby One](https://fonts.google.com/specimen/Bowlby+One), Vernon Adams | Les grands titres | `src/embarque/polices/` | SIL OFL 1.1 |
| [Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next) | Le texte | `src/embarque/polices/` | SIL OFL 1.1 |
| [Hanken Grotesk](https://github.com/marcologous/hanken-grotesk), chiffres seulement | Les chiffres | `src/embarque/polices/` | SIL OFL 1.1 |

This software is based in part on the work of the Independent JPEG Group.

## Sources du vocabulaire des collectivités

`src/univers/collectivites-rangements.txt` est tiré des rangements de [Dossiers au clair](../dossiers-au-clair), dont les sources sont [listées à part](../dossiers-au-clair/LICENCES-TIERS.md).

`src/univers/collectivites.txt` est une rédaction originale. Elle s'appuie sur des sources publiques, dont aucun texte n'est repris : [base nationale sur les intercommunalités](https://www.data.gouv.fr/datasets/base-nationale-sur-les-intercommunalites) (DGCL), [questions du Sénat](https://www.data.gouv.fr/datasets/questions-du-senat), délibérations publiées par le [GIP RECIA](https://www.data.gouv.fr/datasets/deliberations-des-organismes-adherents-du-gip-recia) et [Mégalis Bretagne](https://www.data.gouv.fr/datasets/deliberations-des-organismes-adherents-de-megalis-bretagne), codes et décisions publiés par [Légifrance](https://www.legifrance.gouv.fr).
