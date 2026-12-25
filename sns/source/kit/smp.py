import glob,sys
from PIL import Image
vs=sys.argv[2:];R=[sorted(glob.glob(f'st/{v}_*.png')) for v in vs];C=max(map(len,R));W=Image.new('RGB',(C*200,len(R)*350))
for y,r in enumerate(R):
    for x,p in enumerate(r):W.paste(Image.open(p).convert('RGB').resize((196,348)),(x*200,y*350))
W.save(sys.argv[1]);print(W.size)
