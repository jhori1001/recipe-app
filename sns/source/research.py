"""再生数の高い恋愛・タイプ別ショートをYouTube公式データAPI（無料枠）で集めて、型を探すための道具。
使い方: python3 sns/source/research.py 出力先.md [何日前まで=180]
キーはこのファイルに書かない（通信のときに環境側で付く。手元で使うときは YT_KEY）。
題名と数字を参考にするだけで、動画・音声・台本のコピーはしない。"""
import json, os, re, sys, urllib.error, urllib.parse as p, urllib.request as u
from datetime import datetime, timedelta, timezone

WORDS = ["MBTI 恋愛", "MBTI あるある", "MBTI 好きな人", "MBTI 男子", "MBTI 女子", "ラブタイプ診断", "恋愛モンスター ラブタイプ",
         "脈あり サイン", "脈なし 脈あり", "好きな人 LINE", "恋愛あるある", "恋愛 心理テスト", "恋愛 診断", "好きな人の前", "カップル あるある", "蛙化現象"]
B = "https://www.googleapis.com/youtube/v3/"

def get(path, **q):
    r = u.Request(B + path + "?" + p.urlencode(q), headers={"X-Goog-Api-Key": os.environ.get("YT_KEY", "placeholder")})
    try:
        return json.load(u.urlopen(r, timeout=30))
    except urllib.error.HTTPError as e:
        sys.exit(f"YouTubeから断られました（{e.code}）: {e.read().decode()[:400]}")

def secs(s):
    m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", s)
    d, h, mi, se = (int(x or 0) for x in m.groups()) if m else (0, 0, 0, 0)
    return d * 86400 + h * 3600 + mi * 60 + se

def main(out, days=180):
    now = datetime.now(timezone.utc)
    after = (now - timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%SZ")
    hit = {}
    for w in WORDS:  # 1語100ポイント（無料枠は1日1万ポイント）
        for i in get("search", part="id", q=w, type="video", videoDuration="short", order="viewCount", regionCode="JP",
                     relevanceLanguage="ja", publishedAfter=after, maxResults=50)["items"]:
            hit.setdefault(i["id"]["videoId"], []).append(w)
    ids, V = list(hit), []
    for i in range(0, len(ids), 50):
        V += get("videos", part="snippet,statistics,contentDetails", id=",".join(ids[i:i + 50]))["items"]
    ch = sorted({v["snippet"]["channelId"] for v in V}); S = {}
    for i in range(0, len(ch), 50):
        for c in get("channels", part="statistics", id=",".join(ch[i:i + 50])).get("items", []):
            S[c["id"]] = int(c["statistics"].get("subscriberCount", 0))
    R = []
    for v in V:
        s, t = v["snippet"], v["statistics"]
        n = secs(v["contentDetails"]["duration"]); views = int(t.get("viewCount", 0))
        if n > 180 or not re.search(r"[ぁ-んァ-ヶ]", s["title"]): continue
        sub = S.get(s["channelId"], 0)
        R.append(dict(views=views, x=views / sub if sub else 0, sub=sub, sec=n, like=int(t.get("likeCount", 0)), com=int(t.get("commentCount", 0)),
                      day=s["publishedAt"][:10], title=s["title"], ch=s["channelTitle"], url="https://www.youtube.com/shorts/" + v["id"], w="・".join(hit[v["id"]])))
    def table(rows):
        L = ["| 再生 | 登録者 | 倍率 | 秒 | コメント | 日付 | 題名 | チャンネル | 検索語 |", "|--:|--:|--:|--:|--:|---|---|---|---|"]
        for r in rows:
            c = lambda s: s.replace("|", "／").replace("[", "［").replace("]", "］")
            L.append(f"| {r['views']:,} | {r['sub']:,} | {r['x']:.1f} | {r['sec']} | {r['com']:,} | {r['day']} | [{c(r['title'])}]({r['url']}) | {c(r['ch'])} | {r['w']} |")
        return "\n".join(L)
    big = sorted(R, key=lambda r: -r["views"])[:60]
    # 登録者が少ないのに伸びた＝人気者だからではなく「型」で伸びた可能性が高い
    form = sorted((r for r in R if r["views"] >= 50000 and r["sub"] >= 100), key=lambda r: -r["x"])[:60]
    open(out, "w").write(f"# 再生数の高いショート（直近{days}日・{now:%Y-%m-%d}調べ・{len(R)}本中）\n\n## 再生数順\n\n{table(big)}\n\n## 登録者のわりに伸びた順（型の強さ）\n\n{table(form)}\n")
    print(f"{len(R)}本から集計 → {out}")

if __name__ == "__main__":
    main(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 180)
