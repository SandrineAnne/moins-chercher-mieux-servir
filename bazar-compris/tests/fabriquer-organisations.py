# Trois organisations entièrement inventées : une entreprise, une association, un établissement de soins.
# Elles servent d'exemples dans l'outil et vérifient qu'il ne sert pas qu'aux collectivités.
# Aucun nom de personne, aucune adresse, aucun numéro de téléphone.
# Usage : python3 fabriquer-organisations.py <dossier>
import os,sys,time,calendar
from docx import Document
from openpyxl import Workbook
R=sys.argv[1]
def poser(c,jour):
    a,m,j=map(int,jour.split('-')); t=calendar.timegm((a,m,j,10,0,0)); os.utime(os.path.join(R,c),(t,t))
def place(c): os.makedirs(os.path.dirname(os.path.join(R,c)),exist_ok=True); return os.path.join(R,c)
def w(c,jour,titre,*p):
    import datetime
    d=Document(); a,m,j=map(int,jour.split('-')); k=datetime.datetime(a,m,j,10); d.core_properties.created=k; d.core_properties.modified=k; d.core_properties.author=''; d.core_properties.title=''; d.core_properties.comments=''
    d.add_heading(titre,1); [d.add_paragraph(x) for x in p]; d.save(place(c)); poser(c,jour)
def x(c,jour,l,feuille='Suivi'):
    import datetime
    b=Workbook(); a,m,j=map(int,jour.split('-')); b.properties.created=b.properties.modified=datetime.datetime(a,m,j,10); f=b.active; f.title=feuille; [f.append(r) for r in l]; b.save(place(c)); poser(c,jour)
