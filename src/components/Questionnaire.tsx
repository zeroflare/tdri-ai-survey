import { useState } from "react";
import type { AnswerValue, PrescreenAnswer } from "../data/survey";
import { getActiveModules, getGlossaryMatches, getSurveyData } from "../data/survey";
import { calculateScore, formatPoints, getQuestionPoints, getRiskLabel } from "../lib/scoring";
import {
  SATISFACTION_MAX,
  SATISFACTION_MIN,
  SATISFACTION_PROMPT,
  isSatisfactionScore,
  parseSatisfactionScore,
} from "../lib/satisfaction";
import { GlossaryNotes } from "./GlossaryNotes";

interface QuestionCardProps {
  id: string;
  text: string;
  hint: string;
  weight: 1 | 2 | 3;
  riskDescription: string;
  answer: AnswerValue | undefined;
  naReason: string;
  onChange: (value: AnswerValue) => void;
  onNaReasonChange: (reason: string) => void;
}

export function QuestionCard({
  id,
  text,
  hint,
  weight,
  riskDescription,
  answer,
  naReason,
  onChange,
  onNaReasonChange,
}: QuestionCardProps) {
  const [showRisk, setShowRisk] = useState(false);
  const points = answer ? getQuestionPoints(answer, weight) : null;
  const glossaryTerms = getGlossaryMatches(text, hint);
  const needsNaReason = answer === "na" && !naReason.trim();
  const incomplete = !answer || needsNaReason;

  return (
    <div
      className={`question-card${incomplete ? " question-card--unanswered" : ""}`}
      id={`question-${id}`}
    >
      <div className="question-card__top">
        <span className="question-card__id">{id}</span>
        <span className="question-card__risk-weight">{getRiskLabel(weight)}</span>
        <p className="question-card__text">{text}</p>
      </div>
      <p className="question-card__hint">可參考：{hint}</p>
      <GlossaryNotes terms={glossaryTerms} />

      <div className="answer-options">
        {getSurveyData().answerOptions.map((opt) => (
          <div className="radio-option" key={opt.value}>
            <input
              type="radio"
              id={`${id}-${opt.value}`}
              name={id}
              value={opt.value}
              checked={answer === opt.value}
              onChange={() => onChange(opt.value)}
            />
            <label htmlFor={`${id}-${opt.value}`}>{opt.label}</label>
          </div>
        ))}
      </div>

      {answer === "na" && (
        <div className="na-reason">
          <label className="na-reason__label" htmlFor={`${id}-na-reason`}>
            請簡單說明不適用原因
            <span className="profile-form__required" aria-hidden="true">
              *
            </span>
          </label>
          <textarea
            id={`${id}-na-reason`}
            className="na-reason__input"
            value={naReason}
            onChange={(e) => onNaReasonChange(e.target.value)}
            placeholder="例如：公司未使用此類工具／流程，或該情境不適用於本單位"
            rows={2}
            required
          />
        </div>
      )}

      {points !== null && (
        <div className="question-card__points">
          本題得分：<strong>{formatPoints(points)}</strong> / {weight} 分
        </div>
      )}

      <div className="question-card__risk">
        <button
          type="button"
          className="question-card__risk-toggle"
          onClick={() => setShowRisk((v) => !v)}
          aria-expanded={showRisk}
        >
          {showRisk ? "隱藏風險說明" : "查看風險說明"}
        </button>
        {showRisk && <div className="question-card__risk-content">{riskDescription}</div>}
      </div>
    </div>
  );
}

interface QuestionnaireProps {
  answers: Record<string, AnswerValue>;
  naReasons: Record<string, string>;
  prescreen: Record<string, PrescreenAnswer>;
  satisfaction: number | null;
  onChange: (questionId: string, value: AnswerValue) => void;
  onNaReasonChange: (questionId: string, reason: string) => void;
  onSatisfactionChange: (value: number | null) => void;
}

