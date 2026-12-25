"""Bufferの予約の記録。
python3 sns/source/buffer.py next                     … 次に予約するもの（SNSごとに予約10本まで）
python3 sns/source/buffer.py mark <番号> asset=… instagram=… tiktok=… tiktok2=…  … 予約した番号を書く
python3 sns/source/buffer.py sent <Bufferの番号> …    … 投稿されたものに印をつける"""
import json, sys, datetime as D
P = 'sns/posts.json'
CH = {'instagram': '6b2e189e01be4a856ceee96f', 'tiktok': '6b2e197f01be4a856ceef287', 'tiktok2': '6b2e33a701be4a856cf0478a'}  # koi_type_lab・koy_type_lab・mbti5108
d = json.load(open(P)); R = [q for q in d['posts'] if q['status'] in ('ready', 'posted') and q.get('schedule')]
at = lambda q, c: D.datetime.fromisoformat(q['schedule'][c])
now = D.datetime.now(D.timezone.utc)
for q in R:  # 同じ動画を2つのTikTokに出さない
    x = q.get('buffer') or {}
    assert not ('tiktok' in q['schedule'] and 'tiktok2' in q['schedule']) and not (x.get('tiktok') and x.get('tiktok2')), f"{q['id']}番が2つのTikTokで重複"
def wants(q, c): return c in q['schedule']  # TikTokは同じ動画を片方だけに出す
def save(): json.dump(d, open(P, 'w'), ensure_ascii=False, indent=2); open(P, 'a').write('\n')
cmd = sys.argv[1]
if cmd == 'next':
    todo = {}
    for c in CH:
        if not CH[c]: continue
        booked = sum(1 for q in R if (q.get('buffer') or {}).get(c) and at(q, c) > now)
        free = sorted((q for q in R if wants(q, c) and not (q.get('buffer') or {}).get(c) and at(q, c) > now + D.timedelta(minutes=20)), key=lambda q: at(q, c))
        for q in free[:max(0, 10 - booked)]: todo.setdefault(q['id'], []).append(c)
    for q in R:
        if q['id'] in todo:
            print(json.dumps({'id': q['id'], 'channels': {c: {'id': CH[c], 'dueAt': q['schedule'][c]} for c in todo[q['id']]}, 'asset': (q.get('buffer') or {}).get('asset'), 'url': q['video_url'], 'text': q['caption']}, ensure_ascii=False))
    print('予約するもの', len(todo), '本')
elif cmd == 'mark':
    q = next(q for q in R if q['id'] == int(sys.argv[2])); b = q.setdefault('buffer', {k: None for k in ('asset', *CH)})
    for a in sys.argv[3:]:
        k, v = a.split('='); assert k in b and len(v) == 24 and (k == 'asset' or k in q['schedule']), a; b[k] = v
    save()
elif cmd == 'sent':
    n = 0
    for q in R:
        for c in CH:
            if (q.get('buffer') or {}).get(c) in sys.argv[2:] and not q['posted'][c]: q['posted'][c] = q['schedule'][c]; n += 1
        if q.get('buffer') and all(q['posted'][c] for c in CH if wants(q, c)): q['status'] = 'posted'
    save(); print('印をつけた', n)
