"use client";

import type { Answer } from "@/lib/compatibility/detailed";
import { SCALE_VALUES } from "@config/detailedQuestions";

export function AnswerScale({
  name,
  value,
  onChange,
  anchors,
  tone = "pink",
  legend,
}: {
  name: string;
  value: Answer;
  onChange: (v: Answer) => void;
  anchors: readonly [string, string];
  tone?: "pink" | "lavender";
  legend: string;
}) {
  const on = tone === "pink" ? "bg-pink-400 text-white ring-pink-400" : "bg-lavender-400 text-white ring-lavender-400";
  return (
    <fieldset>
      <legend className="mb-1.5 text-xs font-bold text-ink-soft">{legend}</legend>
      <div className="flex items-center justify-between gap-1.5">
        {SCALE_VALUES.map((n) => (
          <label key={n} className="flex-1">
            <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} className="peer sr-only" />
            <span
              className={`flex h-11 cursor-pointer items-center justify-center rounded-2xl text-sm font-bold ring-1 transition peer-focus-visible:ring-4 ${
                value === n ? on : "bg-white text-ink-soft ring-pink-100 hover:bg-pink-50"
              }`}
            >
              {n}
            </span>
          </label>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[0.75rem] text-ink-soft">
        <span>{anchors[0]}</span>
        <span>{anchors[1]}</span>
      </div>
      {value != null && (
        <button type="button" onClick={() => onChange(null)} className="mt-1 text-[0.75rem] text-ink-soft underline">
          未回答に戻す
        </button>
      )}
    </fieldset>
  );
}
