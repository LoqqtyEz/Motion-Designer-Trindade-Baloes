# Une os dois prints do perfil numa pagina rolavel e tira a linha "Seguido(a) por" (nomes de terceiros).
# Uso: python3 ferramentas/montar_perfil.py print1.jpg print2.png
import sys
from PIL import Image
a,b=[Image.open(f).convert('RGB') for f in sys.argv[1:3]]
W=1284
partes=[a.crop((0,285,W,932)),a.crop((0,1092,W,1706)),b.crop((0,463,W,2744))]
h=sum(p.height for p in partes);pg=Image.new('RGB',(W,h),(12,15,20));y=0
for p in partes: pg.paste(p,(0,y));y+=p.height
pg.save('assets/perfil.png');print('pagina',pg.size)
nav=a.crop((0,140,W,285));nav.save('assets/nav.png')
