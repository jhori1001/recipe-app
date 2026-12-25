v=$1; [ -s out/$v.mp4 ] && [ -f k/$v.ok ] && exit 0
export DUR=$(python3 -c "import json;print(json.load(open('k/$v.json'))['seconds'])") MUS=$(python3 -c "import json;print(json.load(open('k/$v.json'))['mus'])")
node cues.js $v && python3 audio.py $v && node renderk.js $v && touch k/$v.ok && rm -f $v.wav $v.voice.npy
