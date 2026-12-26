/**
 * 相性結果の解説文を、分類軸別データ・恋愛場面別データから組み立てる。
 * 65,536通りの文章を事前生成せず、入力に応じて決定的に生成する（乱数不使用）。
 */
import axesData from "@content/compatibility/axes.json";
import scenesData from "@content/compatibility/scenes.json";
import detailedData from "@content/compatibility/detailed.json";
import type { QuickResult } from "./quick";
import type { DetailedItemResult } from "./detailed";

interface AxisText {
  same: Record<string, string>;
  sameCaution: string;
  different: { understanding: string; hint: string };
  /** 深掘り文。different は「あなた」側の極ごとに書き分ける */
  deep: { same: Record<string, string>; different: Record<string, string> };
}

const AXES = axesData.axes as Record<string, AxisText>;

/** 深掘り文を表示するまとまりと、担当する分類軸 */
const DEEP_GROUPS = [
  { title: "学校や仕事が忙しいときの2人", emoji: "📚", axes: ["mbti_energy", "mbti_judgement", "mbti_lifestyle", "love_cuddle"] },
  { title: "長く続けるために", emoji: "🌱", axes: ["mbti_perception", "love_lead", "love_passion", "love_outlook"] },
];

export interface Explanation {
  deep: { title: string; emoji: string; items: { axisName: string; match: boolean; text: string }[] }[];
  commons: { axisName: string; text: string }[];
  differences: { axisName: string; selfLabel: string; partnerLabel: string; text: string }[];
  scenes: { id: string; title: string; text: string; hint: string }[];
  hints: string[];
}

export function explainQuick(q: QuickResult): Explanation {
  const commons: Explanation["commons"] = [];
  const differences: Explanation["differences"] = [];
  const hints: string[] = [];

  for (const a of q.axes) {
    const t = AXES[a.axis.key];
    if (!t) continue;
    if (a.match) {
      commons.push({ axisName: a.axis.name, text: t.same[a.selfPole] });
    } else {
      const label = (pole: string) => a.axis.poleLabels[a.axis.poles.indexOf(pole)] ?? pole;
      differences.push({
        axisName: a.axis.name,
        selfLabel: label(a.selfPole),
        partnerLabel: label(a.partnerPole),
        text: t.different.understanding,
      });
      hints.push(t.different.hint);
    }
  }

  const differing = new Set(q.axes.filter((a) => !a.match).map((a) => a.axis.key));
  // 異なる軸が多く関わる場面から順に、最大4件（同数なら定義順）
  const scenes = scenesData.scenes
    .map((s, order) => ({ s, order, hit: s.axes.filter((k) => differing.has(k)).length }))
    .filter((x) => x.hit > 0)
    .sort((a, b) => b.hit - a.hit || a.order - b.order)
    .slice(0, 4)
    .map(({ s }) => ({ id: s.id, title: s.title, text: s.whenDifferent, hint: s.hint }));

  if (scenes.length === 0) {
    scenes.push({ id: "same-all", title: scenesData.sameAll.title, text: scenesData.sameAll.text, hint: scenesData.sameAll.hint });
  }

  // 一致している軸からも「似ているからこその注意点」を最大2件
  const sameCautions = q.axes
    .filter((a) => a.match)
    .slice(0, 2)
    .map((a) => AXES[a.axis.key]?.sameCaution)
    .filter(Boolean) as string[];

  const deep = DEEP_GROUPS.map((g) => ({
    title: g.title,
    emoji: g.emoji,
    items: q.axes
      .filter((a) => g.axes.includes(a.axis.key))
      .map((a) => ({
        axisName: a.axis.name,
        match: a.match,
        text: AXES[a.axis.key].deep[a.match ? "same" : "different"][a.selfPole],
      })),
  }));

  return { deep, commons, differences, scenes, hints: [...hints.slice(0, 4), ...sameCautions].slice(0, 5) };
}

export function detailedComment(item: DetailedItemResult): string {
  const texts = (detailedData.items as Record<string, { close: string; middle: string; far: string }>)[item.question.key];
  if (item.diff == null || !texts) return detailedData.unanswered;
  if (item.diff <= 1) return texts.close;
  if (item.diff === 2) return texts.middle;
  return texts.far;
}

export const DETAILED_GUESS_NOTE = detailedData.guessNote;
