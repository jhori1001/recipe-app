/**
 * 恋愛コラム本文の Markdown → HTML 変換。
 * 生HTMLは無効化し、以下の独自ブロックをデザイン付きで表示する（記事ファイルだけで装飾できる）。
 *
 * ```line            LINE風のやりとり（them: 相手 / me: 自分 / time: 時刻 / note: 補足）
 * ```talk            吹き出しの会話（名前: セリフ。最初に出た名前が左、2人目が右）
 * ```point           ポイントボックス（1行目に「title: 見出し」を書ける。中身は Markdown）
 * ```caution         注意ボックス
 * ```check           チェックリスト（- 項目）
 * ```case            よくある相談例（実在の人物ではない旨を自動で表示。必要な記事だけで使う）
 *
 * 本文の ## は H2（目次に載る）、### は H3、#### は H4。# は使わない（H1 はタイトル）。
 */
import { Marked, type Tokens } from "marked";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function inline(text: string): string {
  return inlineMarked.parseInline(text, { async: false }) as string;
}

function splitKV(line: string): [string, string] | null {
  const m = line.match(/^([^:：]{1,16})[:：]\s?(.*)$/);
  return m ? [m[1].trim(), m[2]] : null;
}

function renderLine(text: string): string {
  const rows: string[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    if (!line.trim()) continue;
    const kv = splitKV(line);
    const who = kv?.[0].toLowerCase();
    if (kv && (who === "them" || who === "相手")) {
      rows.push(`<div class="chat-row chat-them"><span class="chat-avatar" aria-hidden="true">♡</span><div class="chat-bubble"><span class="sr-only">相手：</span>${inline(kv[1])}</div></div>`);
    } else if (kv && (who === "me" || who === "自分")) {
      rows.push(`<div class="chat-row chat-me"><div class="chat-bubble"><span class="sr-only">自分：</span>${inline(kv[1])}</div></div>`);
    } else if (kv && (who === "time" || who === "時刻")) {
      rows.push(`<div class="chat-time">${esc(kv[1])}</div>`);
    } else if (kv && (who === "note" || who === "補足")) {
      rows.push(`<div class="chat-note">${inline(kv[1])}</div>`);
    } else {
      rows.push(`<div class="chat-note">${inline(line)}</div>`);
    }
  }
  return `<figure class="chat-line" aria-label="LINEのやりとりの例"><figcaption class="chat-head">LINEのやりとり例</figcaption><div class="chat-body">${rows.join("")}</div></figure>`;
}

function renderTalk(text: string): string {
  const speakers: string[] = [];
  const rows: string[] = [];
  for (const raw of text.split("\n")) {
    const kv = splitKV(raw.trim());
    if (!kv) {
      if (raw.trim()) rows.push(`<div class="talk-note">${inline(raw.trim())}</div>`);
      continue;
    }
    const [name, said] = kv;
    if (!speakers.includes(name)) speakers.push(name);
    const side = speakers.indexOf(name) % 2 === 0 ? "talk-left" : "talk-right";
    rows.push(
      `<div class="talk-row ${side}"><span class="talk-name">${esc(name)}</span><div class="talk-bubble">${inline(said)}</div></div>`,
    );
  }
  return `<figure class="talk" aria-label="会話の例">${rows.join("")}</figure>`;
}

type BoxKind = "point" | "caution" | "check" | "case";
const BOX: Record<BoxKind, { title: string; icon: string }> = {
  point: { title: "ポイント", icon: "💡" },
  caution: { title: "注意したいこと", icon: "⚠️" },
  check: { title: "チェックリスト", icon: "✅" },
  case: { title: "よくある相談例", icon: "💬" },
};
export const CASE_NOTE = "※実在の人物ではなく、よくある状況をもとにした例です";

function renderBox(kind: BoxKind, text: string): string {
  const lines = text.split("\n");
  const t = lines[0]?.match(/^title[:：]\s?(.+)$/);
  const title = t ? t[1] : BOX[kind].title;
  const inner = innerMarked.parse((t ? lines.slice(1) : lines).join("\n"), { async: false }) as string;
  const note = kind === "case" ? `<p class="box-note">${CASE_NOTE}</p>` : "";
  return `<aside class="box box-${kind}"><p class="box-title"><span aria-hidden="true">${BOX[kind].icon}</span>${inline(title)}</p>${inner}${note}</aside>`;
}

/** renderColumn の実行中だけ使う「リンクしてよいコラムか」の判定 */
let linkableColumn: ((slug: string) => boolean) | null = null;