export function Questionnaire({
  answers,
  naReasons,
  prescreen,
  satisfaction,
  onChange,
  onNaReasonChange,
  onSatisfactionChange,
}: QuestionnaireProps) {
  const activeModules = getActiveModules(prescreen);
  const scoreResult = calculateScore(answers, prescreen);

  const allQuestions = activeModules.flatMap((m) => m.questions);
  const answeredCount = allQuestions.filter((q) =>
    isQuestionComplete(answers[q.id], naReasons[q.id]),
  ).length;
  const progress = allQuestions.length > 0 ? (answeredCount / allQuestions.length) * 100 : 0;

  return (
    <div>
      <div className="score-panel">
        <div className="score-panel__main">
          <span className="score-panel__label">目前總分</span>
          <span className="score-panel__value">
            {formatPoints(scoreResult.score)}
            <span className="score-panel__max"> / {scoreResult.maxScore} 分</span>
          </span>
        </div>
        <p className="score-panel__hint">
          已作答 {answeredCount} / {allQuestions.length} 題 · 未作答題目計 0 分
          {scoreResult.inactiveModules.length > 0 &&
            ` · 未觸發 ${scoreResult.inactiveModules.length} 個題組不計分`}
        </p>
      </div>

      <div className="card">
        <h2 className="card__title">七、完整題目與參照</h2>
        <p>逐題在「回答」欄勾選五選一（已做到／部分做到／尚未做到／不知道／不適用）。</p>
        {allQuestions.length === 0 ? (
          <p className="validation-msg" style={{ marginTop: "1rem" }}>
            依前導分流結果，目前無需填寫任何題組。請返回前導分流調整答案。
          </p>
        ) : (
          <>
            <div
              className="progress-bar"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="progress-bar__fill" style={{ width: `${progress}%` }} />
            </div>
            <p className="progress-text">
              已完成 {answeredCount} / {allQuestions.length} 題
            </p>
          </>
        )}
      </div>

      {activeModules.map((module) => (
        <section key={module.id}>
          <div className="module-header">
            <div className="module-header__title">
              {module.title}｜{module.subtitle}
            </div>
            <span className="module-badge module-badge--active">需填寫</span>
          </div>
          {module.questions.map((q) => (
            <QuestionCard
              key={q.id}
              id={q.id}
              text={q.text}
              hint={q.hint}
              weight={q.weight}
              riskDescription={q.riskDescription}
              answer={answers[q.id]}
              naReason={naReasons[q.id] ?? ""}
              onChange={(v) => onChange(q.id, v)}
              onNaReasonChange={(reason) => onNaReasonChange(q.id, reason)}
            />
          ))}
        </section>
      ))}

      {allQuestions.length > 0 && (
        <section
          id="satisfaction"
          className={`question-card satisfaction-card${
            isSatisfactionScore(satisfaction) ? "" : " question-card--unanswered"
          }`}
        >
          <div className="question-card__top">
            <span className="question-card__id">滿意度</span>
            <p className="question-card__text">
              對問卷的滿意度調查
              <span className="profile-form__required" aria-hidden="true">
                *
              </span>
            </p>
          </div>
          <p>{SATISFACTION_PROMPT}</p>
          <p className="satisfaction-card__scale">
            1 分表示非常不滿意，10 分表示非常滿意。此分數不計入資安自評得分。
          </p>
          <div className="satisfaction-field">
            <label className="profile-form__label" htmlFor="satisfaction-score">
              滿意度分數
            </label>
            <select
              id="satisfaction-score"
              className="profile-form__input satisfaction-field__select"
              value={satisfaction ?? ""}
              required
              aria-required="true"
              onChange={(e) => onSatisfactionChange(parseSatisfactionScore(e.target.value))}
            >
              <option value="">請選擇</option>
              {Array.from(
                { length: SATISFACTION_MAX - SATISFACTION_MIN + 1 },
                (_, index) => SATISFACTION_MIN + index,
              ).map((score) => (
                <option key={score} value={score}>
                  {score} 分
                </option>
              ))}
            </select>
          </div>
        </section>
      )}
    </div>
  );
}

export function getAllQuestionIds(prescreen: Record<string, PrescreenAnswer>): string[] {
  return getActiveModules(prescreen).flatMap((m) => m.questions.map((q) => q.id));
}

function isQuestionComplete(answer: AnswerValue | undefined, naReason: string | undefined): boolean {
  if (answer === undefined) return false;
  if (answer === "na" && !naReason?.trim()) return false;
  return true;
}

export function isSurveyComplete(
  answers: Record<string, AnswerValue>,
  prescreen: Record<string, PrescreenAnswer>,
  naReasons: Record<string, string> = {},
): boolean {
  const ids = getAllQuestionIds(prescreen);
  if (ids.length === 0) return false;
  return ids.every((id) => isQuestionComplete(answers[id], naReasons[id]));
}

export function hasActiveModules(prescreen: Record<string, PrescreenAnswer>): boolean {
  return getActiveModules(prescreen).length > 0;
}
