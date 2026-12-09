/**
 * 相性結果のシェア画像（1080×1920 縦長：Instagramストーリーズ・TikTok のフォト投稿向け）をブラウザ内で生成する。
 * サーバーには何も送信しない。
 *
 * レイアウトは各アプリの表示に重なりにくいよう、上端約240px（プロフィール欄）・下端約300px（返信欄・キャプション）・
 * 右端約120px（TikTok のボタン類）を避け、内側に大事な情報を置いている。
 */
import { illustrationSvg } from "@/lib/illustration";
import { SITE } from "@config/site";
import { formatScore } from "@/lib/format";

export interface ShareImageInput {
  selfLabel: string;
  partnerLabel: string;
  selfMbti: string;
  selfLove: string;
  partnerMbti: string;
  partnerLove: string;
  selfImage: string | null;
  partnerImage: string | null;
  quick: number;
  mbti: number;
  love: number;
  detailed: number | null;
  detailedIsGuess: boolean;
  /** 一致した分類軸の数（0〜8） */
  matchCount: number;
  /** 2人の共通点（一致した分類のラベル） */
  commons: string[];
}

/** 一致した軸の数に応じた見出し（関係の良し悪しではなく、似ている度合いの表現） */
export function shareHeadline(matchCount: number): string {
  if (matchCount >= 8) return "まるで鏡みたいな2人";
  if (matchCount >= 6) return "似ているところが多い2人";
  if (matchCount >= 4) return "似ている所と違う所がほどよい2人";
  if (matchCount >= 2) return "違いで補い合える2人";
  return "正反対だからこそ新鮮な2人";
}

const W = 1080;
const H = 1920;
const FONT = '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", sans-serif';
const INK = "#4a3b45";
const SOFT = "#7a6873";
const PINK = "#e8628f";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function charImage(mbti: string, love: string, image: string | null) {
  if (image) {
    try {
      return await loadImage(image);
    } catch {
      /* 代替イラストへ */
    }
  }
  const svg = illustrationSvg(mbti, love, { size: 400 });
  return loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ring(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, value: number, color: string, track: string, width: number) {
  ctx.lineCap = "round";
  ctx.lineWidth = width;
  ctx.strokeStyle = track;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  const v = Math.max(0, Math.min(100, value));
  if (v <= 0) return;
  const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  g.addColorStop(0, color);
  g.addColorStop(1, shade(color));
  ctx.strokeStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * v) / 100);
  ctx.stroke();
}

