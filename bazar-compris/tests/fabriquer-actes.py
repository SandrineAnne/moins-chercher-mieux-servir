# Fabrique des délibérations entièrement inventées, en PDF, sans bibliothèque. Usage : python3 fabriquer-actes.py <dossier>
import os,sys,zlib
R=os.path.join(sys.argv[1],'Actes'); os.makedirs(R,exist_ok=True)
def ch(t): return b'<'+(b'\xfe\xff'+t.encode('utf-16-be')).hex().encode()+b'>'
def pdf(nom,lignes,titre='',sujet='',mots='',auteur=''):
    y=800; c=[]
    for l in lignes:
        taille,t=(14,l[1:]) if l.startswith('#') else (10,l)
        for i in range(0,max(1,len(t)),1):
            pass
        bouts=[]; reste=t
        while len(reste)>95: k=reste.rfind(' ',0,95); bouts.append(reste[:k]); reste=reste[k+1:]
        bouts.append(reste)
        for b in bouts:
            e=b.encode('cp1252','replace').replace(b'\\',b'\\\\').replace(b'(',b'\\(').replace(b')',b'\\)'); c.append(b'BT /F1 %d Tf 50 %d Td ('%(taille,y)+e+b') Tj ET'); y-=taille+3
        y-=16
    flux=zlib.compress(b'\n'.join(c)); o=[b'<</Type/Catalog/Pages 2 0 R>>',b'<</Type/Pages/Kids[3 0 R]/Count 1>>',b'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>',b'<</Length %d/Filter/FlateDecode>>\nstream\n'%len(flux)+flux+b'\nendstream',b'<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>',b'<</Title '+ch(titre)+b'/Subject '+ch(sujet)+b'/Keywords '+ch(mots)+b'/Author '+ch(auteur)+b'>>']
    s=b'%PDF-1.4\n'; pos=[]
    for i,x in enumerate(o): pos.append(len(s)); s+=b'%d 0 obj\n'%(i+1)+x+b'\nendobj\n'
    d=len(s); s+=b'xref\n0 %d\n0000000000 65535 f \n'%(len(o)+1)+b''.join(b'%010d 00000 n \n'%p for p in pos)+b'trailer\n<</Size %d/Root 1 0 R/Info 6 0 R>>\nstartxref\n%d\n%%%%EOF\n'%(len(o)+1,d)
    open(os.path.join(R,nom),'wb').write(s)
ELUS=['Etaient Présents : M. TOURNEVEAU, Président du Conseil Départemental, Mme OSIERE, M. BRANDELET, Vice-Présidents, Mme CLAIREFOND, Membres.','Absents excusés : M. VERDELOUP .']
def acte(nom,no,seance,objet,articles,type_='DELIBERATION',politique='Sports et loisirs',iso='',etiquettes=True):
    j,m,a=iso.split('/'); s='Commission Permanente' if 'ommission' in seance[0] else 'Session'
    pdf(nom,['#Conseil Départemental du Val-d’Orvange','Ref : 41%s'%no.replace(' ','')[1:]]+seance+['Délibération N° '+no,'Objet : '+objet]+ELUS+['Vu le rapport de M. le Président du Conseil Départemental,','Compte tenu des pouvoirs remis par M. VERDELOUP à Mme OSIERE,','DELIBERE ========']+articles+['Pour extrait conforme,','DATE DE PUBLICATION : 28/12/%s'%a[2:]],
        *([objet,politique+' # Commission des essais','%s%s%s9995 # %s # %s du %s # %s'%(a,m,j,type_,s,iso,no),'PESSAI_DGA - PESSAI_SPO # Monsieur RAPPORTIN Octave'] if etiquettes else ['Conseil général','','','']))
