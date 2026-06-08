import type { SessionView } from '../hooks/useSession';

// 解答・解説画面（要件 p-9）。
// 2回間違えたときに表示。正解と、選んだ誤答に応じた解説を出す。

export function ExplanationView({ session }: { session: SessionView }) {
  const { question, attempt } = session;
  if (!question) return null;

  const correct = question.options.find((o) => o.answer);
  const wrong = attempt.wrongOption;

  return (
    <div className="panel explanation">
      <p className="panel-title">解答・解説</p>
      <p className="question-text">{question.question}</p>

      {wrong && (
        <p className="your-answer">あなたの解答: {wrong.value}（不正解）</p>
      )}
      <p className="answer">正解: {correct?.value}</p>

      <div className="body">{question.explanation}</div>

      <div className="spacer" />
      <button className="btn btn-primary btn-block" onClick={session.continueFromExplanation}>
        次へ進む
      </button>
    </div>
  );
}
