/**
 * 相性結果のシェア画像（1080×1920 縦長：Instagramストーリーズ等向け）をブラウザ内で生成する。
 * サーバーには何も送信しない。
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
}

const W = 1080;
const H = 1920;
const FONT = '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", sans-serif';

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

function ring(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, value: number, color: string, width: number) {
  ctx.lineCap = "round";
  ctx.lineWidth = width;
  ctx.strokeStyle = "#ffe3ec";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * Math.max(0, Math.min(100, value))) / 100);
  if (value > 0) ctx.stroke();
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

  // 背景
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#fff2f6");
  bg.addColorStop(0.55, "#fffaf5");
  bg.addColorStop(1, "#f1ebff");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(247,132,169,0.12)";
  for (let y = 30; y < H; y += 54) for (let x = (y / 54) % 2 ? 30 : 57; x < W; x += 54) {
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#e8628f";
  ctx.font = `700 46px ${FONT}`;
  ctx.fillText(`♡ ${SITE.name} ♡`, W / 2, 150);
  ctx.fillStyle = "#4a3b45";
  ctx.font = `700 76px ${FONT}`;
  ctx.fillText("2人の相性チェック", W / 2, 260);

  // カード
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(232,98,143,0.18)";
  ctx.shadowBlur = 40;
  roundRect(ctx, 70, 320, W - 140, 1330, 60);
  ctx.fill();
  ctx.shadowBlur = 0;

  // キャラクター
  const [a, b] = await Promise.all([
    charImage(input.selfMbti, input.selfLove, input.selfImage),
    charImage(input.partnerMbti, input.partnerLove, input.partnerImage),
  ]);
  ctx.save();
  ctx.beginPath();
  ctx.arc(300, 520, 150, 0, Math.PI * 2);
  ctx.arc(780, 520, 150, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(a, 150, 370, 300, 300);
  ctx.drawImage(b, 630, 370, 300, 300);
  ctx.restore();
  ctx.fillStyle = "#f784a9";
  ctx.font = `700 80px ${FONT}`;
  ctx.fillText("♡", W / 2, 548);

  ctx.font = `400 30px ${FONT}`;
  ctx.fillStyle = "#7a6873";
  ctx.fillText("わたし", 300, 720);
  ctx.fillText("相手", 780, 720);
  ctx.font = `700 40px ${FONT}`;
  ctx.fillStyle = "#4a3b45";
  const fit = (t: string, x: number, y: number) => {
    let size = 40;
    while (size > 24) {
      ctx.font = `700 ${size}px ${FONT}`;
      if (ctx.measureText(t).width <= 420) break;
      size -= 2;
    }
    ctx.fillText(t, x, y);
  };
  fit(input.selfLabel, 300, 775);
  fit(input.partnerLabel, 780, 775);

  // スコア
  ring(ctx, W / 2, 1010, 165, input.quick, "#f784a9", 36);
  ctx.fillStyle = "#4a3b45";
  ctx.font = `700 110px ${FONT}`;
  const big = formatScore(input.quick);
  ctx.font = `700 110px ${FONT}`;
  const bw = ctx.measureText(big).width;
  ctx.font = `700 48px ${FONT}`;
  const pw = ctx.measureText("%").width;
  ctx.textAlign = "left";
  ctx.font = `700 110px ${FONT}`;
  ctx.fillText(big, W / 2 - (bw + pw) / 2, 1045);
  ctx.font = `700 48px ${FONT}`;
  ctx.fillText("%", W / 2 - (bw + pw) / 2 + bw, 1045);
  ctx.textAlign = "center";
  ctx.font = `400 30px ${FONT}`;
  ctx.fillStyle = "#7a6873";
  ctx.fillText("8つの分類軸の一致度", W / 2, 1230);

  const sub = [
    { label: "MBTI分類", v: input.mbti, color: "#b69cf0" },
    { label: "ラブタイプ分類", v: input.love, color: "#f784a9" },
    ...(input.detailed != null ? [{ label: input.detailedIsGuess ? "価値観（推測含む）" : "価値観の回答", v: input.detailed, color: "#8fd4ae" }] : []),
  ];
  const step = (W - 140) / sub.length;
  sub.forEach((s, i) => {
    const x = 70 + step * i + step / 2;
    ring(ctx, x, 1390, 75, s.v, s.color, 18);
    ctx.fillStyle = "#4a3b45";
    ctx.font = `700 46px ${FONT}`;
    ctx.fillText(`${formatScore(s.v)}%`, x, 1406);
    ctx.font = `400 28px ${FONT}`;
    ctx.fillStyle = "#7a6873";
    ctx.fillText(s.label, x, 1510);
  });

  ctx.font = `400 26px ${FONT}`;
  ctx.fillStyle = "#7a6873";
  ctx.fillText("※性格分類上の一致度（参考指標）です。", W / 2, 1585);
  ctx.fillText("恋愛の成功率や相手の気持ちを示すものではありません。", W / 2, 1625);

  // フッター
  ctx.fillStyle = "#e8628f";
  roundRect(ctx, 190, 1720, W - 380, 100, 50);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 34px ${FONT}`;
  ctx.fillText("あなたも相性をチェック ›", W / 2, 1783);
  ctx.fillStyle = "#7a6873";
  ctx.font = `400 26px ${FONT}`;
  ctx.fillText(SITE.url.replace(/^https?:\/\//, ""), W / 2, 1870);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("画像を生成できませんでした"))), "image/png"));
}
