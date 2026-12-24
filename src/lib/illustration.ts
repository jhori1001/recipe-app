/**
 * 本サイト独自のフォールバック用キャラクターイラスト（SVG）。
 * 個別イラスト（public/images/types/*.webp）が未制作のときに表示する。
 * 公式キャラクターとは無関係のオリジナルデザイン。
 */
import { MBTI_GROUPS, mbtiGroupOf, type MbtiCode } from "@config/mbti";
import { loveTypeByCode, type LoveTypeDef } from "@config/loveTypes";

/** ラブタイプ共通のキャラクター画像（MBTI別の個別画像が無いときに使う） */
export function loveTypeImagePath(loveTypeCode: string): string {
  return `/images/types/love-${loveTypeCode.toLowerCase()}.webp`;
}

/** 人物（MBTI）と動物（ラブタイプ）を並べて見せるための画像 */
export function pairImagePaths(mbti: string, loveTypeCode: string) {
  const m = mbti.toLowerCase();
  return {
    hero: `/images/mbti/${m}.webp`,
    thumb: `/images/mbti/${m}-s.webp`,
    character: `/images/types/cut-${loveTypeCode.toLowerCase()}.webp`,
  };
}

const STAR = "0,-13 3.8,-4.5 12.8,-4 5.8,1.8 8,10.5 0,5.6 -8,10.5 -5.8,1.8 -12.8,-4 -3.8,-4.5";

function accessory(motif: LoveTypeDef["motif"], c: string, pink: string): string {
  switch (motif) {
    case "heart": return `<path d="M0 9 C-16 -2 -11 -16 0 -7 C11 -16 16 -2 0 9Z" fill="${pink}"/>`;
    case "star": return `<polygon points="${STAR}" fill="#ffd66b" stroke="#f2b632" stroke-width="1.5" stroke-linejoin="round"/>`;
    case "crown": return `<path d="M-15 9 L-15 -6 L-7 1 L0 -11 L7 1 L15 -6 L15 9Z" fill="#ffd66b" stroke="#f2b632" stroke-width="1.5" stroke-linejoin="round"/>`;
    case "ribbon": return `<path d="M0 0 L-14 -9 L-14 9Z M0 0 L14 -9 L14 9Z" fill="${pink}"/><circle r="4" fill="${pink}" stroke="#fff" stroke-width="1.5"/>`;
    case "flame": return `<path d="M0 -15 C9 -4 11 5 0 11 C-11 5 -9 -4 0 -15Z" fill="#ff9f7a"/><path d="M0 -4 C4 1 5 5 0 8 C-5 5 -4 1 0 -4Z" fill="#ffd66b"/>`;
    case "key": return `<circle cx="-6" cy="0" r="6.5" fill="none" stroke="#f2b632" stroke-width="3.5"/><path d="M0 0 H14 M9 0 V5 M13 0 V4" stroke="#f2b632" stroke-width="3.5" stroke-linecap="round"/>`;
    case "wing": return `<path d="M-2 4 C-16 2 -16 -10 -6 -12 C-8 -6 -4 -2 -2 4Z" fill="#fff" stroke="${c}" stroke-width="2"/><path d="M2 4 C16 2 16 -10 6 -12 C8 -6 4 -2 2 4Z" fill="#5b4a57"/>`;
    case "planet": return `<circle r="8.5" fill="${c}"/><ellipse rx="16" ry="4.5" fill="none" stroke="#f2b632" stroke-width="2.5" transform="rotate(-20)"/>`;
    case "scale": return `<path d="M0 -12 V9 M-12 -6 H12 M-8 9 H8" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/><path d="M-17 1 A5 5 0 0 0 -7 1Z M7 1 A5 5 0 0 0 17 1Z" fill="${pink}"/>`;
    case "chameleon": return `<path d="M-12 6 C-12 -10 12 -12 12 0 C12 8 2 8 2 2 C2 -2 7 -2 7 1" fill="none" stroke="#7fcf9e" stroke-width="4" stroke-linecap="round"/>`;
    case "wand": return `<path d="M-10 12 L4 -2" stroke="#5b4a57" stroke-width="3" stroke-linecap="round"/><g transform="translate(6 -5) scale(0.7)"><polygon points="${STAR}" fill="#ffd66b"/></g>`;
    case "clipboard": return `<rect x="-10" y="-11" width="20" height="24" rx="3" fill="#fff" stroke="${c}" stroke-width="2.5"/><rect x="-5" y="-14" width="10" height="6" rx="2" fill="${c}"/><path d="M-5 -1 H5 M-5 5 H3" stroke="${pink}" stroke-width="2" stroke-linecap="round"/>`;
    case "baby": return `<circle r="7" fill="none" stroke="${pink}" stroke-width="3.5"/><rect x="-3" y="5" width="6" height="7" rx="2" fill="${pink}"/>`;
    default: return `<path d="M0 8 C-12 -1 -8 -12 0 -5 C8 -12 12 -1 0 8Z" fill="${pink}"/>`;
  }
}

