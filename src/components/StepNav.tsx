const STEPS = [
  { id: "intro", label: "檢核表說明" },
  { id: "consent", label: "個資聲明" },
  { id: "profile", label: "基本資料" },
  { id: "prescreen", label: "前導分流" },
  { id: "survey", label: "填寫問卷" },
  { id: "result", label: "評估結果" },
] as const;

export type StepId = (typeof STEPS)[number]["id"];

interface StepNavProps {
  current: StepId;
  completed: Set<StepId>;
  onSelect?: (step: StepId) => void;
}

export function StepNav({ current, completed, onSelect }: StepNavProps) {
  const currentIndex = STEPS.findIndex((s) => s.id === current);

  return (
    <nav className="step-nav" aria-label="問卷步驟">
      {STEPS.map((step, index) => {
        const isActive = step.id === current;
        const isDone = completed.has(step.id) || index < currentIndex;
        // 評估結果只能透過「查看評估結果」進入，避免略過問卷驗證
        const isSelectable = Boolean(onSelect) && step.id !== "result";
        const className = [
          "step-nav__item",
          isActive ? "step-nav__item--active" : "",
          isDone && !isActive ? "step-nav__item--done" : "",
          isSelectable ? "step-nav__item--clickable" : "",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <button
            key={step.id}
            type="button"
            className={className}
            aria-current={isActive ? "step" : undefined}
            onClick={() => {
              if (isSelectable) onSelect?.(step.id);
            }}
            disabled={!isSelectable}
          >
            <span className="step-nav__num">{index + 1}</span>
            {step.label}
          </button>
        );
      })}
    </nav>
  );
}

export { STEPS };
