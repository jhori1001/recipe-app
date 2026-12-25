"""新しい236本（14・15・49・141〜373番）を登録して、3月26日までの日程を足す。
python3 sns/source/extend.py <動画を作ったフォルダ>
1月26日までの日程と、予約済みのものは変えない。TikTokは1本の動画を片方だけに出す。"""
import json, os, random, re, shutil, sys, datetime as D
from collections import defaultdict
V = sys.argv[1]; P = 'sns/posts.json'; d = json.load(open(P)); Q = {q['id']: q for q in d['posts']}
IDS = [14, 15, 49, *range(141, 374)]; CH = ('instagram', 'tiktok', 'tiktok2')
FM = dict(quiz='クイズ', test='心理テスト', roul='ルーレット', ranka='ランキング', rankm='ランキング', react='16タイプ別LINE', reacta='キャラあるある')
SL = dict(quiz='quiz', test='test', roul='stop', ranka='love-top5', rankm='mbti-top5', react='mbti-react', reacta='love-react')
before = {(q['id'], c): t for q in d['posts'] for c, t in (q.get('schedule') or {}).items()}
assert 141 not in Q, '登録済み'
J = sorted((json.load(open(f'{V}/k/k{i:03d}.json')) for i in IDS), key=lambda j: j['n']); order = max(q['order'] or 0 for q in Q.values())
for k, j in enumerate(J):
    i = j['id']; f = f"sns/videos/{i:03d}-{SL[j['kind']]}.mp4"; shutil.copy(f'{V}/out/k{i:03d}.mp4', f)
    q = Q.get(i) or dict(id=i, outline='', memo=None, posted={c: None for c in CH})
    q.update(status='ready', order=order + 1 + k, title=j['title'], hook=j['hook'], format=FM[j['kind']], seconds=round(j['seconds']), voice='春日部つむぎ', file=f, video_url='https://raw.githubusercontent.com/jhori1001/recipe-app/claude/gracious-goodall-6aoe9o/' + f, caption=j['caption'], schedule={})
    if i not in Q: d['posts'].append(q); Q[i] = q
kind = {j['id']: j['kind'] for j in J}; fm = lambda i: Q[i].get('format') or f'他{i}'
grp = lambda i: re.sub(r' \d/4.*', '', Q[i]['title']); part = lambda i: int((re.search(r' (\d)/4', Q[i]['title']) or [0, 0])[1])
slot = lambda s: (lambda a: f"2027-{int(a[0]):02d}-{int(a[1]):02d}T{a[2]}:00:00+09:00")(re.split('[/ ]', s))
SLOTS = [f'{D.date(2027, 1, 27) + D.timedelta(i)}T{h}:00:00+09:00' for i in range(59) for h in (12, 19)]
# 季節もの（日にちを固定）
A = {328: '2/11 12', 335: '2/12 12', 342: '2/13 12', 348: '2/14 12', 337: '2/9 19', 14: '2/12 19', 339: '2/13 19', 344: '3/10 19', 15: '3/13 12', 345: '3/14 12', 350: '1/30 19', 371: '2/3 19', 351: '3/5 19', 352: '3/19 19', 359: '3/16 12', 362: '3/18 12', 367: '3/20 12', 373: '3/22 12', 329: '3/24 12'}
B = {340: '2/8 19', 341: '2/11 19', 346: '2/12 19', 349: '2/13 19', 354: '2/14 19', 338: '2/13 12', 313: '2/14 12', 353: '3/11 12', 360: '3/12 12', 366: '3/13 12', 372: '3/14 12', 355: '3/13 19', 357: '1/31 19', 358: '3/2 19', 343: '3/21 12', 365: '3/23 19'}
I = {**A, **B, 340: '2/8 12', 337: '2/8 19', 339: '2/9 12', 313: '2/9 19', 341: '2/10 12', 328: '2/10 19', 346: '2/11 12', 335: '2/11 19', 349: '2/12 12', 342: '2/12 19', 338: '2/13 12', 354: '2/13 19', 348: '2/14 12', 14: '2/14 19', 344: '3/9 19', 15: '3/12 19', 345: '3/14 19'}
def fill(ids, fixed):
    """季節もの以外を、番号順に近い形で空きに入れる。同じ形は続けない・シリーズは順番どおり、2日以上あける"""
    assert len(ids) == len(SLOTS), (len(ids), len(SLOTS))
    fx = {slot(v): k for k, v in fixed.items()}; assert len(fx) == len(fixed) and set(fx) <= set(SLOTS)
    for seed in range(4000):
        rnd = random.Random(seed); left = [i for i in ids if i not in fixed]; out = []; last = {}
        for n, s in enumerate(SLOTS):
            if s in fx: out.append(fx[s]); continue
            nx = fm(fx[SLOTS[n + 1]]) if n + 1 < len(SLOTS) and SLOTS[n + 1] in fx else None
            ok = lambda i: not (out and fm(out[-1]) == fm(i)) and fm(i) != nx and (not part(i) or (n - last.get(grp(i), -9) >= 4 and not any(part(k) and grp(k) == grp(i) and part(k) < part(i) for k in left)))
            c = [i for i in left[:16] if ok(i)][:1 + (seed > 0) * 4] or [i for i in left if ok(i)][:1]
            if not c: break
            i = rnd.choice(c); left.remove(i); out.append(i); last[grp(i)] = n
        else: return dict(zip(out, SLOTS))
    sys.exit('並べられない')
