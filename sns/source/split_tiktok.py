"""TikTokを2つのアカウントに分ける（同じ動画は片方だけ）。
python3 sns/source/split_tiktok.py [2つめの開始日 2026-12-27]
予約済みのもの（buffer に番号があるもの）の時刻は変えない。"""
import json, re, sys, datetime as D
from collections import Counter, defaultdict
P = 'sns/posts.json'; d = json.load(open(P)); R = sorted((q for q in d['posts'] if q['status'] in ('ready', 'posted')), key=lambda q: q['order'])
start = {'tiktok': '2026-12-27', 'tiktok2': sys.argv[1] if len(sys.argv) > 1 else '2026-12-27'}
FIX = {13: '2027-01-01T12:00:00+09:00', 48: '2027-01-01T19:00:00+09:00'}
b = lambda q, c: (q.get('buffer') or {}).get(c)
assert not any(b(q, 'tiktok2') for q in R), '2つめの予約が始まっているので中止'
G = defaultdict(list)
for q in R: G[re.sub(r' \d/4.*', '', q['title'])].append(q)  # 4回シリーズは同じアカウントに
own, n, fm = {}, Counter(), Counter(); half = len(R) // 2
def give(g, c):
    for q in g: own[q['id']] = c; n[c] += 1; fm[c, q.get('format')] += 1
fixed = [g for g in G.values() if any(b(q, 'tiktok') or q['id'] in FIX for q in g)]
for g in fixed: give(g, 'tiktok')
for g in sorted((g for g in G.values() if g not in fixed), key=lambda g: (-len(g), g[0]['order'])):
    ok = [c for c in ('tiktok2', 'tiktok') if n[c] + len(g) <= half]
    give(g, min(ok, key=lambda c: (fm[c, g[0].get('format')], n[c])))
for q in R:
    q['schedule'] = {'instagram': q.get('schedule_at') or q['schedule']['instagram']}
    q.pop('schedule_at', None); q.pop('youtube', None); q['posted'].pop('youtube', None); q['posted'].setdefault('tiktok2', None)
    if q.get('buffer'): q['buffer'].pop('youtube', None); q['buffer'].setdefault('tiktok2', None)
for q in d['posts']: q['posted'].pop('youtube', None); q['posted'].setdefault('tiktok2', None)
for c in start:
    Q = [q for q in R if own[q['id']] == c]; t = {}
    for q in Q:
        if b(q, c): t[q['id']] = q['schedule']['instagram']
        elif q['id'] in FIX: t[q['id']] = FIX[q['id']]
    s0 = D.date.fromisoformat(start[c]); slots = [f'{s0 + D.timedelta(i)}T{h}:00:00+09:00' for i in range(len(Q)) for h in (12, 19)]
    slots = iter([s for s in slots if s not in t.values()]); left = [q for q in Q if q['id'] not in t]; last = None
    while left:  # 同じ形が続かないように、近いところから選ぶ
        q = next((q for q in left[:8] if q.get('format') != last), left[0]); left.remove(q); last = q.get('format'); t[q['id']] = next(slots)
    for q in Q: q['schedule'][c] = t[q['id']]
d['schedule'] = {'timezone': 'Asia/Tokyo', 'times': ['12:00', '19:00'], 'channels': {c: [min(q['schedule'][c] for q in R if c in q['schedule'])[:10], max(q['schedule'][c] for q in R if c in q['schedule'])[:10]] for c in ('instagram', 'tiktok', 'tiktok2')}}
json.dump(d, open(P, 'w'), ensure_ascii=False, indent=2); open(P, 'a').write('\n')
def day(t):
    if not t: return ''
    x = D.datetime.fromisoformat(t); return f"{x.month}/{x.day}（{'月火水木金土日'[x.weekday()]}）{x.hour}時"
s = open('sns/ideas.md').read(); a, e = s.index('## できている'), s.index('## これから作る')
T = '\n'.join(f"| {day(q['schedule']['instagram'])} | {day(q['schedule'].get('tiktok'))} | {day(q['schedule'].get('tiktok2'))} | {q['id']} | {q['title']} | {q.get('format') or '—'} | [動画]({q['file'][4:]}) |" for q in R)
open('sns/ideas.md', 'w').write(s[:a] + f"## できている{len(R)}本（投稿日・日本時間）\n\n| Instagram | TikTok 1つめ | TikTok 2つめ | 番号 | タイトル | 形 | 動画 |\n|---|---|---|---|---|---|---|\n{T}\n\n" + s[e:])