const baseRenderer = {
  html({ text }: { text: string }) {
    return esc(text);
  },
  link({ href, text }: { href: string; text: string }) {
    // まだ公開されていないコラムへのリンクは、リンク切れにしないよう文字だけにする
    const col = href.match(/^\/column\/([a-z0-9-]+)\/?(?:[?#].*)?$/);
    if (col && linkableColumn && !linkableColumn(col[1])) return text;
    const safe = /^(https?:\/\/|\/|#)/.test(href) ? href : "#";
    const ext = /^https?:\/\//.test(safe);
    return `<a href="${esc(safe)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>${text}</a>`;
  },
  image({ text }: { text: string }) {
    return esc(text);
  },
};

const inlineMarked = new Marked({ gfm: true, breaks: true, renderer: baseRenderer });

const innerMarked = new Marked({
  gfm: true,
  breaks: true,
  renderer: {
    ...baseRenderer,
    heading({ tokens }: Tokens.Heading) {
      return `<p><strong>${this.parser.parseInline(tokens)}</strong></p>`;
    },
  },
});

const columnMarked = new Marked({
  gfm: true,
  breaks: true,
  renderer: {
    ...baseRenderer,
    heading({ tokens, depth }: Tokens.Heading) {
      const level = Math.min(Math.max(depth, 3), 4);
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>`;
    },
    code({ text, lang }: Tokens.Code) {
      switch ((lang ?? "").trim()) {
        case "line":
          return renderLine(text);
        case "talk":
          return renderTalk(text);
        case "point":
        case "caution":
        case "check":
        case "case":
          return renderBox(lang!.trim() as BoxKind, text);
        default:
          return `<pre><code>${esc(text)}</code></pre>`;
      }
    },
    table(token: Tokens.Table) {
      const head = token.header.map((c) => `<th scope="col">${this.parser.parseInline(c.tokens)}</th>`).join("");
      const rows = token.rows
        .map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${this.parser.parseInline(c.tokens)}</th>` : `<td>${this.parser.parseInline(c.tokens)}</td>`)).join("")}</tr>`)
        .join("");
      return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
    },
  },
});

export interface ColumnSection {
  /** 目次・アンカー用の id（sec-1 …） */
  id: string;
  heading: string;
  /** 見出しの HTML（インライン装飾のみ） */
  headingHtml: string;
  html: string;
  /** セクション内の ### 見出し（目次の小項目） */
  subheadings: string[];
}

export interface RenderedColumn {
  introHtml: string;
  sections: ColumnSection[];
}

const stripInline = (s: string) => s.replace(/[*_`~]/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").trim();

/** 本文を ## 見出しごとのセクションに分けて HTML にする（記事中盤のCTA差し込み・目次生成のため） */
export function renderColumn(body: string, opts: { isLinkableColumn?: (slug: string) => boolean } = {}): RenderedColumn {
  linkableColumn = opts.isLinkableColumn ?? null;
  try {
    return renderColumnInner(body);
  } finally {
    linkableColumn = null;
  }
}

function renderColumnInner(body: string): RenderedColumn {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const chunks: { heading: string | null; lines: string[] }[] = [{ heading: null, lines: [] }];
  let inFence = false;
  for (const line of lines) {
    if (/^```/.test(line)) inFence = !inFence;
    const m = !inFence && line.match(/^##\s+(.+?)\s*#*\s*$/);
    if (m && !line.startsWith("###")) chunks.push({ heading: m[1], lines: [] });
    else chunks[chunks.length - 1].lines.push(line);
  }
  const [intro, ...rest] = chunks;
  return {
    introHtml: columnMarked.parse(intro.lines.join("\n"), { async: false }) as string,
    sections: rest.map((c, i) => {
      const md = c.lines.join("\n");
      return {
        id: `sec-${i + 1}`,
        heading: stripInline(c.heading!),
        headingHtml: inline(c.heading!),
        html: columnMarked.parse(md, { async: false }) as string,
        subheadings: (md.match(/^###\s+(.+)$/gm) ?? []).map((h) => stripInline(h.replace(/^###\s+/, ""))),
      };
    }),
  };
}

/** 検索用のプレーンテキスト（ブロック記法・記号を除去） */
export function plainText(body: string): string {
  return body
    .replace(/^```.*$/gm, "")
    .replace(/^(them|me|time|note|title)[:：]\s?/gim, "")
    .replace(/[#>*_|`]/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}