# 2つのTikTokに半分ずつ
G = defaultdict(list)
for j in J:
    if j['id'] not in A and j['id'] not in B: G[grp(j['id'])].append(j['id'])
own = {'tiktok': list(A), 'tiktok2': list(B)}; n = defaultdict(int)
for c in own:
    for i in own[c]: n[c, fm(i)] += 1
for g in sorted(G.values(), key=lambda g: (-len(g), Q[g[0]]['order'])):
    c = min((c for c in own if len(own[c]) + len(g) <= len(SLOTS)), key=lambda c: (n[c, fm(g[0])], len(own[c])))
    own[c] += g; n[c, fm(g[0])] += len(g)
for c, fx in (('tiktok', A), ('tiktok2', B)):
    for i, s in fill(sorted(own[c], key=lambda i: Q[i]['order']), fx).items(): Q[i]['schedule'][c] = s
a, b = Q[318]['schedule'], Q[166]['schedule']; a['tiktok'], b['tiktok'] = b['tiktok'], a['tiktok']  # クリスマスの話は早めに
# Instagram：まだ予約していない1月27日からを、今までの残り＋季節もの＋新しいもので組みなおす
old = sorted((i for (i, c), t in before.items() if c == 'instagram' and t >= SLOTS[0]), key=lambda i: before[i, 'instagram'])
assert not any((Q[i].get('buffer') or {}).get('instagram') for i in old)
need = len(SLOTS) - len(old) - len(I); one = [g[0] for g in G.values() if len(g) == 1]; new = []
while len(new) < need:
    for f in ('心理テスト', 'ルーレット', 'クイズ', 'ランキング'):
        if len(new) < need: x = next(i for i in one if fm(i) == f); one.remove(x); new.append(x)
mix = [i for _, i in sorted([(k / len(old), i) for k, i in enumerate(old)] + [((k + .5) / len(new), i) for k, i in enumerate(new)])]
for i, s in fill(mix + list(I), I).items(): Q[i]['schedule']['instagram'] = s
# 確かめる
R = [q for q in d['posts'] if q['status'] in ('ready', 'posted')]
for (i, c), t in before.items(): assert Q[i]['schedule'][c] == t or (c == 'instagram' and t >= SLOTS[0]), (i, c)
for q in R: assert ('tiktok' in q['schedule']) != ('tiktok2' in q['schedule']) and os.path.exists(q['file']) and q['caption'], q['id']
for c in CH:
    L = sorted((q for q in R if c in q['schedule']), key=lambda q: q['schedule'][c]); t = [q['schedule'][c] for q in L]
    assert len(L) == len(set(t)) == 180 and t[0][:10] == '2026-12-27' and t[-1][:10] == '2027-03-26', (c, len(L))
    seen = defaultdict(int)
    for a, q in zip([None] + L, L):
        if a and q.get('format') and a.get('format') == q['format'] and q['schedule'][c] >= SLOTS[0]: print('同じ形が続く', c, a['id'], q['id'])
        if part(q['id']): assert part(q['id']) == seen[grp(q['id'])] + 1, (c, q['title']); seen[grp(q['id'])] += 1
d['schedule']['channels'] = {c: ['2026-12-27', '2027-03-26'] for c in CH}; d['updated'] = str(D.date.today())
json.dump(d, open(P, 'w'), ensure_ascii=False, indent=2); open(P, 'a').write('\n')
def day(t):
    if not t: return ''
    x = D.datetime.fromisoformat(t); return f"{x.month}/{x.day}（{'月火水木金土日'[x.weekday()]}）{x.hour}時"
s = open('sns/ideas.md').read(); e = s[s.index('## これから作る'):]; idea = [q for q in d['posts'] if q['status'] == 'idea']
e = re.sub(r'\n\| (?:14|15|49) \|[^\n]*', '', e); e = re.sub(r'\n### [^\n]*\n\n\|[^\n]*\n\|[-|]*\n(?=\n|$)', '\n', e); e = re.sub(r'\n{3,}', '\n\n', e); e = re.sub(r'これから作る\d+本', f'これから作る{len(idea)}本', e)
assert len(re.findall(r'\n\| \d+ \|', e)) == len(idea)
T = '\n'.join(f"| {' | '.join(day(q['schedule'].get(c)) for c in CH)} | {q['id']} | {q['title']} | {q.get('format') or '—'} | [動画]({q['file'][4:]}) |" for q in sorted(R, key=lambda q: min(q['schedule'].values())))
open('sns/ideas.md', 'w').write(f"# 動画の一覧\n\nできている{len(R)}本＋これから作る{len(idea)}本です。\n\n## できている{len(R)}本（投稿日・日本時間）\n\n| Instagram | TikTok 1つめ | TikTok 2つめ | 番号 | タイトル | 形 | 動画 |\n|---|---|---|---|---|---|---|\n{T}\n\n{e}")
print('登録', len(IDS), 'できている', len(R), '案', len(idea), 'Instagramに足した', need)