CP=lambda d:['Commission Permanente du '+d]
acte('X1A01.pdf','E 05',CP('14 mars 2025'),"Aides aux équipements : demande de prolongation d'une aide attribuée à la Commune de Valbourg",['Article 1 : Le rapport est adopté avec 30 voix pour.','Article 2 : Il est décidé d’accorder une prolongation de délai de six mois à l’aide de 40 000 € attribuée à la Commune de Valbourg (dossier 23-AQ-0041).'],politique='Aides aux communes',iso='14/03/2025')
acte('X1A02.pdf','E 02',CP('6 juin 2025'),"Règlement des aides aux piscines",['Article 1 : Le rapport est adopté.','Article 2 : Il est décidé d’adopter le règlement des aides aux piscines, applicable aux bassins couverts.'],iso='06/06/2025')
acte('X1A03.pdf','E 04',['Session du jeudi 9 octobre au vendredi 10 octobre 2025','Séance du 9 octobre 2025'],"Règlement des aides aux piscines",['Article 1 : Le rapport et son annexe sont adoptés.','Article 2 : Il est décidé d’abroger la délibération n°E02 de la Commission permanente du 6 juin 2025 et d’adopter le règlement joint en annexe.'],iso='09/10/2025')
acte('X1A05.pdf','E 04',CP('9 octobre 2025'),"Désignation de représentants au sein du comité de la rivière",['Article 1 : Il est décidé de désigner deux représentants au comité de la rivière.'],politique='Désignations',iso='09/10/2025')
pdf('X1A04.pdf',['Règlement des aides aux piscines','Le chauffage solaire des bassins couverts est aidé à hauteur de vingt pour cent, dans la limite du plafond.','La demande précède le début des travaux de la piscine.'],"Règlement des aides aux piscines",'Sports et loisirs # Commission des essais','202510099995 # TABLEAU FINANCIER # Session du 09/10/2025 # E 04','PESSAI_DGA - PESSAI_SPO # Monsieur RAPPORTIN Octave')
for nom,no,d,iso,an in (('X1A06.pdf','A 01','5 avril 2024','05/04/2024','2024'),('X1A07.pdf','A 02','4 avril 2025','04/04/2025','2025')): acte(nom,no,CP(d),"Subventions %s aux associations sportives du territoire"%an,['Article 1 : Il est décidé d’attribuer les subventions aux associations sportives pour l’année %s.'%an],iso=iso)
acte('X1A08.pdf','A 07',CP('4 avril 2025'),"Attribution d'une bourse",['Article 1 : Il est décidé d’attribuer une bourse de 300 € à Mme PIVERTON.'],politique='Jeunesse',iso='04/04/2025')
acte('X1A09.pdf','B 03',CP('14 mars 2025'),"Aides aux équipements : attribution d'une aide à la Commune d'Orvange",['Article 1 : Il est décidé d’attribuer une aide de 15 000 € à la Commune d’Orvange (dossier 24-AQ-0041).'],politique='Aides aux communes',iso='14/03/2025')
pdf('Conseil municipal salle.pdf',['#COMMUNE DE VALBOURG','EXTRAIT DU REGISTRE DES DELIBERATIONS DU CONSEIL MUNICIPAL','Séance du 12 mai 2025','DELIBERATION N° 2025-05-03','Objet : Tarifs de location de la salle des fêtes','Le conseil municipal, après en avoir délibéré, fixe le tarif de location de la salle des fêtes à 180 euros par jour.'])
pdf('Recueil du mois.pdf',['#COMMUNE DE VALBOURG','Séance du 2 juin 2025','DELIBERATION N° 2025-06-01','Objet : Tarif du marché','Le tarif du marché est fixé à deux euros le mètre.']+sum([['DELIBERATION N° 2025-06-%02d'%k,'Objet : '+o,'Le conseil municipal approuve cette proposition après en avoir délibéré.','Le maire est chargé de l’exécution de cette décision.','Une copie est adressée au contrôle de légalité.','Le registre est tenu à la disposition du public.'] for k,o in ((2,'Cimetière'),(3,'Éclairage public'),(4,'Voirie'))],[]))
pdf('scan 0012.pdf',['Le plan de circulation du quartier de la gare change au printemps.','Les bus passent par la rue du moulin pendant les travaux.'],'Modèle de lettre type pour les partenaires')
pdf('scan 0013.pdf',['Le plan de circulation du quartier des écoles change en septembre.','Les piétons passent par la place du lavoir.'],'Plan de circulation du quartier des écoles')
pdf('Note natation.pdf',['Note sur la natation scolaire','Le règlement prévoit que chaque élève apprend à nager. Le chauffage solaire dépend de la météo.','Un maître nageur encadre la séance de natation. Le plafond de la salle est à refaire.'])
open(os.path.join(R,'Suivi aides equipements.csv'),'w',encoding='utf-8').write('aide_code;aide_libelle;beneficiaire;aide_statut;montant_vote;montant_verse\n'+'\n'.join(['23-AQ-0041;Toiture du gymnase;COMMUNE VALBOURG;Validé;40000;0','24-AQ-0041;Vestiaires;COMMUNE ORVANGE;Clôturé;15000;15000']+['24-AQ-%04d;Travaux %d;COMMUNE VILLE%d;%s;%d;%d'%(100+k,k,k%7,'Validé' if k%2 else 'Clôturé',1000*k,0 if k%2 else 1000*k) for k in range(1,21)])+'\n')
pdf('Règlement aides piscines note de travail.pdf',['Règlement des aides aux piscines : note de travail','Cette note prépare la réunion sur le règlement des aides aux piscines. Le tableau DECI des bornes est joint.'])
acte('X1A10.pdf','B 04',CP('4 avril 2025'),"Bornes de recharge",['Article 1 : Il est décidé de décider des bornes. La décision est décidée.'],politique='Aides aux communes',iso='04/04/2025')