def t(c,jour,s): open(place(c),'w',encoding='utf8').write(s); poser(c,jour)
# ------------------------------------------------------------------ une entreprise de menuiserie
E='Menuiserie Copeau/'
w(E+'Commercial/D-2026-014.docx','2026-03-02','Devis n° D-2026-014','Établi le 2 mars 2026. Client : Hôtel du Tilleul.','Fourniture et pose d’un escalier en chêne, garde-corps compris.','Montant : 8 400 euros hors taxes. Ce devis est valable trois mois.')
w(E+'Nouveau dossier (2)/bon pour accord tilleul.docx','2026-03-20','Bon de commande','Le 20 mars 2026','L’Hôtel du Tilleul accepte le devis n° D-2026-014 pour l’escalier en chêne. Les travaux se feront pendant la fermeture annuelle.')
w(E+'Divers/lettre hotel.docx','2026-06-15','Objet : une marche de l’escalier grince','Le 15 juin 2026','L’escalier posé d’après le devis n° D-2026-014 est superbe. La troisième marche grince, et réveille les clients de la chambre 4. Merci de passer.')
w(E+'Atelier/SAV/Fiche intervention 2026-31.docx','2026-06-22','Fiche d’intervention n° 2026-31','Le 22 juin 2026','Hôtel du Tilleul, en réponse à la lettre du 15 juin 2026. Marche recollée, vis reprises. Plus aucun grincement. Sous garantie, rien à facturer.')
w(E+'Commercial/Conditions generales de vente 2024.docx','2024-01-08','Conditions générales de vente','Version applicable au 1er janvier 2024.','Les factures se règlent sous quarante-cinq jours. La pose est garantie deux ans.')
w(E+'Commercial/Conditions generales de vente 2026.docx','2026-01-05','Conditions générales de vente','Version applicable au 1er janvier 2026.','Les factures se règlent sous trente jours. La pose est garantie deux ans.')
w(E+'Atelier/Consigne raboteuse.docx','2025-09-10','Consigne de sécurité : la raboteuse','Porter les lunettes et le casque.','Arrêter la machine avant de retirer les copeaux.')
w(E+'Atelier/Entretien aspiration v1.docx','2024-04-03','Entretien de l’aspiration','Changer les filtres tous les ans.','Vider le bac à sciure chaque semaine.')
w(E+'Atelier/Entretien aspiration v2.docx','2026-02-11','Entretien de l’aspiration','Changer les filtres tous les six mois : l’atelier travaille davantage.','Vider le bac à sciure chaque vendredi.')
w(E+'RH/Accueil nouvel arrivant.docx','2025-11-04','Accueil d’un nouveau salarié','Le premier jour : visite de l’atelier, remise des chaussures de sécurité, présentation de l’équipe.')
w(E+'RH/horaires ete.docx','2026-06-01','Les horaires d’été','Du 1er juillet au 31 août, l’atelier ouvre à six heures et ferme à treize heures, à cause de la chaleur.')
w(E+'Divers/Document1.docx','2026-04-14','Contrat d’entretien de la camionnette','Le garage révise la camionnette tous les vingt mille kilomètres. Le contrat se termine le 28 février 2027, avec un préavis de deux mois.')
t(E+'Divers/essence de bois.txt','2025-03-12','Le chêne pour les marches, le hêtre pour les plans de travail, le frêne pour les manches. Le sapin seulement pour ce qui ne se voit pas.')
x(E+'Compta/Suivi factures.xlsx','2026-11-30',[['numero_facture','client','objet','montant_facture','montant_encaisse','statut']]+[['F-2026-%03d'%k,'Client %s'%'ABCDE'[k%5],['Pose de porte','Escalier','Bibliothèque','Plan de travail'][k%4],1000*k,0 if k%3==0 else 1000*k,'En cours' if k%3==0 else 'Soldée'] for k in range(1,25)])
x(E+'Compta/Suivi factures copie du 30 juin.xlsx','2026-06-30',[['numero_facture','client','objet','montant_facture','montant_encaisse','statut']]+[['F-2026-%03d'%k,'Client %s'%'ABCDE'[k%5],['Pose de porte','Escalier','Bibliothèque','Plan de travail'][k%4],1000*k,0 if k%2==0 else 1000*k,'En cours' if k%2==0 else 'Soldée'] for k in range(1,15)])
# ------------------------------------------------------------------ une association
A='Les Amis du Sentier/'
w(A+'Assemblees/resolution carte.docx','2025-03-14','Les Amis du Sentier','Assemblée générale du 14 mars 2025','Résolution n° 2025-03','Objet : Montant de la cotisation annuelle','L’assemblée fixe la cotisation à vingt euros par adhérent.')
w(A+'Assemblees/sans titre 3.docx','2026-03-20','Les Amis du Sentier','Assemblée générale du 20 mars 2026','Résolution n° 2026-02','Objet : Montant de la cotisation annuelle','L’assemblée fixe la cotisation à vingt-cinq euros par adhérent.')
w(A+'Assemblees/AG 2026 convocation.docx','2026-02-20','Convocation à l’assemblée générale','Le 20 mars 2026 à dix-huit heures, au foyer. Ordre du jour : les comptes, la cotisation, les sorties de l’été. Un verre est offert à la fin.')
w(A+'Sorties/Fiche sortie crete.docx','2026-05-02','Sortie sur la crête','Départ à huit heures du parking du lavoir. Prévoir de l’eau et un coupe-vent. En cas d’orage, la sortie est annulée.')
w(A+'Sorties/Materiel a emporter.docx','2025-04-18','Matériel à emporter','Trousse de secours, sifflet, carte et boussole.')
w(A+'Sorties/Compte rendu balisage.docx','2025-10-12','Compte rendu de la journée de balisage','Douze kilomètres repeints. Le pont de bois est abîmé : une planche manque. À signaler à la commune.')
w(A+'Partenaires/courrier pont.docx','2025-10-15','Objet : le pont de bois du sentier','Le 15 octobre 2025','Une planche manque sur le pont de bois. Le passage est dangereux. Une réparation est demandée avant le printemps.')
w(A+'Partenaires/reponse mairie.docx','2025-11-03','Objet : réparation du pont de bois','Le 3 novembre 2025','En réponse à votre courrier du 15 octobre 2025, la planche sera remplacée avant le 1er mars 2026. Merci pour votre vigilance.')
w(A+'Partenaires/Convention refuge.docx','2026-04-01','Convention avec le refuge du Lac Clair','Le refuge accueille les groupes à tarif réduit, du mois de mai au mois de septembre. La convention se termine le 31 mars 2027.')
t(A+'Partenaires/note assurance.txt','2026-01-10','Assurance : le contrat couvre les sorties encadrées. Il faut déclarer un accident sous cinq jours.')
w(A+'Vrac/recette soupe du refuge.docx','2024-10-05','La soupe du refuge','Pour vingt marcheurs : cinq kilos de légumes, deux heures de feu doux, et quelqu’un pour raconter des histoires.')
w(A+'Vrac/Copie de recette soupe du refuge.docx','2024-10-06','La soupe du refuge','Pour vingt marcheurs : cinq kilos de légumes, deux heures de feu doux, et quelqu’un pour raconter des histoires.')
x(A+'Tresorerie/Subventions demandees.xlsx','2026-10-08',[['numero_dossier','structure','objet','montant_accorde','montant_verse','statut'],['S-2026-01','Commune','Balisage',800,800,'Terminé'],['S-2026-02','Département','Topoguide',2500,1000,'En cours'],['S-2026-03','Fondation','Joëlette',4000,0,'En cours'],['S-2026-04','Magasin de sport','Cordes',300,300,'Terminé']])
# ------------------------------------------------------------------ un établissement de soins
S='Clinique des Trois Ponts/'
w(S+'Qualite/Protocole hygiene des mains v1 2023.docx','2023-02-05','Protocole : hygiène des mains','Version du 5 février 2023.','Se frictionner les mains avant et après chaque soin.')
w(S+'Qualite/Protocole hygiene des mains v2 2025.docx','2025-10-09','Protocole : hygiène des mains','Version du 9 octobre 2025. Remplace la version de 2023.','Se frictionner les mains avant et après chaque soin, et en entrant dans la chambre.')
w(S+'Technique/Procedure panne ascenseur.docx','2025-05-06','Que faire si l’ascenseur tombe en panne','Appeler l’astreinte technique, puis condamner l’accès à chaque étage.','Prévenir l’accueil et le bloc.')
w(S+'Technique/rapport 2026-08.docx','2026-08-19','Rapport de visite n° 2026-08','Le 19 août 2026','Ascenseur B : câble usé. Remplacement à prévoir sous trois mois.')
w(S+'Nouveau dossier/devis cable.docx','2026-09-04','Devis n° A-2026-77','Le 4 septembre 2026','Suite au rapport n° 2026-08 : remplacement du câble de l’ascenseur B, une journée d’arrêt. Montant : 6 200 euros.')
w(S+'Nouveau dossier/note arret.docx','2026-09-18','Note d’information : arrêt de l’ascenseur B','Le 18 septembre 2026','D’après le devis n° A-2026-77, l’ascenseur B sera arrêté une journée. Les brancards passeront par l’ascenseur A.')
w(S+'Achats/Marche linge.docx','2025-07-01','Contrat de blanchisserie','Le linge est ramassé chaque matin. Le contrat se termine le 30 juin 2027, avec un préavis de trois mois.')
w(S+'Logistique/Plan blanc.docx','2024-12-02','Plan blanc','La direction déclenche le plan. Chaque cadre rappelle son équipe.')
w(S+'Logistique/repas de garde.docx','2026-01-15','Les repas des équipes de garde','Un plateau froid est livré à dix-neuf heures. Commander avant midi.')
w(S+'Logistique/Document sans nom.docx','2026-04-22','Prêt de fauteuils roulants','Un fauteuil se prête pour une semaine, contre une fiche signée. L’accueil tient la liste.')
w(S+'RH/Conges 2025.docx','2025-01-14','Règles de congés','Les demandes pour l’été 2025 se déposent avant le 15 mars.')
w(S+'RH/Conges 2026.docx','2026-01-12','Règles de congés','Les demandes pour l’été 2026 se déposent avant le 28 février.')
x(S+'Achats/Suivi commandes.xlsx','2026-12-01',[['reference','fournisseur','designation','montant_commande','montant_regle','etat']]+[['CDE-%04d'%(400+k),'Fournisseur %d'%(k%4),['Gants','Compresses','Draps','Lampes'][k%4],200*k,200*k if k%2 else 100*k,'Réglée' if k%2 else 'Livrée'] for k in range(1,21)])
