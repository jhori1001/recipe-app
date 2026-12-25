"""Bufferの予約の記録。
python3 sns/source/buffer.py next                     … 次に予約するもの（SNSごとに予約10本まで）
python3 sns/source/buffer.py mark <番号> asset=… instagram=… tiktok=… youtube=…  … 予約した番号を書く
python3 sns/source/buffer.py sent <Bufferの番号> …    … 投稿されたものに印をつける"""
import json, sys, datetime as D
P = 'sns/posts.json'
CH = {'instagram': '6b2e189e01be4a856ceee96f', 'tiktok': '6b2e197f01be4a856ceef287', 'youtube': '6b2e1a3901be4a856ceef9ca'}
d = json.load(open(P)); R = [q for q in d['posts'] if q['status'] in ('ready', 'posted') and q.get('schedule_at')]
at = lambda q: D.datetime.fromisoformat(q['schedule_at'])
now = D.datetime.now(D.timezone.utc)
def wants(q, c): return c != 'youtube' or at(q).hour == 12  # YouTubeは1日1本まで
def save(): json.dump(d, open(P, 'w'), ensure_ascii=False, indent=2); open(P, 'a').write('\n')
cmd = sys.argv[1]
if cmd == 'next':
    todo = {}
    for c in CH:
        booked = sum(1 for q in R if (q.get('buffer') or {}).get(c) and at(q) > now)
        free = [q for q in R if wants(q, c) and not (q.get('buffer') or {}).get(c) and at(q) > now + D.timedelta(minutes=20)]
        for q in free[:max(0, 10 - booked)]: todo.setdefault(q['id'], []).append(c)
    for q in R:
        if q['id'] in todo:
            print(json.dumps({'id': q['id'], 'dueAt': q['schedule_at'], 'channels': {c: CH[c] for c in todo[q['id']]}, 'asset': (q.get('buffer') or {}).get('asset'), 'url': q['video_url'],
                              'text': q['caption'], 'youtube': q['youtube'] if 'youtube' in todo[q['id']] else None}, ensure_ascii=False))
    print('予約するもの', len(todo), '本')
elif cmd == 'mark':
    q = next(q for q in R if q['id'] == int(sys.argv[2])); b = q.setdefault('buffer', {k: None for k in ('asset', *CH)})
    for a in sys.argv[3:]:
        k, v = a.split('='); assert k in b and len(v) == 24, a; b[k] = v
    save()
elif cmd == 'sent':
    n = 0
    for q in R:
        for c in CH:
            if (q.get('buffer') or {}).get(c) in sys.argv[2:] and not q['posted'][c]: q['posted'][c] = q['schedule_at']; n += 1
        if q.get('buffer') and all(q['posted'][c] for c in CH if wants(q, c)): q['status'] = 'posted'
    save(); print('印をつけた', n)
