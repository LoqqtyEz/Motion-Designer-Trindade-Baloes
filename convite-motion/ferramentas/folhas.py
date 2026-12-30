# Junta os quadros 3D de ferramentas/out3d em folhas de sprite em assets/. Uso, na pasta convite-motion: python3 ferramentas/folhas.py
import os
from PIL import Image
N=dict(star=(30,420,420),cursor=(24,420,420),plane=(24,560,560),quest=(36,640,640),pause=(24,640,640),magnet=(24,640,640),coin=(36,520,520),coinheart=(36,520,520),coinbio=(36,520,520),prodgold=(48,620,860),prodclay=(48,620,860))
O=os.environ.get('OUT3D','ferramentas/out3d')
for k,(n,w,h) in N.items():
    if not all(os.path.exists(f'{O}/{k}/{i:02d}.png') for i in range(n)):print('incompleto:',k);continue
    S=Image.new('RGBA',(w*6,h*((n+5)//6)))
    for i in range(n):S.paste(Image.open(f'{O}/{k}/{i:02d}.png').convert('RGBA'),(i%6*w,i//6*h))
    if k.startswith('coin'):  # puxa o ouro para um tom mais quente
        r,g,b,a=S.split();S=Image.merge('RGBA',(r.point(lambda v:min(255,int(v*1.32))),g.point(lambda v:min(255,int(v*1.08))),b.point(lambda v:int(v*.82)),a))
    S.save(f'assets/{k}.webp',quality=90,method=4);print(k,os.path.getsize(f'assets/{k}.webp')//1024,'KB')