function ears(motif: LoveTypeDef["motif"], c: string): string {
  if (motif === "cat" || motif === "flame" || motif === "crown")
    return `<path d="M52 92 L46 42 L86 70Z M148 92 L154 42 L114 70Z" fill="#fff" stroke="${c}" stroke-width="5" stroke-linejoin="round"/><path d="M56 80 L53 55 L74 70Z M144 80 L147 55 L126 70Z" fill="#ffc9da"/>`;
  if (motif === "bunny")
    return `<ellipse cx="76" cy="46" rx="13" ry="36" fill="#fff" stroke="${c}" stroke-width="5" transform="rotate(-10 76 46)"/><ellipse cx="124" cy="46" rx="13" ry="36" fill="#fff" stroke="${c}" stroke-width="5" transform="rotate(10 124 46)"/><ellipse cx="76" cy="48" rx="5" ry="24" fill="#ffc9da" transform="rotate(-10 76 48)"/><ellipse cx="124" cy="48" rx="5" ry="24" fill="#ffc9da" transform="rotate(10 124 48)"/>`;
  if (motif === "dog")
    return `<ellipse cx="48" cy="100" rx="17" ry="30" fill="#fff" stroke="${c}" stroke-width="5" transform="rotate(20 48 100)"/><ellipse cx="152" cy="100" rx="17" ry="30" fill="#fff" stroke="${c}" stroke-width="5" transform="rotate(-20 152 100)"/>`;
  return `<circle cx="62" cy="74" r="15" fill="#fff" stroke="${c}" stroke-width="5"/><circle cx="138" cy="74" r="15" fill="#fff" stroke="${c}" stroke-width="5"/>`;
}

export function illustrationSvg(mbti: string, loveTypeCode: string, opts: { size?: number; title?: string } = {}): string {
  const group = MBTI_GROUPS[mbtiGroupOf(mbti as MbtiCode)];
  const lt = loveTypeByCode(loveTypeCode);
  const motif = lt?.motif ?? "heart";
  const c = group.color.main;
  const pink = "#f784a9";
  const extrovert = mbti[0] === "E";
  const eyes = extrovert
    ? `<ellipse cx="82" cy="118" rx="6" ry="7.5" fill="#4a3b45"/><ellipse cx="118" cy="118" rx="6" ry="7.5" fill="#4a3b45"/><circle cx="84" cy="115" r="2" fill="#fff"/><circle cx="120" cy="115" r="2" fill="#fff"/>`
    : `<path d="M75 119 Q82 112 89 119 M111 119 Q118 112 125 119" fill="none" stroke="#4a3b45" stroke-width="4" stroke-linecap="round"/>`;
  const babyCurl = motif === "baby" ? `<path d="M100 64 C92 56 100 46 108 52" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>` : "";
  const size = opts.size ?? 200;
  const title = opts.title ? `<title>${opts.title.replace(/[<&>]/g, "")}</title>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="${size}" height="${size}" role="img">${title}
<circle cx="100" cy="104" r="92" fill="${group.color.soft}"/>
<circle cx="34" cy="48" r="5" fill="${pink}" opacity=".5"/><circle cx="170" cy="160" r="4" fill="${c}" opacity=".6"/>
${ears(motif, c)}
<ellipse cx="100" cy="126" rx="64" ry="56" fill="#fff" stroke="${c}" stroke-width="5"/>
${babyCurl}
${eyes}
<ellipse cx="68" cy="136" rx="10" ry="6" fill="#ffc9da"/><ellipse cx="132" cy="136" rx="10" ry="6" fill="#ffc9da"/>
<path d="M92 136 Q96 141 100 136 Q104 141 108 136" fill="none" stroke="#4a3b45" stroke-width="3" stroke-linecap="round"/>
<g transform="translate(152 62)">${accessory(motif, c, pink)}</g>
</svg>`;
}
