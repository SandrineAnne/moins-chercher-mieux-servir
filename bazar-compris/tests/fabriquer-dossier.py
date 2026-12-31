# Fabrique un petit dossier d'essai entièrement inventé (python-docx, openpyxl)
import os,datetime as dt,random
from docx import Document
from openpyxl import Workbook
random.seed(3); ICI=os.path.dirname(os.path.abspath(__file__)); D=dt.datetime
def doc(nom,paras,date,titre=None,ou='dossier'):
    d=Document()
    if titre: d.add_heading(titre,0)
    for p in paras: d.add_paragraph(p)
    d.core_properties.created=d.core_properties.modified=date; p=os.path.join(ICI,ou,nom); d.save(p); os.utime(p,(date.timestamp(),)*2)
def xl(nom,feuilles,ou='dossier',date=D(2025,11,20)):
    w=Workbook(); w.remove(w.active)
    for n,l in feuilles:
        s=w.create_sheet(n)
        for x in l: s.append(x)
    p=os.path.join(ICI,ou,nom); w.save(p); os.utime(p,(date.timestamp(),)*2)
def csv(nom,l,ou='dossier'): open(os.path.join(ICI,ou,nom),'w',encoding='utf-8').write('\n'.join(l)+'\n')
def luhn(s): return sum((lambda n:n-9*(n>9))(int(c)*(1+i%2)) for i,c in enumerate(reversed(s)))%10==0
def siret():
    while 1:
        a=str(random.randint(10**8,10**9-1))
        if luhn(a):
            for k in range(100):
                if luhn(a+'000%02d'%k): return a+'000%02d'%k
