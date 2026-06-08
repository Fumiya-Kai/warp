import type { SessionView } from '../hooks/useSession';

// 問題画面（要件 p-8）。
// 4択 + ヒント。1回目誤答で選択肢がシェイクし、ヒントが表示される。

function formatMMSS(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function QuestionView({ session }: { session: SessionView }) {
  const { question, attempt } = session;
  if (!question) return null;

  return (
    <div className="panel">
      <div className="q-header">
        <div className="q-meta">
          <span className="chip">{session.currentUnitName}</span>
          <span className="chip">{session.currentMicroUnitName}</span>
          <span className="chip chip-layer">レイヤー{session.currentLayer}</span>
          {session.isWarped && <span className="chip chip-warp">WARP中</span>}
        </div>
        <span className={`timer ${session.remainingMs < 60000 ? 'warn' : ''}`}>
          ⏱ {formatMMSS(session.remainingMs)}
        </span>
      </div>

      <p className="question-text">{question.question}</p>

      <div className="options">
        {question.options.map((opt, i) => {
          const shake = attempt.shakeIndex === i ? 'shake' : '';
          return (
            <button
              key={i}
              className={`option ${shake}`}
              onClick={() => session.selectOption(i)}
            >
              {opt.value}
            </button>
          );
        })}
      </div>

      {attempt.hintVisible ? (
        <div className="hint-box">💡 ヒント: {question.hint}</div>
      ) : (
        <div className="hint-row">
          <button className="hint-btn" onClick={session.showHint}>
            💡 ヒントを見る
          </button>
        </div>
      )}

      {attempt.firstWrong && (
        <p className="muted center" style={{ marginTop: 14, fontSize: 13 }}>
          おしい！ もう一度考えてみよう（次に間違えると解説に進みます）
        </p>
      )}
    </div>
  );
}
