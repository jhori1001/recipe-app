"use client";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
  LabelList,
} from "recharts";
import type { DetailedResult } from "@/lib/compatibility/detailed";

const PINK = "#f784a9";
const LAVENDER = "#a78bfa";

/** 5項目の回答（1〜5）を2人分重ねたレーダーチャート。未回答は 0 として描かず、欠損として扱う */
export function AnswersRadar({ result, partnerLabel }: { result: DetailedResult; partnerLabel: string }) {
  const data = result.items.map((i) => ({
    item: i.question.label,
    self: i.self ?? undefined,
    partner: i.partner ?? undefined,
  }));
  return (
    <div className="h-72 w-full" role="img" aria-label="2人の回答を比べたレーダーチャート">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="70%" margin={{ top: 8, right: 24, bottom: 8, left: 24 }}>
          <PolarGrid stroke="#ffd6e3" />
          <PolarAngleAxis dataKey="item" tick={{ fontSize: 11, fill: "#4a3b45" }} />
          <PolarRadiusAxis domain={[0, 5]} tickCount={6} tick={false} axisLine={false} />
          <Radar name="あなた" dataKey="self" stroke={PINK} fill={PINK} fillOpacity={0.35} isAnimationActive={false} connectNulls />
          <Radar name={partnerLabel} dataKey="partner" stroke={LAVENDER} fill={LAVENDER} fillOpacity={0.3} isAnimationActive={false} connectNulls />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** 項目別一致度の横棒グラフ。未回答の項目は棒を描かず「未回答」と表示 */
export function ItemScoreBars({ result }: { result: DetailedResult }) {
  const data = result.items.map((i) => ({
    item: i.question.label,
    score: i.score ?? 0,
    label: i.score == null ? "未回答" : `${Math.round(i.score)}%`,
    answered: i.score != null,
  }));
  return (
    <div className="h-64 w-full" role="img" aria-label="項目別の一致度グラフ">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 52, bottom: 4, left: 4 }}>
          <CartesianGrid horizontal={false} stroke="#ffe3ec" />
          <XAxis type="number" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fontSize: 10, fill: "#7a6873" }} />
          <YAxis type="category" dataKey="item" width={92} tick={{ fontSize: 11, fill: "#4a3b45" }} />
          <Bar dataKey="score" radius={[0, 10, 10, 0]} barSize={18} isAnimationActive={false} background={{ fill: "#fff2f6", radius: 10 }}>
            {data.map((d) => (
              <Cell key={d.item} fill={d.answered ? PINK : "transparent"} />
            ))}
            <LabelList dataKey="label" position="right" style={{ fontSize: 11, fill: "#4a3b45", fontWeight: 700 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