csv('Comptes 2024.csv',['EXER;NDEPT;NOM;INSEE;COMPTE;DEBIT;CREDIT']+['2024;099;COMMUNE %d;%03d;%d;21534;28654037.54'%(i//20,i//20%999,1000+i%20) for i in range(6000)]+['2024;099;TOURNEVEAU;999;1021;12,5;0'])
xl('Aides par an.xlsx',[('Aides',[['Section','Commune','Aide 2022','Aide 2023','Aide 2024']]+[['Investissement','Valbourg',1000,None,3000],[None,'Orvange',None,None,4500]]+[['Investissement','Ville %d'%i,None,i,None] for i in range(8)])])
xl('Suivi des demandes.xlsx',[('Suivi',[['Association','Commune','Montant','Date de décision']]+[['Club %d'%i,'Valbourg',100*i,D(2019,3,1+i)] for i in range(12)])])
regles=['Les agents gardent la main sur chaque décision.','Aucune donnée de personne ne se saisit dans un outil en ligne.','Tout texte produit est relu avant son envoi.','Chaque service désigne un référent, qui forme ses collègues.','Les usages sont recensés une fois par an et présentés au comité.','Un doute se signale au délégué à la protection des données.','Les sources sont citées dans les documents remis aux élus.']
doc('Projet charte outils numeriques definitive.docx',['Charte des outils numériques : cette charte fixe l’usage des outils numériques.']+regles[:5],D(2025,3,24),'Charte des outils numériques')
doc('Charte_outils_numeriques_v2_10122025.docx',regles[:6],D(2025,12,10),'Charte des outils numériques')
doc('Charte_outils_numeriques_v2.1_nov2026.docx',regles,D(2026,11,25),'Charte des outils numériques')
arr=['Le Président arrête : la circulation est réglementée pendant les travaux.','La signalisation est posée par l’entreprise chargée des travaux, sous son entière responsabilité.','Le présent arrêté est affiché sur le chantier pendant toute la durée des travaux.','Toute infraction est constatée et poursuivie selon les lois en vigueur sur le territoire.']
doc('09 - Prolongation prêt Conjoint - modèle lettre.docx',arr+['Le maire signe aussi.'],D(2025,6,3)); doc('10 - Prolongation prêt modèle lettre.docx',arr,D(2025,6,4))
doc('GuidePrets-OK-05-06.docx',['La demande doit être présentée au moins 2 mois avant le début des travaux, avec le formulaire de permission ou d’autorisation de prêt.'],D(2020,6,5),'Le guide des prêts www.exemple.fr')
doc('01-PRET DE MATERIEL - VEHICULES.docx',['Permission de prêt accordée à l’emprunteur.','L’emprunteur informe sans délai le service de tout incident.'],D(2025,6,3))
xl('Annuaire clubs.xlsx',[('A',[['Club','Commune','Tel','Mail']]+[['Judo Club','Valbourg','02 61 91 71 67','judo@exemple.fr']]+[['Club %d'%i,'Orvange','02 61 91 22 %d'%(30+i),'c%d@exemple.fr'%i] for i in range(9)])],date=D(2025,2,3))
xl('Vieille liste.xlsx',[('A',[['Nom','Ville','Téléphone','Courriel']]+[['Judo Club','Valbourg','02 61 91 83 91','judo@exemple.fr']]+[['Club %d'%i,'Orvange','02 61 91 22 %d'%(30+i),'c%d@exemple.fr'%i] for i in range(9)])],date=D(2022,9,5))
doc('Contrat nettoyage.docx',['Contrat de prestation','Le contrat est conclu pour une durée de un an à compter du 1er avril 2021, puis se renouvelle par tacite reconduction.','Chaque partie peut y mettre fin avec un préavis de trois mois.'],D(2021,2,1),'Contrat nettoyage')
doc('Subv clubs 2025.docx',['Enveloppe votée pour les clubs : 40 000 euros.'],D(2025,4,1))
# --- le bon fichier et la donnée (version 0.3.0) : deux extractions d'un même tableau, des versions, des éditions, tout est inventé
import csv as _csv,io
random.seed(11); os.makedirs(os.path.join(ICI,'dossier','Extractions'),exist_ok=True); os.makedirs(os.path.join(ICI,'dossier','Rangement'),exist_ok=True)
villes=['Valbourg','Orvange','Mirepuits','Brisevent','Saint-Exemple']; T=['num_aide','libelle_projet','aide_statut','commune','nom_canton','programme','montant_projet','montant_aide','montant_mandate','date_maj','courriel']
base=[]
for i in range(60):
    a=round(random.randint(2000,90000)+random.choice([0,.5,.25]),2); base.append(['A-%04d'%i,random.choice(['Réfection de la toiture','Pose de clôtures au stade','Extension de l’école','Achat de tables']),['Validé','Clôturé','Projet','Validé'][i%4],villes[i%5],villes[(i*2+1)%5],'APPEL A PROJETS VOLET %d COMMUNES'%(2+i%3),a*2,a,0 if i%4==3 else round(a/2,2) if i%4==0 else a,None,'contact%d@exemple.fr'%i])
v1=[r[:] for r in base[:52]]
for r in v1: r[9]=D(2026,2,13); r[7]=('%.2f'%r[7]) if r[7]%1 else int(r[7]); r[8]=('%.2f'%r[8]) if r[8]%1 else int(r[8])
xl('Extractions/AidEqu mars.xlsx',[('Export',[['Extraction de l’outil interne'],T]+v1)],date=D(2026,3,2))
v2=[r[:] for r in base]
for i,r in enumerate(v2):
    r[9]='2026-10-12T09:00:00'
    if i in(3,7): r[8]=r[7]
    if i==11: r[1]='Toiture, charpente\net "bardage"'
    if i==15: r[8]='voir courrier'
f=io.StringIO(); w=_csv.writer(f,lineterminator='\n'); w.writerow(T); [w.writerow(['' if c is None else c for c in r]) for r in v2]; w.writerow(['Total général','','','','','',sum(r[6] for r in v2),sum(r[7] for r in v2),'','',''])
p=os.path.join(ICI,'dossier','Rangement','AidEqu - Suivi (Editeur) vue 88442211.csv'); open(p,'w',encoding='utf-8-sig').write(f.getvalue()); os.utime(p,(D(2026,10,12).timestamp(),)*2)
bil=['Le service a accueilli les élèves toute l’année.','Les menus sont préparés avec des produits de saison.','Un effort a porté sur le tri des déchets et la baisse du bruit dans la salle.']
doc('Bilan cantine 2024.docx',bil+['La fréquentation progresse un peu.'],D(2025,1,15)); doc('Bilan cantine 2025.docx',bil+['La fréquentation reste stable.'],D(2026,1,15))
pl=['Le plan d’accueil décrit les étapes de l’arrivée d’un nouvel agent dans le service.','Le premier jour, le référent présente les locaux, les outils et les collègues.','Une réunion de bilan a lieu au bout d’un mois avec le référent et le responsable.','Le livret est remis en main propre.']
doc('Plan accueil 2025-post VAL.docx',pl+['Le parrainage est généralisé.'],D(2025,10,24,14,10)); doc('Plan accueil-2024.docx',pl,D(2025,10,24,14,18),ou='dossier/Rangement')
for k in 'ABC': doc('Budget com %s synthese %s0926.docx'%(k,{'A':'09','B':'10','C':'11'}[k]),['Synthèse du budget de la commission %s.'%k,'Dépenses et recettes de la commission, par politique, avec les évolutions et les arbitrages rendus en réunion.','Les crédits de paiement suivent le rythme des chantiers.'],D(2026,9,{'A':9,'B':10,'C':11}[k]))
xl('Personnel saison.xlsx',[('P',[['Prénom','Nom','Date de naissance','Statut','Montant accordé','Montant versé']]+[['Prénom%d'%i,'Nom%d'%i,D(1990,1,1+i),'Validé',1000,0] for i in range(12)])],date=D(2026,11,2))
xl('Suivi salles 2024.xlsx',[('S',[['Code salle','Salle','Ville','Capacité','Tarif']]+[['S%03d'%i,'Salle %d'%i,villes[i%5],50+i,10*i] for i in range(20)])],date=D(2024,12,1)); xl('Suivi salles 2025.xlsx',[('S',[['Code salle','Salle','Ville','Capacité','Tarif']]+[['S%03d'%i,'Salle %d'%i,villes[i%5],50+i,11*i] for i in range(20)])],date=D(2025,12,1))
