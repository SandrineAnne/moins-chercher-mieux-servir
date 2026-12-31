# Des fichiers inventés, lourds d'images : la lecture doit laisser les images sur place et rendre le même texte. Usage : python3 fabriquer-lourds.py <dossier source> <dossier>
import os,sys,zipfile,random
S,R=sys.argv[1],os.path.join(sys.argv[2],'Lourds'); os.makedirs(R,exist_ok=True); g=random.Random(7); MO=int(sys.argv[3]) if len(sys.argv)>3 else 3; N=int(sys.argv[4]) if len(sys.argv)>4 else 1
src=[os.path.join(p,f) for p,_,l in os.walk(S) for f in sorted(l) if f.lower().endswith(('.docx','.pptx','.xlsx','.odt','.ods')) and zipfile.is_zipfile(os.path.join(p,f))]
for n in range(N):
    for i,f in enumerate(src[:12]):
        z=zipfile.ZipFile(f); nom,ext=os.path.splitext(os.path.basename(f)); o=zipfile.ZipFile(os.path.join(R,'%s %d-%d%s'%(nom,n,i,ext)),'w',zipfile.ZIP_DEFLATED); l=z.infolist()
        for k,x in enumerate(l):
            o.writestr(x,z.read(x))
            if k in (1,len(l)-2): o.writestr(zipfile.ZipInfo('word/media/photo%d.jpeg'%k),g.randbytes(MO*500000))
        o.close()
    open(os.path.join(R,'Photo %d.jpg'%n),'wb').write(b'\xff\xd8\xff'+g.randbytes(MO*1000000))
# une archive abîmée et un faux Word : ils doivent se lire comme avant, c'est-à-dire être signalés
b=open(os.path.join(R,sorted(f for f in os.listdir(R) if f.endswith('.docx'))[0]),'rb').read(); open(os.path.join(R,'Coupe en deux.docx'),'wb').write(b[:len(b)//2]); open(os.path.join(R,'Faux word.docx'),'wb').write(b'ceci n est pas une archive '*30000)
