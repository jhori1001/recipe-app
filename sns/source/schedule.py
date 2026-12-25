"""posts.json の投稿日時を決める。使い方: python3 sns/source/schedule.py
1日2本（12時・19時、日本時間）。投稿が始まったあとは実行しない（日時が全部変わるため）。"""
import json, datetime as D
P = 'sns/posts.json'
START, HOURS = D.date(2026, 12, 27), (12, 19)
FIX = {13: '2027-01-01T12:00:00+09:00', 48: '2027-01-01T19:00:00+09:00'}  # お正月もの
FIRST = [9, 34, 10, 40, 11, 35, 12, 33, 36, 37, 38, 39]  # はじめの12日は新しい型と1本ずつ混ぜる
LAST = [30, 24, 7, 6, 4, 2, 8, 3, 1, 5]  # 前の絵柄・声なしの動画は最後
YT = {1: '脈ありサイン早見表｜見分け方はここ', 2: 'ISTPの返信、本当の意味を解読', 3: 'これ脈あり？どっちクイズ',
      4: '忠犬ハチ公タイプの脈ありサイン5つ', 5: 'あの人の脈ありサイン、タイプ別に調べられます', 6: '冷め始めた人の返信、こう変わる',
      7: '嫉妬したときのLINE、タイプ別', 8: '大好きなのに連絡しなくなる人'}
d = json.load(open(P))
R = {q['id']: q for q in d['posts'] if q['status'] == 'ready'}
assert all(not any(q['posted'].values()) and not q.get('buffer') for q in R.values()), '投稿が始まっているので中止'
used = set(FIRST) | set(LAST) | set(FIX)
new = [q['id'] for q in sorted(R.values(), key=lambda q: q['order']) if q['id'] not in used]
seq = []
for i, a in enumerate(FIRST):
    seq += [new[i], a]
seq += new[len(FIRST):] + LAST
assert len(seq) + len(FIX) == len(R) == len(set(seq) | set(FIX))
slots = [f'{START + D.timedelta(n)}T{h}:00:00+09:00' for n in range(len(R)) for h in HOURS][:len(R)]
when = dict(FIX)
when.update(zip(seq, [s for s in slots if s not in FIX.values()]))
for n, (i, t) in enumerate(sorted(when.items(), key=lambda x: x[1]), 1):
    q = R[i]
    q['order'], q['schedule_at'] = n, t
    q['posted'] = {k: q['posted'].get(k) for k in ('instagram', 'tiktok', 'youtube')}
    q['youtube'] = {'title': YT.get(i, q['title']) + ' #Shorts', 'description': q['caption'] + '\n\nhttps://koi-type-lab.com', 'made_for_kids': False}
    if q.get('post_from'): assert q['post_from'] <= t[:10] <= q['post_until'], i
for q in d['posts']: q['posted'].setdefault('youtube', None)
d['schedule'] = {'timezone': 'Asia/Tokyo', 'start': str(START), 'end': max(when.values())[:10], 'times': ['12:00', '19:00'], 'channels': ['instagram', 'tiktok', 'youtube']}
d['posts'].sort(key=lambda q: (q['status'] == 'idea', q.get('order') or 0, q['id']))
json.dump(d, open(P, 'w'), ensure_ascii=False, indent=2); open(P, 'a').write('\n')
# ideas.md の一覧
s = open('sns/ideas.md').read(); rd = sorted(R.values(), key=lambda q: q['order'])
def day(t): x = D.datetime.fromisoformat(t); return f"{x.month}/{x.day}（{'月火水木金土日'[x.weekday()]}）{x.hour}時"
T = '\n'.join(f"| {day(q['schedule_at'])} | {q['id']} | {q['title']} | {q.get('format') or '—'} | {q['seconds']}秒 | [動画]({q['file'][4:]}) |" for q in rd)
a, b = s.index('## できている'), s.index('## これから作る')
open('sns/ideas.md', 'w').write(s[:a] + f"## できている{len(rd)}本（投稿日順・日本時間）\n\n| 投稿日時 | 番号 | タイトル | 形 | 長さ | 動画 |\n|---|---|---|---|---|---|\n{T}\n\n" + s[b:])
