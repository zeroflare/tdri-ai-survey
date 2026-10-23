export const SATISFACTION_MIN = 1;
export const SATISFACTION_MAX = 10;

export const SATISFACTION_PROMPT =
  "請問您針對本問卷內容，關於題目理解、情境實用性、幫助提高 AI 資安意識與 AI 工具使用目的等方面的滿意度，請選擇 1～10 分。";

export function isSatisfactionScore(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= SATISFACTION_MIN &&
    value <= SATISFACTION_MAX
  );
}

export function parseSatisfactionScore(value: string): number | null {
  if (!value) return null;
  const score = Number(value);
  return isSatisfactionScore(score) ? score : null;
}
