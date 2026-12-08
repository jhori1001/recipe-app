"use client";

import { MBTI_CODES, MBTI_NICKNAMES } from "@config/mbti";
import { LOVE_TYPES } from "@config/loveTypes";

export function TypeSelect({
  idPrefix,
  label,
  mbti,
  love,
  onMbti,
  onLove,
}: {
  idPrefix: string;
  label: string;
  mbti: string;
  love: string;
  onMbti: (v: string) => void;
  onLove: (v: string) => void;
}) {
  return (
    <fieldset className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
      <legend className="sr-only">{label}</legend>
      <div>
        <label htmlFor={`${idPrefix}-mbti`} className="mb-1.5 block text-sm font-bold text-ink">
          {label}のMBTI
        </label>
        <select id={`${idPrefix}-mbti`} className="select-cute" value={mbti} onChange={(e) => onMbti(e.target.value)}>
          <option value="">選択してください</option>
          {MBTI_CODES.map((c) => (
            <option key={c} value={c}>
              {c}（{MBTI_NICKNAMES[c]}）
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${idPrefix}-love`} className="mb-1.5 block text-sm font-bold text-ink">
          {label}のラブタイプ
        </label>
        <select id={`${idPrefix}-love`} className="select-cute" value={love} onChange={(e) => onLove(e.target.value)}>
          <option value="">選択してください</option>
          {LOVE_TYPES.map((t) => (
            <option key={t.code} value={t.code}>
              {t.name}（{t.code}）
            </option>
          ))}
        </select>
      </div>
    </fieldset>
  );
}