/** 円グラフのグラデーション用に少し濃い色を作る */
function shade(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.round(c * 0.88));
  return `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
}

function heart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 32, s / 32);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-16, -2, -16, -16, -6, -16);
  ctx.bezierCurveTo(-2, -16, 0, -13, 0, -10);
  ctx.bezierCurveTo(0, -13, 2, -16, 6, -16);
  ctx.bezierCurveTo(16, -16, 16, -2, 0, 10);
  ctx.fill();
  ctx.restore();
}

/** 幅に収まるよう文字サイズを下げて描く */
function fitText(ctx: CanvasRenderingContext2D, t: string, x: number, y: number, max: number, size: number, min: number, weight = 700) {
  let s = size;
  while (s > min) {
    ctx.font = `${weight} ${s}px ${FONT}`;
    if (ctx.measureText(t).width <= max) break;
    s -= 2;
  }
  ctx.font = `${weight} ${s}px ${FONT}`;
  ctx.fillText(t, x, y);
}

/** サイトのURL（本番URL未設定の開発ビルドでは表示しない） */
export function siteHost(): string | null {
  const host = SITE.url.replace(/^https?:\/\//, "");
  return /^(localhost|127\.|0\.0\.0\.0)/.test(host) ? null : host;
}

export async function renderShareImage(input: ShareImageInput): Promise<Blob> {
  try {
    await Promise.all([document.fonts.load(`700 60px ${FONT}`), document.fonts.load(`400 30px ${FONT}`)]);
  } catch {
    /* フォント未読込でも続行 */
  }
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // 背景：ピンク→ラベンダーのグラデーションに、ぼかした光とハートを散らす
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#ffd9e6");
  bg.addColorStop(0.5, "#fff4f7");
  bg.addColorStop(1, "#e6dcff");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  for (const [x, y, r, c] of [
    [120, 260, 260, "rgba(255,255,255,0.55)"],
    [980, 760, 300, "rgba(255,214,227,0.55)"],
    [160, 1500, 320, "rgba(222,210,255,0.5)"],
  ] as const) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  for (const [x, y, s, a] of [
    [90, 140, 40, 0.35], [960, 120, 56, 0.3], [1010, 420, 30, 0.4], [60, 820, 34, 0.3],
    [1020, 1180, 44, 0.3], [80, 1290, 52, 0.25], [990, 1760, 40, 0.3], [130, 1820, 30, 0.35], [540, 1880, 26, 0.3],
  ] as const) {
    heart(ctx, x, y, s, `rgba(247,132,169,${a})`);
  }

  ctx.textAlign = "center";

  // サイト名と見出し
  ctx.fillStyle = PINK;
  ctx.font = `700 40px ${FONT}`;
  ctx.fillText(`♡ ${SITE.name} ♡`, W / 2, 290);
  ctx.fillStyle = INK;
  fitText(ctx, shareHeadline(input.matchCount), W / 2, 385, 860, 72, 48);

  // メインカード
  ctx.save();
  ctx.shadowColor = "rgba(232,98,143,0.22)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, 90, 440, W - 210, 1190, 64);
  ctx.fill();
  ctx.restore();
  const cx = 90 + (W - 210) / 2; // カード中央（右側の余白を広めに取る）

  // キャラクター
  const [a, b] = await Promise.all([
    charImage(input.selfMbti, input.selfLove, input.selfImage),
    charImage(input.partnerMbti, input.partnerLove, input.partnerImage),
  ]);
  const ax = cx - 220;
  const bx = cx + 220;
  const cy = 610;
  for (const [x, img, c] of [
    [ax, a, "#ffe3ec"],
    [bx, b, "#ece4ff"],
  ] as const) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, cy, 128, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, cy, 120, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, x - 120, cy - 120, 240, 240);
    ctx.restore();
  }
  heart(ctx, cx, cy + 6, 84, "#f784a9");

  ctx.font = `400 28px ${FONT}`;
  ctx.fillStyle = SOFT;
  ctx.fillText("わたし", ax, 785);
  ctx.fillText("相手", bx, 785);
  ctx.fillStyle = INK;
  fitText(ctx, input.selfLabel, ax, 835, 380, 38, 24);
  fitText(ctx, input.partnerLabel, bx, 835, 380, 38, 24);

  // 総合スコア
  const ry = 1030;
  ring(ctx, cx, ry, 140, input.quick, "#f784a9", "#ffe3ec", 34);
  const big = formatScore(input.quick);
  ctx.fillStyle = INK;
  ctx.font = `700 120px ${FONT}`;
  const bw = ctx.measureText(big).width;
  ctx.font = `700 50px ${FONT}`;
  const pw = ctx.measureText("%").width;
  ctx.textAlign = "left";
  ctx.font = `700 120px ${FONT}`;
  ctx.fillText(big, cx - (bw + pw) / 2, ry + 40);
  ctx.font = `700 50px ${FONT}`;
  ctx.fillText("%", cx - (bw + pw) / 2 + bw, ry + 40);
  ctx.textAlign = "center";
  ctx.font = `400 28px ${FONT}`;
  ctx.fillStyle = SOFT;
  ctx.fillText(`性格分類の一致度（${input.matchCount} / 8 軸が一致）`, cx, ry + 205);

  // 内訳
  const sub = [
    { label: "MBTI", v: input.mbti, color: "#b69cf0", track: "#f1ebff" },
    { label: "ラブタイプ", v: input.love, color: "#f784a9", track: "#ffe3ec" },
    ...(input.detailed != null
      ? [{ label: input.detailedIsGuess ? "価値観（推測）" : "価値観", v: input.detailed, color: "#8fd4ae", track: "#e7f7ee" }]
      : []),
  ];
  const step = 260;
  const sx = cx - ((sub.length - 1) * step) / 2;
  sub.forEach((s, i) => {
    const x = sx + step * i;
    ring(ctx, x, 1340, 62, s.v, s.color, s.track, 16);
    ctx.fillStyle = INK;
    ctx.font = `700 40px ${FONT}`;
    ctx.fillText(`${formatScore(s.v)}%`, x, 1354);
    ctx.font = `700 26px ${FONT}`;
    ctx.fillStyle = SOFT;
    ctx.fillText(s.label, x, 1440);
  });

  // 共通点（カード内。幅に収まる数だけ表示）
  ctx.font = `700 30px ${FONT}`;
  let chips = input.commons.slice(0, 3);
  const widthsOf = (list: string[]) => list.map((c) => ctx.measureText(c).width + 56);
  while (chips.length > 1 && widthsOf(chips).reduce((s, w) => s + w, 0) + (chips.length - 1) * 16 > 820) chips = chips.slice(0, -1);
  ctx.fillStyle = "#fff2f6";
  roundRect(ctx, 130, 1478, W - 290, 120, 36);
  ctx.fill();
  ctx.font = `700 26px ${FONT}`;
  ctx.fillStyle = PINK;
  if (chips.length) {
    ctx.fillText("2人の共通点", cx, 1520);
    ctx.font = `700 30px ${FONT}`;
    const widths = widthsOf(chips);
    const total = widths.reduce((s, w) => s + w, 0) + (chips.length - 1) * 16;
    let x = cx - total / 2;
    chips.forEach((c, i) => {
      ctx.fillStyle = "#ffffff";
      roundRect(ctx, x, 1534, widths[i], 50, 25);
      ctx.fill();
      ctx.fillStyle = PINK;
      ctx.fillText(c, x + widths[i] / 2, 1570);
      x += widths[i] + 16;
    });
  } else {
    ctx.font = `700 30px ${FONT}`;
    ctx.fillText("共通点が少ないぶん、新しい発見が多い2人", cx, 1550);
  }

  // 注意書きと誘導
  ctx.font = `400 24px ${FONT}`;
  ctx.fillStyle = SOFT;
  ctx.fillText("※性格分類上の一致度（参考指標）です。恋愛の成功率ではありません。", cx, 1690);
  ctx.fillStyle = INK;
  ctx.font = `700 32px ${FONT}`;
  const host = siteHost();
  ctx.fillText(host ? `あなたも相性をチェック ▶ ${host}` : `あなたも相性をチェック ▶「${SITE.name}」で検索`, cx, 1746);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("画像を生成できませんでした"))), "image/png"));
}
