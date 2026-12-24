import sys
from PIL import Image
v,ts=sys.argv[1],sys.argv[2:]
W=Image.new('RGB',(4*490,-(-len(ts)//4)*870))
for i,t in enumerate(ts): W.paste(Image.open(f'st/{v}-{t}.jpg').resize((484,860)),((i%4)*490,(i//4)*870))
W.save(f'st/{v}.png')
