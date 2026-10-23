import type { AnswerValue } from "../data/survey";
import { getFullMaxScore, getModuleMaxScore, getSurveyData } from "../data/survey";

const ANSWER_MEANINGS: Record<AnswerValue, string> = {
  done: "有明確做法，而且正在實際執行。",
  partial: "有做法，但符合以下任一：",
  not_done: "確定目前沒有這個做法。",
  unknown: "不確定公司是否有這個做法。",
  na: "公司業務上不會發生這個情境。",
};

const PARTIAL_CONDITIONS = [
  "尚未書面化",
  "僅適用於部分人員或部分專案",
  "未定期執行或檢查",
] as const;

export function Instructions() {
  const survey = getSurveyData();

  return (
    <div>
      <div className="card">
        <h2 className="card__title">一、檢核表說明</h2>
        <p>
          本檢核表用於協助台灣設計產業（含室內、平面、品牌、網頁、產品、影像等領域）自我檢視運用 AI
          工具時的資通安全與法令遵循風險，以辨識並優先補強風險較高的項目。本表定位為自評與持續改善工具，得分宜作為自我檢視與追蹤改善之依據。
        </p>
      </div>

      <div className="card">
        <h2 className="card__title">問卷題組</h2>
        <p className="card__subtitle">
          本檢核表共分八個題組，題組 A、B、C 依分流-01 觸發；題組 D 至 H 依前導分流結果觸發。選「否」的題組不會出現在問卷中，也不計入本次滿分。
        </p>
        <table className="info-table info-table--group-list">
          <tbody>
            {survey.modules.map((group) => (
              <tr key={group.id}>
                <th>題組 {group.id}</th>
                <td>{group.subtitle}</td>
                <td className="score-col">{getModuleMaxScore(group)} 分</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th>總分</th>
              <td />
              <td className="score-col">{getFullMaxScore()} 分</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="card">
        <h2 className="card__title">二、填寫說明</h2>
        <ul>
          <li>
            <strong>填答人員：</strong>
            由負責或熟悉本單位 AI 使用情形之人員填寫，個人接案者就自身作業情形填答。
          </li>
          <li>
            <strong>題組適用：</strong>
            各題組依前導分流結果觸發；選「否」的題組不顯示於問卷、不計入滿分。題組 A、B、C 由分流-01 觸發，題組 D 至 H 由分流-02 至 06 觸發。
          </li>
          <li>
            <strong>作答方式：</strong>
            每一題於「回答」欄勾選一項。請依本單位目前的做法來選，個人接案者就自己的作業情形判斷。負責人和實際執行的同事請用同一套標準。
          </li>
        </ul>
        <table className="info-table info-table--answer-guide">
          <thead>
            <tr>
              <th scope="col">選項</th>
              <th scope="col">什麼時候選</th>
            </tr>
          </thead>
          <tbody>
            {survey.answerOptions.map((option) => (
              <tr key={option.value}>
                <th scope="row">{option.label}</th>
                <td>
                  {ANSWER_MEANINGS[option.value]}
                  {option.value === "partial" && (
                    <ul className="answer-guide__conditions">
                      {PARTIAL_CONDITIONS.map((condition) => (
                        <li key={condition}>{condition}</li>
                      ))}
                    </ul>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="card__subtitle">
          「已做到」計該題滿分，「部分做到」計一半。同一題若有人選已做到、有人選部分做到，這題得分就會差一倍。
        </p>
      </div>

      <div className="card">
        <h2 className="card__title">三、資料分級參考</h2>
        <p className="card__subtitle">
          填答前請先依下列四級對齊認知，以統一對「敏感資料」的判斷標準；問卷多處需據此判斷資料分級。
        </p>
        <table className="info-table">
          <thead>
            <tr>
              <th>分級</th>
              <th>設計業常見例子</th>
            </tr>
          </thead>
          <tbody>
            {survey.dataClassification.map((row) => (
              <tr key={row.level}>
                <th>{row.level}</th>
                <td>{row.examples}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
